# FlowGuard product overview

## The problem

Businesses use automated workflows to handle repetitive tasks. A workflow can fail, return an uncertain result, or state something that the available information does not support. Operations staff need a clear way to see what happened and decide what needs a person's attention.

FlowGuard is a frontend prototype for that monitoring and review experience. It brings workflow outcomes, exceptions, and human review history together in one workspace.

## Who it is for

The primary example user is an operations manager or reviewer responsible for checking the quality of automated work. A reviewer needs the source message, the AI result, relevant workflow context, and a way to record a decision.

## Core use cases

1. See sample workflow health and work that needs attention.
2. Search and filter the exception queue.
3. Inspect an exception alongside its original customer message and AI response.
4. Edit a separate response and record an approval or rejection with notes.
5. Find the related execution and inspect its sample steps.
6. Review decisions and explore sample analytics.
7. Adjust prototype workspace and notification preferences.

## Main sections

- **Overview:** summary metrics, execution outcomes over time, workflow performance, recent exceptions, and recent activity.
- **Exceptions:** searchable, sortable queue with status, severity, workflow, and assignment filters.
- **Exception Review Workspace:** original input and output, a separate response field, reviewer notes, and decision actions.
- **Executions:** searchable and filterable sample history, with a detail screen for execution steps and related exceptions.
- **Analytics:** period-based summaries and workflow/exception observations calculated from sample records.
- **Audit History:** decisions made in the current session.
- **Settings:** workspace preferences, monitoring display preferences, review preferences, and notification preferences.
- **Global search and notifications:** quick access to records and local sample notices.

## Example review

The sample record `EX-2048` describes a customer who received the wrong product and asked for a refund. Its original AI response says, “Your refund has been successfully processed,” while the source record does not confirm that a refund occurred.

A reviewer can replace that claim with a more careful response, add a note, and approve or reject the edited response. The app records the decision in the current session and reflects it in the queue, audit history, search, notifications, and analytics. It does not contact the customer or process a refund.

## Current limitations

FlowGuard uses local sample data. Review decisions, settings, and notification read states reset on refresh. There is no backend, database, authentication, live workflow, connected AI model, or external notification service. Analytics describe only the sample records. The app demonstrates frontend architecture and interaction flows, not production service behavior.
