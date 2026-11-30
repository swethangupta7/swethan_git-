# Glossary and quiz

If these terms are new, begin with [Start here: physical design in plain words](first-words.md). It explains the flow before this technical glossary.

## Glossary

| Term | Meaning |
| --- | --- |
| Aspect ratio | The ratio between core width and height. Check the selected tool's convention. |
| Blockage | A region that restricts standard-cell placement or signal routing according to its type. |
| Clock skew | Difference in clock arrival time between clock sinks. |
| Core | Region used for standard-cell rows and implementation. |
| Die | Full silicon boundary represented by the block layout. |
| Endcap | Cell or physical structure used at standard-cell row boundaries. |
| Electromigration | Conductor wear from sustained high current density. |
| Halo | Reserved space around an object such as a hard macro. |
| Hold slack | Margin for the minimum-delay requirement. Negative slack indicates a hold violation in that report. |
| IR drop | Supply-voltage loss caused by resistance in the power-distribution network. |
| Macro | Large fixed-layout object such as SRAM with physical pins, obstructions and timing models. |
| Site | Repeated legal placement unit that defines row placement pitch and cell height. |
| Setup slack | Margin for the maximum-delay requirement. Negative slack indicates a setup violation in that report. |
| Track | Legal routing-wire center location on a layer. |
| Utilization | Placeable cell area divided by the placeable area according to a specific tool metric. Always identify its denominator and cell classes. |
| Well tap | Physical cell or structure that connects a well or substrate to a supply rail at process-defined spacing. |
| WNS | Worst negative slack for a selected timing report context. Zero usually means no negative slack was found in that report. |
| TNS | Sum of negative slack for failing paths in a selected timing report context. |

## Stage quiz

Try each question before opening its answer.

### 1. Logic synthesis

1. What does a mapped netlist contain? **Answer:** Instances of library cells and their connections.
2. What does the SDC clock period specify? **Answer:** The target interval between clock events used for timing analysis.
3. What may an inferred latch warning indicate? **Answer:** A signal is not assigned on every path through combinational RTL.
4. Why inspect the mapped sequential cells? **Answer:** To confirm that RTL state became the expected library registers.
5. Does positive pre-route slack guarantee routed timing? **Answer:** No. Placement and extracted interconnect can change the measured paths.

### 2. Floorplan and power

1. What is the difference between die and core? **Answer:** Die is the full layout boundary. Core is the standard-cell implementation region.
2. Why is 100% utilization impractical? **Answer:** The design needs sites for legal placement, routing, clock cells and timing repair.
3. What is a halo? **Answer:** Reserved space around an object, often a macro, for access and routing.
4. What does a well tap connect? **Answer:** A well or substrate region to a supply rail.
5. What is the distinction between a placement and routing blockage? **Answer:** One limits cell locations. The other limits signal-wire locations.

### 3. Cell placement

1. What does placement legalization enforce? **Answer:** Cells align to legal rows and do not overlap illegally.
2. What resource does a higher density target reduce? **Answer:** Available whitespace for routing and repair.
3. Why can low density increase area? **Answer:** It generally calls for a larger core to preserve the target placement density.
4. What may placement resizing change? **Answer:** Cell sizes and inserted buffers.
5. Which report helps find global placement overflow? **Answer:** The placement density or global-placement overflow report.

### 4. Clock tree

1. What is a clock sink? **Answer:** A sequential clock pin that receives the clock signal.
2. What is skew? **Answer:** A difference in clock arrival times at sinks.
3. Why check hold after CTS? **Answer:** Physical clock arrival differences can expose minimum-delay failures.
4. What does a clock buffer do? **Answer:** It drives a branch of the clock network and helps manage load and transition.
5. Does CTS add functional state to the RTL? **Answer:** No. It adds physical clock-distribution cells.

### 5. Signal routing

1. What does global routing estimate? **Answer:** Congestion and approximate paths using routing resources.
2. What does detailed routing add? **Answer:** Exact wire tracks, vias and legal geometry.
3. What is a via? **Answer:** A conductive connection between metal layers.
4. Why does a longer detour matter? **Answer:** It can add resistance, capacitance and delay.
5. What is an antenna violation? **Answer:** A conductor geometry warning about charge accumulation during fabrication.

### 6. Extraction and timing

1. What does SPEF represent? **Answer:** Extracted parasitic resistance and capacitance for nets.
2. What does negative setup slack mean? **Answer:** The reported data path misses its setup requirement.
3. What does negative hold slack mean? **Answer:** The reported data path misses its hold requirement.
4. What does positive hold slack show? **Answer:** The analyzed minimum-delay requirement has margin.
5. Why name the corner and RC view with slack? **Answer:** Timing depends on the selected cell and interconnect conditions.

### 7. Physical verification

1. What does DRC check? **Answer:** Geometric layout rules in the supplied rule deck.
2. What does LVS compare? **Answer:** Connectivity and devices extracted from layout against the source schematic or netlist.
3. Does clean DRC prove LVS? **Answer:** No. Geometry and electrical connectivity are separate checks.
4. What are antenna checks concerned with? **Answer:** Conductor-charge accumulation risks during fabrication.
5. Does an open PDK DRC pass establish foundry signoff? **Answer:** No. It reports only the selected open rule deck and configuration.
