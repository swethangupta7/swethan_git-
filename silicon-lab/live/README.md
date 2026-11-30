# Silicon Lab live implementation
Run `python3 server.py` from this directory and open http://127.0.0.1:8741. The local workbench uses the pinned OpenLane 1 Docker image in server.py and the SKY130A PDK. On this workstation both are installed. On another Linux machine, provide the same image and set PDK_ROOT to the directory containing the configured sky130A PDK. The implementation tested here used open_pdks revision 0fe599b2afb6708d281543108caf8310912f54af.

Choose a self-contained synthesizable Verilog design with one clock. Set the top module and clock port to match the source. Run RTL to GDSII launches Yosys, OpenROAD and the OpenLane finishing and verification steps. The included counter uses clk, a 10 ns period and a 100 µm square die. Larger designs may need a larger die or a different flow configuration.

The console refreshes during the run. The monochrome viewer draws placement rows, cell outlines and signal wire centerlines from completed DEF checkpoints. Select a checkpoint to compare placement, CTS and routing. For full mask geometry open the generated GDSII in a GDS viewer. Read the per-run timing, DRC and LVS reports to assess results.

Each run is stored under ~/.local/share/silicon-lab/runs. The engine listens on loopback and runs one job at a time. The browser lesson in the parent directory is available independently. A completed counter layout and its check reports are in example-output.
