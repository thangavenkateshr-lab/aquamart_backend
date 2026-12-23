const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    address : {
        type : String,
        required : true
    },
    state : {
        type : String,
        required : [true, 'Please enter your state']
    },
    district : {
        type : String,
        required : [true, 'Please enter your district']
    },
    city : {
        type : String,
        required : [true, 'Please enter your city']
    },
    postalCode : {
        type : String,
        required : [true, 'Please enter your postal code']
    }
},{timestamps : true});

const addressModel = mongoose.model('Address', addressSchema);

module.exports = addressModel;