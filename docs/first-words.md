# Start here: physical design in plain words

You do not need to know the vocabulary before you begin. Keep this page open next to the workbench. Follow the counter in order and look up each word as it appears.

## What are we making?

**RTL** is a text description of what a circuit does. `counter4.v` describes four bits that count upward whenever the clock ticks.

**Synthesis** turns that description into a list of small logic cells, such as gates and registers. A **register** remembers a value between clock ticks.

**Physical design** gives the cells real positions on a chip and draws metal connections between them. A **layout** is the resulting map of cells and wires. The saved **GDSII** file records the shapes used to draw that map.

## The seven stops

1. **Synthesis.** Turn the RTL into library cells.
2. **Floorplan.** Choose the chip area, rows, pins and power connections.
3. **Placement.** Put the cells into legal positions on the rows.
4. **Clock tree.** Connect the clock to registers through a planned set of buffers.
5. **Routing.** Connect the signal pins with metal wires.
6. **Timing.** Check that signals arrive in time.
7. **Physical checks.** Check the drawn layout for shape-rule problems and compare its connections with the circuit description.

## Words you'll see on screen

**Die** means the rectangle for this piece of silicon. **Core** means the area where the regular logic cells go. In the example, the die measures 100 by 100 micrometres. A micrometre is written `µm`.

**Cell** means one small building block, like a register or gate. The grey rectangles in the layout are cells. **Standard cell** means a cell chosen from the chip process library.

**Row** means a horizontal line of legal places where cells can sit. The thin horizontal lines in the layout are rows.

**Net** means one electrical connection in the circuit. **Wire** means the metal that makes a net physical. In the viewer, bright lines show routed signal wires.

**Clock** is the repeating signal that tells registers when to update. **Clock period** is how long one tick lasts. A smaller period asks the design to run faster.

**Timing** means checking whether each signal reaches its destination before the next required moment. **Slack** is the extra time left over. Positive slack means time remains. Negative slack means that path missed its timing target.

**DRC** means checking wire and cell shapes against the process drawing rules. **LVS** means checking that the layout's electrical connections match the circuit description. They check different things.

## Start your first run

1. In the workbench, click **New run**.
2. Leave the sample `counter4.v` loaded. The top name is `counter4`, and the clock port is `clk`.
3. Choose **Guided** and click **Start synthesis**.
4. Read the stage explanation. Click **Run next stage** to continue.
5. At **Placement**, click a grey cell and read its name and library type.
6. Open **Timing analyzer** after routing. Choose a path and read its slack. Positive slack has margin. Negative slack missed the target.
7. In **Physical verification**, look for the DRC and LVS results.

It is okay if these words do not stick after one run. The point of the exercise is to see what each step changes and connect the screen to the reports.

## Look up another word

The [illustrated idea guide](beginner-guide.md) explains the die and core, rows, sites, utilization, routing layers, macros, and power grid. The [offline DEF and timing walkthrough](read-without-installing.md) shows how to read the files created by the example. The [glossary](glossary-and-quiz.md) has the more technical definitions.
