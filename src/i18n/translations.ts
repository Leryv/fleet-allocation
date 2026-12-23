import type { PresetId } from '../store/allocationSlice';
import type { Locale } from '../store/uiSlice';
import type {
  ConstraintKey,
  DeliveryWindow,
  DestinationZone,
  UtilizationClass,
  VehicleCategory,
} from '../types/domain';

export interface TranslationBundle {
  brand: {
    title: string;
    subtitle: string;
    caseStudyTag: string;
    author: string;
  };
  nav: {
    planner: string;
    deliveries: string;
    constraints: string;
    caseStudy: string;
    plannerShort: string;
    deliveriesShort: string;
    constraintsShort: string;
    caseStudyShort: string;
    skipToContent: string;
    openMenu: string;
  };
  header: {
    resetDemo: string;
    dataBadge: string;
    themeLight: string;
    themeDark: string;
    toggleThemeAria: string;
    languageAria: string;
  };
  disclaimers: {
    simulation: string;
    illustrative: string;
  };
  presets: Record<PresetId, { label: string; description: string }>;
  categories: Record<VehicleCategory, string>;
  windows: Record<DeliveryWindow, string>;
  zones: Record<DestinationZone, string>;
  classes: Record<UtilizationClass, { label: string; interpretation: string; rule: string }>;
  constraintDetails: Record<ConstraintKey, { name: string; explanation: string }>;
  planner: {
    eyebrow: string;
    pageTitle: string;
    pageSubtitle: string;
    quickTryTitle: string;
    quickTrySteps: Array<{ title: string; description: string }>;
    kpi: {
      selectedOrders: string;
      totalLoad: string;
      resultingTrips: string;
      avgVso: string;
      ofOrders: string;
      singleDrop: string;
      multiDrop: string;
      vehiclesSaved: string;
      vsBaseline: string;
      dominantTier: string;
    };
    ordersCardTitle: string;
    ordersCardSubtitle: string;
    selectAll: string;
    clearAll: string;
    singleDropTag: string;
    multiDropTag: string;
    vehicleCardTitle: string;
    vehicleCardSubtitle: string;
    allActiveLabel: string;
    focusedVehicleHint: string;
    runOptimization: string;
    optimizedBanner: string;
    comparisonHeading: string;
    firstFitLabel: string;
    firstFitSub: string;
    vsoBfdLabel: string;
    vsoBfdSub: string;
    firstFitRegionAria: string;
    vsoBfdRegionAria: string;
    tripCountLabel: string;
    assignedLabel: string;
    unassignedLabel: string;
    avgVsoLabel: string;
    avgVolLabel: string;
    avgPayLabel: string;
    optimalTripsLabel: string;
    localSearchMovesLabel: string;
    stopsLabel: string;
    stopSequenceLabel: string;
    volumeBarLabel: string;
    payloadBarLabel: string;
    vsoBreakdownLabel: string;
    bottleneckLabel: string;
    bottleneckVolume: string;
    bottleneckPayload: string;
    bottleneckBalanced: string;
    noTripsEmpty: string;
    columns: {
      order: string;
      hubZone: string;
      stopDrop: string;
      window: string;
      volume: string;
      payload: string;
      allowed: string;
    };
    footerDeltaTitle: string;
    footerDeltaSaved: string;
    footerDeltaSame: string;
    footerDeltaVsoGain: string;
  };
  deliveries: {
    pageTitle: string;
    pageSubtitle: string;
    addOrderButton: string;
    editOrderTitle: string;
    addOrderTitle: string;
    saveOrder: string;
    cancel: string;
    presetHeading: string;
    boundaryQuickTitle: string;
    boundaryQuickDesc: string;
    searchPlaceholder: string;
    filterZone: string;
    filterOrigin: string;
    filterWindow: string;
    allFilter: string;
    includedLabel: string;
    excludedLabel: string;
    includeToggleAria: string;
    editAria: string;
    removeAria: string;
    tableHeading: (count: number) => string;
    columns: {
      include: string;
      order: string;
      origin: string;
      zone: string;
      stop: string;
      window: string;
      volume: string;
      payload: string;
      categories: string;
      actions: string;
    };
    form: {
      orderCode: string;
      origin: string;
      zone: string;
      stopId: string;
      window: string;
      volume: string;
      payload: string;
      allowedCategories: string;
    };
    confirmDelete: string;
  };
  constraints: {
    pageTitle: string;
    pageSubtitle: string;
    fleetCatalogTitle: string;
    fleetCatalogSub: string;
    activeLabel: string;
    inactiveLabel: string;
    maxVolume: string;
    maxPayload: string;
    maxStops: string;
    inspectVehicle: string;
    labTitle: string;
    labSubtitle: string;
    selectVehicleLabel: string;
    usedVolumeLabel: string;
    usedPayloadLabel: string;
    formulaCardTitle: string;
    formulaBreakdownTitle: string;
    quickBoundariesLabel: string;
    boundaryNote: string;
    ratioVolume: string;
    ratioPayload: string;
    exactVso: string;
    classificationLabel: string;
    overflowWarning: string;
    constraintsListTitle: string;
    thresholdsTableTitle: string;
  };
  caseStudy: {
    pageTitle: string;
    pageSubtitle: string;
    availabilityNote: string;
    tabs: {
      overview: string;
      diagrams: string;
      algorithms: string;
      decisions: string;
      code: string;
    };
    overviewHeading: string;
    contextLabel: string;
    whyFirstFitTitle: string;
    problemSummary: string;
    overviewParagraphs: string[];
    businessContext: string;
    whyFirstFitPoints: string[];
    constraintsHeading: string;
    vsoModelHeading: string;
    diagramsHeading: string;
    algorithmsHeading: string;
    firstFitStepsTitle: string;
    vsoBfdStepsTitle: string;
    firstFitSteps: string[];
    vsoBfdSteps: string[];
    localSearchNote: string;
    decisionsHeading: string;
    contextField: string;
    alternativesField: string;
    whyField: string;
    tradeOffField: string;
    codeHeading: string;
    highlightTitle: string;
    highlightSummary: string;
    codeLabel: string;
    limitationsHeading: string;
    learnedHeading: string;
    limitations: string[];
    whatILearned: string[];
    atAGlanceTitle: string;
    caseStudyStackLabel: string;
    simulationStackLabel: string;
    disclosureLabel: string;
    disclosureValue: string;
  };
  footer: {
    contactTitle: string;
    educationLabel: string;
    experienceLabel: string;
    note: string;
  };
}

