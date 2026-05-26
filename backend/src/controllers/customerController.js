const Customer = require('../models/Customer');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { validateCustomer } = require('../utils/validators');

exports.getAllCustomers = catchAsync(async (req, res) => {
  const filters = {
    search: req.query.search
  };
  
  const customers = await Customer.findAll(filters);
  
  res.status(200).json({
    success: true,
    count: customers.length,
    data: customers
  });
});

exports.getCustomerById = catchAsync(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  
  res.status(200).json({
    success: true,
    data: customer
  });
});

exports.createCustomer = catchAsync(async (req, res) => {
  const { error } = validateCustomer(req.body);
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  
  const customer = await Customer.create(req.body);
  
  res.status(201).json({
    success: true,
    data: customer
  });
});

exports.updateCustomer = catchAsync(async (req, res) => {
  const customer = await Customer.update(req.params.id, req.body);
  
  res.status(200).json({
    success: true,
    data: customer
  });
});

exports.deleteCustomer = catchAsync(async (req, res) => {
  const result = await Customer.delete(req.params.id);
  
  res.status(200).json({
    success: true,
    message: result.message
  });
});