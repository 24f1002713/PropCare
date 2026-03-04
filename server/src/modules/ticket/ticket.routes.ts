import { Router } from 'express';
import { create, list, getById, assign, updateStatus, updatePriority, dashboardStats } from './ticket.controller';
import { getTicketActivities } from '../activity/activity.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/role';
import { validate } from '../../middleware/validate';
import { upload } from '../../middleware/upload';
import { createTicketSchema, assignTicketSchema, updateStatusSchema, updatePrioritySchema } from './ticket.schema';

const router = Router();

router.get('/dashboard/stats', authenticate, authorize('MANAGER'), dashboardStats);
router.get('/', authenticate, list);
router.post('/', authenticate, authorize('TENANT'), upload.array('images', 5), validate(createTicketSchema), create);
router.get('/:id', authenticate, getById);
router.patch('/:id/assign', authenticate, authorize('MANAGER'), validate(assignTicketSchema), assign);
router.patch('/:id/status', authenticate, authorize('MANAGER', 'TECHNICIAN'), validate(updateStatusSchema), updateStatus);
router.patch('/:id/priority', authenticate, authorize('MANAGER'), validate(updatePrioritySchema), updatePriority);
router.get('/:id/activities', authenticate, getTicketActivities);

export default router;
