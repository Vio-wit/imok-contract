<template>
  <view class="page" :class="{ 'is-print': printMode }">
    <view v-if="!printMode" class="topbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="topbar-inner">
        <view class="brand">
          <text class="brand-mark">IMOK</text>
          <text class="brand-name">合同生成器</text>
        </view>
        <view class="meta">{{ doc.master ? '母版原件 · 4 页 A4' : '单页 A4 · 中韩对照' }}</view>
      </view>
    </view>

    <view class="studio">
      <view v-if="!printMode" class="panel">
        <view class="tabs">
          <view
            v-for="t in templates"
            :key="t.id"
            class="tab"
            :class="{ 'is-active': t.id === currentId }"
            @click="selectTemplate(t.id)"
          >
            {{ t.name }}
          </view>
        </view>

        <view class="panel-head">
          <view class="panel-title">{{ doc.name }}</view>
          <view class="panel-sub">{{ doc.summary }}</view>
        </view>

        <view v-for="(row, rowIndex) in rows" :key="rowIndex">
          <view v-if="row.kind === 'group'">
            <view class="group-head" @click="toggleGroup(row.name)">
              <text class="group-name">{{ row.name }}</text>
              <text class="group-toggle">{{ openGroups[row.name] ? '收起' : '展开' }}</text>
            </view>
            <view v-if="openGroups[row.name]" class="group-note">
              <text class="group-note-text">韩文与中文两栏建议对照着改。改完自动保存在本机，换设备或清缓存会丢。</text>
              <text class="group-reset" @click="resetText">恢复默认文案</text>
            </view>
          </view>

          <view
            v-else-if="!row.field.group || openGroups[row.field.group]"
            class="field"
          >
            <view class="field-label">
              <text>{{ row.field.zh }}</text>
              <text v-if="row.field.required" class="req">*</text>
            </view>

            <input
              v-if="row.field.type === 'text'"
              v-model="values[row.field.key]"
              class="control"
              :placeholder="row.field.placeholder || ''"
              placeholder-class="ph-input"
            />

            <textarea
              v-else-if="row.field.type === 'textarea'"
              v-model="values[row.field.key]"
              class="control control-area"
              :placeholder="row.field.placeholder || ''"
              placeholder-class="ph-input"
              :auto-height="true"
            />

            <picker
              v-else-if="row.field.type === 'select'"
              mode="selector"
              :range="row.field.options || []"
              :value="selectIndex(row.field)"
              @change="onSelectChange(row.field.key, $event)"
            >
              <view class="control date-box" :class="{ 'is-empty': !values[row.field.key] }">
                <text class="control-text">{{ values[row.field.key] || '请选择' }}</text>
                <text class="caret">▾</text>
              </view>
            </picker>

            <picker
              v-else
              mode="date"
              :value="values[row.field.key]"
              @change="onDateChange(row.field.key, $event)"
            >
              <view class="control date-box" :class="{ 'is-empty': !values[row.field.key] }">
                <text class="control-text">{{ values[row.field.key] || '选择日期' }}</text>
                <text class="caret">▾</text>
              </view>
            </picker>
          </view>
        </view>

        <view class="actions">
          <button class="btn btn-ghost" @click="fillSample">填示例</button>
          <button class="btn btn-primary" @click="downloadPdf">下载 PDF</button>
        </view>

        <view class="api-block">
          <view class="api-head" @click="showApi = !showApi">
            <text class="api-title">服务地址</text>
            <text class="api-toggle">{{ showApi ? '收起' : '展开' }}</text>
          </view>
          <view v-if="showApi" class="api-body">
            <input
              v-model="apiInput"
              class="control api-input"
              placeholder="http://127.0.0.1:5181"
              placeholder-class="ph-input"
            />
            <view class="api-foot">
              <text class="api-note">留空即恢复默认。换电脑或换网络后改这里，不用重新装。</text>
              <text class="api-save" @click="saveApiBase">保存</text>
            </view>
          </view>
        </view>

        <view class="hint" v-if="statusMsg">{{ statusMsg }}</view>
      </view>

      <view class="preview">
        <!-- 母版路线：预览就是服务端按客户原件排出来的成品图 -->
        <view v-if="doc.master" class="master-preview">
          <view class="master-bar">
            <text class="master-note">
              {{ previewPages ? previewPages + ' 页 · 与原件同版式' : '尚未预览' }}
            </text>
            <text class="master-refresh" @click="refreshPreview">
              {{ previewing ? '生成中…' : '刷新预览' }}
            </text>
          </view>
          <image v-if="previewSrc" class="master-image" :src="previewSrc" mode="widthFix" />
          <view v-else class="master-empty">
            <text class="master-empty-text">
              填完左侧字段后点「刷新预览」，这里显示成品的整页效果；签正式件时再点「下载 PDF」。
            </text>
          </view>
        </view>

        <view v-else class="paper-wrap">
          <view class="paper-scaler">
            <ContractSheet :doc="doc" :values="values" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import ContractSheet from '../../components/ContractSheet.vue'