export const translations: Record<Locale, TranslationBundle> = {
  en: {
    brand: {
      title: 'Fleet Allocation',
      subtitle: 'VSO-BFD Workbench',
      caseStudyTag: 'Case Study 03',
      author: 'Andika Ibnu Mubarok',
    },
    nav: {
      planner: 'Trip Planner',
      deliveries: 'Delivery Queue',
      constraints: 'Fleet & VSO Lab',
      caseStudy: 'Case Study',
      plannerShort: 'Planner',
      deliveriesShort: 'Queue',
      constraintsShort: 'VSO Lab',
      caseStudyShort: 'Docs',
      skipToContent: 'Skip to main content',
      openMenu: 'Open navigation menu',
    },
    header: {
      resetDemo: 'Reset Mock Data',
      dataBadge: 'Simulation · Illustrative Data',
      themeLight: 'Light',
      themeDark: 'Dark',
      toggleThemeAria: 'Toggle color theme',
      languageAria: 'Switch language',
    },
    disclaimers: {
      simulation:
        'Interactive client-side simulation using mock data (Redux state, no database). Not production data.',
      illustrative: 'Illustrative example with invented data. Not production results.',
    },
    presets: {
      'mixed-bottleneck': {
        label: 'Mixed Bottleneck',
        description:
          '8 Corridor-North/East/South orders arriving small-first so FIRST_FIT wastes a large vehicle while VSO-BFD consolidates cleanly.',
      },
      'multi-hub-constraints': {
        label: 'Multi-Hub Constraints',
        description:
          'Orders split across Hub-Jakarta and Hub-Bekasi with separate AM/PM windows and strict stop limits.',
      },
      'tight-capacity-stress': {
        label: 'Tight Capacity Stress',
        description:
          'Near-exact-fit loads testing PERFECT (100%) and OPTIMAL (80–<100%) boundaries under payload bottlenecks.',
      },
      'vso-boundary-showcase': {
        label: 'VSO Boundary Showcase',
        description:
          'Calibrated 10 m³ / 1,000 kg reference loads demonstrating 0.4999, 0.5, 0.7999, 0.8, 0.9999, 1.0, and >1.0.',
      },
    },
    categories: {
      BLIND_VAN: 'Blind Van',
      CDE_BOX: 'CDE Box',
      CDD_BOX: 'CDD Box',
      REEFER_BOX: 'Reefer Box',
      WINGBOX: 'Wingbox',
    },
    windows: {
      AM_WINDOW: 'AM Window',
      PM_WINDOW: 'PM Window',
      COLD_CHAIN: 'Cold Chain',
    },
    zones: {
      'Corridor-North': 'Corridor North',
      'Corridor-East': 'Corridor East',
      'Corridor-South': 'Corridor South',
    },
    classes: {
      PERFECT: {
        label: 'PERFECT',
        rule: 'VSO = 100%',
        interpretation: 'Bottleneck dimension completely filled without exceeding either limit.',
      },
      OPTIMAL: {
        label: 'OPTIMAL',
        rule: '80% ≤ VSO < 100%',
        interpretation: 'High utilization across the limiting dimension.',
      },
      MODERATE: {
        label: 'MODERATE',
        rule: '50% ≤ VSO < 80%',
        interpretation: 'Acceptable but leaves noticeable spare capacity.',
      },
      LOW: {
        label: 'LOW',
        rule: 'VSO < 50%',
        interpretation: 'Under-utilized trip; candidate for consolidation if constraints allow.',
      },
      OVER_CAPACITY: {
        label: 'OVER_CAPACITY',
        rule: 'Either dimension > 100%',
        interpretation: 'Invalid allocation; blocked by the feasibility validator.',
      },
    },
    constraintDetails: {
      ORIGIN_PARTITION: {
        name: 'Origin partitioning',
        explanation: 'Orders can only be assigned to vehicles stationed at the matching origin hub.',
      },
      DESTINATION_GROUPING: {
        name: 'Destination grouping',
        explanation: 'Orders consolidated onto the same trip must share the same destination corridor.',
      },
      VEHICLE_CATEGORY: {
        name: 'Vehicle category suitability',
        explanation: 'An order can only load onto a vehicle category explicitly permitted for that shipment.',
      },
      DELIVERY_ORDER_CONSTRAINT: {
        name: 'Delivery order constraints',
        explanation: 'Orders grouped onto a trip must match compatible delivery-window requirements.',
      },
      MAX_STOPS: {
        name: 'Maximum stops per trip',
        explanation: 'The count of distinct drop-off stops on a trip cannot exceed the vehicle limit.',
      },
      VOLUME_CAPACITY: {
        name: 'Vehicle volume capacity',
        explanation: 'Cumulative shipment volume (m³) must stay at or below vehicle cubic capacity.',
      },
      PAYLOAD_CAPACITY: {
        name: 'Vehicle payload capacity',
        explanation: 'Cumulative shipment weight (kg) must stay at or below vehicle payload limit.',
      },
    },
    planner: {
      eyebrow: 'Project 03 · Interactive Trip Optimization Planner',
      pageTitle: 'Logistics Fleet Allocation System',
      pageSubtitle:
        'Assigns delivery orders to vehicles under 7 capacity and routing constraints, comparing FIRST_FIT with VSO-aware Best-Fit Decreasing.',
      quickTryTitle: 'Recruiter Quick-Try Guide',
      quickTrySteps: [
        {
          title: 'Select Orders',
          description: 'Toggle single-drop & multi-drop candidates below or load a preset.',
        },
        {
          title: 'Inspect Fleet & Run',
          description: 'Review capacity specs, optionally focus a vehicle, and trigger optimization.',
        },
        {
          title: 'Inspect VSO & Stops',
          description: 'Compare dual CBM/Weight bars, stop sequences, and baseline deltas.',
        },
      ],
      kpi: {
        selectedOrders: 'Selected Orders',
        totalLoad: 'Total Load (CBM / kg)',
        resultingTrips: 'Optimized Trips',
        avgVso: 'Average VSO Score',
        ofOrders: 'of',
        singleDrop: 'single-drop',
        multiDrop: 'multi-drop',
        vehiclesSaved: 'vehicle(s) saved vs baseline',
        vsBaseline: 'FIRST_FIT avg',
        dominantTier: 'Dominant tier',
      },
      ordersCardTitle: '1. Select Delivery Orders',
      ordersCardSubtitle:
        'Checked orders participate in both FIRST_FIT and VSO-BFD optimization runs.',
      selectAll: 'Select All',
      clearAll: 'Clear Selection',
      singleDropTag: 'Single-Drop',
      multiDropTag: 'Multi-Drop',
      vehicleCardTitle: '2. Fleet Vehicles & Run',
      vehicleCardSubtitle:
        'Active vehicles are eligible during assignment. Click a vehicle card to inspect capacity specs.',
      allActiveLabel: 'active',
      focusedVehicleHint: 'Focused capacity spec',
      runOptimization: 'Run Optimization',
      optimizedBanner: 'Deterministic optimization recomputed for the selected orders and active fleet.',
      comparisonHeading: '3. Strategy Comparison: Baseline vs VSO-BFD',
      firstFitLabel: 'FIRST_FIT (Baseline)',
      firstFitSub: 'Arrival-order placement without sorting or local search.',
      vsoBfdLabel: 'VSO-BFD + Local Search',
      vsoBfdSub: 'Partitioned, bottleneck-sorted, and consolidated with relocate + swap moves.',
      firstFitRegionAria: 'FIRST_FIT allocation result',
      vsoBfdRegionAria: 'VSO-BFD + Local Search allocation result',
      tripCountLabel: 'Trips',
      assignedLabel: 'Assigned',
      unassignedLabel: 'Unassigned',
      avgVsoLabel: 'Avg VSO',
      avgVolLabel: 'Avg Vol',
      avgPayLabel: 'Avg Payload',
      optimalTripsLabel: 'Optimal/Perfect',
      localSearchMovesLabel: 'Local Search Moves',
      stopsLabel: 'stops',
      stopSequenceLabel: 'Ordered Stop Sequence',
      volumeBarLabel: 'Volume (CBM)',
      payloadBarLabel: 'Payload (kg)',
      vsoBreakdownLabel: 'VSO Calculation',
      bottleneckLabel: 'Bottleneck',
      bottleneckVolume: 'Volume',
      bottleneckPayload: 'Payload',
      bottleneckBalanced: 'Balanced',
      noTripsEmpty: 'Select at least one order and keep a compatible vehicle active to generate trips.',
      columns: {
        order: 'Order',
        hubZone: 'Hub / Corridor',
        stopDrop: 'Stop & Drop Type',
        window: 'Window',
        volume: 'Volume',
        payload: 'Payload',
        allowed: 'Allowed Fleet',
      },
      footerDeltaTitle: 'Allocation Comparison Summary',
      footerDeltaSaved: 'fewer vehicles used than FIRST_FIT baseline',
      footerDeltaSame: 'Same vehicle count as FIRST_FIT baseline on this order set',
      footerDeltaVsoGain: 'avg VSO delta vs baseline',
    },
    deliveries: {
      pageTitle: 'Orders & Delivery Queue',
      pageSubtitle:
        'Filter, inspect, add, edit, or toggle delivery orders included in optimization. Load calibrated boundary presets to inspect threshold classification.',
      addOrderButton: 'Add Mock Order',
      editOrderTitle: 'Edit Mock Delivery Order',
      addOrderTitle: 'Add Mock Delivery Order',
      saveOrder: 'Save Order',
      cancel: 'Cancel',
      presetHeading: 'Quick Scenario Presets',
      boundaryQuickTitle: 'Exact VSO Boundary Demos',
      boundaryQuickDesc:
        'Jump straight to calibrated 10 m³ / 1,000 kg reference orders testing 0.4999, 0.5, 0.7999, 0.8, 0.9999, 1.0, and >1.0.',
      searchPlaceholder: 'Search order code or stop ID…',
      filterZone: 'Corridor',
      filterOrigin: 'Origin Hub',
      filterWindow: 'Window',
      allFilter: 'All',
      includedLabel: 'Included',
      excludedLabel: 'Excluded',
      includeToggleAria: 'Include order in optimization',
      editAria: 'Edit order',
      removeAria: 'Remove order',
      tableHeading: (count: number) => `Mock Delivery Orders (${count})`,
      columns: {
        include: 'Plan',
        order: 'Order Code',
        origin: 'Origin',
        zone: 'Corridor',
        stop: 'Stop ID',
        window: 'Window',
        volume: 'Volume (m³)',
        payload: 'Payload (kg)',
        categories: 'Categories',
        actions: 'Actions',
      },
      form: {
        orderCode: 'Order Code',
        origin: 'Origin Hub',
        zone: 'Destination Corridor',
        stopId: 'Stop ID',
        window: 'Delivery Window',
        volume: 'Volume (m³)',
        payload: 'Payload (kg)',
        allowedCategories: 'Allowed Vehicle Categories',
      },
      confirmDelete: 'Remove this mock order?',
    },
    constraints: {
      pageTitle: 'Vehicle Fleet & VSO Boundary Lab',
      pageSubtitle:
        'Inspect vehicle capacities, toggle fleet availability, and test exact VSO formula thresholds (0.4999 → 0.5 → 0.7999 → 0.8 → 0.9999 → 1.0 → >1.0).',
      fleetCatalogTitle: 'Fleet Vehicle Catalog',
      fleetCatalogSub: 'Availability toggles immediately recalculate trips on the planner.',
      activeLabel: 'Active',
      inactiveLabel: 'Inactive',
      maxVolume: 'Max Volume',
      maxPayload: 'Max Payload',
      maxStops: 'Max Stops',
      inspectVehicle: 'Use in VSO Lab',
      labTitle: 'Interactive VSO Formula & Boundary Explorer',
      labSubtitle:
        'Adjust load volume and payload against the selected vehicle to watch dual utilization bars and threshold badges update live.',
      selectVehicleLabel: 'Reference Vehicle',
      usedVolumeLabel: 'Load Volume (m³)',
      usedPayloadLabel: 'Load Payload (kg)',
      formulaCardTitle: 'Active Formula',
      formulaBreakdownTitle: 'Live Ratio Calculation',
      quickBoundariesLabel: 'Jump to Exact Boundary',
      boundaryNote:
        'VSO_EPSILON = 1e-9 guards floating-point sums so 0.1 + 0.2 or exact 1.0 ratios never misclassify.',
      ratioVolume: 'Volume Ratio',
      ratioPayload: 'Payload Ratio',
      exactVso: 'Computed VSO',
      classificationLabel: 'Utilization Class',
      overflowWarning: 'Exceeds vehicle physical limit — feasibility validator blocks this load.',
      constraintsListTitle: '7 Hard Constraints Enforced',
      thresholdsTableTitle: 'Utilization Classification Thresholds',
    },
    caseStudy: {
      pageTitle: 'Architecture & Case Study',
      pageSubtitle:
        'Sanitized engineering write-up covering constraints, VSO formula design, SVG pipeline diagrams, architectural decisions, and limitations.',
      availabilityNote:
        'Sanitized algorithmic case study with live client-side Redux simulation (illustrative mock data)',
      tabs: {
        overview: 'Overview & Rules',
        diagrams: 'Pipeline Diagrams',
        algorithms: 'Algorithm Breakdown',
        decisions: 'Technical Decisions',
        code: 'Code & Lessons',
      },
      overviewHeading: 'Overview',
      contextLabel: 'Context:',
      whyFirstFitTitle: 'Why simple FIRST_FIT falls short',
      problemSummary:
        'A single order can be light but bulky (volume-bottlenecked) or small but heavy (payload-bottlenecked). Assigning orders strictly in arrival order leaves half-filled trips and fragments corridors across extra vehicles.',
      overviewParagraphs: [
        'Choosing delivery vehicles purely by availability often wastes cubic space or payload capacity and risks violating routing, stop, or vehicle-suitability constraints.',
        'This project models fleet allocation as a constrained multi-dimensional packing recommender comparing a baseline FIRST_FIT strategy with a VSO-aware Best-Fit Decreasing (BFD) heuristic enhanced by deterministic local search.',
        'Every percentage, VSO score, and utilization class shown in this workbench is computed live by pure TypeScript helpers covered by unit tests — never hand-typed or hardcoded.',
      ],
      businessContext:
        'Dispatch teams need repeatable recommendations explaining why a set of delivery orders fits on specific vehicles while respecting origin hubs, destination corridors, stop limits, delivery windows, and physical limits in both volume and weight.',
      whyFirstFitPoints: [
        'Arrival-order dependency: placing an early small order into a large vehicle can block a later heavy or bulky order that needed that exact vehicle.',
        'Single-dimension blindness: FIRST_FIT checks feasibility only, ignoring whether volume or payload is the tighter bottleneck dimension.',
        'No consolidation pass: once an order is assigned, FIRST_FIT never revisits earlier decisions to merge under-utilized trips or balance loads.',
      ],
      constraintsHeading: '7 Enforced Constraints',
      vsoModelHeading: 'VSO Utilization Model',
      diagramsHeading: 'Pipeline Diagrams',
      algorithmsHeading: 'Algorithm Breakdown',
      firstFitStepsTitle: 'FIRST_FIT',
      vsoBfdStepsTitle: 'VSO-Aware BFD + Local Search',
      firstFitSteps: [
        'Process active delivery orders in their original input sequence.',
        'Try each already-open trip in order; place the order into the first feasible trip passing all 7 constraints.',
        'If no open trip fits, open the first unused compatible active vehicle from the fleet list.',
        'If no vehicle fits, record the order as unassigned with the blocking constraint reason.',
      ],
      vsoBfdSteps: [
        'Partition orders by origin hub so cross-hub trips are never mixed.',
        'Group orders by compatible destination corridor and delivery-window constraint.',
        'Sort groups by normalized total demand and sort orders inside each group descending by dominant bottleneck dimension (volume vs. payload).',
        'Place each order into the feasible open trip that maximizes resulting VSO (breaking ties by smaller volume/payload imbalance), or open a well-matched unused vehicle using remaining-group lookahead.',
        'Run deterministic local search (relocate orders out of low-VSO trips + 1-for-1 compatible swaps) without violating any constraint.',
        'Validate every final trip with computeVso() and classify() and emit the structured recommendation.',
      ],
      localSearchNote:
        'Local search here uses deterministic illustrative moves (single-order relocation from low-VSO trips and 1-for-1 compatible swaps) to demonstrate the concept clearly.',
      decisionsHeading: 'Important Technical Decisions',
      contextField: 'Context',
      alternativesField: 'Alternatives considered',
      whyField: 'Why chosen',
      tradeOffField: 'Trade-off',
      codeHeading: 'Implementation Highlights, Limitations & Lessons',
      highlightTitle: 'Boundary-Safe VSO Classification',
      highlightSummary:
        'The classification helper checks overflow on both volume and payload dimensions independently before mapping VSO into PERFECT, OPTIMAL, MODERATE, or LOW using an explicit floating-point epsilon (1e-9).',
      codeLabel: 'Illustrative, not production code',
      limitationsHeading: 'Trade-offs & Limitations',
      learnedHeading: 'What I Learned',
      limitations: [
        'This is a deterministic heuristic, not a mathematically guaranteed global optimum for arbitrary large-scale fleets.',
        'All presets and order entries are illustrative mock data created for demonstration — not production logistics results.',
        'Real-world route distance matrices, driver shift hours, loading dock time slots, and traffic variations are outside the scope of this model.',
      ],
      whatILearned: [
        'How multi-dimensional capacity constraints behave differently from classic 1D bin packing.',
        'Why explicit floating-point tolerance and boundary unit tests (0.4999, 0.5, 0.7999, 0.8, 0.9999, 1.0, >1.0) matter for deterministic business rules.',
        'Structuring heuristic pipelines so each stage (partition, group, sort, place, local search, validate) stays readable and debuggable.',
        'Communicating trade-offs honestly by comparing against a simple baseline on the exact same input.',
      ],
      atAGlanceTitle: 'At a Glance',
      caseStudyStackLabel: 'Conceptual Stack',
      simulationStackLabel: 'Simulation Stack',
      disclosureLabel: 'Disclosure',
      disclosureValue: 'Sanitized algorithmic case study',
    },
    footer: {
      contactTitle: 'Contact',
      educationLabel: 'Education',
      experienceLabel: 'Background',
      note: 'Client-side portfolio simulation. Zero backend, zero tracking, zero confidential data.',
    },
  },
  id: {
    brand: {
      title: 'Alokasi Armada',
      subtitle: 'Workbench VSO-BFD',
      caseStudyTag: 'Studi Kasus 03',
      author: 'Andika Ibnu Mubarok',
    },
    nav: {
      planner: 'Perencana Trip',
      deliveries: 'Antrean Order',
      constraints: 'Armada & Lab VSO',
      caseStudy: 'Studi Kasus',
      plannerShort: 'Planner',
      deliveriesShort: 'Antrean',
      constraintsShort: 'Lab VSO',
      caseStudyShort: 'Dokumen',
      skipToContent: 'Lewati ke konten utama',
      openMenu: 'Buka menu navigasi',
    },
    header: {
      resetDemo: 'Reset Data Simulasi',
      dataBadge: 'Simulasi · Data Ilustratif',
      themeLight: 'Terang',
      themeDark: 'Gelap',
      toggleThemeAria: 'Ubah tema warna',
      languageAria: 'Ubah bahasa',
    },
    disclaimers: {
      simulation:
        'Simulasi interaktif di sisi klien menggunakan data tiruan (state Redux, tanpa database). Bukan data produksi.',
      illustrative: 'Contoh ilustratif dengan data rekaan. Bukan hasil produksi.',
    },
    presets: {
      'mixed-bottleneck': {
        label: 'Bottleneck Campuran',
        description:
          '8 order Corridor-North/East/South datang dari ukuran kecil dulu sehingga FIRST_FIT memboroskan truk besar, sementara VSO-BFD mengonsolidasikan dengan rapi.',
      },
      'multi-hub-constraints': {
        label: 'Kendala Multi-Hub',
        description:
          'Order terbagi di Hub-Jakarta dan Hub-Bekasi dengan jendela AM/PM terpisah serta batas stop ketat.',
      },
      'tight-capacity-stress': {
        label: 'Uji Kapasitas Ketat',
        description:
          'Muatan nyaris pas untuk menguji batas PERFECT (100%) dan OPTIMAL (80–<100%) pada bottleneck bobot.',
      },
      'vso-boundary-showcase': {
        label: 'Contoh Batas VSO',
        description:
          'Order referensi 10 m³ / 1.000 kg yang dikalibrasi untuk menguji 0,4999, 0,5, 0,7999, 0,8, 0,9999, 1,0, dan >1,0.',
      },
    },
    categories: {
      BLIND_VAN: 'Blind Van',
      CDE_BOX: 'CDE Box',
      CDD_BOX: 'CDD Box',
      REEFER_BOX: 'Reefer Box',
      WINGBOX: 'Wingbox',
    },
    windows: {
      AM_WINDOW: 'Jendela Pagi',
      PM_WINDOW: 'Jendela Sore',
      COLD_CHAIN: 'Rantai Dingin',
    },
    zones: {
      'Corridor-North': 'Koridor Utara',
      'Corridor-East': 'Koridor Timur',
      'Corridor-South': 'Koridor Selatan',
    },
    classes: {
      PERFECT: {
        label: 'PERFECT',
        rule: 'VSO = 100%',
        interpretation: 'Dimensi bottleneck terisi penuh tanpa melampaui batas volume maupun bobot.',
      },
      OPTIMAL: {
        label: 'OPTIMAL',
        rule: '80% ≤ VSO < 100%',
        interpretation: 'Utilisasi tinggi pada dimensi yang paling membatasi.',
      },
      MODERATE: {
        label: 'MODERATE',
        rule: '50% ≤ VSO < 80%',
        interpretation: 'Cukup baik namun masih menyisakan kapasitas cadangan yang terlihat.',
      },
      LOW: {
        label: 'LOW',
        rule: 'VSO < 50%',
        interpretation: 'Trip kurang terutilisasi; kandidat konsolidasi bila kendala mengizinkan.',
      },
      OVER_CAPACITY: {
        label: 'OVER_CAPACITY',
        rule: 'Salah satu dimensi > 100%',
        interpretation: 'Alokasi tidak valid; diblokir oleh validator kelayakan.',
      },
    },
    constraintDetails: {
      ORIGIN_PARTITION: {
        name: 'Partisi hub asal',
        explanation: 'Order hanya dapat ditugaskan ke armada yang berada di hub asal yang sama.',
      },
      DESTINATION_GROUPING: {
        name: 'Pengelompokan tujuan',
        explanation: 'Order dalam satu trip wajib berada pada koridor tujuan yang sama.',
      },
      VEHICLE_CATEGORY: {
        name: 'Kesesuaian kategori kendaraan',
        explanation: 'Order hanya boleh dimuat ke kategori armada yang diizinkan untuk pengiriman tersebut.',
      },
      DELIVERY_ORDER_CONSTRAINT: {
        name: 'Kendala jendela pengiriman',
        explanation: 'Order dalam satu trip harus memiliki jendela pengiriman yang kompatibel.',
      },
      MAX_STOPS: {
        name: 'Batas maksimum titik stop',
        explanation: 'Jumlah titik pengantaran unik pada satu trip tidak boleh melebihi batas kendaraan.',
      },
      VOLUME_CAPACITY: {
        name: 'Kapasitas volume kendaraan',
        explanation: 'Total volume pengiriman (m³) tidak boleh melebihi kapasitas kubik armada.',
      },
      PAYLOAD_CAPACITY: {
        name: 'Kapasitas bobot kendaraan',
        explanation: 'Total berat pengiriman (kg) tidak boleh melebihi batas muatan armada.',
      },
    },
    planner: {
      eyebrow: 'Proyek 03 · Perencana Optimasi Trip Interaktif',
      pageTitle: 'Sistem Alokasi Armada Logistik',
      pageSubtitle:
        'Menugaskan order pengiriman ke kendaraan dengan 7 kendala kapasitas & rute, membandingkan FIRST_FIT dengan VSO-aware Best-Fit Decreasing.',
      quickTryTitle: 'Panduan Uji Cepat Perekrut',
      quickTrySteps: [
        {
          title: 'Pilih Order',
          description: 'Centang kandidat single-drop & multi-drop di bawah atau muat preset skenario.',
        },
        {
          title: 'Cek Armada & Jalankan',
          description: 'Tinjau spesifikasi kapasitas, pilih fokus unit bila perlu, lalu jalankan optimasi.',
        },
        {
          title: 'Analisis VSO & Stop',
          description: 'Bandingkan bar CBM/Bobot ganda, urutan stop, serta selisih dari baseline.',
        },
      ],
      kpi: {
        selectedOrders: 'Order Terpilih',
        totalLoad: 'Total Muatan (CBM / kg)',
        resultingTrips: 'Trip Teroptimasi',
        avgVso: 'Rata-rata Skor VSO',
        ofOrders: 'dari',
        singleDrop: 'single-drop',
        multiDrop: 'multi-drop',
        vehiclesSaved: 'armada dihemat vs baseline',
        vsBaseline: 'Rata-rata FIRST_FIT',
        dominantTier: 'Kelas dominan',
      },
      ordersCardTitle: '1. Pilih Order Pengiriman',
      ordersCardSubtitle:
        'Order yang dicentang akan dihitung dalam simulasi FIRST_FIT maupun VSO-BFD.',
      selectAll: 'Pilih Semua',
      clearAll: 'Kosongkan',
      singleDropTag: 'Single-Drop',
      multiDropTag: 'Multi-Drop',
      vehicleCardTitle: '2. Armada Aktif & Eksekusi',
      vehicleCardSubtitle:
        'Kendaraan aktif dapat dipakai saat alokasi. Klik kartu unit untuk melihat detail kapasitas.',
      allActiveLabel: 'aktif',
      focusedVehicleHint: 'Spesifikasi unit terpilih',
      runOptimization: 'Jalankan Optimasi',
      optimizedBanner: 'Optimasi deterministik telah dihitung ulang untuk order dan armada aktif.',
      comparisonHeading: '3. Perbandingan Strategi: Baseline vs VSO-BFD',
      firstFitLabel: 'FIRST_FIT (Baseline)',
      firstFitSub: 'Penempatan sesuai urutan datang tanpa pengurutan atau pencarian lokal.',
      vsoBfdLabel: 'VSO-BFD + Local Search',
      vsoBfdSub: 'Dipartisi, diurutkan per bottleneck, dan dikonsolidasikan lewat relocate + swap.',
      firstFitRegionAria: 'FIRST_FIT allocation result',
      vsoBfdRegionAria: 'VSO-BFD + Local Search allocation result',
      tripCountLabel: 'Trip',
      assignedLabel: 'Teralokasi',
      unassignedLabel: 'Belum Muat',
      avgVsoLabel: 'Rata VSO',
      avgVolLabel: 'Rata Vol',
      avgPayLabel: 'Rata Bobot',
      optimalTripsLabel: 'Optimal/Perfect',
      localSearchMovesLabel: 'Langkah Local Search',
      stopsLabel: 'stop',
      stopSequenceLabel: 'Urutan Titik Stop',
      volumeBarLabel: 'Volume (CBM)',
      payloadBarLabel: 'Bobot (kg)',
      vsoBreakdownLabel: 'Rincian Hitung VSO',
      bottleneckLabel: 'Bottleneck',
      bottleneckVolume: 'Volume',
      bottleneckPayload: 'Bobot',
      bottleneckBalanced: 'Seimbang',
      noTripsEmpty: 'Pilih minimal satu order dan aktifkan kendaraan yang sesuai untuk membentuk trip.',
      columns: {
        order: 'Order',
        hubZone: 'Hub / Koridor',
        stopDrop: 'Stop & Tipe Drop',
        window: 'Jendela',
        volume: 'Volume',
        payload: 'Bobot',
        allowed: 'Kategori Diizinkan',
      },
      footerDeltaTitle: 'Ringkasan Selisih Alokasi',
      footerDeltaSaved: 'armada lebih sedikit dibanding baseline FIRST_FIT',
      footerDeltaSame: 'Jumlah armada sama dengan baseline FIRST_FIT pada set order ini',
      footerDeltaVsoGain: 'selisih rata-rata VSO vs baseline',
    },
    deliveries: {
      pageTitle: 'Antrean Order & Pengiriman',
      pageSubtitle:
        'Filter, tinjau, tambah, ubah, atau aktif/nonaktifkan order dari optimasi. Muat preset batas VSO untuk menguji klasifikasi ambang.',
      addOrderButton: 'Tambah Order Tiruan',
      editOrderTitle: 'Ubah Order Tiruan',
      addOrderTitle: 'Tambah Order Tiruan',
      saveOrder: 'Simpan Order',
      cancel: 'Batal',
      presetHeading: 'Preset Skenario Cepat',
      boundaryQuickTitle: 'Demo Batas Eksak VSO',
      boundaryQuickDesc:
        'Beralih cepat ke muatan referensi 10 m³ / 1.000 kg untuk menguji 0,4999, 0,5, 0,7999, 0,8, 0,9999, 1,0, dan >1,0.',
      searchPlaceholder: 'Cari kode order atau ID stop…',
      filterZone: 'Koridor',
      filterOrigin: 'Hub Asal',
      filterWindow: 'Jendela',
      allFilter: 'Semua',
      includedLabel: 'Ikut',
      excludedLabel: 'Dikecualikan',
      includeToggleAria: 'Sertakan order dalam optimasi',
      editAria: 'Ubah order',
      removeAria: 'Hapus order',
      tableHeading: (count: number) => `Order Pengiriman Tiruan (${count})`,
      columns: {
        include: 'Rencana',
        order: 'Kode Order',
        origin: 'Hub Asal',
        zone: 'Koridor',
        stop: 'ID Stop',
        window: 'Jendela',
        volume: 'Volume (m³)',
        payload: 'Bobot (kg)',
        categories: 'Kategori',
        actions: 'Aksi',
      },
      form: {
        orderCode: 'Kode Order',
        origin: 'Hub Asal',
        zone: 'Koridor Tujuan',
        stopId: 'ID Stop',
        window: 'Jendela Pengiriman',
        volume: 'Volume (m³)',
        payload: 'Bobot (kg)',
        allowedCategories: 'Kategori Kendaraan Diizinkan',
      },
      confirmDelete: 'Hapus order tiruan ini?',
    },
    constraints: {
      pageTitle: 'Armada & Lab Batas VSO',
      pageSubtitle:
        'Tinjau kapasitas kendaraan, ubah status ketersediaan, dan uji ambang rumus VSO secara eksak (0,4999 → 0,5 → 0,7999 → 0,8 → 0,9999 → 1,0 → >1,0).',
      fleetCatalogTitle: 'Katalog Armada',
      fleetCatalogSub: 'Perubahan status aktif langsung memperbarui hasil trip di perencana.',
      activeLabel: 'Aktif',
      inactiveLabel: 'Nonaktif',
      maxVolume: 'Volume Maks',
      maxPayload: 'Bobot Maks',
      maxStops: 'Stop Maks',
      inspectVehicle: 'Pakai di Lab VSO',
      labTitle: 'Eksplorer Rumus & Batas VSO Interaktif',
      labSubtitle:
        'Geser slider volume dan bobot terhadap kendaraan terpilih untuk melihat perubahan bar utilisasi dan badge ambang secara langsung.',
      selectVehicleLabel: 'Kendaraan Referensi',
      usedVolumeLabel: 'Volume Muatan (m³)',
      usedPayloadLabel: 'Bobot Muatan (kg)',
      formulaCardTitle: 'Rumus Aktif',
      formulaBreakdownTitle: 'Perhitungan Rasio Langsung',
      quickBoundariesLabel: 'Lompat ke Batas Eksak',
      boundaryNote:
        'VSO_EPSILON = 1e-9 menjaga operasi floating-point agar penjumlahan seperti 0,1 + 0,2 atau tepat 1,0 tidak salah klasifikasi.',
      ratioVolume: 'Rasio Volume',
      ratioPayload: 'Rasio Bobot',
      exactVso: 'Nilai VSO',
      classificationLabel: 'Kelas Utilisasi',
      overflowWarning: 'Melebihi batas fisik kendaraan — validator kelayakan memblokir muatan ini.',
      constraintsListTitle: '7 Kendala Keras yang Diterapkan',
      thresholdsTableTitle: 'Ambang Klasifikasi Utilisasi',
    },
    caseStudy: {
      pageTitle: 'Arsitektur & Studi Kasus',
      pageSubtitle:
        'Dokumentasi teknis tersanitasi mengenai kendala, rumus VSO, diagram alur SVG, keputusan arsitektur, dan batasan model.',
      availabilityNote:
        'Studi kasus algoritmik tersanitasi dengan simulasi Redux sisi klien (data ilustratif tiruan)',
      tabs: {
        overview: 'Ringkasan & Aturan',
        diagrams: 'Diagram Pipeline',
        algorithms: 'Uraian Algoritma',
        decisions: 'Keputusan Teknis',
        code: 'Kode & Pelajaran',
      },
      overviewHeading: 'Ringkasan',
      contextLabel: 'Konteks:',
      whyFirstFitTitle: 'Mengapa FIRST_FIT sederhana kurang memadai',
      problemSummary:
        'Satu order dapat ringan tetapi besar (bottleneck volume) atau kecil tetapi berat (bottleneck bobot). Penugasan sesuai urutan datang menyisakan trip setengah penuh dan memecah koridor ke terlalu banyak armada.',
      overviewParagraphs: [
        'Memilih armada hanya berdasarkan ketersediaan sering memboroskan ruang kubik atau kapasitas bobot serta berisiko melanggar aturan rute, batas stop, dan kesesuaian kategori unit.',
        'Proyek ini memodelkan alokasi armada sebagai recommender packing multi-dimensi berkendala yang membandingkan baseline FIRST_FIT dengan heuristik VSO-aware Best-Fit Decreasing (BFD) beserta pencarian lokal deterministik.',
        'Setiap persentase, skor VSO, dan kelas utilisasi di workbench ini dihitung langsung oleh fungsi TypeScript murni yang diuji unit test — bukan angka yang ditulis manual.',
      ],
      businessContext:
        'Tim dispatch membutuhkan rekomendasi yang dapat diulang dan menjelaskan alasan suatu kumpulan order cocok pada armada tertentu sembari mematuhi hub asal, koridor tujuan, batas stop, jendela pengiriman, serta batas volume dan bobot.',
      whyFirstFitPoints: [
        'Ketergantungan urutan datang: menempatkan order kecil di awal ke truk besar dapat menghalangi order berat/besar yang justru membutuhkan truk tersebut.',
        'Kurang peka dimensi ganda: FIRST_FIT hanya memeriksa kelayakan tanpa mempertimbangkan apakah volume atau bobot yang lebih membatasi.',
        'Tanpa tahap konsolidasi: setelah order ditempatkan, FIRST_FIT tidak meninjau ulang keputusan untuk menggabungkan trip yang kurang terisi.',
      ],
      constraintsHeading: '7 Kendala yang Diterapkan',
      vsoModelHeading: 'Model Utilisasi VSO',
      diagramsHeading: 'Diagram Pipeline',
      algorithmsHeading: 'Uraian Algoritma',
      firstFitStepsTitle: 'FIRST_FIT',
      vsoBfdStepsTitle: 'VSO-Aware BFD + Local Search',
      firstFitSteps: [
        'Proses order pengiriman aktif sesuai urutan input awal.',
        'Coba setiap trip terbuka secara berurutan; masukkan order ke trip pertama yang lolos seluruh 7 kendala.',
        'Jika tidak ada trip terbuka yang muat, buka kendaraan aktif kosong pertama yang kompatibel.',
        'Jika tidak ada armada yang sesuai, catat order sebagai belum teralokasi beserta alasannya.',
      ],
      vsoBfdSteps: [
        'Partisi order berdasarkan hub asal agar trip lintas hub tidak pernah bercampur.',
        'Kelompokkan order berdasarkan koridor tujuan dan jendela pengiriman yang kompatibel.',
        'Urutkan kelompok dari permintaan ternormalisasi terbesar, lalu urutkan order di dalamnya menurun berdasarkan dimensi bottleneck dominan.',
        'Tempatkan tiap order ke trip terbuka layak yang memaksimalkan VSO hasil (tie-break: selisih volume/bobot terkecil), atau buka unit kosong yang paling sesuai memakai lookahead sisa kelompok.',
        'Jalankan local search deterministik (relokasi dari trip VSO rendah + pertukaran 1-lawan-1 yang kompatibel) tanpa melanggar kendala.',
        'Validasi setiap trip akhir memakai computeVso() dan classify() lalu hasilkan rekomendasi terstruktur.',
      ],
      localSearchNote:
        'Local search di sini memakai langkah ilustratif deterministik (relokasi satu order dari trip VSO rendah dan pertukaran 1-lawan-1 yang kompatibel) untuk menjelaskan konsep secara jernih.',
      decisionsHeading: 'Keputusan Teknis Utama',
      contextField: 'Konteks',
      alternativesField: 'Alternatif yang dipertimbangkan',
      whyField: 'Alasan dipilih',
      tradeOffField: 'Trade-off',
      codeHeading: 'Sorotan Implementasi, Batasan & Pelajaran',
      highlightTitle: 'Klasifikasi VSO Aman terhadap Batas Floating-Point',
      highlightSummary:
        'Fungsi klasifikasi memeriksa kelebihan kapasitas pada dimensi volume dan bobot secara terpisah sebelum memetakan VSO ke PERFECT, OPTIMAL, MODERATE, atau LOW dengan epsilon eksplisit (1e-9).',
      codeLabel: 'Ilustratif, bukan kode produksi',
      limitationsHeading: 'Trade-off & Batasan',
      learnedHeading: 'Pelajaran yang Diperoleh',
      limitations: [
        'Model ini adalah heuristik deterministik, bukan jaminan optimum global matematis untuk skala armada besar.',
        'Seluruh preset dan order merupakan data tiruan ilustratif untuk demonstrasi — bukan hasil operasional produksi.',
        'Matriks jarak rute nyata, jam kerja pengemudi, slot dermaga muat, dan kemacetan berada di luar cakupan model ini.',
      ],
      whatILearned: [
        'Bagaimana kendala kapasitas multi-dimensi berperilaku berbeda dari masalah 1D bin packing.',
        'Mengapa toleransi floating-point eksplisit dan pengujian batas (0,4999, 0,5, 0,7999, 0,8, 0,9999, 1,0, >1,0) penting bagi aturan bisnis deterministik.',
        'Menyusun pipeline heuristik agar tiap tahap (partisi, kelompok, urutkan, tempatkan, local search, validasi) tetap mudah dibaca dan ditelusuri.',
        'Menyampaikan trade-off secara jujur dengan membandingkan terhadap baseline sederhana pada input yang identik.',
      ],
      atAGlanceTitle: 'Ringkasan Cepat',
      caseStudyStackLabel: 'Arsitektur Konseptual',
      simulationStackLabel: 'Stack Simulasi',
      disclosureLabel: 'Status Data',
      disclosureValue: 'Studi kasus algoritmik tersanitasi',
    },
    footer: {
      contactTitle: 'Kontak',
      educationLabel: 'Pendidikan',
      experienceLabel: 'Latar Belakang',
      note: 'Simulasi portofolio sisi klien. Tanpa backend, tanpa pelacakan, tanpa data rahasia.',
    },
  },
};
