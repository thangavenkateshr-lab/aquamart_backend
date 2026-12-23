const mongoose = require('mongoose');

const wishListSchema = new mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    fish : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Fish',
        required : true
    }
},{timestamps : true});

const wishListModel = mongoose.model('WishList', wishListSchema);

module.exports = wishListModel;