import { templates, findTemplate } from '../../templates'
import { initialValues } from '../../lib/format'
import { getApiBase, setApiBase, pdfEndpoint, docxEndpoint, previewEndpoint } from '../../lib/config'
import type { ContractDocument, ContractField, ContractValues } from '../../lib/types'

const currentId = ref(templates[0].id)
const doc = computed(() => findTemplate(currentId.value))
const values = reactive<ContractValues>({})

const printMode = ref(false)
const statusMsg = ref('')

/** 小程序自定义导航栏需自己让出状态栏高度，H5 下为 0 */
const statusBarHeight = ref(0)
// #ifndef H5
statusBarHeight.value = uni.getSystemInfoSync().statusBarHeight || 0
// #endif

type Row = { kind: 'group'; name: string } | { kind: 'field'; field: ContractField }

/** 平铺字段，并按 group 插入折叠标题行 */
const rows = computed<Row[]>(() => {
  const out: Row[] = []
  const seen = new Set<string>()
  for (const field of doc.value.fields) {
    if (!field.group) {
      out.push({ kind: 'field', field })
      continue
    }
    if (!seen.has(field.group)) {
      seen.add(field.group)
      out.push({ kind: 'group', name: field.group })
    }
    out.push({ kind: 'field', field })
  }
  return out
})

const openGroups = reactive<Record<string, boolean>>({})

function toggleGroup(name: string) {
  openGroups[name] = !openGroups[name]
}

/** ---------------- 模板文案：使用者自己改、自己存 ---------------- */

const textStorageKey = (id: string) => `imok:template-text:${id}`

function textKeys(template: ContractDocument) {
  return template.fields.filter((f) => f.group).map((f) => f.key)
}

function loadSavedText(template: ContractDocument) {
  const keys = textKeys(template)
  if (!keys.length) return
  let saved: any = null
  try {
    saved = uni.getStorageSync(textStorageKey(template.id))
  } catch {
    saved = null
  }
  if (!saved || typeof saved !== 'object') return
  let changed = false
  for (const key of keys) {
    if (typeof saved[key] !== 'string') continue
    values[key] = saved[key]
    const field = template.fields.find((f) => f.key === key)
    if (saved[key] !== (field?.defaultValue ?? '')) changed = true
  }
  // 有自己改过的文案，就把那一组默认展开，省得每次都要点
  if (changed) {
    const group = template.fields.find((f) => f.group)?.group
    if (group) openGroups[group] = true
  }
}

function saveText() {
  const keys = textKeys(doc.value)
  if (!keys.length) return
  const payload: Record<string, string> = {}
  for (const key of keys) payload[key] = values[key] ?? ''
  try {
    uni.setStorageSync(textStorageKey(doc.value.id), payload)
  } catch {
    // 存储不可用时忽略，不影响生成
  }
}

function resetText() {
  for (const field of doc.value.fields) {
    if (field.group) values[field.key] = field.defaultValue ?? ''
  }
  saveText()
}

/** ---------------- 字段初始化与模板切换 ---------------- */

let suppressSave = false
let saveTimer: any = null

watch(
  values,
  () => {
    if (printMode.value) return
    if (suppressSave) {
      suppressSave = false
      return
    }
    clearTimeout(saveTimer)
    saveTimer = setTimeout(saveText, 400)
  },
  { deep: true },
)

