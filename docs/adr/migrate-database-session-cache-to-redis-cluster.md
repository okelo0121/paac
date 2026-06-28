# Architecture Decision Record: Migrate database session cache to Redis cluster

* **Status**: Decided
* **Date**: June 28, 2026
* **Deciders/Actors**: dev_santos, okelo_u
* **AI Confidence Rating**: 100%
* **Ingestion Source**: GITHUB (https://github.com/okelo0121/paac/pull/42)

---

## Context and Problem Statement
The current database-based session cache is causing bottleneck latencies during high traffic. Redis was chosen for its support of persistent store replication and sliding expiration times, reducing session retrieval latency from 150ms to 3ms.

---

## Notes & Rationale
This ADR was autonomously extracted from team activity traces by PAAC using the Watsonx IBM Granite LLM.
