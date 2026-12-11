<template>
  <view class="sheet" :class="[`sheet--${layout}`, { 'sheet--draft': draft }]">
    <template v-for="(block, index) in doc.blocks" :key="index">
      <view v-if="block.type === 'title'" class="sheet-title">{{ block.text }}</view>

      <view v-else-if="block.type === 'subtitle'" class="sheet-subtitle">{{ block.text }}</view>

      <view v-else-if="block.type === 'banner'" class="sheet-banner">
        <view class="ko">{{ text(block.ko, 'ko') }}</view>
        <view class="zh">{{ text(block.zh, 'zh') }}</view>
      </view>

      <view v-else-if="block.type === 'section'" class="sheet-section">
        <text class="num">{{ block.num }}.</text>
        <text class="ko">{{ block.ko }}</text>
        <text class="sep">/</text>
        <text class="zh">{{ block.num }}. {{ block.zh }}</text>
      </view>

      <view v-else-if="block.type === 'grid'" class="sheet-grid">
        <view v-for="(row, rowIndex) in block.rows" :key="rowIndex" class="grid-row">
          <view
            v-for="(cell, cellIndex) in flatten(row)"
            :key="cellIndex"
            class="grid-cell"
            :class="{ 'is-label': cell.kind === 'label', 'is-empty': cell.kind === 'value' && emptyCell(cell.value) }"
          >
            <template v-if="cell.kind === 'label'">
              <text class="ko">{{ cell.ko }}</text>
              <text v-if="cell.zh" class="zh">{{ cell.zh }}</text>
            </template>
            <template v-else>
              <text v-if="emptyCell(cell.value)" class="ph">—</text>
              <text
                v-for="(line, lineIndex) in lines(cell.value)"
                :key="lineIndex"
                class="line"
                :class="line.lang"
              >{{ line.text }}</text>
            </template>
          </view>
        </view>
      </view>

      <view v-else-if="block.type === 'paragraphs'" class="sheet-clauses">
        <view v-for="(item, itemIndex) in block.items" :key="itemIndex" class="clause">
          <view class="ko">
            <text v-if="item.leadKo" class="lead">{{ item.leadKo }}</text>
            <text>{{ text(item.ko, 'ko') }}</text>
          </view>
          <view class="zh">
            <text v-if="item.leadZh" class="lead">{{ item.leadZh }}</text>
            <text>{{ text(item.zh, 'zh') }}</text>
          </view>
        </view>
      </view>

      <view v-else-if="block.type === 'statement'" class="sheet-statement">
        <view class="ko">{{ text(block.ko, 'ko') }}</view>
        <view class="zh">{{ text(block.zh, 'zh') }}</view>
      </view>

      <view v-else-if="block.type === 'sign'" class="sheet-sign">
        <view class="grid-row">
          <view class="grid-cell is-head">
            <text class="ko">동의일</text>
            <text class="zh">确认日期</text>
          </view>
          <view class="grid-cell is-head">
            <text class="ko">크리에이터 성명</text>
            <text class="zh">达人姓名</text>
          </view>
          <view class="grid-cell is-head">
            <text class="ko">서명</text>
            <text class="zh">签名</text>
          </view>
        </view>
        <view class="grid-row">
          <view class="grid-cell sign-date">
            <text class="line">{{ formatDate(values[block.dateField] || '', 'ko') }}</text>
            <text class="zh">{{ formatDate((block.confirmField ? values[block.confirmField] : '') || values[block.dateField] || '', 'zh') }}</text>
          </view>
          <view class="grid-cell sign-name">{{ values[block.nameField] || '' }}</view>
          <view class="grid-cell sign-area" />
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ContractDocument, ContractValues, GridCell } from '../lib/types'
import { formatDate, cellLines, isEmptyCell, interpolate } from '../lib/format'

const props = withDefaults(
  defineProps<{
    doc: ContractDocument
    values: ContractValues
    draft?: boolean
  }>(),
  { draft: true },
)

const layout = computed(() => props.doc.layout ?? 'default')

type FlatCell =
  | { kind: 'label'; ko: string; zh?: string }
  | { kind: 'value'; value: string }

/**
 * 把「标签 + 值」合并的 cell 拆成表格里的独立格子。
 * 原件是 th/td 结构，标签和值在同一行的不同列；
 * 若合成一个格子再纵向排列，整页高度会翻倍、溢出第二页。
 */
function flatten(row: GridCell[]): FlatCell[] {
  const cells: FlatCell[] = []
  for (const cell of row) {
    if (cell.labelKo) cells.push({ kind: 'label', ko: cell.labelKo, zh: cell.labelZh })
    cells.push({ kind: 'value', value: cell.value })
  }
  return cells
}

function emptyCell(raw: string) {
  return isEmptyCell(raw, props.values, props.doc)
}

function lines(raw: string) {
  return cellLines(raw, props.values, props.doc)
}

/** 段落类文案支持 `$字段` 引用，方便把条款文本交给使用者自己改 */
function text(raw: string, lang: 'ko' | 'zh') {
  return interpolate(raw, props.values, props.doc, lang)
}
</script>

