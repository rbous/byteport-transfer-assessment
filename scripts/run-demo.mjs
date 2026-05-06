import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const workloads = JSON.parse(
  fs.readFileSync(path.join(root, "scenarios", "workloads.json"), "utf8")
);

function assessWorkload(workload) {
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
    reasons
  };
}

function baselineTransferHours(workload) {
  const rawHours = (workload.dataGb * 8_000) / workload.linkMbps / 3600;
  const latencyPenalty = 1 + Math.min(workload.latencyMs / 800, 1.2);
  const lossPenalty = 1 + workload.packetLossPct * 0.55;
  return rawHours * latencyPenalty * lossPenalty;
}

function riskReasons(workload, baselineHours) {
  const reasons = [];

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

function riskLevel(reasonCount, baselineHours, deadlineHours) {
  if (reasonCount >= 3 || baselineHours > deadlineHours * 2) {
    return "HIGH";
  }
  if (reasonCount >= 1 || baselineHours > deadlineHours) {
    return "MED";
  }
  return "LOW";
}

function formatDuration(hours) {
  if (hours >= 2) {
    return `${hours.toFixed(1)}h`;
  }

  return `${Math.round(hours * 60)}m`;
}

const assessments = workloads
  .map(assessWorkload)
  .sort((a, b) => {
    const order = { HIGH: 0, MED: 1, LOW: 2 };
    return order[a.risk] - order[b.risk] || b.baselineHours - a.baselineHours;
  });

for (const item of assessments) {
  console.log(
    `${item.risk.padEnd(4)} ${item.id}: ${formatDuration(item.baselineHours)} baseline, ` +
      `${formatDuration(item.acceleratedHours)} accelerated, ${item.accelerationFactor.toFixed(1)}x faster`
  );
}

