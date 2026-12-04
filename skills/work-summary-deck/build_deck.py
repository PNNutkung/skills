#!/usr/bin/env python3
"""Build a work-summary deck from a checked spec (see spec.mjs and example-spec.json).

  python3 -I build_deck.py --spec <spec.json> --out <deck.pptx> [--template <team.pptx>] [--layout <name>]

With --template the deck keeps the template's masters, layouts, theme and fonts: every slide of the
template is dropped from the copy and the new slides use one of its layouts. The template file
itself is only read. Without --template a blank 16:9 deck is used.
Prints one JSON line: {"ok": true, "out": ..., "slides": N, "layout": ...}. Exit 0 ok, 1 failure, 2 usage.
Needs python-pptx (pip install python-pptx).
"""
import argparse
import json
import os
import sys

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt

NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
BLACK = RGBColor(0, 0, 0)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
DEFAULT_STYLE = {"muted": "585856", "rule": "D9D9D9", "accent": "0DB14B", "accentText": "0A8A3B",
                 "boxBefore": "F2F2F2", "boxAfter": "E7F7EE", "arrow": "A2A2A0"}
HEADERS = {
    "metrics": ["Metric", "Before", "After", "Notes"],
    "tickets": ["Ticket", "What we did", "Benefit"],
    "next": ["Ticket", "Item", "Status"],
}
TITLE_TYPE = 1  # PP_PLACEHOLDER.TITLE
CENTER_TITLE_TYPE = 3


class BuildError(Exception):
    pass


def rgb(hexstr):
    return RGBColor.from_string(hexstr)


def pick_layout(prs, name):
    if name:
        for layout in prs.slide_layouts:
            if layout.name == name:
                return layout
        raise BuildError(f"layout {name!r} is not in the template; layouts: {[l.name for l in prs.slide_layouts]}")
    with_title = [l for l in prs.slide_layouts
                  if any(ph.placeholder_format.type in (TITLE_TYPE,) for ph in l.placeholders)]
    for layout in with_title:  # a content layout first, then title-only, then any layout with a title
        if "content" in layout.name.lower():
            return layout
    for layout in with_title:
        if "title only" in layout.name.lower():
            return layout
    if with_title:
        return with_title[0]
    raise BuildError("the template has no layout with a title placeholder; pass --layout")


def drop_all_slides(prs):
    ids = prs.slides._sldIdLst
    for sld_id in list(ids):
        prs.part.drop_rel(sld_id.rId)
        ids.remove(sld_id)


