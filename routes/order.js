const express = require('express');
const { createOrder, getMyOrders, getAllOrders, updateOrderStatus } = require('../controllers/orderController');
const { isAuthenticatedUser, authorizeRoles } = require('../middwares/authenticate');
const router = express.Router();

router.route('/order/create').post(isAuthenticatedUser, createOrder);
router.route('/get/orders').get(isAuthenticatedUser, getMyOrders);

//Admin Orders
router.route('/admin/orders').get(isAuthenticatedUser, authorizeRoles('admin'), getAllOrders);
router.route('admin/order/update/:id').put(isAuthenticatedUser, authorizeRoles('admin'), updateOrderStatus);

module.exports = router;