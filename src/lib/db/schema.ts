export type SourceTier = "A" | "B" | "C";
export type ConfidenceGrade = "high" | "medium" | "low";
export type SourceKind = "official" | "wikipedia" | "social";

export interface SourceItem {
  id: string;
  title: string;
  url: string;
  publisher: string;
  kind: SourceKind;
  tier: SourceTier;
  publishedAt: string;
  snippet: string;
}

export interface EquipmentLedgerItem {
  id: string;
  equipmentType: string;
  quantity: number;
  unitCostUsd: number;
  estimatedCostUsd: number;
  sourceIds: string[];
  confidence: ConfidenceGrade;
}

export interface OperationalCostItem {
  id: string;
  name: string;
  dailyCostUsd: number;
  multiplier: number;
  estimatedCostUsd: number;
  sourceIds: string[];
  confidence: ConfidenceGrade;
}

export interface CostSnapshot {
  asOf: string;
  equipmentTotalUsd: number;
  operationsDailyUsd: number;
  cumulativeTotalUsd: number;
  delta7dUsd: number;
  delta30dUsd: number;
  confidence: ConfidenceGrade;
}

export interface DailyMetrics {
  snapshot: CostSnapshot;
  equipmentLedger: EquipmentLedgerItem[];
  operations: OperationalCostItem[];
  sources: SourceItem[];
  refreshedAt: string;
}

export interface PersistedData {
  cumulativeStartDate: string;
  cumulativeBaseUsd: number;
  history: CostSnapshot[];
  latest: DailyMetrics | null;
}
