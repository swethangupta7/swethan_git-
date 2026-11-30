"""Local SKY130 implementation workbench. Launch with python3 server.py."""
import json
import os
import re
import shutil
import subprocess
import threading
import uuid
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
RUNS = Path.home() / ".local/share/silicon-lab/runs"
PDK = Path(os.environ.get("PDK_ROOT", Path.home() / ".ciel")).resolve()
IMAGE = "ghcr.io/the-openroad-project/openlane:ff5509f65b17bfa4068d5336495ab1718987ff69"
PORT = int(os.environ.get("SILICON_PORT", 8741))
LOCK = threading.Lock()
FILES = {"GDSII": "results/final/gds/*.gds", "Routed DEF": "results/final/def/*.def",
         "Mapped Verilog": "results/synthesis/*.v", "Parasitics": "results/final/spef/*.spef",
         "Timing": "reports/signoff/*-rcx_sta.summary.rpt", "DRC and LVS": "reports/manufacturability.rpt",
         "Metrics": "reports/metrics.csv"}
STAGES = ["floorplan", "placement", "cts", "routing"]


def validated(data):
    if not isinstance(data, dict):
        raise ValueError("Expected a design form.")
    top, clock, rtl = (data.get(key) for key in ("top", "clock", "rtl"))
    for name in (top, clock):
        if not isinstance(name, str) or not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", name):
            raise ValueError("Use a simple Verilog identifier for the module and clock.")
    if not isinstance(rtl, str) or not rtl.strip() or len(rtl.encode()) > 200000:
        raise ValueError("Supply one Verilog source file of up to 200 KB.")
    period = float(data.get("period", 0))
    size = float(data.get("size", 0))
    if not (0.1 <= period <= 1000 and 75 <= size <= 500):
        raise ValueError("Use a 0.1–1000 ns period and a 75–500 µm square die.")
    return rtl, dict(DESIGN_NAME=top, VERILOG_FILES="dir::design.v", CLOCK_PORT=clock,
                     CLOCK_PERIOD=period, FP_SIZING="absolute", DIE_AREA=f"0 0 {size} {size}",
                     PL_TARGET_DENSITY=0.45, FP_PDN_AUTO_ADJUST=1, ROUTING_CORES=2)


def implement(job):
    name = "silicon-lab-" + job.name
    args = ["docker", "run", "--rm", "--name", name, "--network", "none", "--cpus", "2",
            "--user", f"{os.getuid()}:{os.getgid()}", "-e", "PDK_ROOT=/pdk", "-e", "PDK=sky130A",
            "-e", "HOME=/tmp", "-v", f"{PDK}:/pdk:ro", "-v", f"{job}:/design", "-w", "/openlane",
            IMAGE, "./flow.tcl", "-design", "/design", "-tag", "layout"]
    try:
        with (job/"flow.log").open("w") as log:
            try:
                result = subprocess.run(args, stdout=log, stderr=subprocess.STDOUT, timeout=3600)
                code = result.returncode
            except subprocess.TimeoutExpired:
                subprocess.run(["docker", "stop", name], stdout=log, stderr=log)
                log.write("Run exceeded the one-hour workbench limit.\n")
                code = 124
            except OSError as exc:
                log.write(str(exc))
                code = 1
        (job/"exit-code").write_text(str(code))
    finally:
        LOCK.release()


@lru_cache(maxsize=1)
def sizes():
    result = {}
    for path in (PDK/"sky130A/libs.ref/sky130_fd_sc_hd/lef").glob("*.lef"):
        for name, w, h in re.findall(r"^MACRO (\S+).*?^\s*SIZE ([\d.]+) BY ([\d.]+)", path.read_text(), re.M | re.S):
            result[name] = (float(w), float(h))
    return result


@lru_cache(maxsize=16)
def layout(filename, mtime):
    raw = Path(filename).read_text()
    if "END DESIGN" not in raw:
        raise ValueError("Checkpoint still being written.")
    units = int(re.search(r"UNITS DISTANCE MICRONS (\d+)", raw)[1])
    area = re.search(r"DIEAREA \( (-?\d+) (-?\d+) \) \( (-?\d+) (-?\d+) \)", raw)
    boxes = []
    for master, x, y, orient in re.findall(r"^\s*- \S+ (\S+)[^;]*?\+ (?:FIXED|PLACED) \( (-?\d+) (-?\d+) \) (\w+)", raw.split("END COMPONENTS")[0], re.M):
        if master not in sizes():
            continue
        w, h = sizes()[master]
        if orient in ("E","W","FE","FW"):
            w, h = h, w
        boxes.append([int(x), int(y), round(w*units), round(h*units), int("fill" in master or "decap" in master or "tapvp" in master)])
    rows = [[int(x),int(y),int(x)+int(n)*int(dx)] for x,y,n,dx in re.findall(r"^ROW \S+ \S+ (\d+) (\d+) \w+ DO (\d+) BY 1 STEP (\d+)",raw,re.M)]
    wires = []
    nets = raw.partition("\nNETS ")[2].partition("END NETS")[0]
    for layer, points in re.findall(r"(?:ROUTED|NEW) (\w+) ((?:\( [*\d-]+ [*\d-]+ \)\s*)+)",nets):
        prev = None
        for x,y in re.findall(r"\( ([*\d-]+) ([*\d-]+) \)",points):
            curr = [prev[0] if x=="*" else int(x),prev[1] if y=="*" else int(y)]
            if prev:
                wires.append([*prev,*curr,layer])
            prev=curr
    return dict(die=list(map(int,area.groups())),units=units,boxes=boxes,rows=rows,wires=wires)


