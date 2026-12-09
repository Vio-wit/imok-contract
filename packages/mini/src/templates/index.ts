import type { ContractDocument } from '../lib/types'
import { dewydCheckin } from './dewyd'
import { brandCollab } from './brandCollab'

/**
 * 模板清单。加新模板只需在这里追加，工作台自动出现标签页。
 * 后续迁移到 templates/*.json 时，这里改成读目录即可。
 */
export const templates: ContractDocument[] = [dewydCheckin, brandCollab]

export function findTemplate(id?: string): ContractDocument {
  return templates.find((t) => t.id === id) ?? templates[0]
}