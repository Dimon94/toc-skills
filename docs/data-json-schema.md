# data.json Schema

Version: **1.0**  
Status: **Active**  
Last Updated: 2026-07-11

## Overview

`data.json` is the structured data source for TOC case visualization. The fixed viewer (`viewer/index.html`) loads this file, validates it, and dispatches by schema family.

**Architecture**: Fixed frontend + dynamic data (JSON). Each project library has one current `views/data.json` for its active case. Closing a case archives an openable folder under `views/archive/<case-id>/` with `index.html` and `data.json` side by side. The viewer is a global singleton, with `index.html` and its shared `data-validator.mjs` companion kept together under the global `viewer/` directory.

## Schema Family Dispatch

V1.0 accepts two additive families:

- Legacy current-state data has no `schema` identity and keeps the existing `schemaVersion: "1.0"`, `meta`, `rail`, and `snapshots` contract unchanged.
- Solution-trail data uses `schema: "d-toc.solution-trail"` and `schemaVersion: "1.0"`. It supports the minimal #30 skeleton, the additive defined-cloud four-route challenge, the #32 single-candidate form, #33 flat AND/OR packages with isolated alternatives, and the #35 decision-ready HITL boundary. Earlier forms stay valid without the later fields.

Unknown schema identities or versions, missing top-level core, and semantic contradictions fail closed. The viewer shows only an error state and does not render partial case content. Stable validator codes are:

- `E_SCHEMA_IDENTITY`
- `E_SCHEMA_VERSION`
- `E_MISSING_CORE`
- `E_SEMANTIC_CONTRADICTION`
- `E_ROUTE_MATRIX`
- `E_CLOUD_NOT_DEFINED`
- `E_REFERENCE_INTEGRITY`
- `E_SCOPE_ISOLATION`
- `E_BRANCH_EVIDENCE_ISOLATION`
- `E_ASSUMPTION_GATE`
- `E_CHALLENGE_AUTHORIZATION`
- `E_ROUTE_SELECTION`
- `E_CANDIDATE_COMPOSITION`
- `E_CANDIDATE_GATE`
- `E_COVERAGE`
- `E_OPEN_BLOCKER`
- `E_PROOF_LANGUAGE`
- `E_ALTERNATIVE_ISOLATION`
- `E_DISPOSITION`
- `E_VIEW_NAVIGATION`

## Paired Active and Archive Views

Current-state and solution-trail data remain separate schema families and separate files rendered by the same fixed viewer:

```text
views/
  index.html
  data.json
  solution/                 # only when solution/data.json really exists
    index.html
    data.json
  archive/<case-id>/
    index.html
    data.json
    solution/               # only when the active pair had a solution artifact
      index.html
      data.json
```

A paired current-state projection may add exactly:

```json
{"navigation": {"solution": "./solution/index.html"}}
```

Its paired solution projection may add exactly:

```json
{"navigation": {"currentState": "../index.html"}}
```

The paths are identical for active and archived pairs. Other keys or paths fail with `E_VIEW_NAVIGATION`. Without a real solution artifact, omit `navigation` from current-state data and do not create a solution directory, symlink, or empty `data.json`. When a formerly paired artifact is removed, pairing removes the generated stale solution symlink and removes the solution directory only if it is empty.

Archiving copies recorded data. It does not recompute semantic state: `blocked` remains `blocked`, and archive/close never promotes a trail to `decision_ready`.

`skills/toc-case-state/scripts/case-views.mjs` is the single file-operation owner for adding the fixed navigation, creating symlinks, and copying archives. Its `pair` and `archive` commands validate through the global viewer's shared semantic validator before writing.

The fixed viewer treats navigation and disclosure as local presentation state. It freezes loaded JSON, never writes view interaction back into data, and never derives gate, winner, validity, evidence, disposition, or archive status from a click.

