# Silicon Lab

Silicon Lab is a beginner practice project for digital synthesis and standard-cell physical design. It runs real Yosys, OpenROAD, OpenSTA, Magic, KLayout and Netgen steps on an open SKY130A teaching process. The local workbench accepts a small single-clock Verilog block and produces placed and routed layout files, reports, and GDSII. A separate browser lesson introduces the Genus and Innovus flow with simulated Cadence commands.

This project is for learning and experimentation. The SKY130 open PDK is a teaching process. A passing lab DRC or LVS report does not establish foundry signoff or tapeout readiness.

## Learn without installing tools

Start with the checked-in [counter output](live/example-output/). Open [counter4.def](live/example-output/counter4.def), [timing.rpt](live/example-output/timing.rpt), and [manufacturability.rpt](live/example-output/manufacturability.rpt). The [read-without-installing guide](docs/read-without-installing.md) explains the example line by line, including its measured core utilization and timing checks.

## Quick start

If the words in this README are new, begin with the [plain-language first page](docs/first-words.md). It explains the flow and gives you a simple first run.

Requirements are Linux x86-64, Python 3.10 or newer, Docker with permission to run containers, and a local SKY130A PDK at `~/.ciel/sky130A`. On this machine, Docker has the pinned OpenLane image and the PDK is already installed. The engine uses the OpenLane image tag pinned in [live/server.py](live/server.py), runs the container without network access, and binds the workbench only to `127.0.0.1`.

1. Open a terminal in `live/`.
2. Start the workbench with `python3 server.py`.
3. Open `http://127.0.0.1:8741` in your browser.
4. Click **New run**, load a single-clock synthesizable Verilog module, and enter its top module and clock port.
5. Select **Guided**, click **Start synthesis**, inspect each stage, then select **Run next stage**. Use **Finish remaining stages** when you want the tools to run through verification.

The first design is a 4-bit counter. It is deliberately small enough to finish quickly. A successful run offers the routed DEF, mapped netlist, extracted parasitics, timing reports, implementation SDC, metrics, and GDSII for download.

## Repository map

| Path | Purpose |
| --- | --- |
| `live/` | Local browser workbench, HTTP server, OpenLane checkpoint control, counter RTL, and setup instructions. |
| `live/example-output/` | Finished counter GDSII, routed DEF, timing report, and physical verification summary. |
| `docs/` | Beginner concepts, offline artifact walkthrough, stage guides, debugging exercises, terminology, and review questions. |
| `silicon-lab/` | Earlier standalone black-and-white teaching simulator hosted by Sites. Its lessons model Cadence commands. |
| `dist/` | Source for the currently hosted static teaching simulator. |

The runnable engine lives in `live/`. `silicon-lab/live/` is the historical copy from the first GitHub publication and is kept here to preserve repository history. New engine and documentation work belongs in `live/`.

## Follow the flow

The [beginner guide](docs/beginner-guide.md) explains die and core, utilization, row sites, routing tracks, preferred metal direction, macros, halos, blockages, power delivery, IR drop, and electromigration. The [offline artifact walkthrough](docs/read-without-installing.md) uses the actual 100 µm counter output. It works without Docker or a PDK.

The [seven stage guides](docs/stages/) use a consistent input, tool action, output, check, and debug format. The [OpenLane and Cadence mapping](docs/tool-mapping.md) gives approximate relationships between OpenROAD, ICC2, and Innovus operations. Commands differ by product and version. Verify syntax in the installed tool's own documentation.

The [debug exercises](docs/debug-exercises.md) cover setup and hold timing, routing, antenna checks, LVS, pin placement, power integrity and placement density. The [glossary and quiz](docs/glossary-and-quiz.md) is for review.

## Build a larger portfolio project

The [block closure plan](docs/projects/close-a-block.md) explains how to pick a realistic open RTL block, establish a measured baseline, keep constraints and run records reproducible, and document a timing change. The [SRAM floorplan plan](docs/projects/sky130-sram.md) identifies the installed 1 KB macro and its exact physical views. Macro placement is a follow-up project. The current one-file browser interface does not load macro LEF or Liberty files, place macros, or apply macro halos. The guide starts with a preflight check before implementation.

## Version and license notes

The checked example was produced with the OpenLane 1 image pinned in the engine, SKY130A, and the open_pdks revision `0fe599b2afb6708d281543108caf8310912f54af`. The [sample DRC and LVS results](live/example-output/manufacturability.rpt) report zero Magic DRC violations and a clean LVS comparison. Tool, library, constraint, and PDK versions affect results.

The original repository contains no license file. Added beginner documentation and exercise materials are offered under [CC BY 4.0](LICENSE). OpenLane, OpenROAD, SKY130 PDK and other bundled or separately installed components retain their own licenses. This documentation license does not grant rights to Cadence ICC2, Genus, Innovus, or third-party PDKs.

## Smoke check

From the repository root run `python3 scripts/smoke_check.py`. This checks Python syntax, the browser JavaScript syntax when Node.js is installed, required example files, DEF sections, and expected DRC and LVS summary text. It checks the repository artifacts and does not run a new synthesis or place-and-route job.
