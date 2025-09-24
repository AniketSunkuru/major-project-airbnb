//here we will make the schema and export it to app.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
    title:{
        type:String,
        required:true,
    },
    description:String,
    // image:{
    //     type:String,//as we are using the url\
    //     default://when their is no image default is used
    //      "https://imgs.search.brave.com/WiM2XO9O2S0K5ldFpTnEepHczVTMyft0D8mXpEiPeNQ/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly90aHVt/YnMuZHJlYW1zdGlt/ZS5jb20vYi9yb3Vu/ZC1tb3VudGFpbi10/b3BzLTEyMzMwNTIy/LmpwZw",   
    //     //when their is a image but the image url is empty or null set is used
    //      set:(v)=> v === "" ? "https://imgs.search.brave.com/WiM2XO9O2S0K5ldFpTnEepHczVTMyft0D8mXpEiPeNQ/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly90aHVt/YnMuZHJlYW1zdGlt/ZS5jb20vYi9yb3Vu/ZC1tb3VudGFpbi10/b3BzLTEyMzMwNTIy/LmpwZw"
    //     :v,//if v is not empty return v
    // },
    image:{
        url :String,
        filename:String,
    },
    price:{
        required: true,
        type:Number,
    },
    location:{
        required: true,
        type:String,
    },
    country:{
        required: true,
        type:String,
    },
    reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"Review",
        }
    ],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User",
    },
    //use this when you have a proper mapToken
    geometry : {
        type: {
            type: String, // Don't do `{ location: { type: String } }`
            enum: ['Point'], // 'location.type' must be 'Point'
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    }
    
});

//here we are using post middleware as we have delete 
// all the reviews of the listing that had been deleted
//This line will be called when Listing.findByIdAndDelete(id) is executed
listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing){
        //this line deletes all the reviews whose reviewId matches with the
        //listing.reviews list
        await Review.deleteMany({_id:{ $in: listing.reviews}})
    }
});

//listing is the class(model)
const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing;