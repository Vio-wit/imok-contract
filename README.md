# imok-contract

IMOK 合同生成器。给团队内部用：选一套模板，填达人信息，生成单页 A4 的中韩双语 PDF。

不面向达人注册，不做电子签名，不做审批流。

## 快速开始

```powershell
pnpm install
pnpm dev:h5      # 浏览器预览，http://127.0.0.1:5180
pnpm dev:mp      # 编译小程序，产物在 packages/mini/dist/dev/mp-weixin
```

H5 下点「打印 / 存 PDF」，或按 `Ctrl+P`，直接出 A4。

小程序端要先用微信开发者工具「导入项目」，目录选 `packages/mini/dist/dev/mp-weixin`。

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
      pages/index/index.vue      工作台：左填表、右 A4 预览
      components/ContractSheet   纸张渲染（view + flex，小程序不支持 table）
      templates/dewyd.ts         DEWYD 确认书模板
      lib/types.ts               文档模型
      lib/format.ts              日期格式化、字段插值
  core/                          规划中：把 types / format / 模板抽成共享包
  server/                        规划中：Playwright 生成 PDF
templates/                       规划中：模板改为 JSON，改模板不发版
docs/                            来源、环境、上线准备
```

## 与 imok-platform 的关系

- 来源：`imok-platform` 仓库，分支 `feat/contract-dewyd-1to1`，提交 `3ab02b27`
- **模板以本仓库为准。** `imok-platform` 里那份是历史快照，不再新增模板。
- `imok-platform` 的 `apps/api/src/modules/contracts/`（45 个端点）与 `AgreementStudioPage.vue`（108.6KB）冻结，不再演进。

详见 [docs/00-来源与迁移.md](docs/00-来源与迁移.md)。

## 当前进度

- 已跑通：H5 工作台，填表 → 单页 A4 预览 → 打印/存 PDF
- 已对齐：纸张 210×297mm、内边距 13/14/12mm、正文 8.5pt、行距 1.38，与原件并排比对一致
- 未做：小程序端 PDF 导出（需服务端），模板 JSON 化，多语言扩展

## 数据与脱敏

本仓库公开。模板里的示例值、占位符全部为虚构（`李佳` / `SAMPLE CLINIC` / `010-0000-0000`），不含任何真实客户信息。真实的合同样例放在本地 `_preview/`，已在 `.gitignore` 中排除。

## 文档

- [docs/00-来源与迁移.md](docs/00-来源与迁移.md) — 从哪来、搬了什么、什么没搬
- [docs/01-开发环境与工具链.md](docs/01-开发环境与工具链.md) — 装什么、微信开发者工具怎么用、跑通顺序
- [docs/02-小程序上线准备清单.md](docs/02-小程序上线准备清单.md) — 要不要发布、认证、备案、服务器选型与费用