function resetValues(templateId: string) {
  const template = findTemplate(templateId)
  suppressSave = true
  for (const key of Object.keys(values)) delete values[key]
  Object.assign(values, initialValues(template))
}

resetValues(currentId.value)
loadSavedText(doc.value)

function selectTemplate(id: string) {
  if (id === currentId.value) return
  currentId.value = id
  resetValues(id)
  loadSavedText(findTemplate(id))
  statusMsg.value = ''
  clearPreview()
}

/** ---------------- 母版路线：预览与下载 ---------------- */

const previewSrc = ref('')
const previewPages = ref(0)
const previewing = ref(false)

function clearPreview() {
  // #ifdef H5
  if (previewSrc.value.startsWith('blob:')) URL.revokeObjectURL(previewSrc.value)
  // #endif
  previewSrc.value = ''
  previewPages.value = 0
}

function selectIndex(field: ContractField): number {
  const list = field.options || []
  const at = list.indexOf(values[field.key] ?? '')
  return at < 0 ? 0 : at
}

function onSelectChange(key: string, e: any) {
  const field = doc.value.fields.find((f) => f.key === key)
  const list = field?.options || []
  const at = Number(e.detail.value)
  values[key] = list[at] ?? ''
}

/** 生成一次预览图。母版路线没有本地排版，只能让服务端出一张成品图。 */
function refreshPreview() {
  const master = doc.value.master
  if (!master || previewing.value) return
  previewing.value = true
  statusMsg.value = ''
  const url = previewEndpoint(master, { ...values })

  // #ifdef H5
  fetch(url)
    .then(async (res) => {
      if (!res.ok) throw new Error(await res.text())
      const pages = res.headers.get('X-Master-Pages')
      if (pages) previewPages.value = Number(pages)
      const blob = await res.blob()
      if (previewSrc.value.startsWith('blob:')) URL.revokeObjectURL(previewSrc.value)
      previewSrc.value = URL.createObjectURL(blob)
    })
    .catch((e) => {
      statusMsg.value = '预览失败：' + String(e.message || e)
    })
    .finally(() => {
      previewing.value = false
    })
  // #endif

  // #ifndef H5
  // 小程序 <image> 不再接受 http 远程地址：先把 PNG 下到本地，再用本地路径渲染；
  // 顺带从响应头拿到页数，右上角才能显示「N 页 · 与原件同版式」。
  uni.request({
    url,
    method: 'GET',
    responseType: 'arraybuffer',
    success: (res) => {
      if (res.statusCode !== 200) {
        statusMsg.value = '预览失败：' + res.statusCode
        previewing.value = false
        return
      }
      const pages = res.header && (res.header['X-Master-Pages'] || res.header['x-master-pages'])
      if (pages) previewPages.value = Number(pages)
      const fs = uni.getFileSystemManager()
      const filePath = `${uni.env.USER_DATA_PATH}/${master}-preview-${Date.now()}.png`
      fs.writeFile({
        filePath,
        data: res.data as ArrayBuffer,
        success: () => {
          previewSrc.value = filePath
          statusMsg.value = ''
        },
        fail: (err) => {
          statusMsg.value = '预览写入失败：' + err.errMsg
        },
        complete: () => {
          previewing.value = false
        },
      })
    },
    fail: (err) => {
      statusMsg.value = '预览失败：' + err.errMsg
      previewing.value = false
    },
  })
  // #endif
}

/** 服务端渲染 PDF 时用：/?print=1&t=<模板id>&d=<encodeURIComponent(json)> */
onLoad((options: any) => {
  const opts = options || {}

  if (opts.print === '1') printMode.value = true

  if (opts.t && findTemplate(String(opts.t)).id === String(opts.t)) {
    currentId.value = String(opts.t)
    resetValues(currentId.value)
  }

  // 服务端渲染必须用请求带来的值，不读本机保存的文案
  if (!printMode.value) loadSavedText(doc.value)

  if (opts.d) {
    const parsed = parsePayload(String(opts.d))
    if (parsed) Object.assign(values, parsed)
  }
})

