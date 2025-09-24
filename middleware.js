const Listing = require("./models/listing");
const Review = require("./models/review.js");
const ExpressError = require("./utils/ExpressError.js");
const{listingSchema,reviewSchema} = require("./schema.js");

module.exports.isLoggedIn = (req,res,next)=>{
//using "req.user" we can whether we are loged in or not
    // console.log(req.user);

// "req.isAuthenticated" is used to check if a user is logged in or not
    if(!req.isAuthenticated()){
        //here we are saving the redirectUrl in session
        req.session.redirectUrl = req.originalUrl;
        req.flash("error","You must be logged in to create new listing");
        return res.redirect("/login");  
    }
    next();
};

//here we are saving the "redirectUrl" from session to local as passport login method reset's the session after login as a result the saved "redirectUrl" is deleted
module.exports.saveRedirectUrl = (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

//checks whether current user and owner is same or not  i.e(checks whether the current user is the owner ) 
module.exports.isOwner = async(req,res,next)=>{
    let{id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error","You are not the owner of this Listing");
        return res.redirect(`/listings/${id}`)
    }
    next();
}

 //handling error with help of joi for Listing
module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        console.log("--- 1. VALIDATION FAILED ---"); // <-- ADD THIS
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

 //handling error with help of joi for Reviews
module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        console.log("--- 1. VALIDATION FAILED ---"); // <-- ADD THIS
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

//checks whether current loggedIn user is the author of the review or not
module.exports.isReviewAuthor = async(req,res,next)=>{
    let{id,reviewId} = req.params;
    let review = await Review.findById(reviewId);
    if(!review.author.equals(res.locals.currUser._id)){
        req.flash("error","You are not the Author of this Review");
        return res.redirect(`/listings/${id}`)
    }
    next();
}