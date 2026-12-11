/**
 * 服务端地址解析
 *
 * 优先级：本机保存 > 编译时注入 VITE_PDF_API > 默认本机 5181
 * 之所以留「本机保存」这一层：试用阶段服务端 IP 会变（DHCP、内网穿透换域名），
 * 每次改都要重新编译上传体验版太慢，让使用者在页面里改一下就行。
 */
const STORAGE_KEY = 'imok:api-base'
const FALLBACK = 'http://127.0.0.1:5181'

function envBase(): string {
  try {
    const env = (import.meta as any).env
    return (env && env.VITE_PDF_API) || ''
  } catch {
    return ''
  }
}

export function getApiBase(): string {
  let saved = ''
  try {
    saved = uni.getStorageSync(STORAGE_KEY) || ''
  } catch {
    saved = ''
  }
  const base = String(saved || envBase() || FALLBACK)
  return base.replace(/\/+$/, '')
}

/** 传空字符串等于恢复默认（清掉本机覆盖） */
export function setApiBase(base: string) {
  try {
    const next = base.trim()
    if (next) uni.setStorageSync(STORAGE_KEY, next)
    else uni.removeStorageSync(STORAGE_KEY)
  } catch {
    // 存储不可用时忽略，退回默认地址
  }
}

export function pdfEndpoint(): string {
  return getApiBase() + '/api/pdf'
}

/** 母版路线：客户原件填字后转 PDF */
export function docxEndpoint(): string {
  return getApiBase() + '/api/docx'
}

/** 母版路线：把填好的成品渲染成图片，给网页当预览 */
export function previewEndpoint(templateId: string, values: Record<string, string>): string {
  const d = encodeURIComponent(JSON.stringify(values))
  return `${getApiBase()}/api/preview?t=${encodeURIComponent(templateId)}&d=${d}`
}