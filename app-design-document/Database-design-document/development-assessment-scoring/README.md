# Development Assessment & Scoring — NM01 Step 3

Version 0.1.0 | PROPOSED — pending Product Owner review

## Purpose
Design an evidence-first model for measuring Development Targets and presenting Component Profiles. This is developmental assessment, not the activity-selection ranking algorithm.

## Files
- `spec-development-assessment-scoring-model-v0.1.md`: conceptual and business rules.
- `schema-target-assessment-profile-v0.1.json`: proposed output schema for a Target assessment profile.

## Core decisions proposed
1. Raw observation and interpretation are separate, versioned records.
2. Norm, criterion and rubric results remain different types.
3. Target evidence sufficiency is distinct from Target attainment.
4. No default arithmetic mean or universal 0–100 / 1–5 development score.
5. Component and Pillar outputs are profiles with coverage, not totals.
6. A composite is disabled until construct, validity, reliability, missingness, fairness and interpretability gates are passed.
7. Activity completion, dose and attendance are not Target attainment.

## Governance
This package is additive and does not modify the official Component Registry, Development Target Registry, Product Blueprint, Scoring baseline, Activity Selector, scheduler or Agent contract. It does not adopt the proposed mappings from PR #170.

## Review status
Desk-design proposal only. Target-specific operationalization and empirical validation are not complete. Product Owner approval is required before adoption.