function parsePayload(raw: string): ContractValues | null {
  const candidates = [raw, decodeURIComponent(raw)]
  for (const text of candidates) {
    try {
      const obj = JSON.parse(text)
      if (obj && typeof obj === 'object') return obj as ContractValues
    } catch {
      // 换下一种解码方式
    }
  }
  return null
}

function onDateChange(key: string, e: any) {
  values[key] = e.detail.value
}

/** 示例数据全部为虚构值，仅用于看版式，不代表任何真实客户 */
function fillSample() {
  if (doc.value.master) {
    Object.assign(values, {
      artistName: '李佳',
      phone: '13800000000',
      xhsName: 'jia_daily',
      xhsId: '0000000000',
      fans: '1.2万',
      dianpingName: 'jia_daily',
      store: '初豚爆炸（西面店）',
      valueKrw: '80000',
      valueCny: '428',
      experienceDate: '2026-12-18',
      dateA: '2026-12-11',
      dateB: '2026-12-11',
    })
    return
  }

  const partner =
    doc.value.id === 'dewyd-checkin'
      ? { hospitalKo: '샘플의원', hospitalZh: 'SAMPLE CLINIC' }
      : { partnerKo: '샘플스토어', partnerZh: 'SAMPLE STORE' }

  Object.assign(values, {
    creatorName: '李佳',
    accountName: 'jia_daily',
    contact: '010-0000-0000\njia_daily（微信号）',
    ...partner,
    visitDate: '2026-12-05',
    agreeDate: '2026-12-05',
    confirmDate: '',
  })
}

/**
 * 服务端地址不再硬编码：见 lib/config.ts
 * 解析顺序为 本机保存 > 编译时 VITE_PDF_API > 默认 http://127.0.0.1:5181
 */
const apiInput = ref(getApiBase())
const showApi = ref(false)

function saveApiBase() {
  setApiBase(apiInput.value)
  apiInput.value = getApiBase()
  statusMsg.value = apiInput.value ? '服务地址已保存：' + apiInput.value : '已恢复默认地址'
}

function downloadPdf() {
  // 母版路线走另一条接口：填进客户原件再转 PDF
  if (doc.value.master) {
    downloadMasterPdf(doc.value.master)
    return
  }

  const api = pdfEndpoint()
  // #ifdef H5
  statusMsg.value = '正在生成…'
  fetch(api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ templateId: doc.value.id, values }),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(await res.text())
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${doc.value.id}-${values.creatorName || 'draft'}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      statusMsg.value = '已下载'
    })
    .catch((e) => {
      statusMsg.value = '生成失败：' + String(e.message || e)
    })
  // #endif

  // #ifndef H5
  statusMsg.value = '正在生成…'
  uni.request({
    url: api,
    method: 'POST',
    data: { templateId: doc.value.id, values },
    responseType: 'arraybuffer',
    success: (res) => {
      if (res.statusCode !== 200) {
        statusMsg.value = '生成失败：' + res.statusCode
        return
      }
      const fs = uni.getFileSystemManager()
      /**
       * 文件名带时间戳：固定同名文件会被上一次打开的阅读器锁住，
       * 第二次下载直接 EBUSY（实测 WPS 预览后复现）
       */
      const stamp = String(Date.now()).slice(-8)
      const filePath = `${uni.env.USER_DATA_PATH}/${doc.value.id}-${stamp}.pdf`
      fs.writeFile({
        filePath,
        data: res.data as ArrayBuffer,
        success: () => {
          uni.openDocument({ filePath, fileType: 'pdf', showMenu: true })
          statusMsg.value = '已生成'
        },
        fail: (err) => {
          statusMsg.value = '写入失败：' + err.errMsg
        },
      })
    },
    fail: (err) => {
      statusMsg.value = '请求失败：' + err.errMsg
    },
  })
  // #endif
}

