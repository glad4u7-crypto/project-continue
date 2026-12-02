export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  steps: Array<{
    id: string;
    toolName: string;
    description: string;
  }>;
  createdAt: number;
}

export interface WorkflowLog {
  id: string;
  workflowId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: number;
  completedAt?: number;
  details: string;
}
