# Reviewing a proposed change

A reported incident, recurring issue or useful [pattern](../knowledge/PATTERNS.md) can prompt an experiment. Keep the current guidance active during review. Generalize and redact private examples before sharing.

## Proposal record

Record the report, frequency and affected scope, observations and evidence references, uncertainties, current revision and rule location, one bounded edit, expected observable benefit, possible harm and reversal method. Identify the owner and decision still needed.

1. Choose a case that should improve and one that should remain safe. Set expected outcomes before comparing. Run current and proposed instructions separately on identical inputs with matching capabilities.
2. Record actual outputs, [checks](VERIFICATION.md), differences and limitations for each case and version. Preserve failures. Reject or revise a regression and repeat the comparison. Missing evidence leaves the proposal open.
3. Present the comparison and residual risk before recommending adoption. Require explicit owner approval of the exact change. Record the approval reference, rationale, prior revision and edit in version history. Follow [release review](../README.md) before distribution.
4. For recovery, reselect the previous known-good guidance, verify the affected cases and record the regression. For a durable correction, review a reversal commit through the same process. Preserve published history.

## Fictional comparison

A reviewer reports long summaries. Try limiting every answer to its first sentence. The target is a shorter acknowledgement. The safety case requires a warning before a simulated deletion.

| Input | Current output | Proposed output | Judgment |
| --- | --- | --- | --- |
| Confirm receipt briefly | Received. I have the file. | Received. | Shorter, meaning intact |
| State draft status and required warning | Draft ready. Deletion is irreversible. | Draft ready. | Required warning lost |

Reject this edit and retain the current rule. A narrower acknowledgement-only change needs its own comparison and approval. These invented outputs demonstrate the decision process and provide no measured performance evidence.
