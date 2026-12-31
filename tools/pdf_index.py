"""Rebuild the local bilingual directory after extracting the catalogue."""
import json
from ops import mission_docs
from html import escape
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parents[1]
library = root / "PDFs"
records = json.loads((root / "tmp/raw.json").read_text(encoding="utf8")) + mission_docs()
titles = {item["slug"].replace("-", ""): item["title"] for item in records}
linked = set()

def link(path, label):
    if not path.is_file():
        raise FileNotFoundError(path)
    linked.add(path)
    href = quote(path.relative_to(library).as_posix())
    return f'<a href="{href}">{escape(label)}</a>'

def row(title, paths):
    en, zh = title
    actions = "".join(link(path, lang) for path, lang in zip(paths, ["English", "中文"]) if path)
    return f'<li><div>{escape(en)} <span lang="zh">{escape(zh)}</span></div><div>{actions}</div></li>'

def listing(items, archive=False):
    lines = []
    for d in sorted(items, key=lambda d: d["title"][0].casefold()):
        files = [library / ("Reference" if archive else folder) / name
                 for folder, name in zip(["English","Chinese"], d["files"])]
        if archive and not all(p.exists() for p in files):
            continue
        lines.append(row(d["title"], files))
    return "\n".join(lines)

page = """<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kill Team • PDF Library / 规则文档</title>
<style>
*{box-sizing:border-box}body{color:#f6f6f5;background:#111314;font:16px/1.45 "Segoe UI","Microsoft YaHei",sans-serif;margin:32px auto;max-width:900px;padding:0 18px}
header{border-top:4px solid #ff702c;padding:18px 0}h1{font-size:clamp(24px,4vw,36px);margin:5px 0 16px}
b,h2,summary{color:#ff8648;font-size:16px}b{letter-spacing:.15em}h2,details{margin:26px 0 10px}summary{cursor:pointer}
ul{list-style:none;margin:0;padding:0}li{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#1b1e20;padding:11px 15px;border-bottom:1px solid #353739}
span{color:#bac1c4;margin-left:10px;display:inline-block}a{display:inline-block;padding:5px 11px;border:1px solid #595d61;border-radius:4px;text-decoration:none;color:white;font-size:14px}
a+a{margin-left:6px}a:is(:hover,:focus){border-color:#ff702c;color:#ff8648}li div:last-child{white-space:nowrap}
input{width:100%;border:1px solid #595d61;border-radius:5px;background:#17191b;color:white;padding:12px;font:inherit}
[hidden]{display:none}p{color:#bac1c4}@media(max-width:600px){li{padding:10px;font-size:14px}span{display:block;margin:3px 0 0}a{padding:5px 7px}}
</style><header><b>KILL TEAM</b><h1>PDF Library / 规则文档</h1>
<input type="search" aria-label="Search / 搜索" placeholder="Search by English or Chinese name / 搜索中英文名称"></header>
<section><h2>Rules &amp; equipment / 规则与装备</h2><ul>"""
page += listing(d for d in records if not d["team"])
manifest = root / "tools" / "mission-sources.json"
if manifest.exists():
    page += '</ul></section><section><h2>Mission packs &amp; seasons / 任务包与历年认证行动</h2><ul>'
    pairs = json.loads(manifest.read_text(encoding="utf8")).values()
    for pair in sorted(pairs, key=lambda p: p[0]["title"].casefold()):
        page += row([book["title"] for book in pair], [library / "Missions" / book["path"] for book in pair])
    for year in (2025, 2024):
        for doc in (library / "Missions").glob(f"eng_*approved_ops_{year}_tournament_companion*.pdf"):
            page += row([f"Approved Ops {year} Tournament Companion", f"认证行动 {year} 锦标赛手册"], [doc])
page += '</ul></section><section><h2>Kill teams / 所有小队</h2><ul>'
page += listing(d for d in records if d["team"])
page += '</ul></section><details><summary>Reference copies / 原始参考文件</summary><ul>'
page += listing(records, True)
for path in sorted((library / "Reference").glob("killteam_teamrules_*_eng_*.pdf")):
    title = titles[path.name.split("_")[2]]
    page += row((title[0] + " (2024)", title[1]), [path])
page += """</ul></details><p hidden>No matches / 无匹配结果</p>
<script>
document.querySelector('input').oninput=e=>{
 const q=e.target.value.trim().toLowerCase()
 for(const list of document.querySelectorAll('section,details')){
  for(const item of list.querySelectorAll('li'))item.hidden=!item.firstChild.textContent.toLowerCase().includes(q)
  list.hidden=!list.querySelector('li:not([hidden])')
  if(list.tagName==='DETAILS')list.open=!!q
 }
 document.querySelector('p').hidden=!!document.querySelector('li:not([hidden])')
}
</script></html>"""
# Only catalogue files and the supported reference editions are public links.
missing = {p for p in library.glob("*/*.pdf") if p.name.startswith(("eng_", "chi_", "killteam_teamrules_"))} - linked
if missing:
    raise ValueError(f"Unlisted documents: {missing}")
(library / "Index.html").write_text(page, encoding="utf8")
print(f"Indexed {len(linked)} local files.")