def artifacts(job):
    base = job/"runs/layout"
    return {k:p for k,pattern in FILES.items() if (p:=next(base.glob(pattern),None)) and p.is_file()}


def status(job):
    log = job/"flow.log"
    tail = ""
    if log.exists():
        with log.open("rb") as stream:
            stream.seek(max(0,log.stat().st_size-10000))
            tail=stream.read().decode(errors="replace")
    base=job/"runs/layout/results"
    checkpoints={s:str(p.stat().st_mtime_ns) for s in STAGES if (p:=next((base/s).glob("*.def"),None))}
    exitfile=job/"exit-code"
    state="running"
    if exitfile.exists():
        state="complete" if exitfile.read_text().strip()=="0" and "GDSII" in artifacts(job) else "failed"
    return dict(id=job.name,state=state,log=tail,stages=checkpoints,files=list(artifacts(job)))


class Service(BaseHTTPRequestHandler):
    def reply(self,code,body,mime="application/json",download=None):
        if mime=="application/json":
            body=json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type",mime)
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length",str(len(body)))
        if download:
            self.send_header("Content-Disposition",f'attachment; filename="{download}"')
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path!="/runs" or self.headers.get("Host")!=f"127.0.0.1:{PORT}" or self.headers.get("Origin")!=f"http://127.0.0.1:{PORT}":
            return self.reply(403,{"error":"Open the local workbench to start a run."})
        try:
            length=int(self.headers.get("Content-Length","0"))
            if not 0<length<=1300000:
                raise ValueError("Invalid request size.")
            rtl,config=validated(json.loads(self.rfile.read(length)))
        except (ValueError,TypeError) as exc:
            return self.reply(400,{"error":str(exc)})
        if not LOCK.acquire(False):
            return self.reply(409,{"error":"The engine is busy. Let the current run finish."})
        try:
            job=RUNS/uuid.uuid4().hex
            job.mkdir(parents=True)
            (job/"design.v").write_text(rtl)
            (job/"config.json").write_text(json.dumps(config))
            threading.Thread(target=implement,args=(job,),daemon=False).start()
        except Exception:
            LOCK.release()
            raise
        self.reply(202,{"id":job.name})

    def do_GET(self):
        from urllib.parse import unquote
        path=unquote(urlsplit(self.path).path)
        if path=="/":
            return self.reply(200,(HERE/"workbench.html").read_bytes(),"text/html; charset=utf-8")
        if path=="/counter.v":
            return self.reply(200,(HERE/"counter4.v").read_bytes(),"text/plain")
        if path=="/runs":
            jobs=sorted((d for d in RUNS.iterdir() if (d/"config.json").exists()),key=lambda d:d.stat().st_mtime,reverse=True)
            return self.reply(200,[d.name for d in jobs])
        match=re.fullmatch(r"/runs/(counter-demo|[0-9a-f]{32})(?:/(file|layout)/([^/]+))?",path)
        if match:
            job=RUNS/match[1]
            if job.is_dir():
                if not match[2]:
                    return self.reply(200,status(job))
                if match[2]=="file" and (p:=artifacts(job).get(match[3])):
                    return self.reply(200,p.read_bytes(),"application/octet-stream",p.name)
                if match[2]=="layout" and match[3] in STAGES:
                    p=next((job/"runs/layout/results"/match[3]).glob("*.def"),None)
                    if p:
                        try:
                            data=layout(str(p),p.stat().st_mtime_ns)
                        except (ValueError,AttributeError):
                            return self.reply(409,{"error":"Checkpoint is being written."})
                        return self.reply(200,data)
        self.reply(404,{"error":"Unavailable."})

    def log_message(self,*args):
        pass


if __name__=="__main__":
    if not (PDK/"sky130A/libs.ref").is_dir() or not shutil.which("docker"):
        raise SystemExit("Set PDK_ROOT to the directory containing sky130A and install Docker.")
    RUNS.mkdir(parents=True,exist_ok=True)
    print(f"Open http://127.0.0.1:{PORT} in your browser.",flush=True)
    ThreadingHTTPServer(("127.0.0.1",PORT),Service).serve_forever()
