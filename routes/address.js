const express = require('express');
const { createAddress, getAddress } = require('../controllers/addressController');
const { isAuthenticatedUser } = require('../middwares/authenticate');
const router = express.Router();

router.route('/create/address').post(isAuthenticatedUser, createAddress);
router.route('/address').get(isAuthenticatedUser, getAddress);

module.exports = router;