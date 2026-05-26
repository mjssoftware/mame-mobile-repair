const express = require('express');
const router = express.Router();
const customerController = require('../../controllers/customerController');
const { validateCustomerId } = require('../../middleware/validation');

router.get('/', customerController.getAllCustomers);
router.get('/:id', validateCustomerId, customerController.getCustomerById);
router.post('/', customerController.createCustomer);
router.put('/:id', validateCustomerId, customerController.updateCustomer);
router.delete('/:id', validateCustomerId, customerController.deleteCustomer);

module.exports = router;