const Joi = require('joi');

const repairSchema = Joi.object({
  customer_id: Joi.number().integer().positive(),
  device_model: Joi.string().required().max(100),
  device_brand: Joi.string().required().max(50),
  imei_number: Joi.string().max(20),
  issue_description: Joi.string().required().max(500),
  accessories: Joi.string().max(200),
  password: Joi.string().max(50),
  estimated_cost: Joi.number().positive(),
  final_cost: Joi.number().positive(),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent'),
  technician_notes: Joi.string().max(500)
});

const customerSchema = Joi.object({
  name: Joi.string().required().max(100),
  email: Joi.string().email().max(100),
  phone: Joi.string().required().pattern(/^[0-9+\-\s()]+$/).max(20),
  address: Joi.string().max(200)
});

const validateRepair = (data) => repairSchema.validate(data);
const validateCustomer = (data) => customerSchema.validate(data);

module.exports = {
  validateRepair,
  validateCustomer
};