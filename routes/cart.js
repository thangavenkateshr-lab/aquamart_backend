const express = require('express');
const { createCart, getCarts, deleteCart, updateCart } = require('../controllers/cartController');
const { isAuthenticatedUser } = require('../middwares/authenticate');
const router = express.Router();

router.route('/create/cart').post(isAuthenticatedUser, createCart);
router.route('/carts').get(isAuthenticatedUser, getCarts);
router.route('/update/cart').put(isAuthenticatedUser, updateCart);
router.route('/delete/cart').delete(isAuthenticatedUser, deleteCart);

module.exports = router;