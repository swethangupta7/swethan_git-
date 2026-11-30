# 3. Cell placement

**Input.** Floorplan database, legal rows, mapped cells, placement blockages, target density and timing constraints.

**What the tool does.** OpenROAD globally places cells to balance timing and wire estimates, then detailed placement legalizes each cell to a valid row site. Resizer steps may repair estimated timing and fanout by buffering or sizing cells.

**Output.** Placement DEF and database, updated netlist, timing reports, placement logs and density or legalization diagnostics in `results/placement/`, `reports/placement/`, and `logs/placement/`.

**What to check.** Inspect legal placement, achieved utilization and whitespace. Review global and detailed timing, density overflow, displacement, high-fanout nets, and resizer changes.

**Common problem and fix.** High density can leave insufficient sites for legal placement and timing repair. Increase floorplan area or revise the density target, then compare detailed-route congestion and timing.

**Review question.** Why does a 45% target leave useful space for later clock cells and repair buffers?