At 390x844, solution trails use a collapsible audit dossier. The candidate-only warning remains sticky, the four-route trace owns its local horizontal scroll, the document itself has no horizontal overflow, and the B and C coverage objects stack vertically as two independently labelled regions.

### Minimal Blocked Solution Trail

```json
{
  "schema": "d-toc.solution-trail",
  "schemaVersion": "1.0",
  "meta": {
    "caseId": "blocked-conflict-trail-2026-07",
    "title": "冲突解决路径等待证据",
    "updatedAt": "2026-07-11",
    "language": "zh-CN"
  },
  "trail": {
    "status": "blocked",
    "blocker": {
      "id": "BLK001",
      "summary": "尚未取得足以挑战冲突假设的证据。",
      "nextQuestion": "哪一条可核查证据最可能推翻当前互斥条件？"
    },
    "candidateBoundary": {
      "status": "candidate",
      "gate": "blocked",
      "effectValidation": "not_completed",
      "negativeBranchValidation": "not_completed"
    }
  }
}
```

All shown values are closed for the minimal blocked form. In particular, a blocked trail cannot claim a passing gate, `decision_ready`, or completed effect/negative-branch validation. The additive form below may preserve route selection and an authorized assumption break, but candidate composition remains outside this schema slice.

### Defined-Cloud Four-Route Challenge

The additive route-challenge form keeps the same blocked `trail` and candidate-only boundary, then adds:

```json
{
  "trail": {
    "activeCloudRef": "CLD001",
    "activeBranchRefs": ["BRN001", "BRN002", "BRN003", "BRN004"],
    "selectedBranchRefs": ["BRN001"]
  },
  "cloud": {},
  "branches": [],
  "assumptions": [],
  "challenges": [],
  "evidence": []
}
```

Contract:

- `cloud.status` is `defined`; entity-role, necessity read-back, mutual-exclusion, and cross-pressure checks are all `pass`. The `CLD` object is active truth; `viewPointer` is display-only.
- Exactly four visible branches map `Change++` to `cross_pressure:D->C`, `No Change++` to `cross_pressure:D_prime->B`, `When+When Not` to `mutual_exclusion:condition`, and `Another Change` to `joint_needs:no_action_exists`.
- One branch may be selected from `strongest_scope_matched_challenge` evidence. At most two branches may be retained when their evidence is explicitly equivalent, reciprocal, bounded, and isolated.
- Each route `ASM` is a falsifiable claim about the branch target. `clarity` and `existence` are separate objects with separate status, evidence, and read-back.
- Each executed `CHL` uses `mode: "falsify_first"` and records evidence, scope, outcome, exception, transferability, and `establishableBreak`.
- `unsupported` and `inconclusive` outcomes are valid audit records only when `establishableBreak.authorized` is false. Only scope-matched `scope_limited` or `invalidated` outcomes may authorize a break.
- CLD/BRN/ASM/CHL/evidence refs and backrefs resolve within one case and scope. Evidence belongs to exactly one branch. Any dangling, one-way, cross-case, cross-scope, or mixed-branch reference fails closed.
- No `injections`, `packages`, `coverages`, or `alternatives` are created by this form. Its trail remains `blocked` even when one establishable break is authorized.

See `docs/examples/four-route-challenge.json` for the green fixture.

### Single Candidate with Independent B/C Coverage

The additive candidate form consumes the same defined cloud and four-route objects, then adds one atomic injection, one single candidate, support assumptions, and two coverage objects:

```json
{
  "trail": {
    "status": "in_progress",
    "retainedCandidateRef": "CND001",
    "openBlockerRefs": [],
    "nextValidationQuestion": "one concrete effect or negative-branch check",
    "candidateBoundary": {
      "status": "candidate",
      "gate": "pass",
      "effectValidation": "not_completed",
      "negativeBranchValidation": "not_completed"
    }
  },
  "injections": [{ "id": "INJ001", "status": "candidate" }],
  "candidates": [{
    "id": "CND001",
    "status": "candidate",
    "composition": { "kind": "single", "memberRefs": ["INJ001"] },
    "coverageRefs": ["COV001", "COV002"],
    "gate": "pass"
  }],
  "supportAssumptions": [],
  "coverages": []
}
```