<style>
.sheet {
  box-sizing: border-box;
  width: 210mm;
  min-height: 297mm;
  padding: 12mm 14mm 10mm;
  background: #fff;
  color: #111;
  font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans SC', 'Microsoft YaHei', sans-serif;
  font-size: 7.9pt;
  line-height: 1.46;
}

.sheet--dewyd {
  padding: 13mm 14mm 12mm;
  /* 原件实测正文 8.5pt，行距 1.38 保证单页 A4 */
  font-size: 8.5pt;
  line-height: 1.38;
}

.sheet-title {
  margin: 0;
  font-size: 17pt;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.sheet-subtitle {
  margin-top: 2mm;
  color: #2f6fd0;
  font-size: 9.4pt;
  font-weight: 700;
}

.sheet-banner {
  margin-top: 3mm;
  padding: 1.8mm 2.6mm;
  border-radius: 0.6mm;
  background: #eef3fb;
}

.sheet-banner .zh,
.sheet-clauses .zh,
.sheet-statement .zh {
  color: #4a5563;
}

.sheet-banner .ko,
.sheet-clauses .ko {
  color: #1c2530;
}

.sheet-section {
  margin: 4.4mm 0 1.6mm;
  font-size: 10pt;
  font-weight: 800;
}

.sheet-section .num {
  margin-right: 1mm;
  color: #7a8794;
}

.sheet-section .zh {
  margin-left: 0.8mm;
  color: #8a96a3;
  font-weight: 700;
}

.sheet-section .sep {
  margin: 0 1.2mm;
  color: #c3ccd5;
}

/* 表格用 flex 模拟：小程序不支持 table 标签 */
.sheet-grid,
.sheet-sign {
  border-top: 0.3mm solid #c8d0d8;
  border-left: 0.3mm solid #c8d0d8;
}

.grid-row {
  display: flex;
  align-items: stretch;
}

.grid-cell {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  padding: 1.5mm 2mm;
  border-right: 0.3mm solid #c8d0d8;
  border-bottom: 0.3mm solid #c8d0d8;
  font-weight: 400;
  text-align: left;
}

.grid-cell.is-label {
  flex: 0 0 20%;
  background: #f5f7f9;
}

.grid-cell .ko {
  display: block;
  font-weight: 700;
}

.grid-cell .zh {
  display: block;
  margin-top: 0.4mm;
  color: #5b6774;
  font-weight: 600;
}

.grid-cell .line {
  display: block;
  white-space: pre-line;
}

.grid-cell .line.zh {
  color: #4a5563;
}

.grid-cell.is-empty {
  color: #b9c2cb;
}

.ph {
  color: #c9d2da;
}

.sheet-clauses {
  margin-top: 1mm;
}

.clause + .clause {
  margin-top: 1.6mm;
}

.sheet-statement {
  margin: 2.4mm 0 1.2mm;
  text-align: center;
  font-weight: 700;
}

.sheet-sign .grid-cell.is-head {
  flex: 1;
  background: #f5f7f9;
}

/* 组件 wxss 不允许标签选择器，这里改成给内层文本单独加 class */
.sheet-sign .sign-date .line {
  display: block;
}

.sheet-sign .sign-date .zh {
  margin-top: 0.6mm;
  color: #4a5563;
}

.sheet-sign .sign-name {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 12mm;
  font-weight: 700;
}

.sheet-sign .sign-area {
  min-height: 12mm;
  background: #fff;
}

.lead {
  margin-right: 0.4em;
  font-weight: 700;
}

/* DEWYD 版式微调，对齐原件 */
.sheet--dewyd .sheet-title {
  font-size: 17.4pt;
  letter-spacing: -0.045em;
}

.sheet--dewyd .sheet-subtitle {
  margin-top: 1.4mm;
  color: #2f6cd0;
  font-size: 9.6pt;
}

.sheet--dewyd .sheet-banner {
  margin-top: 2.4mm;
  padding: 2mm 3mm;
  background: #eef2fa;
}

.sheet--dewyd .sheet-banner .ko {
  color: #22272e;
}

.sheet--dewyd .sheet-banner .zh {
  color: #3d454f;
}

.sheet--dewyd .sheet-section {
  margin: 4.6mm 0 1.6mm;
  font-size: 10.2pt;
}

.sheet--dewyd .sheet-section .num {
  color: #6f7b87;
}

.sheet--dewyd .grid-cell {
  padding: 1.6mm 2.2mm;
  border-color: #bcc6d0;
}

.sheet--dewyd .grid-cell.is-label,
.sheet--dewyd .grid-cell.is-head {
  padding: 1.6mm 2mm;
  background: #f3f5f8;
}

.sheet--dewyd .sheet-grid,
.sheet--dewyd .sheet-sign {
  border-color: #bcc6d0;
}

.sheet--dewyd .clause .ko {
  color: #1b1f24;
}

.sheet--dewyd .clause .zh {
  color: #414a54;
}

.sheet--dewyd .sheet-statement .ko,
.sheet--dewyd .sheet-statement .zh {
  font-weight: 700;
}
</style>