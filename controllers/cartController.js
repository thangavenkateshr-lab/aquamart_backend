const Cart = require('../models/cartModel');
const ErrorHandler = require('../utils/errorHandler');
const catchAsyncError = require('../middwares/catchAsyncError');

exports.createCart = catchAsyncError(async(req, res, next) => {
    const { fishId, quantity } = req.body;
    const added = await Cart.findOne({
        fish:fishId,
        user : req.user.id
    });
    if(added){
        return next(new ErrorHandler('You are already added this fish', 400));
    }
    const cart = await Cart.create({
        fish : fishId,
        user : req.user.id,
        quantity
    })
    res.status(201).send({
        success : true,
        cart
    });
});

exports.getCarts = catchAsyncError(async(req, res, next) => {
    const user = req.user.id;
    if(!user){
        return next(new ErrorHandler('First login to see your carts section'))
    }
    const carts = await Cart.find({user}).populate("fish")
    if(carts.length == 0){
        return next(new ErrorHandler('Your cart is empty', 404));
    }
    res.status(201).send({
        success : true,
        carts
    });
});

exports.updateCart = catchAsyncError(async(req, res, next) => {
    const { id, quantity } = req.body;
    const carts = await Cart.find({user : req.user.id});
    if(carts.length == 0){
        return next(new ErrorHandler('Your cart is empty', 404));
    }
    const cart = await Cart.findByIdAndUpdate(req.body.id, {
        quantity
    }, {
        new : true
    });
    res.status(201).json({
        success : true,
        cart
    });
});


exports.deleteCart = catchAsyncError(async(req, res, next) => {
    const { id } = req.body;
    const cart = await Cart.findOneAndDelete({
        _id: id,
        user: req.user.id
    });
    if(!cart){
        return next(new ErrorHandler('Cart item not found', 404));
    }
    res.status(200).json({
        success: true,
        message: 'Cart item removed successfully',
        id: cart._id
    });
});