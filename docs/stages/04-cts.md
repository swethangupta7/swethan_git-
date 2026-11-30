# 4. Clock tree synthesis

**Input.** Legal cell placement, clock definition and uncertainty, clock sinks, clock-buffer library cells, routing layers and skew or transition limits.

**What the tool does.** TritonCTS groups clock sinks and inserts clock buffers to create a routed clock distribution tree. The flow then analyzes the propagated physical clock and may perform timing repair.

**Output.** Clock-tree placement and routes in the CTS DEF/database, inserted clock cells, skew report, timing reports and `12-cts` logs.

**What to check.** Verify every intended sink receives a clock. Review clock latency, insertion delay, skew, transition, buffer count, setup slack and hold slack after CTS.

**Common problem and fix.** A missing or misnamed clock can leave sinks unconstrained. Confirm the clock port and generated clock in the SDC. If insertion timing or skew is poor, review sink clustering, clock constraints, cell choices and routing limits.

**Review question.** In the CTS report, compare clock arrival times at two sinks. What does their difference tell you?
