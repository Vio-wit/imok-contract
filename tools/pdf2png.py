"""把 PDF 的每一页竖着拼成一张 PNG，给网页当预览图。

用法：python pdf2png.py <in.pdf> <out.png> [scale]
scale 默认 2（约 144dpi，A4 宽 1191px）。
"""
import sys

import pypdfium2 as pdfium
from PIL import Image


def main() -> int:
    src, out = sys.argv[1], sys.argv[2]
    scale = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0

    doc = pdfium.PdfDocument(src)
    pages = [doc[i].render(scale=scale).to_pil() for i in range(len(doc))]
    if not pages:
        raise SystemExit("PDF 没有页面")

    gap = 16
    width = max(p.width for p in pages)
    height = sum(p.height for p in pages) + gap * (len(pages) - 1)
    canvas = Image.new("RGB", (width, height), "white")
    y = 0
    for page in pages:
        canvas.paste(page, (0, y))
        y += page.height + gap
    canvas.save(out)
    print(len(pages))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())