Contract:

- `INJ001` traces to the active `CLD`, selected `BRN`, broken route `ASM`, and executed authorizing `CHL`. Only `scope_limited` or `invalidated` with scope-matched evidence can authorize the break.
- The single candidate has exactly one member and reciprocal refs. It records feasibility, expected effects, feared negative branch, and one concrete next validation question.
- `COV001` and `COV002` independently cover B and C. Each records mechanism, provider and provider ref, condition, scope, evidence refs, support-assumption refs, predicted effect, structural status, and effect-validation status.
- Every support assumption has separate passing clarity and existence evidence with reciprocal refs.
- Missing fields/evidence, merged B/C claims, invalid refs, open blockers, unresolved support assumptions, or proof-implying language fail closed.
- A passing gate never changes injection/package status from `candidate`; effect and negative-branch validation remain `not_completed`, and `decision_ready` is not part of this form.

See `docs/examples/single-candidate-trail.json` for the green fixture.

### Flat AND/OR Composition and Isolated Alternatives

The additive composition form keeps the single-candidate fields and allows multiple candidate packages plus one or more `ALT` sets:

```json
{
  "trail": {
    "status": "in_progress",
    "activeAlternativeRef": "ALT001",
    "retainedCandidateRef": "CND001"
  },
  "candidates": [
    {
      "id": "CND001",
      "status": "candidate",
      "composition": {
        "kind": "AND",
        "memberRefs": ["INJ001", "INJ002"],
        "memberRoles": [
          {"memberRef": "INJ001", "type": "break", "assumptionRef": "ASM001", "challengeRef": "CHL001"},
          {"memberRef": "INJ002", "type": "enabler", "supportsRef": "INJ001"}
        ],
        "removalChecks": [
          {"memberRef": "INJ001", "outcome": "required", "lostCoverageRefs": ["COV001"], "statement": "removal loses named coverage"},
          {"memberRef": "INJ002", "outcome": "required", "lostCoverageRefs": ["COV002"], "statement": "removal loses named coverage"}
        ]
      },
      "evidenceRefs": ["F003", "F004"],
      "coverageRefs": ["COV001", "COV002"],
      "gate": "pass",
      "alternativeRef": "ALT001",
      "disposition": {"status": "retained_for_validation", "basis": "scope-matched comparison"}
    },
    {
      "id": "CND002",
      "status": "candidate",
      "composition": {
        "kind": "OR",
        "memberRefs": ["INJ003", "INJ004"],
        "memberRoles": [
          {"memberRef": "INJ003", "type": "break", "assumptionRef": "ASM001", "challengeRef": "CHL001"},
          {"memberRef": "INJ004", "type": "break", "assumptionRef": "ASM001", "challengeRef": "CHL001"}
        ]
      },
      "evidenceRefs": ["F005", "F006"],
      "coverageRefs": ["COV003", "COV004", "COV005", "COV006"],
      "gate": "pass",
      "alternativeRef": "ALT001",
      "disposition": {"status": "rejected", "basis": "evidence-backed comparison", "evidenceRefs": ["F006"]}
    }
  ],
  "alternatives": [
    {
      "id": "ALT001",
      "status": "candidate",
      "packageRefs": ["CND001", "CND002"],
      "retainedPackageRefs": ["CND001"],
      "rejectedPackageRefs": ["CND002"],
      "evidenceIsolation": "pass",
      "coverageIsolation": "pass",
      "gateIsolation": "pass"
    }
  ]
}
```

Contract:

- `composition.kind` is exactly `single`, `AND`, or `OR`. Member refs are flat injection IDs; nested objects, implied composition, or unknown operators fail with `E_CANDIDATE_COMPOSITION`.
- Every non-single member has exactly one typed role. `break` names the route `ASM` and authorizing `CHL`; `support` and `enabler` name a different supported object inside the same package. Self-reference and cross-package support fail closed.
- Every AND member has one `outcome: "required"` removal check with a statement and the member-provided coverage lost on removal.
- Every OR member is the provider for its own B coverage object and its own C coverage object. Coverage split across members does not form a valid OR.
- Each ALT package independently has `gate: "pass"`, unique coverage refs, and package evidence containing its coverage evidence. Package evidence and coverage refs are disjoint across the ALT set.
- `retainedPackageRefs` and `rejectedPackageRefs` partition the ALT packages, and `trail.retainedCandidateRef` resolves to a retained package. Candidate dispositions match that partition; rejected packages keep a basis backed by their own evidence.
- Every considered branch keeps an explicit retained or rejected disposition with a basis kind and its own evidence refs. A `no_scope_matched_evidence` rejection uses an explicit empty list rather than borrowing another branch's evidence.
- The fixed viewer reads back all package compositions, member roles, removal proof, per-package gate/evidence/next question, coverage, ALT isolation, and dispositions. It does not recompute or infer any of them.
- Every package and ALT stays `candidate`; effect and negative-branch validation stay `not_completed`. This form does not implement `decision_ready` or any later validation.

See `docs/examples/composed-candidate-trail.json` for the green fixture.

### Decision-ready HITL Boundary

A complete candidate trail may advance from `in_progress` to `decision_ready` without changing any package into a solution:

```json
{
  "trail": {
    "status": "decision_ready",
    "retainedCandidateRef": "CND001",
    "openBlockerRefs": [],
    "nextValidationQuestion": "Can the retained package preserve both needs for three release windows?",
    "hitlCommitment": {
      "status": "required",
      "authority": "human",
      "scope": "enter_next_validation_stage"
    },
    "candidateBoundary": {
      "status": "candidate",
      "gate": "pass",
      "effectValidation": "not_completed",
      "negativeBranchValidation": "not_completed"
    }
  }
}
```

Contract:

- At least one package is `retained_for_validation`, has `gate: "pass"`, and is referenced by the trail. Every retained package in an ALT independently passes; no package borrows evidence or coverage.
- Every considered branch and package has an explicit retained/rejected disposition. Rejected items retain their own concise basis and evidence; no considered item disappears silently.
- `openBlockerRefs` covers every open reservation or question that blocks the retained path and must be empty. `nextValidationQuestion` names one concrete effect or negative-branch check.
- `hitlCommitment` records that a separate human commitment is still `required`. Agent evidence may compute classifications, mechanical gates, and `decision_ready`; it may not grant itself authority to enter another stage.
- The package remains `candidate`. Effect and negative-branch validation remain `not_completed`. The fixed viewer shows all four values together and keeps the candidate-only warning sticky.
- Text anywhere in a solution-trail projection that implies a validated/final solution or proven win-win fails with `E_PROOF_LANGUAGE` before any trail content renders.
- This boundary does not define or execute FRT, NBR, effect validation, negative-branch validation, or implementation planning.

## Top-Level Structure

```json
{
  "schemaVersion": "1.0",
  "meta": { /* Case metadata */ },
  "rail": { /* Navigation rail state */ },
  "snapshots": { /* 7-stage data */ }
}
```

### `schemaVersion` (required, string)

Schema version identifier. Current: `"1.0"`.

Viewer checks this field and may reject unknown versions or provide compatibility shims.

### `meta` (required, object)

Case metadata and status.

```json
{
  "caseId": "delivery-bottleneck-2026-07",
  "title": "交付瓶颈分析",
  "status": "draft",
  "statusReason": "足够讨论；无已知结构缺口但未验证",
  "updatedAt": "2026-07-09",
  "language": "zh-CN"
}
```

