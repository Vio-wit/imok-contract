import type { ContractDocument, ContractValues } from './types'

const pad = (n: number) => String(n).padStart(2, '0')

/** ISO 日期 → 2026 년 10 월 30 일 / 2026 年 10 月 30 日 */
export function formatDate(value: string, lang: 'ko' | 'zh'): string {
  if (!value) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!m) return value
  const [, y, mo, d] = m
  return lang === 'ko'
    ? `${y} 년 ${Number(mo)} 월 ${Number(d)} 일`
    : `${y} 年 ${Number(mo)} 月 ${Number(d)} 日`
}

export function todayIso(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const TOKEN = /\$([A-Za-z0-9_]+)(?::(zh|ko))?/g

/** 把 `병원: $hospital` 这类混排文本里的字段引用替换掉 */
export function interpolate(
  raw: string,
  values: ContractValues,
  doc: ContractDocument,
  lang: 'ko' | 'zh',
): string {
  return raw.replace(TOKEN, (_, key: string, langSuffix?: string) => {
    const field = doc.fields.find((f) => f.key === key)
    const value = (values[key] ?? '').trim()
    if (!value) return ''
    const target = langSuffix === 'zh' || langSuffix === 'ko' ? langSuffix : lang
    return field?.type === 'date' ? formatDate(value, target) : value
  })
}

/** 插值后是否为空，用于预览态显示浅色占位 */
export function isEmptyCell(raw: string, values: ContractValues): boolean {
  const filled = raw.replace(TOKEN, (_, key: string) => (values[key] ?? '').trim())
  return filled.trim().length === 0
}

/** 单元格多行内容：逐行插值，并按是否含中日韩汉字判断语种样式 */
export function cellLines(
  raw: string,
  values: ContractValues,
  doc: ContractDocument,
): Array<{ text: string; lang: 'ko' | 'zh' }> {
  return raw
    .split('\n')
    .map((line) => interpolate(line, values, doc, 'ko').trim())
    .filter((line) => line.length > 0)
    .map((text) => ({
      text,
      lang: /[\u4e00-\u9fa5]/.test(text) ? ('zh' as const) : ('ko' as const),
    }))
}

/** 合并模板默认值，日期字段默认留空由用户选 */
export function initialValues(doc: ContractDocument): ContractValues {
  const values: ContractValues = {}
  for (const field of doc.fields) {
    values[field.key] = field.defaultValue ?? ''
  }
  return values
}