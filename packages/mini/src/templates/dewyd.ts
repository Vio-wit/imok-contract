import type { ContractDocument } from '../lib/types'

/**
 * DEWYD CLINIC 皮肤科体验团参与确认书（中韩双语，单页 A4）。
 *
 * 文案逐字取自原件文本层，不含改写。字段值（人名 / 医院 / 日期）由使用者在表单里填入。
 * 版式度量来自 imok-platform 的 ContractPaper.vue `.sheet--dewyd`：
 *   纸张 210×297mm，内边距 13mm 14mm 12mm，正文 8.5pt，行距 1.38。
 * 这组数字是跟原件逐项校准过的，改动前请先对照原件。
 */
export const dewydCheckin: ContractDocument = {
  id: 'dewyd-checkin',
  name: 'DEWYD 体验团确认书',
  summary: '中韩双语单页确认书，字段位置与条款文字按 DEWYD CLINIC 原件复刻。',
  layout: 'dewyd',
  fields: [
    {
      key: 'creatorName',
      ko: '크리에이터',
      zh: '达人姓名',
      type: 'text',
      required: true,
      placeholder: '예: 李佳',
    },
    {
      key: 'accountName',
      ko: '활동명',
      zh: '账号名称',
      type: 'text',
      required: true,
      placeholder: '예: jia_daily',
    },
    {
      key: 'contact',
      ko: '연락처·SNS',
      zh: '联系方式及 SNS',
      type: 'textarea',
      required: true,
      placeholder: '010-0000-0000\nwechat_id（微信号）',
    },
    {
      key: 'hospitalKo',
      ko: '병원',
      zh: '医院（韩文名）',
      type: 'text',
      required: true,
      placeholder: '예: ○○의원',
    },
    {
      key: 'hospitalZh',
      ko: '병원',
      zh: '医院（中文/英文名）',
      type: 'text',
      required: true,
      placeholder: '예: ○○CLINIC',
    },
    { key: 'visitDate', ko: '방문 일시', zh: '到院日期', type: 'date', required: true },
    { key: 'agreeDate', ko: '동의일', zh: '确认日期', type: 'date', required: true },
    {
      key: 'confirmDate',
      ko: '확인 날짜',
      zh: '确认日期（中文行，留空则同上）',
      type: 'date',
      // 留空则回退到 agreeDate，避免默认填成"今天"而与韩文行不一致
      defaultValue: '',
      required: false,
    },
    {
      key: 'items',
      ko: '협찬 시술',
      zh: '赞助项目',
      type: 'textarea',
      required: true,
      defaultValue:
        '예정 시술:\n시술 미정 시: Re:O2 1개 + 리쥬란 HB 2cc + 리쥬란 아이크림 1cc\n预计项目：Re:O2 1 次 + 丽珠兰 HB 2cc + 丽珠兰眼部 1cc\n项目未定时：到院当日经医疗咨询后与医院协商决定',
    },
    {
      key: 'platforms',
      ko: '플랫폼·제작물',
      zh: '平台及内容',
      type: 'textarea',
      defaultValue:
        '小红书 또는 抖音 중 사전 협의한 플랫폼에 체험 영상 1편 게시 + 캡션·썸네일 + 클린 영상 전달\n在小红书或抖音中事先协商的平台发布 1 条体验视频，并提供文案、封面及无水印视频',
    },
    {
      key: 'timing',
      ko: '기본 일정',
      zh: '默认时间',
      type: 'textarea',
      defaultValue:
        '시술 후 7일 이내 초안 전달 → 확인 후 게시, 원칙적으로 시술 후 21일 이내 최종 게시\n项目后 7 日内提交初稿 → 确认后发布，原则上在项目后 21 日内完成发布',
    },
    {
      key: 'retention',
      ko: '유지·재업로드',
      zh: '保留及转载',
      type: 'textarea',
      defaultValue:
        '게시물 90일 유지·링크/캡처 전달, 제공된 콘텐츠는 병원 공식 Instagram에 재업로드될 수 있으며 병원 홍보·광고 및 관련 제3자 제공·활용에 사용될 수 있음\n帖子保留 90 日并提交链接/截图；所提供的内容可转载至医院官方 Instagram，并可用于医院宣传、广告及向相关第三方提供或使用',
    },
  ],
  blocks: [
    { type: 'title', text: '피부과 시술 체험단 참여 확인서' },
    { type: 'subtitle', text: '皮肤科项目体验合作参与确认书' },
    {
      type: 'banner',
      ko: 'IMOK 이 운영하는 체험단입니다. 제휴 병원이 무상 시술을 제공하고, 크리에이터는 체험 영상을 제작·게시합니다.',
      zh: '本计划由 IMOK 运营。合作医院免费提供项目，达人制作并发布体验视频。',
    },
    { type: 'section', num: '1', ko: '참여 정보', zh: '参与信息' },
    {
      type: 'grid',
      rows: [
        [
          { labelKo: '크리에이터', labelZh: '达人姓名', value: '$creatorName' },
          { labelKo: '활동명', labelZh: '账号名称', value: '$accountName' },
        ],
        [
          { labelKo: '연락처·SNS', labelZh: '联系方式及 SNS', value: '$contact' },
          {
            labelKo: '병원·방문',
            labelZh: '医院及到院',
            value: '병원: $hospitalKo\n일시: $visitDate\n医院: $hospitalZh\n时间: $visitDate:zh',
          },
        ],
      ],
    },
    { type: 'section', num: '2', ko: '협찬 및 콘텐츠 내용', zh: '赞助及内容安排' },
    {
      type: 'grid',
      rows: [
        [{ labelKo: '협찬 시술', labelZh: '赞助项目', value: '$items' }],
        [{ labelKo: '플랫폼·제작물', labelZh: '平台及内容', value: '$platforms' }],
        [{ labelKo: '기본 일정', labelZh: '默认时间', value: '$timing' }],
        [{ labelKo: '유지·재업로드', labelZh: '保留及转载', value: '$retention' }],
      ],
    },
    { type: 'section', num: '3', ko: '참여 확인사항', zh: '参与确认事项' },
    {
      type: 'paragraphs',
      items: [
        {
          leadKo: '대행사·시술',
          ko: 'IMOK 은 섭외·일정·가이드·콘텐츠 확인을 담당하는 광고대행사이며 의료기관이 아닙니다. 시술이 미정이면 방문 당일 의료진 상담 후 병원과 협의하여 결정하고 별도 의료 동의서를 작성합니다.',
          leadZh: '代理方及项目',
          zh: 'IMOK 负责邀请、日程、指南及内容确认，是广告代理公司而非医疗机构。项目未定时，到院当日经医疗咨询后与医院协商决定，并另行签署医院知情同意书。',
        },
        {
          leadKo: '콘텐츠·재업로드',
          ko: '후기는 실제 경험을 바탕으로 작성하고 IMOK 의 콘텐츠 가이드 및 사실관계 확인 후 게시합니다. 얼굴·음성·영상 및 시술 정보가 포함된 콘텐츠는 선택된 SNS 와 병원 공식 Instagram 에 공개될 수 있으며, 병원 홍보·광고 및 관련 제 3 자 제공·활용에 사용될 수 있습니다.',
          leadZh: '内容及转载',
          zh: '内容应基于真实体验，并在确认 IMOK 内容指南及相关事实后发布。含有肖像、声音、视频及项目信息的内容可公开于所选 SNS 及医院官方 Instagram，并可用于医院宣传、广告及向相关第三方提供或使用。',
        },
        {
          leadKo: '일정·정보',
          ko: '이상반응·의료적 우려 시 촬영과 게시를 중단하고 일정을 조정합니다. IMOK 은 성명·연락처·SNS 계정을 체험단 운영에만 사용하고 종료 후 1 년간 보관합니다. 시술 후 단순 변심으로 미게시하는 경우 대체 게시 또는 협찬가 반환을 협의합니다.',
          leadZh: '日程及信息',
          zh: '如有不良反应或医疗顾虑，应暂停拍摄及发布并调整时间。IMOK 仅为本计划使用姓名、联系方式及 SNS 账号，并在结束后保存 1 年。接受项目后仅因个人改变决定而不发布时，协商替代发布或返还赞助价值。',
        },
      ],
    },
    { type: 'section', num: '4', ko: '크리에이터 서명', zh: '达人签署' },
    {
      type: 'statement',
      ko: '본인은 위 내용을 확인하고 본 체험단 프로그램 참여에 동의합니다.',
      zh: '本人已确认上述内容，并同意参加本体验合作计划。',
    },
    {
      type: 'sign',
      dateField: 'agreeDate',
      confirmField: 'confirmDate',
      nameField: 'creatorName',
    },
  ],
}

export const templates: ContractDocument[] = [dewydCheckin]