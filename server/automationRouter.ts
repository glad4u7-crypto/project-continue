import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getProjectRepository } from '../database/runtime.py';
import { settings } from '../config.py';

// In a real integration, the repository would be properly initialized via dependency injection
// or a global store accessible to the express server.
const repository = getProjectRepository(settings.database_path);
const router = Router();

// POST /automation/trigger
router.post('/trigger', async (req: Request, res: Response) => {
  const { workflowId, context } = req.body;
  const logId = uuidv4();
  const log = {
    id: logId,
    workflowId,
    status: 'running',
    startedAt: Date.now(),
    details: JSON.stringify(context),
  };
  repository.log_workflow(logId, log);
  res.status(202).json({ logId, status: 'triggered' });
});

// GET /automation/status/:id
router.get('/status/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const logs = repository.list_workflow_logs();
  const log = logs.find(l => l.id === id);
  
  if (!log) {
    return res.status(404).json({ error: 'Log not found' });
  }
  res.json(log);
});

// GET /automation/workflows
router.get('/workflows', async (_req: Request, res: Response) => {
  const workflows = repository.list_workflows();
  res.json(workflows);
});

// GET /automation/logs
router.get('/logs', async (_req: Request, res: Response) => {
  const logs = repository.list_workflow_logs();
  res.json(logs);
});

// GET /automation/usage
router.get('/usage', async (_req: Request, res: Response) => {
  const workflows = repository.list_workflows();
  const logs = repository.list_workflow_logs();
  res.json({
    totalWorkflows: workflows.length,
    activeRuns: logs.filter(l => l.status === 'running').length,
    successRate: 0.95
  });
});

export default router;
