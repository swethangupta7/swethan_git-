# 7. Physical verification

**Input.** Final routed layout, standard-cell and macro physical models, source netlist, extraction and verification decks, and power connections.

**What the tool does.** The flow streams the physical design to GDSII, checks layout geometry, extracts connectivity, compares layout and schematic, and checks antenna and electrical rules. Each result applies only to its selected rule deck and run configuration.

**Output.** Final GDSII, final DEF and netlist, Magic and KLayout DRC results, Netgen LVS results, antenna and ERC logs, and the manufacturability summary.

**What to check.** Confirm run completion. Review DRC marker count, LVS comparison status and mismatches, pin and net antenna violations, opens, shorts and ERC results. Review warnings in the corresponding tool logs.

**Common problem and fix.** An LVS mismatch can come from an unconnected power pin, incorrect top-level port, stale netlist, or physical-only cell handling. Find the first mismatch in the LVS report, trace that connection through the DEF and source netlist, correct the cause, and regenerate all downstream outputs.

**Review question.** What connectivity does LVS compare, and how is that different from DRC?
