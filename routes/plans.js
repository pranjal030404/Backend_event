const express = require('express');
const router = express.Router();
const {
  createPlan,
  getAllPlans,
  getPlanById,
  updatePlan,
  deletePlan,
  joinPlan,
  leavePlan
} = require('../controllers/planController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createPlan);
router.get('/', getAllPlans);
router.get('/:id', getPlanById);
router.put('/:id', protect, updatePlan);
router.delete('/:id', protect, deletePlan);
router.post('/:id/join', protect, joinPlan);
router.post('/:id/leave', protect, leavePlan);

module.exports = router;
