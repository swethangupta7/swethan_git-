# 6. Extraction and timing

**Input.** Routed design, process RC extraction rules, cell libraries for each selected corner, SDC constraints, and mode and corner definitions.

**What the tool does.** OpenRCX estimates interconnect resistance and capacitance from routed geometry. OpenSTA combines extracted wires, cell timing arcs and constraints to check setup, hold and other timing paths.

**Output.** Extracted SPEF, setup and hold path reports, summary slack reports and timing logs under `results/final/spef/` and `reports/signoff/`.

**What to check.** Record path startpoint, endpoint, clock, corner, RC view, required time, arrival time, slack, setup WNS and TNS, hold slack and clock skew. Review the actual critical path before selecting a fix.

**Common problem and fix.** A negative slack may be caused by cell delay, a long interconnect, poor slew, fanout, uncertainty, or external I/O budget. Trace the complete path and confirm the SDC. Fix the dominant cause, rerun implementation, and recheck both setup and hold.

**Review question.** Which part of a detailed setup path consumes the largest share of its data arrival time?
