# 5. Signal routing

**Input.** CTS database, legal placement, technology and cell LEFs, routing tracks and obstructions, layer limits, net constraints and antenna rules.

**What the tool does.** Global routing estimates paths and layer usage. Detailed routing assigns exact metal tracks and vias while obeying design rules. Repair steps can modify routes and insert antenna protection.

**Output.** Routed DEF and database, signal-wire geometry, wire-length summaries, router logs and routing-congestion reports under `results/routing/` and `logs/routing/`.

**What to check.** Review global-route overflow, detailed-route violations, opens and shorts, wire length, via count, antenna repair, and post-route timing.

**Common problem and fix.** Local congestion near a narrow channel may force detours or leave unrouted nets. Inspect the congestion map and net geometry. Adjust placement, macro channels, pin access, density or layer constraints, then rerun routing.

**Review question.** Why can the routed path be slower than the timing estimate made before routing?
