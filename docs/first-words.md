# First words for the whole chip-design flow

This page explains what happens from your circuit description to a checked layout. You can read it before opening the tools. You do not need previous chip-design experience.

## What are we trying to make?

A digital chip is a set of small circuits that store values, change them, and communicate with one another.

**RTL** is a text description of what the circuit should do. The sample `counter4.v` describes a counter with four stored bits. Each time the clock ticks, it adds one. When reset is active, it goes back to zero.

The chip-design flow turns the RTL description into a plan that can be drawn as real cells and wires. At the end, the layout file records shapes that can be manufactured using a particular process.

## The whole flow in one picture

```text
Circuit description
        ↓
Choose logic cells
        ↓
Plan chip area and power
        ↓
Place cells
        ↓
Distribute the clock
        ↓
Connect signals with metal
        ↓
Check speed and electrical connections
        ↓
Save layout shapes
```

Each step uses information from the earlier steps. If a later check finds a problem, an engineer may change an earlier decision and run the affected steps again.

## Stage 1: Synthesis

**Idea:** Turn the text description of the circuit into a shopping list of small logic parts.

The chip maker provides a **cell library**. It is a catalog of pre-designed parts, such as AND gates, inverters, and registers. A **register** remembers a value. A **gate** performs a small logic operation.

The synthesis tool reads the RTL and chooses a combination of library cells that performs the same function. The resulting list of cells and connections is called a **netlist**. The tool also estimates whether the circuit may be fast enough for the requested clock speed.

**What to notice:** `counter4.v` is the behavior. The mapped netlist is a cell-by-cell description of one implementation of that behavior.

## Stage 2: Floorplan

**Idea:** Draw the available space and decide where the chip's large objects and interface pins belong.

The **die** is the full rectangle for this piece of silicon. The **core** is an area inside it reserved for the regular logic cells. **Floorplanning** sets the boundaries, creates the lines where cells can later sit, places input and output pins, and plans where power and ground will travel.

The sample counter has no memory macro. A **macro** is a large pre-designed object, such as a memory, that is handled as a fixed rectangle in the layout. A larger real design may have one or more macros. Engineers plan their position and the routing space around them before placing the regular logic cells.

**What to notice:** The floorplan is an empty chip outline with rows and pins. It sets up space for later steps.

## Stage 3: Placement

**Idea:** Find legal positions for all the small logic cells.

The floorplan contains horizontal **rows** of legal cell locations. The placement tool chooses a spot for every register, gate and buffer. It tries to keep related cells close while preserving space for wires and timing improvements.

**Utilization** describes how much of the placeable core area is occupied by cells under a particular tool's counting method. If there is little free space, wires may have to take longer paths. If there is lots of free space, the chip area may become larger than needed.

**What to notice:** The grey rectangles are cells placed on rows. Open space between them leaves room for connections and later changes.

## Stage 4: Clock tree

**Idea:** Deliver the clock to all the registers.

The clock is a repeating signal that tells registers when to update. A small circuit may have many registers spread across the chip. The clock-tree step builds branches from the clock input to the registers, adding **buffers** to strengthen the signal and control when it arrives.

The clock signal cannot reach every register at precisely the same instant. **Skew** is the difference in arrival time between two clock destinations.

**What to notice:** The tool adds clock-specific cells and wires. These are part of making the circuit work physically, even though they were not written in the RTL.

## Stage 5: Signal routing

**Idea:** Draw the connections between the placed cells using metal layers.

When one cell needs to communicate with another, the router draws a conductive path through the layers of metal in the chip. A **net** is a logical electrical connection. A **wire** is the physical metal that connects that net. A **via** joins a wire on one layer to a wire on another.

The router must avoid cell shapes, power wires, and other signals while following the manufacturing rules. A route may need to travel around an obstacle, much like a road detour.

**What to notice:** Bright lines in the layout show signal routes. Grey cells show their physical endpoints.

## Stage 6: Timing

**Idea:** Check that information travels through the circuit quickly enough and does not arrive too soon.

A **clock period** is the time between clock ticks. Asking for a shorter period means asking the circuit to run faster. A timing tool follows a signal from a starting register, through logic and wires, to a receiving register or output.

**Setup** asks whether the signal arrives before the next clock event. **Hold** asks whether it stays steady long enough just after a clock event. **Slack** is the spare time for a particular check. Positive slack means the path has margin. Negative slack means it missed the target in that report.

**What to notice:** Read the start and end of a path, its arrival time and its slack. The report shows where the tool measured the path and how much time was available.

## Stage 7: Physical checks

**Idea:** Check the drawing's shapes and connections before treating the layout as complete.

**DRC**, or design-rule checking, checks whether the drawn shapes obey the spacing, width and other geometric rules supplied with the process. **LVS**, or layout-versus-schematic checking, compares the connections found in the physical layout with the connections in the circuit description.

Passing one check does not automatically pass the other. A layout can have legal shapes but incorrect connections, or correct connections drawn with an illegal shape.

**What to notice:** The report lists the checks that ran, what they found and whether the layout connectivity matched the design.

## Words used throughout the flow

| Word | Plain meaning |
| --- | --- |
| Cell | One small pre-designed circuit part, such as a gate or register. |
| Cell library | Catalog describing available circuit parts and their behavior. |
| Die | Full rectangle for the piece of silicon. |
| Core | Area reserved for the main logic cells. |
| Netlist | List of circuit parts and their electrical connections. |
| Net | One logical electrical connection. |
| Row | A horizontal line of legal positions for standard cells. |
| Buffer | A cell that strengthens a signal or helps it reach several destinations. |
| Clock | Repeating timing signal that coordinates registers. |
| Slack | Extra time left for a timing check. |
| DRC | Check of physical shapes against manufacturing rules. |
| LVS | Check that the layout connections match the circuit description. |
| GDSII | File containing the final layout geometry. |

## Try the flow

1. Open the local workbench and keep the sample `counter4.v` loaded.
2. Click **New run**, select **Guided**, and click **Start synthesis**.
3. Read about the stage you are on, then click **Run next stage** to continue.
4. At placement, click a cell and read its name and type.
5. At routing, switch between the layout checkpoints to watch cells and wires appear.
6. At timing, select a path and read its slack. Notice the difference between setup and hold.
7. At physical verification, find the DRC and LVS results.

The [DEF and report walkthrough](read-without-installing.md) explains the files from a completed run. The [beginner concepts guide](beginner-guide.md) covers utilization, tracks, macros, power grids and other details. The [glossary and quiz](glossary-and-quiz.md) is useful after you have seen each stage once.
