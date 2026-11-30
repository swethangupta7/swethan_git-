# Keep OpenLane's original batch flow, state and checks in a single Tcl process.
# Execution traces stop at procedure boundaries before the next tool is invoked.
proc checkpoint {stage command operation} {
    set root /design/control
    if {![file exists "$root/automatic"] && ![file exists "$root/go-$stage"]} {
        puts "WORKBENCH: Waiting before $stage"
        flush stdout
        set f [open "$root/waiting.tmp" w]
        puts $f $stage
        close $f
        file rename -force "$root/waiting.tmp" "$root/waiting"
        while {![file exists "$root/go-$stage"] && ![file exists "$root/automatic"]} {
            after 250
        }
    }
    file delete -force "$root/waiting"
    puts "WORKBENCH: Starting $stage"
    flush stdout
    close [open "$root/started-$stage" w]
}

proc attach_checkpoints {command operation} {
    foreach {procedure stage} {
        run_verilator_step synthesis
        run_floorplan floorplan
        run_placement_step placement
        run_cts_step cts
        run_routing_step routing
        run_parasitics_sta_step extraction
        run_magic_step verification
    } {
        trace add execution ::$procedure enter [list checkpoint $stage]
    }
}

proc watch_definition {command code result operation} {
    if {[lindex $command 1] eq "run_non_interactive_mode" && $code == 0} {
        trace add execution ::run_non_interactive_mode enter attach_checkpoints
        trace remove execution ::proc leave watch_definition
    }
}
trace add execution ::proc leave watch_definition
source /openlane/flow.tcl
