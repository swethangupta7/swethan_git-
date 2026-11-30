# Project plan: floorplan a SKY130 SRAM block

This project extends the counter lab with a real hard macro. The selected SKY130A macro is `sky130_sram_1kbyte_1rw1r_32x256_8`. Its PDK includes matching LEF, Verilog and typical-corner Liberty views. The LEF master is 479.78 µm by 397.5 µm. Its dimensions alone occupy about 190,675 µm². Allow additional room for a core margin, ports, power delivery, standard cells, and routing channels. The existing 100 µm counter die cannot contain it.

## Inputs to collect

- RTL or a test wrapper that instantiates the selected macro with the exact PDK module name.
- `sky130_sram_1kbyte_1rw1r_32x256_8.lef` for macro geometry, pins, site and routing obstructions.
- `sky130_sram_1kbyte_1rw1r_32x256_8_TT_1p8V_25C.lib` for its typical timing model.
- `sky130_sram_1kbyte_1rw1r_32x256_8.v` for synthesis elaboration and connectivity.
- A synthesis black-box or macro-preservation policy, PDK setup, SDC and compatible power connections.

Do not combine views from a different macro variant. The macro timing model shown above is a typical view. This alone does not provide multi-corner macro timing signoff.

## Preflight checkpoint

1. Confirm the macro master and dimensions in its LEF.
2. Confirm the module name and pins in its Verilog model.
3. Confirm the macro's `dont_use` declaration and timing arcs in Liberty.
4. Check that synthesis preserves exactly one macro instance instead of inferring thousands of flip-flops.
5. Add the macro LEF and Liberty to the tool's platform setup before design initialization. The current Silicon Lab browser form does not expose macro-library setup or macro-placement Tcl. A real SRAM implementation therefore needs an extended configuration and flow script before it can be submitted through the browser workbench.
6. Choose a die from macro area plus core margin, power structures, I/O, standard cells, and channels. Begin at about 700 by 650 µm only as a layout trial, then check the resulting core and legal macro fit. This is a starting experiment, not a signoff recommendation.

## Floorplan study

Use OpenROAD floorplan controls with the exact PDK database and macro LEF. Place the SRAM on a legal orientation and location before standard-cell placement. Check that its pins face enough routing capacity and that the power pins connect. Create reproducible variants with a small, nominal, and large placement halo, plus two macro orientations where legal. Compare routes and congestion at a fixed die, then repeat with a larger die. Keep every variant's Tcl, config, DEF and report.

Record macro coordinates and orientation, core area, halo dimensions, channel width, placed standard-cell area, utilization definition, global-route overflow, signal wire length, setup and hold slack, power-grid warnings, IR estimate, DRC, LVS and antenna results. Check pin access near the macro and look for local congestion. A clear overview should show macro pins, halos, blockages, rows, power grid and routed nets.

## What this project teaches

The hard macro has fixed internal geometry. A halo reserves surrounding room. A placement blockage shapes where standard cells may enter, while a routing blockage protects internal or reserved routing geometry. Channels provide routes between pins and the rest of the block. Pin orientation affects route access. Placement density, die size and macro location interact, so compare controlled runs rather than choosing one setting from a generic rule.

The installed macro views provide educational timing and physical models. Macro simulation models, power characterization, process-corner availability, and verification-deck compatibility require separate checks. Validate all views against the installed PDK revision before interpreting results.
