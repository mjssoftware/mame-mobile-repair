const express = require('express');
const router = express.Router();
const reportController = require('../../controllers/reportController');

router.get('/daily', reportController.getDailyReport);
router.get('/monthly/:year/:month', reportController.getMonthlyReport);
router.get('/export/csv', reportController.exportRepairsToCSV);

module.exports = router;