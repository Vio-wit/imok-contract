/** 合同文档模型。与 imok-platform 的 contractDoc.ts 同构，抽出到 core 前先放这里。 */

export type FieldType = 'text' | 'date' | 'textarea' | 'select'

export interface ContractField {
  key: string
  /** 韩文标签。母版路线的模板只有中文，这里留空 */
  ko: string
  zh: string
  type: FieldType
  placeholder?: string
  required?: boolean
  defaultValue?: string
  /** select 用：可选值列表 */
  options?: string[]
  /** 归入某个折叠分组，例如「模板文案」。分组内的字段会被记住在本机 */
  group?: string
}

export interface GridCell {
  labelKo?: string
  labelZh?: string
  value: string
  span?: number
}

export interface ClauseItem {
  ko: string
  zh: string
  leadKo?: string
  leadZh?: string
}

export type ContractBlock =
  | { type: 'title'; text: string }
  | { type: 'subtitle'; text: string }
  | { type: 'banner'; ko: string; zh: string }
  | { type: 'section'; num: string; ko: string; zh: string }
  | { type: 'grid'; rows: GridCell[][] }
  | { type: 'paragraphs'; items: ClauseItem[] }
  | { type: 'statement'; ko: string; zh: string }
  | {
      type: 'sign'
      dateField: string
      confirmField?: string
      nameField: string
    }

export interface ContractDocument {
  id: string
  name: string
  layout?: 'default' | 'dewyd'
  summary: string
  /**
   * 母版路线的模板：给出母版 id，出 PDF 走 POST /api/docx，
   * 网页只负责表单，纸张预览改成服务端渲染的图片。
   */
  master?: string
  fields: ContractField[]
  blocks: ContractBlock[]
}

export type ContractValues = Record<string, string>