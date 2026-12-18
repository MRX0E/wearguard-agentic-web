// Deterministic demo seed dataset for WearGuard Desk.
// Covers 4 production lines (Line-31..Line-34) and 10 dual-metric wearing parts.

export const THRESHOLDS = {
  normal: "> 20% remaining lifespan",
  yellow: "<= 20% remaining lifespan (Watch)",
  orange: "<= 10% remaining lifespan (Warning)",
  red: "<= 0% remaining lifespan (Overdue / Critical)",
};

export const WINDOW_SLOTS = [
  "Tonight 20:00-21:00 Shift Gap",
  "Tomorrow 04:00-05:00 Night Gap",
  "Tomorrow 12:00-13:00 Midday Changeover",
  "Weekend 08:00-10:00 Planned PM",
];

export const INITIAL_PARTS = [
  {
    partId: "WP-3301",
    sku: "SKU-BLADE-90",
    partName: "Rotary Slitter Blade #1",
    lineId: "Line-33",
    station: "ST-04 Die Cut",
    lineLeader: "Wu Min",
    currentCycles: 124500,
    ratedCycles: 120000,
    currentHours: 1410,
    ratedHours: 1400,
    sopMinutes: 25,
    sopSteps: [
      "Lockout-tagout ST-04 rotary guard and verify zero-energy state.",
      "Release blade arbor clamp, inspect anvil surface, and install SKU-BLADE-90.",
      "Torque arbor bolts to 32 N·m, run 10-cycle dry proof cut, and sign off with line leader.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3302",
    sku: "SKU-SEAL-40",
    partName: "Heat-Seal Silicone Bar Upper",
    lineId: "Line-33",
    station: "ST-07 Thermal Seal",
    lineLeader: "Wu Min",
    currentCycles: 82400,
    ratedCycles: 80000,
    currentHours: 920,
    ratedHours: 900,
    sopMinutes: 30,
    sopSteps: [
      "Cool upper seal jaw below 45°C and isolate 240V heater breaker.",
      "Remove worn PTFE bar, clean aluminum platen, and seat SKU-SEAL-40 flush.",
      "Reheat to 185°C, verify 3-point peel strength test, and obtain line-leader verification.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3303",
    sku: "SKU-NOZZLE-08",
    partName: "Vacuum Pick Nozzle Bank A",
    lineId: "Line-33",
    station: "ST-02 Pick & Place",
    lineLeader: "Wu Min",
    currentCycles: 231000,
    ratedCycles: 250000,
    currentHours: 1840,
    ratedHours: 2000,
    sopMinutes: 15,
    sopSteps: [
      "Depressurize vacuum manifold and unlock quick-release nozzle collar.",
      "Replace ceramic tip with SKU-NOZZLE-08 and inspect O-ring seal.",
      "Confirm -72 kPa vacuum hold pressure during dry pick test.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3401",
    sku: "SKU-SPRING-DIE",
    partName: "Nitrogen Die Return Spring",
    lineId: "Line-34",
    station: "ST-05 Press Head",
    lineLeader: "Lin Tao",
    currentCycles: 153000,
    ratedCycles: 150000,
    currentHours: 1180,
    ratedHours: 1200,
    sopMinutes: 40,
    sopSteps: [
      "Engage press safety blocks and verify hydraulic bleed valve open.",
      "Unbolt nitrogen spring cartridge, inspect guide bushings, and mount SKU-SPRING-DIE.",
      "Check press return stroke repeatability across 20 test cycles.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3402",
    sku: "SKU-BELT-HTD5",
    partName: "Servo Indexing Belt X-Axis",
    lineId: "Line-34",
    station: "ST-03 Transfer Rail",
    lineLeader: "Lin Tao",
    currentCycles: 186000,
    ratedCycles: 200000,
    currentHours: 2820,
    ratedHours: 3000,
    sopMinutes: 35,
    sopSteps: [
      "Home X-axis gantry, isolate servo drive, and slacken idler tensioner.",
      "Fit SKU-BELT-HTD5 across drive pulley and tension to 85 Hz acoustic spec.",
      "Run laser homing calibration and confirm +/- 0.02 mm positioning.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3403",
    sku: "SKU-PIN-12",
    partName: "Hardened Fixture Locating Pin",
    lineId: "Line-34",
    station: "ST-01 Alignment Jig",
    lineLeader: "Lin Tao",
    currentCycles: 412000,
    ratedCycles: 500000,
    currentHours: 2100,
    ratedHours: 2500,
    sopMinutes: 20,
    sopSteps: [
      "Clear carrier pallet and extract worn locating pin with collet puller.",
      "Press-fit SKU-PIN-12 and verify concentricity with dial indicator.",
      "Pass master gauge pallet through ST-01 before line restart.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3101",
    sku: "SKU-ROLLER-55",
    partName: "Pinch Drive Feed Roller",
    lineId: "Line-31",
    station: "ST-02 Infeed",
    lineLeader: "Zhao Rui",
    currentCycles: 168000,
    ratedCycles: 200000,
    currentHours: 1620,
    ratedHours: 2000,
    sopMinutes: 20,
    sopSteps: [
      "Release pneumatic nip cylinder and lift upper feed shaft.",
      "Swap urethane roller with SKU-ROLLER-55 and verify keyway seating.",
      "Measure web feed slip under 15 m/min test jog.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3102",
    sku: "SKU-FILTER-05",
    partName: "Pneumatic Coalescing Filter",
    lineId: "Line-31",
    station: "ST-01 Air Prep",
    lineLeader: "Zhao Rui",
    currentCycles: 120000,
    ratedCycles: 300000,
    currentHours: 1120,
    ratedHours: 2400,
    sopMinutes: 10,
    sopSteps: [
      "Shut main FRL isolation valve and bleed downstream air pressure.",
      "Unscrew polycarbonate bowl, swap SKU-FILTER-05 element, and reseal.",
      "Restore 0.6 MPa supply and confirm differential pressure gauge in green.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
  {
    partId: "WP-3201",
    sku: "SKU-HEATER-350",
    partName: "Zone-2 Cartridge Heater",
    lineId: "Line-32",
    station: "ST-06 Cure Tunnel",
    lineLeader: "Sun Wei",
    currentCycles: 94000,
    ratedCycles: 100000,
    currentHours: 1380,
    ratedHours: 1500,
    sopMinutes: 25,
    sopSteps: [
      "Verify Zone-2 tunnel block cooled below 40°C and lock out heater circuit.",
      "Disconnect Type-K thermocouple lead, slide out spent element, apply anti-seize, and insert SKU-HEATER-350.",
      "Check insulation resistance (>20 MΩ) and ramp Zone-2 to 160°C setpoint.",
    ],
    status: "dispatched",
    activeWorkOrderId: "WO-2026-1001",
    stageNote: "",
  },
  {
    partId: "WP-3202",
    sku: "SKU-BEARING-6205",
    partName: "Main Spindle Bearing 6205-2RS",
    lineId: "Line-32",
    station: "ST-04 Rotary Head",
    lineLeader: "Sun Wei",
    currentCycles: 290000,
    ratedCycles: 600000,
    currentHours: 2200,
    ratedHours: 4000,
    sopMinutes: 45,
    sopSteps: [
      "Isolate spindle motor and dismount rotary head flange.",
      "Pull outer race, clean housing bore, and induction-mount SKU-BEARING-6205.",
      "Check axial runout (<0.01 mm) and vibration RMS at 1800 RPM.",
    ],
    status: "active",
    activeWorkOrderId: null,
    stageNote: "",
  },
];

export const INITIAL_DISPATCHED_ORDERS = [
  {
    workOrderId: "WO-2026-1001",
    partIds: ["WP-3201"],
    completedPartIds: [],
    linesAffected: ["Line-32"],
    windowSlot: "Today 14:00-15:00 Shift Gap",
    technician: "Tech M. Lin",
    totalSopMinutes: 25,
    dispatchedAt: "2026-12-18T13:15:00Z",
    status: "open",
  },
];

export function computeWearMetrics(part) {
  const remainingCycles = part.ratedCycles - part.currentCycles;
  const remainingHours = part.ratedHours - part.currentHours;
  const remainingCyclesRatio = remainingCycles / part.ratedCycles;
  const remainingHoursRatio = remainingHours / part.ratedHours;
  const remainingRatio = Math.min(remainingCyclesRatio, remainingHoursRatio);
  const governingMetric = remainingCyclesRatio <= remainingHoursRatio ? "cycles" : "hours";

  let alertTier = "NORMAL";
  if (remainingRatio <= 0) {
    alertTier = "RED";
  } else if (remainingRatio <= 0.1) {
    alertTier = "ORANGE";
  } else if (remainingRatio <= 0.2) {
    alertTier = "YELLOW";
  }

  return {
    remainingCycles,
    remainingHours,
    remainingCyclesPct: Number((remainingCyclesRatio * 100).toFixed(1)),
    remainingHoursPct: Number((remainingHoursRatio * 100).toFixed(1)),
    remainingRatio: Number(remainingRatio.toFixed(4)),
    remainingPct: Number((remainingRatio * 100).toFixed(1)),
    governingMetric,
    alertTier,
  };
}
