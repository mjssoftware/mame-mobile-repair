const Joi = require('joi');
const AppError = require('../utils/AppError');
const { REPAIR_STATUS, REPAIR_PRIORITY } = require('../constants/repairStatus');

// Repair validation schemas
const repairCreateSchema = Joi.object({
    customer_id: Joi.number().integer().positive().allow(null),
    customer: Joi.object({
        name: Joi.string().required().max(100),
        phone: Joi.string().required().pattern(/^[0-9+\-\s()]+$/).max(20),
        email: Joi.string().email().max(100),
        address: Joi.string().max(200)
    }),
    device_model: Joi.string().required().max(100),
    device_brand: Joi.string().required().max(50),
    imei_number: Joi.string().max(20).pattern(/^[0-9]{15}$/),
    issue_description: Joi.string().required().max(500),
    accessories: Joi.string().max(200),
    password: Joi.string().max(50),
    estimated_cost: Joi.number().positive().max(999999.99),
    priority: Joi.string().valid(...Object.values(REPAIR_PRIORITY)).default(REPAIR_PRIORITY.NORMAL),
    technician_notes: Joi.string().max(500)
});

const repairUpdateSchema = Joi.object({
    device_model: Joi.string().max(100),
    device_brand: Joi.string().max(50),
    imei_number: Joi.string().max(20),
    issue_description: Joi.string().max(500),
    accessories: Joi.string().max(200),
    password: Joi.string().max(50),
    estimated_cost: Joi.number().positive(),
    final_cost: Joi.number().positive(),
    status: Joi.string().valid(...Object.values(REPAIR_STATUS)),
    priority: Joi.string().valid(...Object.values(REPAIR_PRIORITY)),
    technician_notes: Joi.string().max(500)
});

// Customer validation schemas
const customerCreateSchema = Joi.object({
    name: Joi.string().required().max(100),
    email: Joi.string().email().max(100),
    phone: Joi.string().required().pattern(/^[0-9+\-\s()]+$/).max(20),
    address: Joi.string().max(200)
});

const customerUpdateSchema = Joi.object({
    name: Joi.string().max(100),
    email: Joi.string().email().max(100),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).max(20),
    address: Joi.string().max(200)
});

// Validation middleware
const validateRepairCreate = (req, res, next) => {
    const { error } = repairCreateSchema.validate(req.body);
    if (error) {
        return next(new AppError(error.details[0].message, 400));
    }
    next();
};

const validateRepairUpdate = (req, res, next) => {
    const { error } = repairUpdateSchema.validate(req.body);
    if (error) {
        return next(new AppError(error.details[0].message, 400));
    }
    next();
};

const validateCustomerCreate = (req, res, next) => {
    const { error } = customerCreateSchema.validate(req.body);
    if (error) {
        return next(new AppError(error.details[0].message, 400));
    }
    next();
};

const validateCustomerUpdate = (req, res, next) => {
    const { error } = customerUpdateSchema.validate(req.body);
    if (error) {
        return next(new AppError(error.details[0].message, 400));
    }
    next();
};

const validateRepairId = (req, res, next) => {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
        return next(new AppError('Invalid repair ID', 400));
    }
    next();
};

const validateCustomerId = (req, res, next) => {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
        return next(new AppError('Invalid customer ID', 400));
    }
    next();
};

module.exports = {
    validateRepairCreate,
    validateRepairUpdate,
    validateCustomerCreate,
    validateCustomerUpdate,
    validateRepairId,
    validateCustomerId
};