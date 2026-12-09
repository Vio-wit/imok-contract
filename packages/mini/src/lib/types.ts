/** 合同文档模型。与 imok-platform 的 contractDoc.ts 同构，抽出到 core 前先放这里。 */

export type FieldType = 'text' | 'date' | 'textarea'

export interface ContractField {
  key: string
  ko: string
  zh: string
  type: FieldType
  placeholder?: string
  required?: boolean
  defaultValue?: string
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
  fields: ContractField[]
  blocks: ContractBlock[]
}

export type ContractValues = Record<string, string>