const express = require('express');
const router = express.Router();
const repairRoutes = require('./v1/repairRoutes');
const customerRoutes = require('./v1/customerRoutes');

router.use('/repairs', repairRoutes);
router.use('/customers', customerRoutes);

module.exports = router;