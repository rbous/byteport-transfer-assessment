import type { Assessment, RiskLevel, TransferWorkload } from "./types";

export function assessWorkload(workload: TransferWorkload): Assessment {
  const baselineHours = baselineTransferHours(workload);
  const acceleratedHours = baselineHours / workload.accelerationFactor;
  const reasons = riskReasons(workload, baselineHours);
  const risk = riskLevel(reasons.length, baselineHours, workload.deadlineHours);

  return {
    id: workload.id,
    risk,
    baselineHours,
    acceleratedHours,
    accelerationFactor: workload.accelerationFactor,
    reasons,
  };
}

function baselineTransferHours(workload: TransferWorkload) {
  const rawHours = (workload.dataGb * 8_000) / workload.linkMbps / 3600;
  const latencyPenalty = 1 + Math.min(workload.latencyMs / 800, 1.2);
  const lossPenalty = 1 + workload.packetLossPct * 0.55;
  return rawHours * latencyPenalty * lossPenalty;
}

function riskReasons(workload: TransferWorkload, baselineHours: number) {
  const reasons: string[] = [];

  if (baselineHours > workload.deadlineHours) {
    reasons.push("baseline misses transfer deadline");
  }
  if (workload.packetLossPct >= 1) {
    reasons.push("lossy link likely causes retransmit/stall pain");
  }
  if (workload.latencyMs >= 150) {
    reasons.push("high latency reduces effective throughput");
  }
  if (workload.dataGb >= 1000) {
    reasons.push("multi-terabyte workload amplifies small inefficiencies");
  }

  return reasons;
}

function riskLevel(reasonCount: number, baselineHours: number, deadlineHours: number): RiskLevel {
  if (reasonCount >= 3 || baselineHours > deadlineHours * 2) {
    return "HIGH";
  }
  if (reasonCount >= 1 || baselineHours > deadlineHours) {
    return "MED";
  }
  return "LOW";
}

