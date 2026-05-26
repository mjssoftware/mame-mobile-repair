const reportService = require('../services/reportService');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.getDailyReport = catchAsync(async (req, res) => {
    const { date } = req.query;
    const reportDate = date ? new Date(date) : new Date();
    
    const report = await reportService.generateDailyReport(reportDate);
    
    res.status(200).json({
        success: true,
        data: report
    });
});

exports.getMonthlyReport = catchAsync(async (req, res) => {
    const { year, month } = req.params;
    
    if (!year || !month) {
        throw new AppError('Year and month are required', 400);
    }
    
    const report = await reportService.generateMonthlyReport(parseInt(year), parseInt(month));
    
    res.status(200).json({
        success: true,
        data: report
    });
});

exports.exportRepairsToCSV = catchAsync(async (req, res) => {
    const { status, startDate, endDate } = req.query;
    
    const repairs = await Repair.findAll({ status, startDate, endDate });
    const csvData = await reportService.exportToCSV(repairs);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=repairs_export.csv');
    res.status(200).send(csvData);
});