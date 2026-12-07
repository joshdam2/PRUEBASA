import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import * as ctrl from '../controllers/tecnicos.controller.js';

const router = Router();

router.get('/', authenticate, authorize(ROLES.ADMIN), ctrl.listar);

export default router;
