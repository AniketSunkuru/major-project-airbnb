const express = require("express");
//we set "mergeParams:true" when we want to merge the parent route with child route
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const{validateReview ,isLoggedIn,isReviewAuthor} = require("../middleware.js");

const reviewController = require("../controllers/reviews.js");

//Add new review route
//this request id asyncronous as we are storing something in the data base
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview));

//Delete review Route
//"/:reviewId" is the child route
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview))

module.exports = router;