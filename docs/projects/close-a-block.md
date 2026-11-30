# Project plan: close and explain a physical-design block

The counter is a fast first run, not the main portfolio project. Use this sequence to turn a reproducible OpenROAD run into an engineering record.

## 1. Establish the design and baseline

Start with the counter to validate the environment, then choose a larger open RTL block with clearly documented ports, clocking and license. PicoRV32 or Ibex are possible CPU exercises, but do not assume either is compatible with the lab's one-file, single-clock input. Flatten or package the RTL carefully, document all source files, and update the flow before implementation. The counter-only browser submission currently accepts one Verilog file and one clock.

Record the RTL revision, tool image tag, PDK revision, top module, source files, die and core dimensions, utilization target, constraints, synthesis cell count and area, WNS, TNS, hold slack, route overflow, wire length, via count, power summary, DRC, LVS and antenna results. Preserve the exact configuration, command line, full logs and final artifacts for each experiment.

## 2. Add the macro experiment

Use the [SKY130 SRAM project](sky130-sram.md) after its macro views and flow integration are checked. Compare two or three legal macro positions or orientations with fixed constraints. Change halo, channel width, density and die size one variable at a time. Report local congestion and timing as well as area. Save the floorplan variants and explain the tradeoff behind the selected one.

## 3. Study constraints and timing

Keep a version-controlled SDC with clock definition, uncertainty, transition, input delays, output delays and loads. Add false-path or multicycle exceptions only when justified by design behavior and reviewed. Compare fast and slow cell views and min and max RC extraction for setup and hold. The current counter flow has three extracted RC views and a fast, typical, and slow library timing analysis. Its block interface is single-clock and its summary is not a general multiple-mode setup.

Use the Timing analyzer to trace a failing path, identify its limiting cells or nets, make one controlled design or constraint change, and rerun. Keep a before-and-after table. Never claim a constraint-driven slack gain as a design improvement unless the clock and external budgets stayed equivalent.

## 4. Practice a post-route ECO concept

Create a copy of a completed run, change its RTL or supported optimization strategy, then rerun synthesis and every affected physical stage. Compare the mapped netlist, extracted timing, hold, DRC, LVS, antenna, and equivalence or simulation checks. The browser workbench does not provide in-place routed database ECO editing or LEC. A rerun from RTL demonstrates optimization experiments, not an incremental production ECO.

## 5. Prepare a signoff-style record

The last page of the project report should state the design and version, constraints, tool and PDK revisions, corners and modes covered, results with units, failed checks and resolutions, open warnings, and an explicit pass or fail per check. Separate open-PDK checks from foundry signoff. The sample run has Magic DRC, Netgen LVS, antenna, and extraction reports. The provided flow configuration alone does not establish qualified MCMM STA, foundry DRC, EM, IR-drop or production signoff coverage.

## 6. Compare controlled runs

Use a table with one row per saved run and a common basis for every metric. Include area, cell count, target and achieved utilization definitions, period, I/O budgets, uncertainty, corner and RC view, setup slack, hold slack, route overflow, wire length, vias, IR estimate, DRC, LVS and antenna. Preserve the complete configs and output directories. The baseline dropdown in the workbench compares available reported metrics; your portfolio table should also explain how each result affected the decision.

## 7. Explain your decisions

For an interview, explain the critical path, why you chose the floorplan, what changed at CTS, where congestion occurred, how an optimization affected setup and hold, and which checks you reran. Connect each claim to a report and a reproducible run. The [tool mapping](../tool-mapping.md) shows approximate transfer to ICC2 and Innovus concepts. Commercial-tool access and tool-specific practice remain separate learning steps.
