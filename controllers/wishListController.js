const WishList = require('../models/wishListModel');
const ErrorHandler = require('../utils/errorHandler');
const catchAsyncError = require('../middwares/catchAsyncError');

exports.createWishList = catchAsyncError(async(req, res, next) => {
    const fishId = req.body.id;
    const alreadyAdded = await WishList.findOne({
        user : req.user.id,
        fish : fishId
    });
    if(alreadyAdded){
        return next(new ErrorHandler('You have already added this fish in wishlist'))
    }
    const wishList = await WishList.create({
        user : req.user.id,
        fish  : fishId
    });
    res.status(201).send({
        success : true,
        wishList
    });
});

exports.getWishLists = catchAsyncError(async(req, res, next) => {
    const wishLists = await WishList.find({user : req.user.id}).populate('fish')
    if(wishLists.length == 0){
        return next(new ErrorHandler('Your wishlist is empty', 404));
    }
    res.status(200).send({
        success : true,
        wishLists
    });
});

exports.deleteWishList = catchAsyncError(async(req, res, next) => {
    const wishList = await WishList.findOneAndDelete({_id : req.body.id, user : req.user.id});
    if(!wishList){
        return next(new ErrorHandler('Wishlists not found', 404));
    }
    res.status(201).json({
        success : true,
        message: 'Wishlist item removed successfully',
        id: wishList._id
    });
});