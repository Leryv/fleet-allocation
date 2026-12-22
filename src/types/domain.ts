export type Evidence = 'verified' | 'reported' | 'unknown';

export type ProjectStatus =
  | 'production'
  | 'independent'
  | 'prototype'
  | 'in-progress'
  | 'archived';

export type Contribution = 'individual' | 'team' | 'contributor';

export type Disclosure =
  | 'public'
  | 'sanitized-only'
  | 'needs-approval'
  | 'do-not-publish';

export type LinkKind = 'web' | 'email' | 'whatsapp' | 'internal';

export interface ContactChannel {
  id: 'email' | 'whatsapp' | 'linkedin' | 'instagram' | 'github';
  kind: LinkKind;
  label: string;
  value: string;
  href: string;
  external: boolean;
  valueVerified: boolean;
  publicationConsent: boolean;
}

export interface Profile {
  name: string;
  targetRole: string;
  positioningMain: string;
  positioningSupporting: string;
  education: string;
  experienceNote: string;
  showGithub: boolean;
  channels: ContactChannel[];
}

export interface DecisionRecordItem {
  id: string;
  decision: string;
  context: string;
  alternatives: string[];
  why: string;
  tradeOff: string;
}

export interface DiagramMeta {
  id: string;
  title: string;
  caption: string;
  steps: string[];
}

export interface ConstraintDefinition {
  key: ConstraintKey;
  number: number;
  name: string;
  explanation: string;
}

export interface UtilizationRuleRow {
  classification: UtilizationClass;
  rule: string;
  interpretation: string;
}

export interface ImplementationHighlight {
  title: string;
  summary: string;
  codeLabel?: string;
  codeSnippet?: string;
}

export interface CaseStudyP03Data {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  status: ProjectStatus;
  statusConfirmed: boolean;
  contribution: Contribution;
  contributionConfirmed: boolean;
  disclosure: Disclosure;
  confidential: boolean;
  categories: string[];
  caseStudyStack: string[];
  simulationStack: string[];
  availabilityNote: string;
  simulationDisclaimer: string;
  illustrativeDisclaimer: string;
  overview: string[];
  businessContext: string;
  problemSummary: string;
  whyFirstFitFallsShort: string[];
  constraints: ConstraintDefinition[];
  vsoFormulaText: string;
  utilizationRules: UtilizationRuleRow[];
  algorithmSteps: {
    firstFit: string[];
    vsoBfd: string[];
    localSearchNote: string;
  };
  decisions: DecisionRecordItem[];
  highlights: ImplementationHighlight[];
  limitations: string[];
  whatILearned: string[];
  diagrams: Record<'pipeline' | 'comparison', DiagramMeta>;
  toc: Array<{ id: string; label: string }>;
}

export type VehicleCategory =
  | 'BLIND_VAN'
  | 'CDE_BOX'
  | 'CDD_BOX'
  | 'REEFER_BOX'
  | 'WINGBOX';

export type OriginHub = 'Hub-Jakarta' | 'Hub-Bekasi';

export type DestinationZone = 'Corridor-North' | 'Corridor-East' | 'Corridor-South';

export type DeliveryWindow = 'AM_WINDOW' | 'PM_WINDOW' | 'COLD_CHAIN';

export type UtilizationClass =
  | 'PERFECT'
  | 'OPTIMAL'
  | 'MODERATE'
  | 'LOW'
  | 'OVER_CAPACITY';

export type ConstraintKey =
  | 'ORIGIN_PARTITION'
  | 'DESTINATION_GROUPING'
  | 'VEHICLE_CATEGORY'
  | 'DELIVERY_ORDER_CONSTRAINT'
  | 'MAX_STOPS'
  | 'VOLUME_CAPACITY'
  | 'PAYLOAD_CAPACITY';

export interface FleetVehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  origin: OriginHub;
  volumeCapacity: number;
  payloadCapacity: number;
  maxStops: number;
  active: boolean;
}

export interface DeliveryOrder {
  id: string;
  orderCode: string;
  origin: OriginHub;
  destinationZone: DestinationZone;
  stopId: string;
  volumeM3: number;
  payloadKg: number;
  deliveryWindow: DeliveryWindow;
  allowedCategories: VehicleCategory[];
}

export interface AllocatedTrip {
  vehicle: FleetVehicle;
  orders: DeliveryOrder[];
  origin: OriginHub;
  destinationZone: DestinationZone;
  deliveryWindow: DeliveryWindow;
  distinctStops: string[];
  usedVolume: number;
  usedPayload: number;
  volumeRatio: number;
  payloadRatio: number;
  vso: number;
  bottleneck: 'Volume' | 'Payload' | 'Balanced';
  utilizationClass: UtilizationClass;
}

export interface UnassignedOrder {
  order: DeliveryOrder;
  reason: string;
}

export interface AllocationResult {
  strategy: 'FIRST_FIT' | 'VSO_BFD';
  trips: AllocatedTrip[];
  unassignedOrders: UnassignedOrder[];
  vehiclesUsed: number;
  assignedOrdersCount: number;
  averageVso: number;
  averageVolumeRatio: number;
  averagePayloadRatio: number;
  optimalOrPerfectCount: number;
  localSearchMovesApplied: number;
}