/** 母版路线的下载：POST /api/docx，页数从响应头读 */
function downloadMasterPdf(master: string) {
  const api = docxEndpoint()
  const payload = { templateId: master, values: { ...values } }
  const name = `${values.artistName || 'draft'}-釜山体验团协议`

  // #ifdef H5
  statusMsg.value = '正在生成…'
  fetch(api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(await res.text())
      const pages = res.headers.get('X-Master-Pages')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${name}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      statusMsg.value = pages ? `已下载 · ${pages} 页` : '已下载'
    })
    .catch((e) => {
      statusMsg.value = '生成失败：' + String(e.message || e)
    })
  // #endif

  // #ifndef H5
  statusMsg.value = '正在生成…'
  uni.request({
    url: api,
    method: 'POST',
    data: payload,
    responseType: 'arraybuffer',
    success: (res) => {
      if (res.statusCode !== 200) {
        statusMsg.value = '生成失败：' + res.statusCode
        return
      }
      const pages = res.header && (res.header['X-Master-Pages'] || res.header['x-master-pages'])
      const fs = uni.getFileSystemManager()
      const stamp = String(Date.now()).slice(-8)
      const filePath = `${uni.env.USER_DATA_PATH}/${master}-${stamp}.pdf`
      fs.writeFile({
        filePath,
        data: res.data as ArrayBuffer,
        success: () => {
          uni.openDocument({ filePath, fileType: 'pdf', showMenu: true })
          statusMsg.value = pages ? `已生成 · ${pages} 页` : '已生成'
        },
        fail: (err) => {
          statusMsg.value = '写入失败：' + err.errMsg
        },
      })
    },
    fail: (err) => {
      statusMsg.value = '请求失败：' + err.errMsg
    },
  })
  // #endif
}
</script>

<style>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #eef1f5;
}

.topbar {
  flex: 0 0 auto;
  background: #fff;
  border-bottom: 1px solid #e3e8ee;
}

.topbar-inner {
  height: 52px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.brand-mark {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #2f6cd0;
}

.brand-name {
  font-size: 14px;
  font-weight: 600;
  color: #14181d;
}

.meta {
  font-size: 12px;
  color: #8a96a3;
}

.studio {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  gap: 20px;
  padding: 16px;
  box-sizing: border-box;
}

.panel {
  flex: 0 0 350px;
  width: 350px;
  height: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  background: #fff;
  border-radius: 10px;
  padding: 16px 18px 18px;
  box-shadow: 0 1px 3px rgba(20, 24, 29, 0.08);
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eef1f5;
  margin-bottom: 14px;
}

.tab {
  padding: 6px 10px;
  font-size: 12px;
  line-height: 1.3;
  color: #5b6774;
  background: #f2f4f7;
  border-radius: 6px;
}

.tab.is-active {
  color: #fff;
  background: #2f6cd0;
}

.panel-title {
  font-size: 14px;
  font-weight: 700;
  color: #14181d;
}

.panel-sub {
  margin-top: 5px;
  font-size: 12px;
  line-height: 1.6;
  color: #6b7683;
}

.field {
  margin-top: 13px;
}

.field-label {
  font-size: 12px;
  font-weight: 600;
  color: #3d454f;
  margin-bottom: 5px;
}

.req {
  margin-left: 3px;
  color: #d9534f;
}

.group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
  padding: 8px 10px;
  background: #f2f4f7;
  border-radius: 6px;
}

.group-name {
  font-size: 12px;
  font-weight: 700;
  color: #3d454f;
}

.group-toggle {
  font-size: 11px;
  color: #2f6cd0;
}

.group-note {
  margin-top: 8px;
  padding: 8px 10px;
  background: #fbfaf4;
  border: 1px solid #efe8d4;
  border-radius: 6px;
}

.group-note-text {
  display: block;
  font-size: 11px;
  line-height: 1.6;
  color: #8a7b53;
}

.group-reset {
  display: inline-block;
  margin-top: 6px;
  font-size: 11px;
  color: #2f6cd0;
}

.control {
  box-sizing: border-box;
  width: 100%;
  min-height: 34px;
  padding: 7px 9px;
  font-size: 13px;
  line-height: 1.5;
  color: #14181d;
  background: #f7f8fa;
  border: 1px solid #dde2e8;
  border-radius: 6px;
}

.control-area {
  min-height: 68px;
}

.date-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #14181d;
}

