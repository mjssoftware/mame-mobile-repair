const express = require('express');
const router = express.Router();
const repairController = require('../../controllers/repairController');
const { validateRepairId } = require('../../middleware/validation');

router.get('/', repairController.getAllRepairs);
router.get('/dashboard/stats', repairController.getDashboardStats);
router.get('/:id', validateRepairId, repairController.getRepairById);
router.post('/', repairController.createRepair);
router.put('/:id', validateRepairId, repairController.updateRepair);
router.delete('/:id', validateRepairId, repairController.deleteRepair);

module.exports = router;