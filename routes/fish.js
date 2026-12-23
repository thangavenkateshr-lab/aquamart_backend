const express = require('express');
const { newFish, getFish, singleFish, updateFish, deleteFish, createReviews, getReviews, deleteReviews } = require('../controllers/fishController');
const { isAuthenticatedUser, authorizeRoles } = require('../middwares/authenticate');
const router = express.Router();
router.route('/fish/new').post(isAuthenticatedUser,authorizeRoles('admin'),newFish);
router.route('/fishes').get(getFish);
router.route('/fish/:id')
                                         .get(singleFish)
                                         .put(updateFish)
                                         .delete(deleteFish);
router.route('/create/reviews').post(isAuthenticatedUser, createReviews);
router.route('/get/reviews/:id').get(getReviews);
router.route('/delete/review').delete(isAuthenticatedUser, deleteReviews);
module.exports = router;