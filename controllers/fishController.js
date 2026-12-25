const catchAsyncError = require('../middwares/catchAsyncError');
const Fish = require('../models/fishModel');
const APIFeatures = require('../utils/apiFeatures');
const ErrorHandler = require('../utils/errorHandler');
const uploadToCloudinary = require('../utils/uploaddToCloudinary');
const cloudinary = require('../config/cloudinary');
exports.getFish = async(req,res,next) =>{
    const resPerPage = 5;
    console.log(req.query)
    const apiFeature = new APIFeatures(Fish.find(),req.query).search().filter();
    const fishes = await apiFeature.query;
    if(fishes.length == 0){
    return next(new ErrorHandler('Unable to send fishes',404));
    }
    res.status(200).send({
        Success : true,
        count : fishes.length,
        fishes
    })
}

exports.newFish = catchAsyncError(async (req, res, next) => {
    req.body.user = req.user.id;
    if (!req.files || req.files.length === 0) {
        return next(new ErrorHandler('Please upload fish images', 400));
    }
    const images = await Promise.all(
        req.files.map(file =>
            uploadToCloudinary(file.buffer)
        )
    );
    req.body.images = images;
    const fish = await Fish.create(req.body);
    res.status(201).json({
        success: true,
        fish
    });
});

exports.singleFish = async(req,res,next) =>{
    const fish = await Fish.findById(req.params.id)
    if(!fish){
        return next(new ErrorHandler('Fish not found',404));
    }
    let similarFishes = await Fish.find({category:fish.category});
    similarFishes = similarFishes.filter((similarFish)=>{
        return similarFish.id.toString() !== fish.id.toString();
    })
    res.status(201).send({
        success : true,
        fish,
        similarFishes
    })
}

exports.updateFish = catchAsyncError(async (req, res, next) => {
    let fish = await Fish.findById(req.params.id);
    if (!fish) {
        return next(new ErrorHandler('Fish not found', 404));
    }
    let images = fish.images;
    if (req.files && req.files.length > 0) {
        const uploadedImages = await Promise.all(
            req.files.map(file =>
                uploadToCloudinary(file.buffer)
            )
        );
        images = uploadedImages;
    }
    const updatedFish = await Fish.findByIdAndUpdate(
        req.params.id,
        {
            ...req.body,
            images
        },
        {
            new: true,
            runValidators: true
        }
    );
    if (req.files && req.files.length > 0) {
        await Promise.all(
            fish.images.map(image =>
                cloudinary.uploader.destroy(image.public_id)
            )
        );
    }
    res.status(200).json({
        success: true,
        fish: updatedFish
    });
});

exports.deleteFish = catchAsyncError(async (req, res, next) => {

    const fish = await Fish.findById(req.params.id);

    if (!fish) {
        return next(new ErrorHandler('Fish not found', 404));
    }

    await Promise.all(
        fish.images.map(image =>
            cloudinary.uploader.destroy(image.public_id)
        )
    );

    await fish.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Fish deleted successfully'
    });
});

exports.createReviews = catchAsyncError(async(req,res,next) => {
    const {fishId,ratings,comments} = req.body;
    const review = {
        user : req.user.id,
        ratings,
        comments
    }
    const fish = await Fish.findById(fishId);
    const reviewed = await fish.reviews.find(review => {
        console.log(review.user);
        console.log(req.user)
        return review.user.toString() == req.user.id.toString();
    })
    if(reviewed){
        fish.reviews.forEach(review => {
            if(review.user.toString() == req.user.id.toString()){
                review.ratings = ratings,
                review.comments = comments
            }
        })
    }
    else{
        fish.reviews.push(review);
        fish.noOfReviews = fish.reviews.length;
    }
    fish.ratings = fish.reviews.reduce((acc,review) => {
        return review.ratings+acc;
    },0)/fish.reviews.length;
    fish.ratings = isNaN(fish.ratings) ? 0 : fish.ratings;
    await fish.save({validateBeforeSave:false});
    res.status(201).send({
        success : true,
        message : "Review Added Successfully"
    })
})

exports.getReviews = catchAsyncError(async (req, res, next) => {
    const fish = await await Fish.findById(req.params.id).populate("reviews.user", "name email");
    res.status(200).json({
        success: true,
        reviews: fish.reviews
    });
});

exports.deleteReviews = catchAsyncError(async(req,res,next) => {
    let fish = await Fish.findById(req.query.productId);
    const review = fish.reviews.find(review => {
        return review._id.toString() == req.query.id.toString()
    })
    if(!review){
        return next(new ErrorHandler('Review not found',404))
    }
    if(review.user.toString() !== req.user.id.toString()){
        return next(new ErrorHandler('You have not delete the other reviews'))
    }
    const reviews = fish.reviews.filter(review => {
        return review._id.toString() !== req.query.id.toString(); 
    })
    const noOfReviews = reviews.length;
    let ratings = fish.reviews.reduce((acc,review) => {
        return review.ratings+acc;
    },0)/reviews.length;
    ratings = ratings ? 0 : ratings;
    fish = await Fish.findByIdAndUpdate(req.query.productId,{
        reviews,
        ratings,
        noOfReviews
    },{
        new : true
    });
    res.status(201).send({
        success : true,
        fish
    })
})