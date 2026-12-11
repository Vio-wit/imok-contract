import type { ContractDocument } from '../lib/types'

/**
 * 釜山商家体验团达人合作协议。
 *
 * 这套不走网页排版：正式件由客户原件（packages/masters/busan/master.docx）
 * 填字后转 PDF，网页这里只提供表单和一张服务端渲染的预览图。
 * 字段与 packages/masters/busan/fields.json 一一对应，改那边记得同步这里。
 */
export const busanMaster: ContractDocument = {
  id: 'busan',
  name: '釜山体验团',
  master: 'busan',
  summary: '4 页 A4，纯中文。填完点「刷新预览」看真实版式，点「下载 PDF」拿正式件。',
  fields: [
    {
      key: 'artistName',
      ko: '',
      zh: '达人姓名',
      type: 'text',
      placeholder: '与手写签名一致',
      required: true,
    },
    { key: 'phone', ko: '', zh: '联系电话', type: 'text', required: true },
    { key: 'xhsName', ko: '', zh: '小红书账号名', type: 'text', required: true },
    { key: 'xhsId', ko: '', zh: '小红书账号 ID', type: 'text' },
    { key: 'fans', ko: '', zh: '粉丝数量', type: 'text', placeholder: '如 1.2万' },
    { key: 'dianpingName', ko: '', zh: '大众点评账号名', type: 'text' },
    {
      key: 'store',
      ko: '',
      zh: '体验门店',
      type: 'select',
      required: true,
      options: [
        '初豚爆炸（西面店）',
        '广安里 Anytime NYC 大排档',
        '釜山胡同排骨店',
        'Ohmysunglass 展厅',
        '凡一烤鸡',
        '海云台 HappyBottle',
        '广安里蟹房食堂',
        '德州两只炸鸡 Marine City 店',
        '釜山二妓台烤鱼店',
      ],
    },
    { key: 'valueKrw', ko: '', zh: '权益价值（韩元）', type: 'text', placeholder: '如 80000' },
    { key: 'valueCny', ko: '', zh: '折合人民币', type: 'text', placeholder: '如 428' },
    { key: 'experienceDate', ko: '', zh: '体验日期', type: 'date', required: true },
    { key: 'dateA', ko: '', zh: '甲方签署日期', type: 'date' },
    { key: 'dateB', ko: '', zh: '乙方签署日期', type: 'date' },
  ],
  blocks: [],
}