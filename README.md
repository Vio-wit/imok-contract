# imok-contract

IMOK 合同生成器。给团队内部用：选一套模板，填达人信息，生成单页 A4 的中韩双语 PDF。

不面向达人注册，不做电子签名，不做审批流。

## 快速开始

开两个终端：

```powershell
pnpm install

# 终端 1：工作台
pnpm dev:h5      # http://127.0.0.1:5180

# 终端 2：PDF 服务
pnpm dev:pdf     # http://127.0.0.1:5181
```

打开 5180，填表，点「下载 PDF」即为服务端渲染产物（不是浏览器打印）。

小程序：

```powershell
pnpm dev:mp      # 产物在 packages/mini/dist/dev/mp-weixin
```

用微信开发者工具「导入项目」，目录选 `dist/dev/mp-weixin`，并在详情里勾选「不校验合法域名」才能访问本地 PDF 服务。

## PDF 怎么生成

服务端不重复实现版式。它让 Chromium 打开工作台的纯净纸张态（`/?print=1&d=<json>`），再执行 `page.pdf()`。

```
填表 → POST /api/pdf { values }
     → Chromium 打开 /?print=1&d=...
     → 同一份 CSS 排版
     → page.pdf() 返回 buffer
     → 响应头 X-Sheet-Pages 报页数（1.00 = 单页）
```

好处：改版式只改 `ContractSheet.vue` 一处，网页预览、打印、服务端 PDF 三者永远一致。

依赖本机已装的 Chromium（`playwright-core` 不自带浏览器），路径可用 `CHROME_PATH` 覆盖。

## 第二条路：母版（正式件走这条）

客户给一份现成的 Word，我们不改它的版式，只在原件的空位里填字，再交给本机 Word 转 PDF。产物等于「原件 + 字」，所以版式不需要证明。

```
填表 → POST /api/docx { templateId, values }
     → tools/fill_docx.py 按 fields.json 定位并填值
     → tools/docx2pdf.ps1（Word COM）转 PDF
     → 响应头 X-Master-Pages 报页数
```

两条路分工：Chromium 那条出的是可直接在网页/小程序里看的预览；母版这条出的是发给达人的正式件。

母版本身（`packages/masters/*/master.docx`）含客户主体信息与印章样本，**不进仓库**，只在本机放置；入库的只有字段表 `fields.json` 与说明。见 [docs/08-母版模板接入.md](docs/08-母版模板接入.md)。

## 为什么单独一个仓库

从 `imok-platform` 拆出来，不继续放在里面。三个理由：

| 原因 | 具体冲突 |
|---|---|
| 技术栈不同 | 主站是 Nuxt SSR；这里是 uni-app（编译到 WXSS）+ Node PDF 服务 |
| 发布节奏不同 | 主站随时部署；小程序每次要过微信审核，1–7 天 |
| 权限模型不同 | 主站 Keycloak + 组织 + Postgres；小程序是微信 openid + 手机号 |

另外 `imok-platform` 已有 10 个 worktree，继续往里加东西只会让以后的拆分更贵。

## 仓库结构

```
packages/
  mini/
    src/
      pages/index/index.vue      工作台：模板切换、左填表、右 A4 预览
      components/ContractSheet   纸张渲染（view + flex，小程序不支持 table）
      templates/index.ts         模板注册表：templates 数组 + findTemplate()
      templates/dewyd.ts         DEWYD 皮肤科体验团确认书（1:1 复刻）
      templates/brandCollab.ts   品牌合作确认书（通用，服装/零售/餐饮等）
      lib/types.ts               文档模型
      lib/format.ts              日期格式化、字段插值
  server/
    src/server.cjs               PDF 服务：Chromium 渲染同一份 CSS 后 page.pdf()
  core/                          规划中：把 types / format / 模板抽成共享包
templates/                       规划中：模板改为 JSON，改模板不发版
docs/                            来源、环境、上线准备
```

## 模板

当前两套，工作台顶部标签切换：

| id | 名称 | 适用场景 | 版式 |
| --- | --- | --- | --- |
| `dewyd-checkin` | DEWYD 体验团确认书 | 韩国皮肤科/医美机构 × 中国达人 | `dewyd`，8.5pt / 行距 1.38 / 内边距 13·14·12mm，与原件 1:1 |
| `brand-collab` | 品牌合作确认书 | 服装、零售、餐饮等非医疗机构 | `default`，同样的 A4 骨架，通篇用「品牌 / 合作」代替「医院 / 项目」 |
| `busan` | 釜山体验团合作协议 | 韩国釜山商家体验团 × 达人 | **母版**：客户原件填字后转 PDF，4 页 A4，网页只出表单 + 预览图 |

