import type { ContractDocument } from '../lib/types'

/**
 * 通用品牌合作确认书（中韩双语，单页 A4）。
 *
 * 用于非医疗场景：服装店、零售门店、餐饮、美妆品牌等。
 * 与 dewyd 模板的区别是通篇不出现「병원 / 시술」等医疗措辞，
 * 改用「브랜드 / 제품·서비스」，机构名由 partnerKo / partnerZh 两个字段写入。
 *
 * 文案（横幅与第 3 节三段条款）以「模板文案」分组暴露在工作台上，
 * 使用者可以自行改写并定稿，改完存在本机，不必等开发发版；
 * 仓库里这套只是初稿，正式对外前请由你们团队自己确认措辞。
 */
export const brandCollab: ContractDocument = {
  id: 'brand-collab',
  name: '品牌合作确认书',
  summary: '通用版，适用服装、零售、餐饮等非医疗品牌。机构名与提供内容均可自由填写。',
  layout: 'default',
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
      key: 'partnerKo',
      ko: '브랜드',
      zh: '品牌（韩文名）',
      type: 'text',
      required: true,
      placeholder: '예: ○○스토어',
    },
    {
      key: 'partnerZh',
      ko: '브랜드',
      zh: '品牌（中文/英文名）',
      type: 'text',
      required: true,
      placeholder: '예: SAMPLE STORE',
    },
    { key: 'visitDate', ko: '방문 일시', zh: '到访日期', type: 'date', required: true },
    { key: 'agreeDate', ko: '동의일', zh: '确认日期', type: 'date', required: true },
    {
      key: 'confirmDate',
      ko: '확인 날짜',
      zh: '确认日期（中文行，留空则同上）',
      type: 'date',
      defaultValue: '',
      required: false,
    },
    {
      key: 'offering',
      ko: '제공 내역',
      zh: '提供内容',
      type: 'textarea',
      required: true,
      defaultValue:
        '제공 내역:\n의류 2착장 + 액세서리 1점 (반납 여부는 협의)\n제공 시점: 방문 당일 매장 수령\n提供内容：服装 2 套 + 配饰 1 件（是否归还另行协商）\n提供时间：到店当日门店领取',
    },
    {
      key: 'platforms',
      ko: '플랫폼·제작물',
      zh: '平台及内容',
      type: 'textarea',
      defaultValue:
        '小红书 또는 抖音 중 사전 협의한 플랫폼에 협업 콘텐츠 1편 게시 + 캡션·썸네일 + 클린 원본 전달\n在小红书或抖音中事先协商的平台发布 1 条合作内容，并提供文案、封面及无水印原片',
    },
    {
      key: 'timing',
      ko: '기본 일정',
      zh: '默认时间',
      type: 'textarea',
      defaultValue:
        '방문 후 7일 이내 초안 전달 → 확인 후 게시, 원칙적으로 방문 후 21일 이내 최종 게시\n到访后 7 日内提交初稿 → 确认后发布，原则上在到访后 21 日内完成发布',
    },
    {
      key: 'retention',
      ko: '유지·재업로드',
      zh: '保留及转载',
      type: 'textarea',
      defaultValue:
        '게시물 90일 유지·링크/캡처 전달, 제공된 콘텐츠는 브랜드 공식 채널에 재업로드될 수 있으며 브랜드 홍보·광고 및 관련 제3자 제공·활용에 사용될 수 있음\n帖子保留 90 日并提交链接/截图；所提供的内容可转载至品牌官方渠道，并可用于品牌宣传、广告及向相关第三方提供或使用',
    },

    /* ---- 模板文案：初稿供参考，正式对外前由你们自己改成定稿 ---- */
    {
      key: 'bannerKo',
      ko: '상단 문구',
      zh: '横幅（韩文）',
      type: 'textarea',
      group: '模板文案',
      defaultValue:
        'IMOK 이 운영하는 협업 프로그램입니다. 제휴 브랜드가 제품 또는 서비스를 제공하고, 크리에이터는 협업 콘텐츠를 제작·게시합니다.',
    },
    {
      key: 'bannerZh',
      ko: '상단 문구',
      zh: '横幅（中文）',
      type: 'textarea',
      group: '模板文案',
      defaultValue: '本计划由 IMOK 运营。合作品牌提供产品或服务，达人制作并发布合作内容。',
    },
    {
      key: 'p1Ko',
      ko: '제1조',
      zh: '条款 1（韩文）代理方',
      type: 'textarea',
      group: '模板文案',
      defaultValue:
        'IMOK 은 섭외·일정·가이드·콘텐츠 확인을 담당하는 광고대행사이며 브랜드 또는 판매자가 아닙니다. 제공 제품·서비스의 사양·교환·반품은 브랜드 정책에 따릅니다.',
    },
    {
      key: 'p1Zh',
      ko: '제1조',
      zh: '条款 1（中文）代理方',
      type: 'textarea',
      group: '模板文案',
      defaultValue:
        'IMOK 负责邀请、日程、指南及内容确认，是广告代理公司而非品牌方或销售方。所提供产品或服务的规格、换货、退货依品牌政策处理。',
    },
    {
      key: 'p2Ko',
      ko: '제2조',
      zh: '条款 2（韩文）内容转载',
      type: 'textarea',
      group: '模板文案',
      defaultValue:
        '후기는 실제 경험을 바탕으로 작성하고 IMOK 의 콘텐츠 가이드 및 사실관계 확인 후 게시합니다. 얼굴·음성·영상 및 제품 정보가 포함된 콘텐츠는 선택된 SNS 와 브랜드 공식 채널에 공개될 수 있으며, 브랜드 홍보·광고 및 관련 제 3 자 제공·활용에 사용될 수 있습니다.',
    },
    {
      key: 'p2Zh',
      ko: '제2조',
      zh: '条款 2（中文）内容转载',
      type: 'textarea',
      group: '模板文案',
      defaultValue:
        '内容应基于真实体验，并在确认 IMOK 内容指南及相关事实后发布。含有肖像、声音、视频及产品信息的内容可公开于所选 SNS 及品牌官方渠道，并可用于品牌宣传、广告及向相关第三方提供或使用。',
    },
    {
      key: 'p3Ko',
      ko: '제3조',
      zh: '条款 3（韩文）日程信息',
      type: 'textarea',
      group: '模板文案',
      defaultValue:
        '촬영·게시가 어려운 사유가 발생하면 일정을 조정합니다. IMOK 은 성명·연락처·SNS 계정을 협업 운영에만 사용하고 종료 후 1 년간 보관합니다. 제공물 수령 후 단순 변심으로 미게시하는 경우 대체 게시 또는 제공물 반환을 협의합니다.',
    },
    {
      key: 'p3Zh',
      ko: '제3조',
      zh: '条款 3（中文）日程信息',
      type: 'textarea',
      group: '模板文案',
      defaultValue:
        '如出现无法拍摄或发布的情况，应调整时间。IMOK 仅为本次合作使用姓名、联系方式及 SNS 账号，并在结束后保存 1 年。领取提供物后仅因个人改变决定而不发布时，协商替代发布或返还所提供物品。',
    },
  ],
  blocks: [
    { type: 'title', text: '브랜드 협업 참여 확인서' },
    { type: 'subtitle', text: '品牌合作参与确认书' },
    {
      type: 'banner',
      ko: '$bannerKo',
      zh: '$bannerZh',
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
            labelKo: '브랜드·방문',
            labelZh: '品牌及到访',
            value: '브랜드: $partnerKo\n일시: $visitDate\n品牌: $partnerZh\n时间: $visitDate:zh',
          },
        ],
      ],
    },
    { type: 'section', num: '2', ko: '협업 내용', zh: '合作内容' },
    {
      type: 'grid',
      rows: [
        [{ labelKo: '제공 내역', labelZh: '提供内容', value: '$offering' }],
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
          leadKo: '대행사·제공물',
          ko: '$p1Ko',
          leadZh: '代理方及提供物',
          zh: '$p1Zh',
        },
        {
          leadKo: '콘텐츠·재업로드',
          ko: '$p2Ko',
          leadZh: '内容及转载',
          zh: '$p2Zh',
        },
        {
          leadKo: '일정·정보',
          ko: '$p3Ko',
          leadZh: '日程及信息',
          zh: '$p3Zh',
        },
      ],
    },
    { type: 'section', num: '4', ko: '크리에이터 서명', zh: '达人签署' },
    {
      type: 'statement',
      ko: '본인은 위 내용을 확인하고 본 협업 프로그램 참여에 동의합니다.',
      zh: '本人已确认上述内容，并同意参加本合作计划。',
    },
    {
      type: 'sign',
      dateField: 'agreeDate',
      confirmField: 'confirmDate',
      nameField: 'creatorName',
    },
  ],
}