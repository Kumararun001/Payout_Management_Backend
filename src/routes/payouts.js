const express = require('express');
const router = express.Router();
const { getPayouts, getPayoutById, createPayout, submitPayout, approvePayout, rejectPayout } = require('../controllers/payoutController');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

router.get('/', auth, getPayouts);
router.get('/:id', auth, getPayoutById);
router.post('/', auth, roleAuth(['OPS']), createPayout);
router.post('/:id/submit', auth, roleAuth(['OPS']), submitPayout);
router.post('/:id/approve', auth, roleAuth(['FINANCE']), approvePayout);
router.post('/:id/reject', auth, roleAuth(['FINANCE']), rejectPayout);

module.exports = router;