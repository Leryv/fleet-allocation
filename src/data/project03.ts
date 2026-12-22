import type { CaseStudyP03Data } from '../types/domain';

export const SIMULATION_DISCLAIMER =
  'Interactive client-side simulation using mock data (Redux state, no database). Not production data.';

export const ILLUSTRATIVE_DISCLAIMER =
  'Illustrative example with invented data. Not production results.';

export const project03: CaseStudyP03Data = {
  slug: 'fleet-allocation',
  number: '03',
  title: 'Logistics Fleet Allocation System',
  shortTitle: 'Case Study 03',
  summary:
    'Assigns delivery orders to vehicles under 7 capacity and routing constraints, comparing FIRST_FIT with VSO-aware Best-Fit Decreasing.',
  status: 'prototype',
  statusConfirmed: false,
  contribution: 'individual',
  contributionConfirmed: false,
  disclosure: 'sanitized-only',
  confidential: false,
  categories: ['Algorithmic Problem Solving', 'Backend & Database'],
  caseStudyStack: ['Algorithmic Design', 'Backend Application Layer'],
  simulationStack: ['React', 'TypeScript', 'Redux Toolkit', 'Tailwind CSS', 'Vite'],
  availabilityNote:
    'Sanitized algorithmic case study with live client-side Redux simulation (illustrative mock data)',
  simulationDisclaimer: SIMULATION_DISCLAIMER,
  illustrativeDisclaimer: ILLUSTRATIVE_DISCLAIMER,
  overview: [
    'Choosing delivery vehicles purely by availability often wastes cubic space or payload capacity and risks violating routing, stop, or vehicle-suitability constraints.',
    'This project models fleet allocation as a constrained multi-dimensional packing recommender comparing a baseline FIRST_FIT strategy with a VSO-aware Best-Fit Decreasing (BFD) heuristic enhanced by deterministic local search.',
    'Every percentage, VSO score, and utilization class shown in the interactive workbench below is computed live by pure TypeScript helpers covered by unit tests — never hand-typed or hardcoded.',
  ],
  businessContext:
    'Dispatch teams need repeatable recommendations explaining why a set of delivery orders fits on specific vehicles while respecting origin hubs, destination corridors, stop limits, delivery windows, and physical limits in both volume and weight.',
  problemSummary:
    'A single order can be light but bulky (volume-bottlenecked) or small but heavy (payload-bottlenecked). Assigning orders strictly in arrival order leaves half-filled trips and fragments corridors across extra vehicles.',
  whyFirstFitFallsShort: [
    'Arrival-order dependency: placing an early small order into a large vehicle can block a later heavy or bulky order that needed that exact vehicle.',
    'Single-dimension blindness: FIRST_FIT checks feasibility only, ignoring whether volume or payload is the tighter bottleneck dimension.',
    'No consolidation pass: once an order is assigned, FIRST_FIT never revisits earlier decisions to merge under-utilized trips or balance loads.',
  ],
  constraints: [
    {
      key: 'ORIGIN_PARTITION',
      number: 1,
      name: 'Origin partitioning',
      explanation: 'Orders can only be assigned to vehicles stationed at the matching origin hub.',
    },
    {
      key: 'DESTINATION_GROUPING',
      number: 2,
      name: 'Destination grouping',
      explanation: 'Orders consolidated onto the same trip must share the same destination corridor.',
    },
    {
      key: 'VEHICLE_CATEGORY',
      number: 3,
      name: 'Vehicle category suitability',
      explanation: 'An order can only load onto a vehicle category explicitly permitted for that shipment.',
    },
    {
      key: 'DELIVERY_ORDER_CONSTRAINT',
      number: 4,
      name: 'Delivery order constraints',
      explanation: 'Orders grouped onto a trip must match compatible delivery-window requirements.',
    },
    {
      key: 'MAX_STOPS',
      number: 5,
      name: 'Maximum stops per trip',
      explanation: 'The count of distinct drop-off stops on a trip cannot exceed the vehicle limit.',
    },
    {
      key: 'VOLUME_CAPACITY',
      number: 6,
      name: 'Vehicle volume capacity',
      explanation: 'Cumulative shipment volume (m³) must stay at or below vehicle cubic capacity.',
    },
    {
      key: 'PAYLOAD_CAPACITY',
      number: 7,
      name: 'Vehicle payload capacity',
      explanation: 'Cumulative shipment weight (kg) must stay at or below vehicle payload limit.',
    },
  ],
  vsoFormulaText: 'VSO = max(used volume / volume capacity, used payload / payload capacity)',
  utilizationRules: [
    {
      classification: 'PERFECT',
      rule: 'VSO = 100%',
      interpretation: 'Bottleneck dimension completely filled without exceeding either limit.',
    },
    {
      classification: 'OPTIMAL',
      rule: '80% ≤ VSO < 100%',
      interpretation: 'High utilization across the limiting dimension.',
    },
    {
      classification: 'MODERATE',
      rule: '50% ≤ VSO < 80%',
      interpretation: 'Acceptable but leaves noticeable spare capacity.',
    },
    {
      classification: 'LOW',
      rule: 'VSO < 50%',
      interpretation: 'Under-utilized trip; candidate for consolidation if constraints allow.',
    },
    {
      classification: 'OVER_CAPACITY',
      rule: 'Either dimension > 100%',
      interpretation: 'Invalid allocation; blocked by the feasibility validator.',
    },
  ],
  algorithmSteps: {
    firstFit: [
      'Process active delivery orders in their original input sequence.',
      'Try each already-open trip in order; place the order into the first feasible trip passing all 7 constraints.',
      'If no open trip fits, open the first unused compatible active vehicle from the fleet list.',
      'If no vehicle fits, record the order as unassigned with the blocking constraint reason.',
    ],
    vsoBfd: [
      'Partition orders by origin hub so cross-hub trips are never mixed.',
      'Group orders by compatible destination corridor and delivery-window constraint.',
      'Sort groups by normalized total demand and sort orders inside each group descending by dominant bottleneck dimension (volume vs. payload).',
      'Place each order into the feasible open trip that maximizes resulting VSO (breaking ties by smaller volume/payload imbalance), or open a well-matched unused vehicle using remaining-group lookahead.',
      'Run deterministic local search (relocate orders out of low-VSO trips + 1-for-1 compatible swaps) without violating any constraint.',
      'Validate every final trip with computeVso() and classify() and emit the structured recommendation.',
    ],
    localSearchNote:
      'Local search here uses deterministic illustrative moves (single-order relocation from low-VSO trips and 1-for-1 compatible swaps) to demonstrate the concept clearly.',
  },
  decisions: [
    {
      id: 'dec-vso-metric',
      decision: 'Use VSO = max(volume ratio, payload ratio) as the utilization bottleneck score',
      context:
        'A vehicle is practically full as soon as either cubic space or weight reaches capacity, even if the other dimension still shows room.',
      alternatives: [
        'Track average of volume % and payload %',
        'Score trips by cubic volume utilization only',
      ],
      why: 'Taking the maximum of both ratios surfaces the true binding constraint immediately and prevents hidden payload or volume saturation.',
      tradeOff:
        'A trip can score OPTIMAL on VSO while the non-bottleneck dimension stays low (for example, heavy cargo filling payload before volume).',
    },
    {
      id: 'dec-partition-first',
      decision: 'Partition by origin and group by corridor before running BFD placement',
      context:
        'Mixing incompatible hubs or corridors during global sorting forces repetitive backtracking and breaks routing semantics.',
      alternatives: [
        'Run a single global BFD loop and reject infeasible merges at check time',
        'Use a full mixed-integer linear programming (MILP) solver',
      ],
      why: 'Pre-partitioning isolates independent subproblems cleanly, keeps the heuristic fast and explainable, and guarantees routing validity by construction.',
      tradeOff:
        'Strict corridor grouping prevents cross-corridor opportunistic consolidation even when spare capacity exists.',
    },
    {
      id: 'dec-pure-tested-engine',
      decision: 'Isolate allocation logic in pure TypeScript helpers covered by boundary unit tests',
      context:
        'Off-by-one floating-point errors (for example, 0.1 + 0.2 > 0.3 or 0.7999 vs. 0.8) silently misclassify trips or reject exact-fit loads.',
      alternatives: [
        'Compute percentages inline inside React UI components',
        'Hard-code static comparison numbers in documentation tables',
      ],
      why: 'Pure functions with a documented VSO_EPSILON tolerance ensure mathematical accuracy and keep both algorithms reproducible across UI presets and tests.',
      tradeOff:
        'Requires strict typing and explicit tolerance documentation rather than ad-hoc rounding.',
    },
  ],
  highlights: [
    {
      title: 'Boundary-Safe VSO Classification',
      summary:
        'The classification helper checks overflow on both volume and payload dimensions independently before mapping VSO into PERFECT, OPTIMAL, MODERATE, or LOW using an explicit floating-point epsilon (1e-9).',
      codeLabel: 'Illustrative, not production code',
      codeSnippet: `export const VSO_EPSILON = 1e-9;

export function classify(usedVol, volCap, usedPay, payCap) {
  const volRatio = usedVol / volCap;
  const payRatio = usedPay / payCap;

  if (volRatio > 1 + VSO_EPSILON || payRatio > 1 + VSO_EPSILON) {
    return 'OVER_CAPACITY';
  }
  const vso = Math.max(volRatio, payRatio);
  if (Math.abs(vso - 1) <= VSO_EPSILON) return 'PERFECT';
  if (vso >= 0.8 - VSO_EPSILON) return 'OPTIMAL';
  if (vso >= 0.5 - VSO_EPSILON) return 'MODERATE';
  return 'LOW';
}`,
    },
  ],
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
  diagrams: {
    pipeline: {
      id: 'diagram-allocation-pipeline',
      title: 'VSO-Aware BFD Allocation Pipeline',
      caption:
        'Eight-stage deterministic pipeline turning delivery orders and available vehicles into a validated allocation recommendation.',
      steps: [
        'Input: Delivery orders and active fleet vehicles.',
        'Origin Partition: Separate workloads by originating hub.',
        'Destination Grouping: Bucket by destination corridor and delivery-window constraints.',
        'Sort Decreasing: Order shipments from largest to smallest dominant normalized dimension.',
        'VSO Best-Fit: Place into feasible open trip maximizing VSO or best-matched unused vehicle.',
        'Local Search: Relocate orders from low-VSO trips and perform compatible 1-for-1 swaps.',
        'Validate: Verify all 7 constraints and ensure zero OVER_CAPACITY trips.',
        'Recommendation: Return trips, utilization classes, and any unassigned order reasons.',
      ],
    },
    comparison: {
      id: 'diagram-first-fit-vs-bfd',
      title: 'FIRST_FIT vs. VSO-Aware BFD Flow',
      caption:
        'Conceptual difference between arrival-order FIRST_FIT placement and bottleneck-aware Best-Fit Decreasing with local search.',
      steps: [
        'FIRST_FIT scans orders in arrival order, places each into the first feasible vehicle, and emits the result without revisiting earlier trips.',
        'VSO-BFD partitions by origin and corridor, sorts orders decreasing by volume/payload bottleneck, selects a best-fit VSO vehicle, and runs local search before validation.',
      ],
    },
  },
  toc: [
    { id: 'overview', label: 'Overview' },
    { id: 'interactive-demo', label: 'Interactive Comparison' },
    { id: 'constraints', label: 'Constraints & VSO Rules' },
    { id: 'diagrams', label: 'Pipeline Diagrams' },
    { id: 'algorithms', label: 'Algorithm Breakdown' },
    { id: 'decisions', label: 'Technical Decisions' },
    { id: 'highlights', label: 'Code & Lessons' },
  ],
};
