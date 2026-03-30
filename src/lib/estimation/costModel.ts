import type {
  DailyMetrics,
  EquipmentLedgerItem,
  OperationalCostItem,
  SourceItem
} from "@/lib/db/schema";
import { gradeForSourceSet } from "@/lib/scoring/confidence";

export interface CostAssumptions {
  equipmentUnitCosts: Record<string, number>;
  dailyOperationBaselines: Record<string, number>;
}

export const defaultAssumptions: CostAssumptions = {
  equipmentUnitCosts: {
    interceptorMissile: 2100000,
    precisionMunition: 120000,
    surveillanceDrone: 4500000,
    navalInterceptor: 1800000
  },
  dailyOperationBaselines: {
    navalPosture: 7200000,
    aerialSorties: 5300000,
    intelAndSupport: 3400000
  }
};

export interface ObservedSignals {
  equipmentSignals: Partial<Record<keyof CostAssumptions["equipmentUnitCosts"], number>>;
  operationMultipliers: Partial<Record<keyof CostAssumptions["dailyOperationBaselines"], number>>;
}

export function buildDailyMetrics(
  sources: SourceItem[],
  observed: ObservedSignals,
  cumulativeBaseUsd: number,
  assumptions: CostAssumptions = defaultAssumptions
): Omit<DailyMetrics, "refreshedAt"> {
  const equipmentLedger: EquipmentLedgerItem[] = Object.entries(
    assumptions.equipmentUnitCosts
  ).map(([equipmentType, unitCostUsd]) => {
    const quantity = Math.max(0, Math.floor(observed.equipmentSignals[equipmentType as keyof typeof assumptions.equipmentUnitCosts] ?? 0));
    const estimatedCostUsd = quantity * unitCostUsd;
    return {
      id: `eq-${equipmentType}`,
      equipmentType,
      quantity,
      unitCostUsd,
      estimatedCostUsd,
      sourceIds: sources.map((s) => s.id),
      confidence: gradeForSourceSet(sources)
    };
  });

  const operations: OperationalCostItem[] = Object.entries(
    assumptions.dailyOperationBaselines
  ).map(([name, baseline]) => {
    const multiplier = Math.max(
      0.4,
      Math.min(2.5, observed.operationMultipliers[name as keyof typeof assumptions.dailyOperationBaselines] ?? 1)
    );
    const estimatedCostUsd = baseline * multiplier;
    return {
      id: `op-${name}`,
      name,
      dailyCostUsd: baseline,
      multiplier,
      estimatedCostUsd,
      sourceIds: sources.map((s) => s.id),
      confidence: gradeForSourceSet(sources)
    };
  });

  const equipmentTotalUsd = equipmentLedger.reduce((sum, item) => sum + item.estimatedCostUsd, 0);
  const operationsDailyUsd = operations.reduce((sum, item) => sum + item.estimatedCostUsd, 0);
  const dailyTotal = equipmentTotalUsd + operationsDailyUsd;
  const confidence = gradeForSourceSet(sources);

  return {
    snapshot: {
      asOf: new Date().toISOString(),
      equipmentTotalUsd,
      operationsDailyUsd,
      cumulativeTotalUsd: cumulativeBaseUsd + dailyTotal,
      delta7dUsd: operationsDailyUsd * 7,
      delta30dUsd: operationsDailyUsd * 30,
      confidence
    },
    equipmentLedger,
    operations,
    sources
  };
}
