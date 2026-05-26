const express = require('express');
const router = express.Router();
const repairRoutes = require('./v1/repairRoutes');
const customerRoutes = require('./v1/customerRoutes');
const reportRoutes = require('./v1/reportRoutes');
const dashboardRoutes = require('./v1/dashboardRoutes');

router.use('/repairs', repairRoutes);
router.use('/customers', customerRoutes);
router.use('/reports', reportRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;