# Physical design ideas for beginners

Examples here refer to the small SKY130 HD counter in `live/example-output`. Process dimensions, utilization limits, routing rules, and recommended margins depend on the technology, libraries, block and project constraints. The small counter demonstrates file formats and flow steps. It does not create the congestion or power problems of a large block.

## Die, core, and utilization

The **die** is the full rectangular piece of silicon represented by a block's layout boundary. The **core** is the region reserved for the standard cell rows and internal implementation. Die-to-core margins and I/O placement depend on the flow. In the saved DEF, `DIEAREA ( 0 0 ) ( 100000 100000 )` with 1000 database units per micron gives a 100 µm by 100 µm die. The measured core is about 88.78 µm by 76.16 µm, or 6,764 µm².

**Placement utilization** is the sum of placeable standard-cell areas divided by the placeable core area. It depends on which cell classes the tool counts and on the point in the flow. The included metrics report 5200 placeable cells per square millimeter and a 0.01 mm² die, which corresponds to about 52% of die area for the reported placement-cell area. The 45% target is a placer setting rather than the measured final utilization. It uses a core-area basis, so do not compare the two percentages as if they had the same denominator.

Higher density can reduce core area. It also leaves fewer legal whitespace sites for buffering, timing repair, and detailed routing. Congestion and detours can increase. Lower density leaves more room to place and route, while increasing core area and often wire lengths. No single density is best for all designs. Run controlled comparisons and inspect the exact metrics and routing reports.

**Aspect ratio** describes the proportions of the core. Some tools define it as height divided by width, and some interfaces present its reciprocal. Check the tool definition, required block shape, macro arrangement, pin edge assignment, neighboring blocks, and routing direction before choosing it. The sample sets the die dimensions directly and derives an aspect ratio from its resulting core. It does not demonstrate an aspect-ratio sweep.

## Rows, sites, tracks, and metal directions

A standard-cell **row** has a repeated placement grid. A **site** gives the legal cell placement width and row height. Row orientations alternate so adjacent cells retain valid well and power-rail relationships. The example DEF has 28 rows, each with 193 sites. Its `STEP 460` corresponds to a 0.46 µm site pitch and its 2720-unit vertical row spacing is 2.72 µm. These dimensions come from this library.

Routing **tracks** define legal wire center locations on metal layers. The DEF lists each track direction, starting coordinate, count, pitch, and permitted layer. The SKY130 routing stack has preferred directions for layers. In this example `met3` tracks are vertical and `met4` tracks are horizontal. Alternating preferred directions help routers make orthogonal connections. Pin geometry must overlap usable routing access locations and obey the layer design rules. Exact layer directions and rules are process-specific.

## Standard cells and hard macros

**Standard cells** are small library-defined logic and sequential cells. The placer can move and orient them on legal rows. A **hard macro** such as SRAM has a fixed internal layout and a large rectangular footprint. The flow imports its dimensions, pins, obstructions, power pins, and timing model. Floorplan it before standard-cell placement. Its location controls connections, pin access, routing channels, and congestion. Macro pin direction should match the dataflow and usable routing layers where possible.

A **halo** is reserved space around a macro. It gives pin access and routing space, avoids tight cell packing, and can leave room for power structures. A **placement blockage** controls where standard cells may be placed. A **routing blockage** controls where signal wires may pass. A hard blockage forbids the specified object class in its region. A soft blockage constrains it while allowing the tool to make context-dependent trade-offs. Tool implementations differ, so check the selected blockage type in the flow.

A macro **channel** is a planned passage between macros or between a macro and a boundary. Its useful width depends on the pins entering or leaving the channel, their pitch and layers, the chosen routing directions, the number of available tracks, power structures, and routing rules. Estimate routing capacity and review global-route congestion maps rather than choosing a universal width.

## Row boundary and well cells

**Endcap cells** are inserted at row ends to maintain boundary and well structures. **Well-tap cells** connect substrate or well regions to power rails. They help establish body bias and meet latch-up prevention rules. The process specifies their types and maximum spacing. Inspect the selected PDK and generated tapcell report before changing insertion settings.

## Power rings, stripes, rails, IR drop, and EM

A power **ring** commonly brings supply and ground around a core or macro boundary. **Stripes** carry those supplies across the region on upper metal layers. Standard-cell **rails** run along rows and connect cells to the wider distribution network. Rings, stripes and rails form a hierarchy from the larger grid toward cell pins. The exact shapes, layer directions, widths, spacing, and insertion sequence depend on the process and chip power plan.

**IR drop** is the reduction in voltage as current flows through resistive supply wires and vias. A sparse, long or narrow grid has higher resistance and may deliver too little voltage near a load. **Electromigration (EM)** is metal damage caused when current density stresses a conductor over time. A denser grid or wider wires can improve current delivery, but must follow the layer, spacing, blockage and current-density rules. Signoff requires suitable activity, load, process data, and analysis conditions. This lab's small example and default power report do not establish product-level IR or EM signoff.

## Suggested floorplan experiment

Change one variable per run. Start from the same RTL, period, I/O budget and uncertainty. Compare a smaller die, the original 100 µm die, and a larger die. Then compare the density targets. Record die and core area, placeable cell area, achieved utilization, global-route overflow, wire length, setup and hold slack, power-grid warnings, and DRC or antenna results. A high target may result in overflow or timing degradation. A low target may use a larger die. Keep the run configuration and reports with each result.

The included counter has no macro and too few logic cells to teach macro congestion. For macro placement, use the separate SRAM exercise only when its installed timing, LEF, and physical views are available. See `docs/projects/sky130-sram.md`.