**Fields**:
- `caseId` (required, string): Unique case identifier
- `title` (required, string): Human-readable case title
- `status` (required, enum): One of `"process"`, `"draft"`, `"final"`
  - `process`: Actively being built; gaps expected and marked
  - `draft`: Complete enough to discuss; no structural gaps but unvalidated
  - `final`: All assumptions interrogated, all reservations resolved or accepted
- `statusReason` (required, string): Explanation of what prevents `final` status (if not final)
- `updatedAt` (required, string): ISO 8601 date or `YYYY-MM-DD`
- `language` (required, string): BCP 47 language tag (e.g., `"zh-CN"`, `"en-US"`)

### `rail` (required, object)

Horizontal navigation rail showing 7-stage progression.

```json
{
  "stages": [
    {"id": "collect", "label": "1.收集", "status": "done"},
    {"id": "check", "label": "2.检查", "status": "done"},
    {"id": "classify", "label": "3.分类", "status": "active"},
    {"id": "connect", "label": "4.连接", "status": "active", "viewing": true},
    {"id": "stitch", "label": "5.拼接", "status": "active"},
    {"id": "verify", "label": "6.验证", "status": "locked"},
    {"id": "final", "label": "7.定稿", "status": "locked"}
  ],
  "phaseGroups": [
    {
      "label": "并行流水线 Pipeline",
      "stageIds": ["check", "classify", "connect", "stitch"]
    }
  ]
}
```

**Fields**:
- `stages` (required, array): Ordered list of 7 stages
  - `id` (required, string): Stage identifier (must match snapshot keys)
  - `label` (required, string): Display label
  - `status` (required, enum): One of `"done"`, `"active"`, `"locked"`
  - `viewing` (optional, boolean): If `true`, this stage is currently displayed
- `phaseGroups` (optional, array): Visual grouping of stages
  - `label` (required, string): Group label
  - `stageIds` (required, array of strings): Stage IDs in this group

### `snapshots` (required, object)

Data for each stage. Keys are stage IDs; values are template-specific objects.

```json
{
  "collect": { /* collect template */ },
  "check": { /* check-table template */ },
  "classify": { /* classification-board template */ },
  "connect": { /* crt-graph template */ },
  "stitch": { /* crt-graph template */ },
  "verify": { /* crt-graph or check-table */ },
  "final": { /* crt-graph or summary */ }
}
```

Each snapshot has a `type` field indicating which template to use.

---

## Template Types

### 1. `collect` (Simple List)

Unstructured collection of UDEs. No independent visualization; shows as simple list.

```json
{
  "type": "collect",
  "description": "此阶段通过对话提取不良效果(UDE)，输出存入 CASE.md。无独立可视化产物。",
  "items": [
    {"id": "UDE001", "text": "客户投诉率同比上升 40%"},
    {"id": "UDE004", "text": "新功能发布周期从 2 周延长到 6 周"},
    {"id": "UDE003", "text": "我们应该多招人", "eliminated": true, "reason": "解决方案不是 UDE"}
  ]
}
```

**Fields**:
- `type`: `"collect"`
- `description` (required, string): Stage description
- `items` (required, array):
  - `id` (required, string): Item ID (e.g., `UDE001`)
  - `text` (required, string): Item description
  - `eliminated` (optional, boolean): If `true`, item was rejected
  - `reason` (optional, string): Why item was eliminated

### 2. `check-table` (Verification Table)

Tabular checklist for facts and assumptions.

```json
{
  "type": "check-table",
  "columns": ["ID", "UDE 陈述", "关键检查", "陈述检查", "结果"],
  "rows": [
    {
      "id": "UDE001",
      "statement": "客户投诉率同比上升 40%",
      "keyCheck": "真的不希望？→ 是",
      "statementCheck": "有量化、可观察",
      "result": "pass"
    },
    {
      "id": "UDE003",
      "statement": "我们应该多招人",
      "keyCheck": "这是解决方案",
      "statementCheck": "—",
      "result": "eliminated"
    }
  ]
}
```

