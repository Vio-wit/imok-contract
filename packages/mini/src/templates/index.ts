import type { ContractDocument } from '../lib/types'
import { dewydCheckin } from './dewyd'
import { brandCollab } from './brandCollab'
import { busanMaster } from './busan'

/**
 * 模板清单。加新模板只需在这里追加，工作台自动出现标签页。
 * 后续迁移到 templates/*.json 时，这里改成读目录即可。
 *
 * 前两套走网页排版（Chromium 出 PDF），第三套走母版（客户原件填字后转 PDF）。
 */
export const templates: ContractDocument[] = [dewydCheckin, brandCollab, busanMaster]

export function findTemplate(id?: string): ContractDocument {
  return templates.find((t) => t.id === id) ?? templates[0]
}