.control-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.caret {
  flex: 0 0 auto;
  margin-left: 6px;
  font-size: 11px;
  color: #9aa4ae;
}

.date-box.is-empty {
  color: #9aa4ae;
}

.ph-input {
  color: #9aa4ae;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.btn {
  flex: 1;
  margin: 0;
  font-size: 13px;
  line-height: 34px;
  height: 34px;
  border-radius: 6px;
  border: none;
}

.btn::after {
  border: none;
}

.btn-primary {
  background: #2f6cd0;
  color: #fff;
}

.btn-ghost {
  background: #f2f4f7;
  color: #3d454f;
}

.hint {
  margin-top: 12px;
  font-size: 11px;
  line-height: 1.6;
  color: #8a96a3;
}

.api-block {
  margin-top: 18px;
  padding-top: 12px;
  border-top: 1px dashed #e6e9ee;
}

.api-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.api-title {
  font-size: 11px;
  color: #8a96a3;
}

.api-toggle {
  font-size: 11px;
  color: #2f6cd0;
}

.api-body {
  margin-top: 8px;
}

.api-input {
  font-size: 12px;
}

.api-foot {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-top: 8px;
}

.api-note {
  flex: 1;
  font-size: 10px;
  line-height: 1.6;
  color: #9aa4ae;
}

.api-save {
  flex: 0 0 auto;
  margin-left: 10px;
  font-size: 11px;
  color: #2f6cd0;
}

.preview {
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-bottom: 20px;
}

/* 母版路线的预览：一张服务端渲染的成品图 */
.master-preview {
  width: 100%;
  max-width: 660px;
}

.master-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 8px 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(20, 24, 29, 0.06);
}

.master-note {
  font-size: 12px;
  color: #6b7683;
}

.master-refresh {
  font-size: 12px;
  color: #2f6cd0;
}

.master-image {
  display: block;
  width: 100%;
  background: #fff;
  box-shadow: 0 4px 18px rgba(20, 24, 29, 0.12);
}

.master-empty {
  padding: 40px 20px;
  background: #fff;
  border: 1px dashed #d8dee6;
  border-radius: 8px;
}

.master-empty-text {
  font-size: 12px;
  line-height: 1.8;
  color: #8a96a3;
}

/* scale 只改视觉不改占位，外层必须有等比例尺寸盒 */
.paper-wrap {
  flex: 0 0 auto;
  width: 651px;
  height: 921px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 4px 18px rgba(20, 24, 29, 0.12);
}

.paper-scaler {
  width: 210mm;
  transform: scale(0.82);
  transform-origin: top left;
}

/* 服务端取 PDF 时用的纯净纸张态 */
.is-print {
  display: block;
  height: auto;
  background: #fff;
}

.is-print .studio {
  display: block;
  padding: 0;
  gap: 0;
  height: auto;
}

.is-print .preview {
  display: block;
  height: auto;
  overflow: visible;
  padding: 0;
  justify-content: flex-start;
}

.is-print .paper-wrap {
  width: auto;
  height: auto;
  overflow: visible;
  box-shadow: none;
}

.is-print .paper-scaler {
  transform: none;
}

@media screen and (max-width: 1000px) {
  .studio {
    flex-direction: column;
    padding: 12px;
    gap: 14px;
  }

  .panel {
    flex: none;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .preview {
    height: auto;
    overflow: visible;
    justify-content: flex-start;
  }

  .paper-wrap {
    width: 330px;
    height: 467px;
  }

  .paper-scaler {
    transform: scale(0.415);
  }
}
</style>

<style>
/* #ifdef H5 */
@page {
  size: A4;
  margin: 0;
}

@media print {
  body {
    background: #fff;
  }

  .page {
    display: block;
    height: auto;
  }

  .topbar {
    display: none !important;
  }

  .studio {
    display: block;
    padding: 0;
    gap: 0;
  }

  .panel {
    display: none !important;
  }

  .preview {
    display: block;
    height: auto;
    overflow: visible;
    padding: 0;
  }

  .paper-wrap {
    width: auto;
    height: auto;
    overflow: visible;
    box-shadow: none;
  }

  .paper-scaler {
    transform: none;
  }
}
/* #endif */
</style>