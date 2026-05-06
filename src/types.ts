export interface TransferWorkload {
  id: string;
  domain: "satellite" | "robotics" | "ai-infra" | "media";
  dataGb: number;
  linkMbps: number;
  latencyMs: number;
  packetLossPct: number;
  deadlineHours: number;
  accelerationFactor: number;
}

export type RiskLevel = "HIGH" | "MED" | "LOW";

export interface Assessment {
  id: string;
  risk: RiskLevel;
  baselineHours: number;
  acceleratedHours: number;
  accelerationFactor: number;
  reasons: string[];
}