**两套是独立模板，不是同一套加开关。** DEWYD 那套的「병원 / 시술」贯穿标题、条款、签署栏，做成参数会把 1:1 版式改坏；跨行业另起一套更干净，也避免改医疗版时误伤已签署过的样式。

新增一套模板只需三步，不碰渲染层：

1. 在 `packages/mini/src/templates/` 下新建 `xxx.ts`，导出 `ContractDocument`（`id` / `name` / `summary` / `layout` / `fields` / `blocks`）
2. 在 `templates/index.ts` 的 `templates` 数组里加进去
3. 跑 `pnpm dev:h5` 看版式；`layout` 决定用哪套字号与间距 preset

工作台里模板切到别的会清空已填内容重新初始化，不会把 A 模板的值带进 B 模板。

**文案谁定稿。** `brand-collab` 的横幅和第三节三段条款不是写死在代码里，而是 8 个普通字段（韩文、中文各一条），在工作台底部「模板文案」分组里展开即可改。改完自动存进本机 storage，下次打开还在；「恢复默认文案」一键还原。仓库里那套只是初稿，正式对外前由使用方自己改定稿，不需要开发发版。

服务端渲染 PDF 时不读本机文案，只接受请求里带的字段值，所以同一台机器上多人共用也不会串味。

## 与 imok-platform 的关系

- 来源：`imok-platform` 仓库，分支 `feat/contract-dewyd-1to1`，提交 `3ab02b27`
- **模板以本仓库为准。** `imok-platform` 里那份是历史快照，不再新增模板。
- `imok-platform` 的 `apps/api/src/modules/contracts/`（45 个端点）与 `AgreementStudioPage.vue`（108.6KB）冻结，不再演进。

详见 [docs/00-来源与迁移.md](docs/00-来源与迁移.md)。

## 当前进度

- 已跑通：H5 工作台，模板切换 → 填表 → 单页 A4 预览 → 「下载 PDF」服务端生成并下载
- 已跑通：两套模板（DEWYD 1:1 / 通用品牌合作）各自出单页 PDF，服务端按 `templateId` 选模板
- 已跑通：小程序端在微信开发者工具里启动、切换模板、填表、下载 PDF（`uni.request` + `writeFile` + `openDocument` 全链路实测通过，PDF 1 页）
- 已修：小程序重复下载报 `EBUSY`（文件名固定被阅读器锁住），改为 `<模板id>-<时间戳>.pdf`
- 已修：未填值时表格里残留「병원: / 일시:」空标签，改为整格显示 `—`
- 已对齐：纸张 210×297mm、内边距 13/14/12mm、正文 8.5pt、行距 1.38，与原件并排比对一致
- 实测：服务端产物 1 页、文字可提取（矢量，非位图）、`X-Sheet-Pages: 1.00`
- 已跑通：母版路线（`POST /api/docx`）用客户原件出 4 页 PDF，逐页像素差只在填写区，页数与原件一致
- 待校对：`brand-collab` 的韩文条款按医疗版句式改写而来，未经母语者过目
- 未做：模板 JSON 化、模板版本快照、多语言扩展

## 数据与脱敏

本仓库公开。模板里的示例值、占位符全部为虚构（`李佳` / `SAMPLE CLINIC` / `010-0000-0000`），不含任何真实客户信息。真实的合同样例放在本地 `_preview/`，已在 `.gitignore` 中排除。

## 文档

- [docs/00-来源与迁移.md](docs/00-来源与迁移.md) — 从哪来、搬了什么、什么没搬
- [docs/01-开发环境与工具链.md](docs/01-开发环境与工具链.md) — 装什么、微信开发者工具怎么用、跑通顺序
- [docs/02-小程序上线准备清单.md](docs/02-小程序上线准备清单.md) — 要不要发布、认证、备案、服务器选型与费用
- [docs/03-技术架构.md](docs/03-技术架构.md) — 分层、PDF 链路、平台差异、已知技术债
- [docs/04-团队试用部署.md](docs/04-团队试用部署.md) — 让团队 5 人在手机上用起来（0 元路线）
- [docs/05-进度与探索记录.md](docs/05-进度与探索记录.md) — 状态、决策、踩坑、技术债、成本对比
- [docs/06-模板接入流程.md](docs/06-模板接入流程.md) — 拿一份新确认书，怎么变成一套模板
- [docs/07-釜山合同复刻方案.md](docs/07-釜山合同复刻方案.md) — 一比一复刻的实测基线、两条路线对比与进度
- [docs/08-母版模板接入.md](docs/08-母版模板接入.md) — 母版路线：新 Word 模板怎么标空位、怎么自检
- [docs/09-小程序联调.md](docs/09-小程序联调.md) — 模拟器怎么用 CDP 直连调试、实测耗时、已修问题
- [docs/10-阶段汇报.md](docs/10-阶段汇报.md) — 这一阶段交付了什么、实测数据、还差什么、下一步