**Fields**:
- `type`: `"check-table"`
- `columns` (required, array of strings): Column headers
- `rows` (required, array):
  - `id` (required, string): Row ID
  - `statement` (required, string): UDE statement
  - `keyCheck` (required, string): Key validation check
  - `statementCheck` (required, string): Statement quality check
  - `result` (required, enum): One of `"pass"`, `"eliminated"`, `"pending"`

### 3. `classification-board` (Category Grid)

Entity categorization into groups.

```json
{
  "type": "classification-board",
  "categories": [
    {
      "id": "market",
      "label": "市场 Market",
      "items": [
        {"id": "UDE001", "shortText": "客户投诉率上升"},
        {"id": "UDE005", "shortText": "市场份额下降"}
      ]
    },
    {
      "id": "management",
      "label": "管理 Management",
      "items": [
        {"id": "UDE004", "shortText": "发布周期延长"}
      ]
    }
  ]
}
```

**Fields**:
- `type`: `"classification-board"`
- `categories` (required, array):
  - `id` (required, string): Category ID
  - `label` (required, string): Category display label
  - `items` (required, array):
    - `id` (required, string): Item ID
    - `shortText` (required, string): Abbreviated item description

### 4. `crt-graph` (Current Reality Tree)

Directed graph with nodes, edges, and annotations.

```json
{
  "type": "crt-graph",
  "nodes": [
    {
      "id": "UDE001",
      "text": "客户投诉率上升 40%",
      "nodeType": "ude",
      "status": "connected",
      "attention": false,
      "position": {"x": 0.3, "y": 0.1}
    },
    {
      "id": "IE001",
      "text": "团队频繁切换上下文",
      "nodeType": "intermediate",
      "status": "stitched",
      "position": {"x": 0.4, "y": 0.6}
    },
    {
      "id": "AND001",
      "text": "AND",
      "nodeType": "and-gate",
      "position": {"x": 0.55, "y": 0.45}
    },
    {
      "id": "CP001",
      "text": "资源分配策略缺陷",
      "nodeType": "core-problem",
      "position": {"x": 0.4, "y": 0.9}
    }
  ],
  "edges": [
    {
      "from": "UDE006",
      "to": "UDE004",
      "style": "solid",
      "label": "容易看出",
      "labelPosition": {"x": 0.35, "y": 0.6}
    },
    {
      "from": "UDE007",
      "to": "IE002",
      "style": "dashed",
      "label": null
    }
  ],
  "annotations": [
    {
      "type": "clr-badge",
      "text": "因果充分",
      "badgeType": "sufficient",
      "position": {"x": 0.6, "y": 0.4}
    },
    {
      "type": "feedback-loop",
      "text": "反馈环",
      "position": {"x": 0.7, "y": 0.3}
    }
  ]
}
```

**Fields**:
- `type`: `"crt-graph"`
- `nodes` (required, array):
  - `id` (required, string): Node ID
  - `text` (required, string): Node label
  - `nodeType` (required, enum): One of `"ude"`, `"intermediate"`, `"and-gate"`, `"core-problem"`, `"placeholder"`
  - `status` (required, string): Node status badge (e.g., `"connected"`, `"stitched"`, `"verified"`)
  - `attention` (optional, boolean): If `true`, highlight node (orange border)
  - `position` (required, object): Relative coordinates
    - `x` (required, number): 0-1, where 0 = left edge, 1 = right edge
    - `y` (required, number): 0-1, where 0 = top edge, 1 = bottom edge
- `edges` (required, array):
  - `from` (required, string): Source node ID
  - `to` (required, string): Target node ID
  - `style` (required, enum): One of `"solid"`, `"dashed"`
  - `label` (optional, string): Edge label text
  - `labelPosition` (optional, object): Relative coordinates for label
- `annotations` (optional, array): Additional visual elements
  - `type` (required, string): Annotation type (`"clr-badge"`, `"feedback-loop"`, etc.)
  - `text` (required, string): Annotation text
  - `badgeType` (optional, enum): For CLR badges: `"sufficient"`, `"insufficient"`, `"jump"`
  - `position` (required, object): Relative coordinates

