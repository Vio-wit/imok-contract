# busan · 釜山商家体验团达人合作协议

母版路线的第一套。**母版 `master.docx` 不进仓库**，因为它带着客户真实的主体信息、公章与法人签名样本；本目录入库的只有填写规则。

## 文件

| 文件 | 是否入库 | 说明 |
| --- | --- | --- |
| `fields.json` | 是 | 12 个字段 + 每格怎么定位（锚点文字、第几处、第几个下划线组） |
| `master.docx` | 否 | 客户原件，本机放一份即可 |
| `local.json` | 否 | 如需覆盖门店名称等商业信息，放这里 |

## 生成一份

```bash
node packages/server/src/server.cjs         # 起服务，默认 5181
curl -X POST http://127.0.0.1:5181/api/docx \
  -H "Content-Type: application/json" \
  -d '{"templateId":"busan","values":{"artistName":"张三","store":"初豚爆炸（西面店）"}}' \
  -o out.pdf
```

响应头 `X-Master-Pages` 是页数，这份合同应恒为 `4`。

## 填写规则怎么读

```json
{ "key": "xhsId", "fill": { "anchor": "账号ID：", "occurrence": 1, "group": 0 } }
```

- `anchor`：拿含这段文字的段落定位，`occurrence` 是第几个这样的段落（从 1 起）。
- `group`：从 `anchor` 往后数第几个下划线组（从 0 起）。同一段里塞了好几行空位时，这个数字必须往后数，不能从段首数。
- `mode: "checklist"`：门店九选一，把 `□` 换成 `☑`。
- `mode: "date"`：把 `2026年____月____日` 换成实日期。

填值的机制不是「删掉下划线再写字」，而是「吃掉与内容等宽的若干个下划线」：全角字算 2、半角算 1。这样一行宽度基本不变，断行与分页就不会漂。

## 自检

```bash
python tools/fill_docx.py packages/masters/busan/master.docx \
  packages/masters/busan/fields.json values.json out.docx
powershell -NoProfile -File tools/docx2pdf.ps1 -In out.docx -Out out.pdf
```

再和原件转出的 PDF 逐页做像素比对。当前基线：4 页，差异只在填写区（第 1 页约 2.7%、第 2 页 0.2%、第 3 页 0.04%、第 4 页 1.1%，第 4 页的差异全部来自被删除的公章与签名）。

## 注意

- 生成件永远是空白签字区。公章与签名图在填充阶段就被剔除，不要「为了好看」再贴回去。
- 这份合同的页数是内容驱动的：填得特别长时第 4 页可能挤到第 3 页。真要固定 4 页，得在签字区前插分页控制，另说。
- 转换依赖本机 Word。Linux 部署需换 LibreOffice，届时中文断行会有 1–3% 的段落级偏差，页数通常仍是 4。