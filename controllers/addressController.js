const Address = require('../models/addressModel');
const catchAsyncError = require('../middwares/catchAsyncError');
const ErrorHandler = require('../utils/errorHandler');

//Create Address - /api/create/address
exports.createAddress = catchAsyncError(async (req, res, next) => {
    const { address, state, district, city, postalCode } = req.body;
    let alreadyEntered = await Address.findOne({
        user: req.user.id
    });
    if (alreadyEntered) {
        alreadyEntered.address = address;
        alreadyEntered.state = state;
        alreadyEntered.district = district;
        alreadyEntered.city = city;
        alreadyEntered.postalCode = postalCode;
        await alreadyEntered.save();
    } else {
        await Address.create({
            user: req.user.id,
            address,
            state,
            district,
            city,
            postalCode
        });
    }
    res.status(201).json({
        success: true,
        message: 'Address entered successfully'
    });
});

//Get Address = /api/address
exports.getAddress = catchAsyncError(async(req, res, next) => {
    const address = await Address.findOne({user : req.user.id});
    if(!address){
        return next(new ErrorHandler('Address not found', 404));
    }
    res.status(200).json({
        success : true,
        address
    });
});