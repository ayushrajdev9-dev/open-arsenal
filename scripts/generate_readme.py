#!/usr/bin/env python3
"""Generate README.md directly from site/data/tools.json so web app and GitHub stay in sync."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "site" / "data" / "tools.json").read_text(encoding="utf-8"))

meta = DATA["meta"]
categories = DATA["categories"]
tools = DATA["tools"]

lines = [
    f"# {meta['title']}",
    "",
    "[![Deploy Website](https://github.com/ayushrajdev9-dev/open-arsenal/actions/workflows/pages.yml/badge.svg)](https://github.com/ayushrajdev9-dev/open-arsenal/actions/workflows/pages.yml)",
    "[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)",
    f"[![Entries](https://img.shields.io/badge/tools-{len(tools)}-amber.svg)]({meta['site']})",
    "",
    f"> **Made by [{meta['author']}](https://github.com/ayushrajdev9-dev)** · Founder & CEO @ A2Cloud",
    "",
    f"**{meta['tagline']}**",
    "",
    f"Browse the interactive searchable web app with personal bookmarks and one-click Markdown export: **[{meta['site']}]({meta['site']})**",
    "",
    "## Contents",
    "",
]

for cat in categories:
    anchor = cat["name"].lower().replace("&", "").replace(",", "").replace("  ", " ").strip().replace(" ", "-")
    count = sum(1 for t in tools if t["category"] == cat["id"])
    lines.append(f"- [{cat['name']}](#{anchor}) ({count})")

lines.extend(["", "- [Contribute a Tool](#contribute-a-tool)", "- [License](#license)", ""])

for cat in categories:
    cat_tools = [t for t in tools if t["category"] == cat["id"]]
    if not cat_tools:
        continue
    lines.extend([
        f"## {cat['name']}",
        "",
        "| Tool | What it does | Type |",
        "| --- | --- | --- |",
    ])
    for t in cat_tools:
        desc = t["summary"].replace("|", "\\|")
        lines.append(f"| **[{t['name']}]({t['url']})** | {desc} | {t['pricing']} |")
    lines.append("")

lines.extend([
    "## Contribute a Tool",
    "",
    "Open Arsenal is driven by a single file: [`site/data/tools.json`](site/data/tools.json).",
    "",
    "1. Add one entry under the right category with a real official URL and concise one-sentence description.",
    "2. Run `python3 scripts/generate_readme.py` to regenerate this README automatically.",
    "3. Open a pull request — see [CONTRIBUTING.md](CONTRIBUTING.md).",
    "",
    "## License",
    "",
    f"MIT © [{meta['author']}](https://github.com/ayushrajdev9-dev) · Founder & CEO @ A2Cloud",
    "",
])

(ROOT / "README.md").write_text("\n".join(lines), encoding="utf-8")
print(f"Generated README.md with {len(tools)} tools across {len(categories)} categories.")
