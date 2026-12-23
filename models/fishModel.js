const mongoose = require('mongoose');
const fishSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true,"Please enter the fish name"],
        trim : true,
        maxLength : [200,"Fish name can't exceed 200 characters"]
    },
    price : {
        type : Number,
        required : [true,"Please enter the fish price"],
    },
    description : {
        type : String,
        required : [true,"Please enter the fish description"]
    },
    ratings : {
        type : String,
        default : 0
    },
    images : [
        {
            file_name : {
                required : [true,"Please enter the image"],
                type : String
            }   
        }
    ],
    category: {
    type: String,
    required: [true, "Please select fish category"],
    enum: {
        values: [
            "Fresh Fish",
            "Prawns",
            "Crabs",
            "Squid",
            "Lobster",
            "Dry Fish",
            "Fish Fillets",
            "Shellfish",
            "Goldfish",
            "Betta Fish",
            "Guppy",
            "Molly",
            "Tetra",
            "Angelfish",
            "Fighter_Fish",
            "Koi Fish",
            "Discus"
        ],
        message: "Please select a valid category"
    }
},
    stock : {
        type : Number,
        required : [true,"Please enter the fish stock"],
        maxLength : [20,"Fish stock must not exceed 20"]
    },
    noOfReviews : {
        type : Number,
        default : 0
    },
    reviews : [
        {
            user : {
                type : mongoose.Schema.Types.ObjectId,
                ref : 'User'
            },
            ratings : {
                type : Number
            },
            comments : {
                type : String
            }
        }
    ],
    user : {
        type : mongoose.Schema.Types.ObjectId
    },
    createdAt : {
        type : Date,
        default : Date.now()
    }
})

const fishModel = mongoose.model('Fish',fishSchema)

module.exports = fishModel;