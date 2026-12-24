# ParentBestPal — Taxonomy Decision Log & Change Control v1.2

**Document version:** 1.2  
**Updated:** 2026-12-24  
**Baseline:** Master Development Target Registry v1.2 (372 approved Targets)

## Confirmed / preserved

1. 7 Pillars / 41 Factors remain the baseline; no Pillar/Factor is added, removed or renumbered.
2. 30 active Components: CMP-0001…CMP-0009 and CMP-0011…CMP-0031. CMP-0010 is inactive; legacy record only.
3. Component is an independent taxonomy; it is not a mandatory child level of Factor.
4. Master Development Target Registry v1.2 is approved with 372 Targets (349 Batch 1–4 + 16 Batch 5 + 7 Batch 6). Existing 349 records retain their IDs and ownership; Batch 5 IDs `DT-05-001..016` and Batch 6 IDs `DT-06-001..007` are merged.
5. Six Target Types: Skill, Knowledge, Awareness, Capacity, Value / Disposition, Habit / Behavior.
6. Each Target has one Primary Factor; Component is optional; Related Factors require rationale.
7. TAM-01 remains Development Conditions (Attachment Security, Psychological Safety, Supportive Caregiving, Relational Trust), not a Target list.
8. Activity Mapping (Step 5) is no longer deferred; see "Activity mapping decisions (2026-12-24)".
9. Observable Indicators/Evidence/Assessment are later-stage follow-up, not the core goal of this taxonomy package.

## Batch 5 — approved and merged (2026-12-23)

| Change | Targets | Disposition |
|---|---|---|
| TAX-CP-01 | `DT-05-001..003` under THAN-01 | Approved / merged into Registry v1.1 |
| TAX-CP-02 | `DT-05-004..007` under THAN-02 | Approved / merged into Registry v1.1 |
| TAX-CP-03 | `DT-05-008..010` under TD-01 | Approved / merged into Registry v1.1 |
| TAX-CP-04 | `DT-05-011..013` under TD-04 | Approved / merged into Registry v1.1 |
| TAX-CP-05 | `DT-05-014..016` under TD-08 | Approved / merged into Registry v1.1 |

## Batch 6 — approved and merged (2026-12-24)

| Change | Targets | Disposition |
|---|---|---|
| TAX-CP-06 | `DT-06-001..003` under TD-08 (from `CP-ART-04/05/06`) | Approved / merged into Registry v1.2 |
| TAX-CP-07 | `DT-06-004` under TD-05; `DT-06-005..006` under DS-04 (from `CP-NAT-02/03/04`) | Approved / merged into Registry v1.2 |
| TAX-CP-08 | `DT-06-007` under DUC-02 (from `CP-NAT-05`) | Approved / merged into Registry v1.2 |

`CP-NAT-07` is not approved because of its overlap with `DT-03-105 Value-aligned Action`; it keeps no `DT-` ID.

## Activity mapping decisions (2026-12-24)

| Decision | Detail |
|---|---|
| Mapping order | Activity ↔ Target mapping proceeds before per-Target Age Applicability review. Scheduling filters age by Activity variant. |
| Mapping roles | `Primary`, `Supporting`, `Suggested` ("Gợi ý bổ trợ"). `Suggested` is optional advice only. |
| Component | Derived from the mapped Target, not assigned separately. |
| Old Activity goal fields | Kept as Legacy until the new mapping is approved. **Removed 2026-12-24** after the approval below. |
| Mapping approval | 570 links of 90 Activities approved by the Product Owner on 2026-12-24. The 91 links of the remaining 14 Activities were approved later the same day; all 661 links are approved. |
| Factor definitions | 35 of 41 definitions approved by the Product Owner on 2026-12-24 (Factor Registry v1.0.6 §8). THAN-04, TAM-03 and TD-08 in knowledge-base Table 1 now follow the Registry. |
| TD-09 | Added to skill-priority row UT-B04 (Quản lý thời gian, tự kiềm chế). |

These decisions do not change any Factor ID, name, Component or Target record. New mapping records stay unapproved until the Product Owner reviews them.

## Current proposed changes — not yet approved

| Proposal | Object | Proposed change | Status |
|---|---|---|---|
| GATE-C-NAT-07 | DUC-05 / environment | `CP-NAT-07` Environmental Stewardship & Collective Action: a separate Target only if evidence is distinct from `DT-03-105` | Not approved 2026-12-24; may be reopened |
| FACTOR-DEF-6 | TD-02, GT-02, TD-07, TAM-05, DS-08, TAM-02 | Choose between the two existing wordings (Factor Registry v1.0.6 §8) | In Review |

## Superseded / historical sources

- `ParentBestPal_Component_Skill_Taxonomy_Review_v0.1.md`: historical working draft. It contains 31 pre-final Component definitions including CMP-0010, older CMP-0020/CMP-0021 meanings, and a Component–Skill mapping with 12 dangling SKL references. Do not use as current source-of-truth.
- `ParentBestPal_Component_Taxonomy_Decision.md`: historical decision draft; not an override of the current Master Development Target Registry.
- `Đề xuất chia Component cho yếu tố rộng.md`: original proposal; retain as provenance only.
- `ParentBestPal_Master_Development_Target_Registry_v1.0_Review.md`: superseded filename/status; its contents are represented in `04_Master_Development_Target_Registry_v1.0_Approved.md` with the 349 Target records preserved.

## Version rules

- Batch 5 IDs `DT-05-001…DT-05-016` are approved and active; Batch 6 IDs `DT-06-001…DT-06-007` likewise, in Master Registry v1.2.
- Master Registry v1.2 contains 372 Targets; do not renumber or rewrite the existing 349 records.
- Any future Target removal/merge/split/rename requires a Change Proposal, impact analysis, alias/deprecation policy and Change Log.
- No repository/database/Supabase update is implied by this document package.


## Governance classification

This file is the controlled decision/change authority and historical record of approved Product Owner decisions. It is not a pending-review document: unresolved questions are listed with their status and are routed to the relevant `Review.*` or `PendingReview.*` artifact. Changes to this log are made only when a decision is confirmed or its status changes.

## Current package status (2026-12-24)

- Batch 5 and Batch 6 merges are complete at document level; Master Registry v1.2 is the sole canonical Target list.
- The separate Batch 5 proposal is not kept in this repository and is not a parallel canonical source.
- Cross-taxonomy audit remains pending human review; Taxonomy is not globally frozen.
- No Git, repository, database or Supabase mutation is included in this package.
