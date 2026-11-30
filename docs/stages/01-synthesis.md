# 1. Logic synthesis

**Input.** Synthesizable Verilog, a top-module name, a clock constraint, input and output timing budgets, a SKY130 HD Liberty library, and the configured flow.

**What the tool does.** Verilator checks the RTL. Yosys lowers its logic, maps Boolean functions and sequential state to available standard cells, and writes a gate-level netlist. OpenSTA estimates timing from the mapped cells and constraints.

**Output.** `results/synthesis/counter4.v`, the generated synthesis SDC, cell-count statistics, and `reports/synthesis/` timing and synthesis reports.

**What to check.** Confirm the intended module and clock were loaded. Check inferred latches, warnings, register and cell counts, mapped-cell names, setup and hold slack, and the SDC clock and I/O constraints.

**Common problem and fix.** An unexpected latch or a missing clock usually means RTL inference or the clock-port setting does not match the source. Read the linter and synthesis log, then fix the RTL or input settings and start a new run.

**Review question.** Find one sequential master in the mapped netlist. Which RTL signal drives its clock pin?
