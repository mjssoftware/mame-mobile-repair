const Repair = require('../models/Repair');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { validateRepair } = require('../utils/validators');

exports.getAllRepairs = catchAsync(async (req, res) => {
  const filters = {
    status: req.query.status,
    priority: req.query.priority,
    customer_id: req.query.customer_id,
    search: req.query.search,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder,
    limit: req.query.limit,
    offset: req.query.offset
  };
  
  const repairs = await Repair.findAll(filters);
  
  res.status(200).json({
    success: true,
    count: repairs.length,
    data: repairs
  });
});

exports.getRepairById = catchAsync(async (req, res) => {
  const repair = await Repair.findById(req.params.id);
  
  res.status(200).json({
    success: true,
    data: repair
  });
});

exports.createRepair = catchAsync(async (req, res) => {
  // Validate input
  const { error } = validateRepair(req.body);
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  
  const repair = await Repair.create(req.body);
  
  res.status(201).json({
    success: true,
    data: repair
  });
});

exports.updateRepair = catchAsync(async (req, res) => {
  const repair = await Repair.update(req.params.id, req.body);
  
  res.status(200).json({
    success: true,
    data: repair
  });
});

exports.deleteRepair = catchAsync(async (req, res) => {
  const result = await Repair.delete(req.params.id);
  
  res.status(200).json({
    success: true,
    message: result.message
  });
});

exports.getDashboardStats = catchAsync(async (req, res) => {
  const stats = await Repair.getDashboardStats();
  
  res.status(200).json({
    success: true,
    data: stats
  });
});