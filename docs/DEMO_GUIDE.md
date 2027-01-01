# FlowGuard demo guide

This walkthrough takes about **6 minutes**. It uses records and controls that exist in the app. The review is saved only in the current browser session.

## Before the demo

1. Run `npm run dev` and open the Vite address.
2. Refresh the browser before starting. That restores sample review, settings, and notification state.
3. Use a desktop viewport around 1366px wide so the sidebar and two-column review workspace are easy to see.
4. Have the app open on Overview. No account or environment setup is needed.

## Walkthrough

### 0:00–0:35 — Introduce the problem

“FlowGuard is a frontend prototype for monitoring AI workflow outcomes and reviewing exceptions. It focuses on the moment where a workflow returns an uncertain or unsupported result and a person needs to inspect it.”

### 0:35–1:10 — Overview

Point out the date range, outcome chart, exception list, workflow performance, and recent activity. Explain that these are sample aggregate values; the detail routes use separate sample records, so the totals are not live or intended to reconcile with the lists.

### 1:10–1:50 — Open the exception

Select **Exceptions**, then open `EX-2048`, “Refund amount differs from source record.” Show the customer message asking for a refund and the original AI response claiming the refund was already processed. The sample has no refund confirmation, which is why the result needs review.

### 1:50–2:50 — Record a human decision

In **Response to review**, replace the unsupported claim with a careful response such as:

> I’m sorry you received the wrong product. We’re reviewing your refund request and will confirm the outcome after checking the order and payment details.

Add a note such as “The source order does not confirm a completed refund.” Then choose **Approve response**. Approval records that the reviewer approved this corrected wording. It does not send the message or process a refund. The default sample settings do not require notes, but adding one makes the review easier to explain.

### 2:50–3:25 — Show the updated queue and audit

Return to **Exceptions** and point out that `EX-2048` now shows Resolved and the reviewer name. Open **Audit History** to show the saved decision, status change, and time. Review decisions and their audit events are stored in the local development database.

### 3:25–4:10 — Inspect the related execution

Open **Executions**, search for `RUN-84520`, and open its details. Explain the sample steps and the related exception link. The execution keeps its historical “Needs review” outcome; a later human decision is stored separately and does not rewrite the run.

### 4:10–5:10 — Explore Analytics

Open **Analytics** and change the range. Explain that totals, trend buckets, workflow summaries, and exception counts are calculated from available sample records. Wider periods do not estimate records that are not present.

### 5:10–5:40 — Search and notifications

Open global search, enter `refund`, and show the exception, execution, and workflow matches. Open notifications to show local sample notices. Neither feature sends anything externally.

### 5:40–6:15 — Close honestly

“This is a full-stack prototype: the seeded sample records, review decisions, and audit events use a local development database. The reviewer name is a demo value, and there is no authentication, connected AI, or live workflow ingestion. Settings and notifications are still local to the browser.”

## Resetting between demos

Refresh the page to clear session-only settings changes and notification read states. Saved review decisions and audit events remain in the development database. If starting on a nested URL, the local Vite server should still load the app route; the repository also includes the Vercel SPA rewrite for a future deployment.
