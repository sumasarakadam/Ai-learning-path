import express from 'express';
import { getDomains, getTopicsByDomain } from '../controllers/domainController.js';

const router = express.Router();

router.get('/', getDomains);
router.get('/:domainId/topics', getTopicsByDomain);

export default router;
