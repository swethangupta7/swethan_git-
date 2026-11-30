# 2. Floorplan and power

**Input.** Mapped netlist, timing constraints, technology LEF, standard-cell and macro LEF views, die or core dimensions, utilization target, pin plan and power-grid rules.

**What the tool does.** OpenROAD initializes the design, creates legal placement rows, assigns I/O pins, inserts tap and decap cells, and builds the power distribution network. When the design contains hard macros, their locations and routing obstructions must be planned before standard-cell placement.

**Output.** Initial floorplan DEF and database, placed I/O pins, row sites, tap cells and power-grid geometry. Inspect `results/floorplan/`, `reports/floorplan/`, and the `4-io`, `5-tap`, and `6-pdn` logs.

**What to check.** Review die and core dimensions, row count, macro overlap and pin access, tap spacing, power-net connections, grid widths and spacing, and any scaled or skipped power-grid warnings.

**Common problem and fix.** If the power-grid settings do not fit a tiny core, OpenLane may scale them and log a warning. Increase die dimensions when suitable, or use technology-appropriate grid rules. Review grid connectivity in a power-aware checker.

**Review question.** Calculate the row count from core height and row pitch, then compare it with the saved DEF.