**Positioning**: Viewer converts relative coordinates to pixels based on `.graph-canvas` dimensions.

### 5. `pipeline` (Linear Process Flow)

Linear stage progression (not the 7-stage rail, but domain-specific pipelines).

```json
{
  "type": "pipeline",
  "stages": [
    {"id": "stage1", "label": "需求收集", "status": "done"},
    {"id": "stage2", "label": "设计评审", "status": "active"},
    {"id": "stage3", "label": "开发实现", "status": "locked"}
  ]
}
```

**Fields**:
- `type`: `"pipeline"`
- `stages` (required, array):
  - `id` (required, string): Stage ID
  - `label` (required, string): Stage display label
  - `status` (required, enum): One of `"done"`, `"active"`, `"locked"`

### 6. `ece-branch` (Evaporating Cloud)

Conflict cloud with assumptions and injections.

```json
{
  "type": "ece-branch",
  "cloud": {
    "objective": {"id": "A", "text": "提高交付速度"},
    "needs": [
      {"id": "B", "text": "保证质量", "want": {"id": "D", "text": "严格测试"}},
      {"id": "C", "text": "快速响应", "want": {"id": "D_prime", "text": "跳过测试"}}
    ],
    "conflict": {"d": "D", "d_prime": "D'"}
  },
  "assumptions": [
    {"id": "ASM001", "text": "测试必须串行执行", "arrow": "B-D"}
  ],
  "injections": [
    {"id": "INJ001", "text": "自动化测试并行化", "breaks": "ASM001"}
  ]
}
```

**Fields**:
- `type`: `"ece-branch"`
- `cloud` (required, object): Cloud structure
  - `objective` (required, object): A node
    - `id` (required, string): Node ID
    - `text` (required, string): Objective text
  - `needs` (required, array): B and C nodes
    - `id` (required, string): Need ID
    - `text` (required, string): Need text
    - `want` (required, object): D or D' want
      - `id` (required, string): Want ID
      - `text` (required, string): Want text
  - `conflict` (required, object): Identifies conflicting wants
    - `d` (required, string): First want ID
    - `d_prime` (required, string): Conflicting want ID
- `assumptions` (required, array): Assumptions underlying the cloud
  - `id` (required, string): Assumption ID (e.g., `ASM001`)
  - `text` (required, string): Assumption statement
  - `arrow` (required, string): Which arrow this assumption supports (e.g., `"B-D"`)
- `injections` (optional, array): Proposed solutions
  - `id` (required, string): Injection ID (e.g., `INJ001`)
  - `text` (required, string): Injection description
  - `breaks` (required, string): Which assumption this injection invalidates

---

## Viewer Contract

The viewer (`viewer/index.html`) must:

1. Load `./data.json` from the same directory
2. Validate and dispatch legacy current-state or `d-toc.solution-trail/1.0` data
3. Display only an error state when validation fails
4. Render the blocked trail's blocker and candidate-only boundary without a passing gate
5. When route-challenge objects exist, read back the defined cloud, all four branches, assumption clarity/existence, and falsify-first challenge evidence without inferring a winner, validity, or candidate package
6. When candidate packages exist, read back every explicit single/AND/OR composition, typed member role, AND removal check, OR per-member B/C coverage, ALT isolation, and disposition without inferring semantic truth
7. For `decision_ready`, show one summary containing `decision_ready`, `candidate`, both `not_completed` validations, and the required human commitment boundary
8. Render the legacy rail from `data.rail`
9. Render the legacy active snapshot from `data.snapshots[viewingStageId]`
10. Convert relative coordinates to pixels: `left: ${x * canvasWidth}px; top: ${y * canvasHeight}px`
11. Preserve legacy rail clicks, details panel, status badges, and CLR annotations

---

## Example

See `docs/examples/sample-case-data.json` for a complete example covering all 6 template types.
