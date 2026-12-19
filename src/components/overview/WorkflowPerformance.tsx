import { Badge, Card } from '../ui'
import type { WorkflowPerformanceRecord, WorkflowStatus } from '../../types/overview'

interface WorkflowPerformanceProps {
  workflows: WorkflowPerformanceRecord[]
}

const statusVariant: Record<WorkflowStatus, 'success' | 'warning' | 'error'> = {
  Healthy: 'success',
  'Needs review': 'warning',
  Degraded: 'error',
}

function SuccessRate({ workflow }: { workflow: WorkflowPerformanceRecord }) {
  const rate = (workflow.successful / workflow.executions) * 100
  return <>{rate.toFixed(1)}%</>
}

export function WorkflowPerformance({ workflows }: WorkflowPerformanceProps) {
  return (
    <Card title="Workflow performance" description="Execution volume, outcomes, and current operational status." className="overview-section-card">
      <div className="overview-workflows__table-wrap">
        <table className="overview-workflows__table">
          <caption className="overview-sr-only">Workflow performance during the selected date range</caption>
          <thead><tr><th scope="col">Workflow</th><th scope="col">Executions</th><th scope="col">Success rate</th><th scope="col">Exceptions</th><th scope="col">Status</th></tr></thead>
          <tbody>{workflows.map((workflow) => (
            <tr key={workflow.id}>
              <th scope="row"><span className="overview-workflows__name">{workflow.name}</span></th>
              <td>{workflow.executions.toLocaleString()}</td>
              <td><SuccessRate workflow={workflow} /></td>
              <td>{workflow.exceptions.toLocaleString()}</td>
              <td><Badge variant={statusVariant[workflow.status]}>{workflow.status}</Badge></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="overview-workflows__mobile-list">
        {workflows.map((workflow) => (
          <article className="overview-workflow-card" key={workflow.id}>
            <div className="overview-workflow-card__head"><h3>{workflow.name}</h3><Badge variant={statusVariant[workflow.status]}>{workflow.status}</Badge></div>
            <dl className="overview-workflow-card__stats">
              <div><dt>Executions</dt><dd>{workflow.executions.toLocaleString()}</dd></div>
              <div><dt>Success rate</dt><dd><SuccessRate workflow={workflow} /></dd></div>
              <div><dt>Exceptions</dt><dd>{workflow.exceptions.toLocaleString()}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </Card>
  )
}
