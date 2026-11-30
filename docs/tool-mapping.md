# OpenROAD, ICC2, and Innovus concepts

This table maps design activities and broad operation names. It is not a command translation guide. Commands, object models, options and defaults vary by product release, flow and foundry. Check the installed Cadence or Synopsys documentation before using commercial commands.

| Design activity | OpenLane or OpenROAD flow | Synopsys ICC2 concept | Cadence Innovus concept |
| --- | --- | --- | --- |
| Read RTL and constraints | Verilator, Yosys, OpenSTA | RTL compile or import, constraints, synthesis handoff | Genus handoff, `init_design`, MMMC setup |
| Floorplan and I/O | OpenLane floorplan, OpenROAD I/O placement | Floorplan planning, pin placement | Floorplan, pin assignment |
| Power planning | OpenLane PDN generation | Create and connect power network | `addRing`, `addStripe`, `sroute` concepts |
| Standard-cell placement | Global and detailed placement in OpenROAD | Placement and placement optimization | Placement and `place_opt_design` concepts |
| Clock tree | TritonCTS | Clock tree synthesis | CCOpt / `ccopt_design` |
| Signal routing | Global and detailed routing in OpenROAD | Signal routing and route optimization | Global and detailed routing, `routeDesign` |
| Parasitic extraction and STA | OpenRCX and OpenSTA | Parasitic extraction and PrimeTime analysis | Parasitic extraction and Tempus analysis |
| Engineering change and optimization | Run-specific RTL or supported flow changes | ECO and optimization flow | ECO and optimization flow |
| Physical verification | Open PDK Magic, KLayout and Netgen checks | Commonly signoff-qualified external tools | Commonly signoff-qualified external tools |

Names in the final three columns are concepts and, where shown, familiar operation labels. They are approximate. The Silicon Lab commercial-command lesson is simulated. The live flow in this repository runs Yosys and OpenROAD.
