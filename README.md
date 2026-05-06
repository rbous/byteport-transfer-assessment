# Byteport Transfer Assessment

Tiny Node demo for identifying large-file transfer workloads where network conditions make legacy TCP-style transfer the bottleneck.

The goal is not to reimplement Byteport's DART protocol. The goal is to model the kind of assessment loop I would want before deploying a high-performance transfer layer: understand data size, link capacity, latency, packet loss, deadline pressure, and operational risk, then rank where acceleration is most valuable.

## Run

```bash
npm run demo
```

Expected output:

```text
HIGH robotics-fleet-logs: 25.0h baseline, 2.6h accelerated, 9.5x faster
HIGH satellite-imagery-downlink: 18.8h baseline, 113m accelerated, 10.0x faster
HIGH ai-training-checkpoints: 9.9h baseline, 99m accelerated, 6.0x faster
LOW  vfx-dailies-upload: 105m baseline, 35m accelerated, 3.0x faster
```

## What Is Scored

- Dataset size.
- Available link capacity.
- Latency.
- Packet loss.
- Transfer deadline pressure.
- Baseline transfer time.
- Estimated acceleration upside.

## Why This Is Useful

Byteport's public product motion starts with assessing a customer's transfer patterns and calculating optimization potential. This demo is a small version of that assessment layer: turn a messy transfer workload into a ranked list of high-value deployment/evaluation candidates.

## Structure

```text
scenarios/
  workloads.json
scripts/
  run-demo.mjs
src/
  assess.ts
  types.ts
```

## How I Would Expand It

1. Add real transfer logs from rsync/S3/HTTP upload tooling.
2. Track retransmits, throughput variance, stall time, and connection resets.
3. Export a customer-facing assessment report before deployment.
4. Convert high-risk workloads into repeatable benchmark scenarios.
5. Add integration stubs for Python and Node SDK upload paths.
