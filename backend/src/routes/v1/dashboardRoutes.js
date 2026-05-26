const express = require('express');
const router = express.Router();
const repairController = require('../../controllers/repairController');

router.get('/stats', repairController.getDashboardStats);

module.exports = router;