class Deck:
    def __init__(self, prs, layout, style, own_geometry=False):
        self.prs, self.layout, self.style = prs, layout, style
        self.w, self.h = prs.slide_width, prs.slide_height
        # A blank deck's layouts are drawn for 4:3; place the title ourselves there. A template keeps its own title box.
        self.title_box = (int(self.w * 0.04), int(self.h * 0.04), int(self.w * 0.92), int(self.h * 0.13)) if own_geometry else None
        title = None if own_geometry else next((ph for ph in layout.placeholders if ph.placeholder_format.type in (TITLE_TYPE, CENTER_TITLE_TYPE)), None)
        if title is not None and title.width:
            self.left, self.width = title.left, title.width
            self.top = title.top + title.height + int(self.h * 0.02)
        else:
            self.left, self.width, self.top = int(self.w * 0.04), int(self.w * 0.92), int(self.h * 0.19)
        self.bottom = int(self.h * 0.92)  # keep clear of the template's footer band
        self.warnings = []

    # ---------- primitives ----------
    def slide(self, title):
        s = self.prs.slides.add_slide(self.layout)
        has_title = False
        for ph in list(s.placeholders):
            if ph.placeholder_format.type in (TITLE_TYPE, CENTER_TITLE_TYPE) and not has_title:
                ph.text_frame.text = title
                if self.title_box:
                    ph.left, ph.top, ph.width, ph.height = (Emu(v) for v in self.title_box)
                    ph.text_frame.paragraphs[0].alignment = PP_ALIGN.LEFT
                    ph.text_frame.paragraphs[0].runs[0].font.size = Pt(28)
                has_title = True
            else:
                ph._element.getparent().remove(ph._element)
        if not has_title:
            self.text(s, self.left, int(self.h * 0.04), self.width, int(self.h * 0.12), title, 28)
        return s

    def text(self, s, x, y, w, h, value, size, bold=False, color=None, align=PP_ALIGN.LEFT, name=None):
        tb = s.shapes.add_textbox(Emu(x), Emu(y), Emu(w), Emu(h))
        if name:
            tb.name = name
        tf = tb.text_frame
        tf.word_wrap = True
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        for side in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
            setattr(tf, side, 0)
        p = tf.paragraphs[0]
        p.alignment = align
        r = p.add_run()
        r.text = value
        r.font.size, r.font.bold = Pt(size), bold
        r.font.color.rgb = color or rgb(self.style["muted"])
        return tb

    def note(self, s, value, top):
        if value:
            self.text(s, self.left, top, self.width, int(self.h * 0.07), value, 11, name="Note")

    def _border(self, cell, side, color):
        tc_pr = cell._tc.get_or_add_tcPr()
        for old in tc_pr.findall(f"{{{NS}}}{side}"):
            tc_pr.remove(old)
        ln = etree.SubElement(tc_pr, f"{{{NS}}}{side}")
        ln.set("w", "9525" if color else "0")
        if color:
            fill = etree.SubElement(ln, f"{{{NS}}}solidFill")
            etree.SubElement(fill, f"{{{NS}}}srgbClr").set("val", color)
        else:
            etree.SubElement(ln, f"{{{NS}}}noFill")

    def _cell(self, cell, value, size, bold, color, align, header):
        cell.margin_top = cell.margin_bottom = Emu(36000)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        cell.text_frame.word_wrap = True
        p = cell.text_frame.paragraphs[0]
        p.alignment = align
        r = p.add_run()
        r.text = value
        r.font.size, r.font.bold, r.font.color.rgb = Pt(size), bold, color
        cell.fill.background()
        for side in ("lnL", "lnR", "lnT"):
            self._border(cell, side, None)
        self._border(cell, "lnB", self.style["muted"] if header else self.style["rule"])
        tc_pr = cell._tc.get_or_add_tcPr()  # schema order: lines first, then the fill
        order = ["lnL", "lnR", "lnT", "lnB", "noFill", "solidFill"]
        kids = sorted(tc_pr, key=lambda e: order.index(etree.QName(e).localname) if etree.QName(e).localname in order else 99)
        for k in kids:
            tc_pr.remove(k)
        for k in kids:
            tc_pr.append(k)

    def table(self, s, headers, rows, shares, aligns=None, max_row=None, bottom=None):
        """rows: list of lists of strings. shares: column width shares. Returns the table's bottom y."""
        head_h = int(self.h * 0.056)
        room = (bottom or self.bottom) - self.top - head_h
        row_h = min(max_row or int(self.h * 0.15), max(int(self.h * 0.07), room // max(len(rows), 1)))
        frame = s.shapes.add_table(len(rows) + 1, len(headers), Emu(self.left), Emu(self.top),
                                   Emu(self.width), Emu(head_h + row_h * len(rows)))
        frame.name = "Summary table"
        tbl = frame.table
        tbl_pr = tbl._tbl.tblPr
        for style_id in tbl_pr.findall(f"{{{NS}}}tableStyleId"):
            tbl_pr.remove(style_id)
        tbl_pr.set("firstRow", "1")
        tbl_pr.set("bandRow", "0")
        total = sum(shares)
        widths = [int(self.width * sh / total) for sh in shares]
        widths[-1] = self.width - sum(widths[:-1])
        for i, w in enumerate(widths):
            tbl.columns[i].width = Emu(w)
        aligns = aligns or [PP_ALIGN.LEFT] * len(headers)
        tbl.rows[0].height = Emu(head_h)
        for j, h in enumerate(headers):
            self._cell(tbl.cell(0, j), h, 14, True, rgb(self.style["muted"]), aligns[j], True)
        for i, row in enumerate(rows, 1):
            tbl.rows[i].height = Emu(row_h)
            for j, v in enumerate(row):
                self._cell(tbl.cell(i, j), v, 12, j == 0, BLACK, aligns[j], False)
        return self.top + head_h + row_h * len(rows)

    def box(self, s, x, y, w, h, fill, line, title, body=None, color=BLACK, shape=MSO_SHAPE.ROUNDED_RECTANGLE,
            tsize=14, bsize=11, align=PP_ALIGN.LEFT, round_=0.08):
        sh = s.shapes.add_shape(shape, Emu(x), Emu(y), Emu(w), Emu(h))
        sh.fill.solid()
        sh.fill.fore_color.rgb = rgb(fill)
        if line:
            sh.line.color.rgb = rgb(line)
            sh.line.width = Pt(1.25)
        else:
            sh.line.fill.background()
        sh.shadow.inherit = False
        if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
            sh.adjustments[0] = round_
        tf = sh.text_frame
        tf.word_wrap = True
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf.margin_left = tf.margin_right = Emu(110000)
        tf.margin_top = tf.margin_bottom = Emu(50000)
        p = tf.paragraphs[0]
        p.alignment = align
        r = p.add_run()
        r.text = title
        r.font.size, r.font.bold, r.font.color.rgb = Pt(tsize), True, color
        if body:
            p2 = tf.add_paragraph()
            p2.alignment = align
            r2 = p2.add_run()
            r2.text = body
            r2.font.size, r2.font.color.rgb = Pt(bsize), color
        return sh

    # ---------- slide kinds ----------
    def metrics(self, spec):
        s = self.slide(spec["title"])
        rows = [[r["metric"], r["before"], r["after"], r.get("note") or r["source"]] for r in spec["rows"]]
        c = PP_ALIGN.CENTER
        end = self.table(s, spec.get("columns") or HEADERS["metrics"], rows, [31, 14.5, 14.5, 40],
                         [PP_ALIGN.LEFT, c, c, PP_ALIGN.LEFT], max_row=int(self.h * 0.1))
        self.note(s, spec.get("note"), end + int(self.h * 0.03))

    def tickets(self, spec):
        s = self.slide(spec["title"])
        rows = [[r["ticket"], r["what"], r["benefit"]] for r in spec["rows"]]
        end = self.table(s, spec.get("columns") or HEADERS["tickets"], rows, [12, 41, 47])
        self.note(s, spec.get("note"), end + int(self.h * 0.03))

    def next(self, spec):
        s = self.slide(spec["title"])
        rows = [[r["ticket"], r["item"], r["status"]] for r in spec["rows"]]
        end = self.table(s, spec.get("columns") or HEADERS["next"], rows, [12, 63, 25], max_row=int(self.h * 0.1))
        self.note(s, spec.get("note"), end + int(self.h * 0.03))

    @staticmethod
    def text_height(paras, width):
        """Estimated EMU height of paragraphs at width (average glyph about 0.5 em, line 1.2 em)."""
        total_pt = 0.0
        for value, size, _bold, _color, before in paras:
            per_line = max(1, int((width / 12700) / (size * 0.5)))
            lines = max(1, -(-len(value) // per_line))
            total_pt += before + lines * size * 1.2
        return int(total_pt * 12700)

    def paragraphs(self, s, x, y, w, h, paras, name=None):
        """paras: list of (text, size, bold, color, space_before_pt). One textbox, top-anchored."""
        tb = s.shapes.add_textbox(Emu(x), Emu(y), Emu(w), Emu(h))
        if name:
            tb.name = name
        tf = tb.text_frame
        tf.word_wrap = True
        tf.vertical_anchor = MSO_ANCHOR.TOP
        for side in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
            setattr(tf, side, 0)
        for i, (value, size, bold, color, before) in enumerate(paras):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.space_before = Pt(before)
            r = p.add_run()
            r.text = value
            r.font.size, r.font.bold, r.font.color.rgb = Pt(size), bold, color
        return tb

    def categories(self, spec):
        """One card a category: name, what we did (bullets), the result, then status and tickets."""
        st = self.style
        s = self.slide(spec["title"])
        items = spec["items"]
        n = len(items)
        gap = int(self.width * 0.02)
        cw = (self.width - gap * (n - 1)) // n
        note_h = int(self.h * 0.08) if spec.get("note") else 0
        ch = self.bottom - self.top - note_h
        pad = int(self.w * 0.012)
        result_h = int(self.h * 0.15)
        foot_h = int(self.h * 0.075)
        for i, it in enumerate(items):
            x = self.left + i * (cw + gap)
            card = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Emu(x), Emu(self.top), Emu(cw), Emu(ch))
            card.name = f"Category card {i + 1}"
            card.adjustments[0] = 0.04
            card.fill.solid()
            card.fill.fore_color.rgb = rgb(st["boxBefore"])
            card.line.fill.background()
            card.shadow.inherit = False
            bar = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Emu(x), Emu(self.top), Emu(cw), Emu(int(self.h * 0.008)))
            bar.fill.solid()
            bar.fill.fore_color.rgb = rgb(st["accent"])
            bar.line.fill.background()
            inner = cw - 2 * pad
            body_top = self.top + pad + int(self.h * 0.01)
            body_h = ch - result_h - foot_h - 2 * pad
            impacts = it.get("impact") or []
            ip = [("Measured", 11, True, rgb(st["muted"]), 0)]
            for m in impacts:
                ip += [(m["value"], 22, True, rgb(st["accentText"]), 4), (m["label"], 11, False, BLACK, 0)]
            ip += [(it["result"], 12, False, BLACK, 6)]
            box_h = max(result_h, self.text_height(ip, inner - pad * 2) + pad * 2) if impacts else result_h
            ry = self.top + ch - foot_h - box_h - pad // 2
            if impacts:  # measured change first, in big type; the result line under it
                bg = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Emu(x + pad), Emu(ry), Emu(inner), Emu(box_h))
                bg.name = f"Category impact {i + 1}"
                bg.adjustments[0] = 0.08
                bg.fill.solid()
                bg.fill.fore_color.rgb = rgb(st["boxAfter"])
                bg.line.fill.background()
                bg.shadow.inherit = False
                self.paragraphs(s, x + pad * 2, ry + pad // 2, inner - pad * 2, box_h - pad, ip, name=f"Category impact text {i + 1}")
            else:
                self.box(s, x + pad, ry, inner, box_h, st["boxAfter"], None, "Result", it["result"],
                         tsize=11, bsize=12, round_=0.12)
            body_h = ry - body_top - pad // 2
            paras = [(it["name"], 16, True, BLACK, 0), ("What we did", 11, True, rgb(st["muted"]), 8)]
            paras += [("•  " + d, 12, False, BLACK, 4) for d in it["did"]]
            self.paragraphs(s, x + pad, body_top, inner, body_h, paras, name=f"Category body {i + 1}")
            need = self.text_height(paras, inner)
            if need > body_h:
                self.warnings.append(f"{spec['title']!r} card {i + 1} ({it['name']}): the text needs about {need * 100 // max(body_h, 1)}% of its room; cut a bullet or shorten the words")
            foot = [(it["tickets"], 10, False, rgb(st["muted"]), 0)]
            if it.get("status"):
                foot.insert(0, (it["status"], 10, True, rgb(st["accentText"]), 0))
            self.paragraphs(s, x + pad, self.top + ch - foot_h, inner, foot_h - pad // 2, foot, name=f"Category footer {i + 1}")
        self.note(s, spec.get("note"), self.top + ch + int(self.h * 0.015))

    def flow(self, spec):
        st = self.style
        s = self.slide(spec["title"])
        steps = spec["steps"]
        has_total = bool(spec.get("total"))
        label_w = int(self.width * 0.075)
        gap = int(self.width * 0.033)
        n = len(steps)
        bw = (self.width - label_w - gap * (n - 1)) // n
        xs = [self.left + label_w + i * (bw + gap) for i in range(n)]
        span = (self.bottom - self.top) - (int(self.h * 0.21) if has_total else int(self.h * 0.09))
        badge_h = int(self.h * 0.067)
        box_h = (span - badge_h - int(self.h * 0.03)) // 2
        y_before = self.top
        y_badge = y_before + box_h + int(self.h * 0.015)
        y_after = y_badge + badge_h + int(self.h * 0.015)
        labels = spec.get("lanes") or ["Before", "After"]
        for y, lab, color in ((y_before, labels[0], rgb(st["muted"])), (y_after, labels[1], rgb(st["accentText"]))):
            self.text(s, self.left, y, label_w - int(gap * 0.3), box_h, lab, 16, True, color)
        for i, step in enumerate(steps):
            self.box(s, xs[i], y_before, bw, box_h, st["boxBefore"], st["muted"], step["before"]["title"], step["before"].get("body"))
            self.box(s, xs[i], y_after, bw, box_h, st["boxAfter"], st["accent"], step["after"]["title"], step["after"].get("body"))
            saving = step["saving"].split("\n", 1)
            self.box(s, xs[i] + int(bw * 0.08), y_badge, int(bw * 0.84), badge_h, st["accent"], None, saving[0],
                     saving[1] if len(saving) > 1 else None, WHITE, tsize=12, bsize=10, align=PP_ALIGN.CENTER, round_=0.5)
            if i < n - 1:
                for y in (y_before, y_after):
                    a = s.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Emu(xs[i] + bw + int(gap * 0.15)), Emu(y + box_h // 2 - int(self.h * 0.015)),
                                           Emu(int(gap * 0.7)), Emu(int(self.h * 0.03)))
                    a.fill.solid()
                    a.fill.fore_color.rgb = rgb(st["arrow"])
                    a.line.fill.background()
        y = y_after + box_h + int(self.h * 0.02)
        if has_total:
            t = spec["total"]
            bar_h = int(self.h * 0.044)
            self.text(s, self.left, y, self.width, bar_h, t["label"], 12, True)
            full = self.width - label_w - int(self.width * 0.03)
            after_w = max(int(full * t["afterValue"] / t["beforeValue"]), int(full * 0.06))
            for k, (yy, value, lab, fill) in enumerate(((y + bar_h, t["before"], labels[0], st["muted"]),
                                                        (y + bar_h * 2 + int(bar_h * 0.15), t["after"], labels[1], st["accent"]))):
                self.text(s, self.left, yy, label_w, bar_h, lab, 12)
                self.box(s, self.left + label_w, yy, full if k == 0 else after_w, bar_h, fill, None, value, None, WHITE,
                         MSO_SHAPE.RECTANGLE, tsize=12)
            if t.get("delta"):
                self.text(s, self.left + label_w + after_w + int(self.width * 0.01), y + bar_h * 2 + int(bar_h * 0.15),
                          int(self.width * 0.3), bar_h, t["delta"], 14, True, rgb(st["accentText"]))
            y = y + bar_h * 3 + int(bar_h * 0.5)
        self.note(s, spec.get("note"), y)


def build(spec, out, template=None, layout_name=None):
    prs = Presentation(template) if template else Presentation()
    if template:
        drop_all_slides(prs)
    else:
        prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
    layout = pick_layout(prs, layout_name)
    deck = Deck(prs, layout, {**DEFAULT_STYLE, **(spec.get("style") or {})}, own_geometry=not template)
    base_bottom = deck.bottom
    for s in spec["slides"]:
        # a bridge line ("Next: ...") sits under the content, so the content gives up that band
        deck.bottom = base_bottom - (int(deck.h * 0.06) if s.get("bridge") else 0)
        getattr(deck, s["kind"])(s)
        if s.get("bridge"):
            deck.text(prs.slides[len(prs.slides) - 1], deck.left, base_bottom - int(deck.h * 0.05), deck.width,
                      int(deck.h * 0.045), s["bridge"], 12, True, rgb(deck.style["accentText"]), PP_ALIGN.RIGHT, name="Bridge")
        if s.get("notes"):  # speaker notes, as written in the spec (for example English, a blank line, then Thai)
            prs.slides[len(prs.slides) - 1].notes_slide.notes_text_frame.text = s["notes"]
    prs.save(out)
    result = {"ok": True, "out": out, "slides": len(spec["slides"]), "layout": layout.name}
    if deck.warnings:  # the file is written; the agent shortens the text and builds again
        result["warnings"] = deck.warnings
    return result


def main(argv):
    ap = argparse.ArgumentParser(add_help=True)
    ap.add_argument("--spec", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--template")
    ap.add_argument("--layout")
    try:
        args = ap.parse_args(argv)
    except SystemExit:
        return 2
    if args.template and os.path.realpath(args.template) == os.path.realpath(args.out):
        print(json.dumps({"ok": False, "error": "--out must not be the template: build into a new file"}))
        return 2
    try:
        with open(args.spec, encoding="utf-8") as f:
            spec = json.load(f)
        print(json.dumps(build(spec, args.out, args.template, args.layout)))
        return 0
    except (BuildError, OSError, KeyError, ValueError) as e:
        print(json.dumps({"ok": False, "error": f"{type(e).__name__}: {e}"}))
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
