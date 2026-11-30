# Silicon Lab live implementation
Run `python3 server.py` from this directory and open http://127.0.0.1:8741. The local workbench uses the pinned OpenLane 1 Docker image in server.py and the SKY130A PDK. On this workstation both are installed. On another Linux machine, provide the same image and set PDK_ROOT to the directory containing the configured sky130A PDK. The implementation tested here used open_pdks revision 0fe599b2afb6708d281543108caf8310912f54af.

Choose a self-contained synthesizable Verilog design with one clock. Set the top module and clock port to match the source. Run RTL to GDSII launches Yosys, OpenROAD and the OpenLane finishing and verification steps. The included counter uses clk, a 10 ns period and a 100 µm square die. Larger designs may need a larger die or a different flow configuration.

The console refreshes during the run. The monochrome viewer draws placement rows, cell outlines and signal wire centerlines from completed DEF checkpoints. Select a checkpoint to compare placement, CTS and routing. For full mask geometry open the generated GDSII in a GDS viewer. Read the per-run timing, DRC and LVS reports to assess results.

Each run is stored under ~/.local/share/silicon-lab/runs. The engine listens on loopback and runs one job at a time. The browser lesson in the parent directory is available independently. A completed counter layout and its check reports are in example-output.

## Guided implementation

Select **New run** to copy the selected design into a new editable run. **Inspect inputs** opens the exact read-only RTL and constraints associated with the selected run. The default guided mode starts lint and synthesis, then pauses the same OpenLane Tcl session before each subsequent stage. Use **Run next stage** when you have reviewed its evidence, or **Finish remaining stages** to continue automatically. A guided run occupies the local engine while paused. The one-hour per-run timeout includes review time.

1. In **Logic synthesis**, inspect the mapped netlist, generated SDC, cell counts and pre-layout timing report.
2. In **Floorplan & power**, compare the core and die dimensions. Toggle the power grid and identify rails and straps.
3. In **Cell placement**, inspect instances on the legal rows. Click a cell or enter its instance name in **Find instance**.
4. In **Clock tree**, inspect sink arrival times and skew. Compare the stage timing with placement.
5. In **Signal routing**, inspect signal segments, router violations and wire lengths.
6. In **Extraction & timing**, use the extracted setup and hold reports. Locate a named path instance in the routed view.
7. In **Physical verification**, inspect the DRC, LVS and antenna results. Download the final GDSII or routed DEF.

For a timing experiment, run counter4 at 10 ns, then create a run at 8 ns with the same die and density. Select the first run under **Compare with** to see measured setup slack, hold slack, wire length, vias and check counts side by side. Each run retains its own inputs, logs and results. Values with no report yet stay blank. The viewer shows DEF geometry, while the GDSII contains the mask geometry.

The lab targets a single-clock standard-cell block with one Verilog source and a preset SKY130 HD technology setup. Full-chip integration, custom MMMC setup, ECO editing and foundry tapeout qualification are outside this implementation.
