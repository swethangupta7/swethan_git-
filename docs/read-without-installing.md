# Read a physical-design run without installing tools

This walkthrough uses the actual `counter4` output in `live/example-output/`. It needs only a text editor. The saved DEF is a final routed layout from the SKY130 HD library.

## Read the DEF header and rows

Open `live/example-output/counter4.def` and find these lines:

```text
VERSION 5.8 ;
DESIGN counter4 ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 100000 100000 ) ;
ROW ROW_0 unithd 5520 10880 N DO 193 BY 1 STEP 460 0 ;
```

`VERSION` selects the DEF syntax version, and `DESIGN` names the top design. `UNITS` says each 1000 coordinate units is one micron. `DIEAREA` sets the lower-left and upper-right die coordinates, so this rectangle is 100 by 100 µm.

`ROW` identifies a named row and the placement site pattern. `unithd` is the site. `(5520, 10880)` is the row origin, or 5.52 by 10.88 µm. `N` is the row orientation. `DO 193 BY 1` repeats 193 sites horizontally and one site vertically. `STEP 460 0` spaces the repeated sites 0.46 µm horizontally. The DEF contains 28 alternating-orientation rows with a 2.72 µm vertical pitch.

The row height comes from the standard-cell library and this PDK's site definition. The core spans approximately 88.78 by 76.16 µm in this run. It can therefore fit 28 rows at 2.72 µm spacing. Changing die dimensions does not simply scale row count linearly. Core margins, row origins, power structures, site pitch, legal row rounding, and utilization all affect the result.

## Read the placed instances

Find `COMPONENTS 732 ;`. This section contains the 732 instances in the final DEF. Each `-` entry gives the instance name, library master, source, placement state, coordinates, and orientation. For example:

```text
- _20_ sky130_fd_sc_hd__dfxtp_1 + SOURCE DIST + PLACED ( 76060 67940 ) N ;
```

`_20_` is the instance name. `sky130_fd_sc_hd__dfxtp_1` is its library cell master. The coordinates are in the DEF's 1000-units-per-micron grid. `PLACED` indicates that legal placement has been assigned. `N` gives the orientation. Other entries include taps, decaps and filler cells. These rows make up `COMPONENTS`, even though not all components implement RTL logic.

## Read the pins

Find `PINS 8 ;`. This section contains the block interface pins and their physical pin shapes. The example includes power and ground pins `VPWR` and `VGND`, clock and reset inputs `clk` and `rst`, and the four-bit output `q[3:0]`. Each entry describes its net, direction, use, layer, and boundary location. Check that every logical interface port is represented and located on a legal edge and routing layer.

## Read the routed wires

After `NETS`, each net lists connections between cell pins or block pins, followed by routed metal segments and vias. `SPECIALNETS` describes power and ground shapes separately. The viewer draws standard-cell rows, instances, power-grid segments, and signal wire centerlines. It is a convenient view of DEF geometry. The `.gds` file contains the polygon layout geometry for a GDS viewer.

## Read the timing summary

Open `live/example-output/timing.rpt`:

```text
report_tns
tns 0.00
report_wns
wns 0.00
report_worst_slack -max (Setup)
worst slack 6.74
report_worst_slack -min (Hold)
worst slack 0.35
```

These numbers are in nanoseconds for the saved routed counter run.

1. `report_tns` requests **total negative slack**. It sums the negative slack on failing paths of the reported path group and analysis. `0.00` indicates that this summary reports no negative-slack paths.
2. `report_wns` requests **worst negative slack**. It is zero when no negative setup slack exists in that report. Here it is `0.00`.
3. `report_worst_slack -max (Setup)` reports the worst **setup** slack. Setup checks whether data reaches a receiving register before its capture edge. The reported `6.74 ns` is positive, so this analysis meets its setup requirement.
4. `report_worst_slack -min (Hold)` reports the worst **hold** slack. Hold checks that data does not change too soon after its capture edge. The reported `0.35 ns` is positive, so this analysis meets its hold requirement.

Negative setup or hold slack indicates a reported violation. TNS and WNS describe a specific report context. Always record which clock, path group, corner, mode and parasitic view the report used. Do not treat this short sample summary as a substitute for the detailed path and corner reports.

## Read DRC, LVS and antenna results

Open `live/example-output/manufacturability.rpt`:

- **Magic DRC violations: 0** means the run found no geometric violations under the Magic rules that were supplied to this flow.
- **Design is LVS clean** and matching counts of 30 nets mean the layout connectivity compared with the extracted schematic connectivity for this run.
- **Pin violations: 0** and **Net violations: 0** are the antenna checker summary for pins and nets.

These are useful flow checks against the installed open PDK's decks. A foundry may require different rule decks, extraction settings, approved tool versions, and additional signoff checks.

## Numbers to compare

The saved metrics report identifies 14 synthesized cells and 732 final physical components. The latter includes physical-only cells. The die is 10,000 µm². The placer target is 45% of its defined core area; the metrics value of 5200 placeable cells per square millimeter corresponds to approximately 52% of die area. Treat these as differently defined quantities. When comparing runs, keep the same metric definition, report stage, process corner, and constraints.
