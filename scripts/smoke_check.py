#!/usr/bin/env python3
"""Check source syntax and the versioned Silicon Lab example outputs."""

import pathlib
import re
import shutil
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parents[1]
required = [
    "README.md", "LICENSE", "live/server.py", "live/timing.py", "live/app.js",
    "live/workbench.html", "live/checkpoints.tcl", "live/counter4.v",
    "live/example-output/counter4.def", "live/example-output/counter4.gds",
    "live/example-output/timing.rpt", "live/example-output/manufacturability.rpt",
    "docs/first-words.md", "docs/beginner-guide.md", "docs/read-without-installing.md",
    "docs/tool-mapping.md", "docs/debug-exercises.md", "docs/glossary-and-quiz.md",
    "docs/projects/sky130-sram.md", "docs/projects/close-a-block.md",
]
required += [f"docs/stages/{name:02d}-{stage}.md" for name, stage in enumerate(
    ("synthesis", "floorplan", "placement", "cts", "routing", "extraction-timing", "verification"), 1
)]
missing = [name for name in required if not (root/name).is_file()]
if missing:
    sys.exit("Missing required file(s): " + ", ".join(missing))

for source in (root/"live/server.py", root/"live/timing.py"):
    subprocess.run([sys.executable, "-m", "py_compile", str(source)], check=True)

if shutil.which("node"):
    subprocess.run(["node", "--check", str(root/"live/app.js")], check=True)

def_text = (root/"live/example-output/counter4.def").read_text()
sections = ("DIEAREA", "ROW ROW_0", "COMPONENTS", "PINS", "NETS", "SPECIALNETS", "END DESIGN")
if any(section not in def_text for section in sections):
    sys.exit("Sample DEF is missing a required structural section.")

timing = (root/"live/example-output/timing.rpt").read_text()
if not re.search(r"tns 0\.00", timing) or not re.search(r"worst slack 6\.74", timing):
    sys.exit("Sample timing summary differs from the documented counter baseline.")

verification = (root/"live/example-output/manufacturability.rpt").read_text()
for expected in ("violations is 0", "Design is LVS clean", "Pin violations: 0", "Net violations: 0"):
    if expected not in verification:
        sys.exit("Sample verification report is missing: " + expected)

print(f"Silicon Lab smoke check passed ({len(required)} required project files).")
