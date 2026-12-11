"""按字段表把值填进 docx 母版，不动版式。

原理：母版里每个空位都是一串下划线。填值时吃掉与内容等宽的若干个下划线，
再把值写在原位，因此整行宽度基本不变，断行与分页也不会漂。

用法：
    python fill_docx.py <master.docx> <fields.json> <values.json> <out.docx>
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

import docx


def width(text: str) -> int:
    """半角算 1，全角算 2，用来估算占掉多少个下划线。"""
    total = 0
    for ch in text:
        total += 2 if unicodedata.east_asian_width(ch) in ("W", "F", "A") else 1
    return total


def squash(text: str) -> str:
    """去掉所有空白，供门店名之类的模糊匹配。"""
    return re.sub(r"\s+", "", text).replace("\u3000", "")


def span_replace(para, start: int, end: int, value: str) -> None:
    """把段落字符区间 [start, end) 换成 value，保留各 run 自己的格式。"""
    pos = 0
    placed = False
    for run in para.runs:
        text = run.text
        run_start, run_end = pos, pos + len(text)
        pos = run_end
        if run_end <= start or run_start >= end:
            continue
        local_start = max(0, start - run_start)
        local_end = min(len(text), end - run_start)
        if not placed:
            run.text = text[:local_start] + value + text[local_end:]
            placed = True
        else:
            run.text = text[:local_start] + text[local_end:]


def paragraphs_with(doc, anchor: str):
    return [p for p in doc.paragraphs if anchor in p.text]


def fill_group(para, anchor: str, group_index: int, value: str) -> bool:
    """在 anchor 之后的第 group_index 个下划线组里写入 value。

    同一段里常有换行分隔的多个空位（账号名/账号ID/粉丝数量挤在一段），
    所以必须从 anchor 的位置往后数，不能从段首数。
    """
    text = "".join(r.text for r in para.runs)
    at = text.find(anchor)
    if at < 0:
        return False
    cursor = at + len(anchor)
    groups = [g for g in re.finditer(r"_{2,}", text) if g.start() >= cursor]
    if group_index >= len(groups):
        return False
    g = groups[group_index]
    take = min(width(value), g.end() - g.start())
    span_replace(para, g.start(), g.start() + take, value)
    return True


def fill_date(para, value: str) -> bool:
    """把 2026年____月____日 这种空日期换成实日期。"""
    m = re.search(r"(\d{4})\s*年\s*_*\s*月\s*_*\s*日", "".join(r.text for r in para.runs))
    if not m:
        return False
    digits = re.sub(r"[^0-9]", "", value)
    if len(digits) == 8:
        text = f"{digits[:4]}年{int(digits[4:6])}月{int(digits[6:])}日"
    else:
        return False
    span_replace(para, m.start(), m.end(), text)
    return True


def main() -> int:
    master, fields_path, values_path, out = map(Path, sys.argv[1:5])
    spec = json.loads(fields_path.read_text(encoding="utf-8"))
    values = json.loads(values_path.read_text(encoding="utf-8"))
    doc = docx.Document(str(master))

    # 公章、手写签名一类的浮动图片一律剔除，生成件必须是空白的
    for p in doc.paragraphs:
        for run in list(p.runs):
            xml = run._element.xml
            if "<w:drawing" in xml or "<wp:anchor" in xml:
                run._element.getparent().remove(run._element)

    report = []
    for field in spec["fields"]:
        key = field["key"]
        value = str(values.get(key, "") or "").strip()
        if not value:
            report.append(f"- {key}: 空，跳过")
            continue
        rule = field.get("fill") or {}

        if rule.get("mode") == "checklist":
            hit = None
            want = squash(value)
            for p in doc.paragraphs:
                if not p.text.strip().startswith("□"):
                    continue
                name = squash(p.text.split("：")[0].replace("□", ""))
                if name == want or name.startswith(want) or want.startswith(name):
                    hit = p
                    break
            if hit:
                r = hit.runs[0]
                r.text = r.text.replace("□", "☑", 1)
                report.append(f"- {key}: 勾选「{value}」")
            else:
                report.append(f"- {key}: 没找到门店「{value}」")
            continue

        hits = paragraphs_with(doc, rule.get("anchor", ""))
        idx = int(rule.get("occurrence", 1)) - 1
        if idx >= len(hits):
            report.append(f"- {key}: 定位失败（{rule.get('anchor')} 只有 {len(hits)} 处）")
            continue
        para = hits[idx]

        ok = (
            fill_date(para, value)
            if rule.get("mode") == "date"
            else fill_group(para, rule.get("anchor", ""), int(rule.get("group", 0)), value)
        )
        report.append(f"- {key}: {'写入 ' + value if ok else '排版位不足，未写入'}")

    doc.save(str(out))
    print("已生成", out)
    print("\n".join(report))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())