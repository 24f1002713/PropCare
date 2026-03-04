import { Router } from 'express';
import { getUsers, getTechnicians } from './user.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/role';

const router = Router();

router.get('/', authenticate, authorize('MANAGER'), getUsers);
router.get('/technicians', authenticate, authorize('MANAGER'), getTechnicians);

export default router;
