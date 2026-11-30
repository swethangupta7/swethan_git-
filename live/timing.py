"""Read the path details OpenSTA actually emitted for each extracted RC view."""
import re
from functools import lru_cache
from pathlib import Path


@lru_cache(maxsize=48)
def parse_report(filename, modified_ns, size):
    result = []
    content = Path(filename).read_text(errors="replace")
    for block in re.split(r"(?m)(?=^Startpoint:)", content)[1:]:
        start = re.search(r"^Startpoint: (\S+)", block, re.M)
        end = re.search(r"^Endpoint: (\S+)", block, re.M)
        corner = re.search(r"^Corner: (\S+)", block, re.M)
        slack = re.search(r"^\s*(-?\d+\.\d+)\s+slack \((MET|VIOLATED)\)", block, re.M)
        if not all((start, end, corner, slack)):
            continue
        text = block[:slack.end()]
        instances = list(dict.fromkeys(re.findall(r"[\^v] (\S+)/[^\s/]+ \(sky130_[^)]+\)", text)))
        result.append(dict(start=start[1], end=end[1], corner=corner[1], slack=float(slack[1]),
                           verdict=slack[2], instances=instances, text=text))
    return result


def paths(job):
    data = []
    root = job/"runs/layout/reports/signoff"
    for rc in ("min", "nom", "max"):
        for mode, check in (("max", "setup"), ("min", "hold")):
            for path in sorted(root.glob(f"*-mca/rcx_{rc}_sta.{mode}.rpt")):
                stat = path.stat()
                data.extend(dict(rc=rc, check=check, **row) for row in parse_report(
                    str(path), stat.st_mtime_ns, stat.st_size))
    return sorted(data, key=lambda row: row["slack"])
