const express = require("express");
const router = express.Router();
// . → current directory
// .. → parent directory (the directory in which app.js is there)
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
//"isLoggedIn" is a middleware
const {isLoggedIn , isOwner,validateListing} = require("../middleware.js");
//"controller" stores the core functionality of backend
const listingController = require("../controllers/listings.js");
// It makes the uploaded file(s) easily accessible in your code by parsing the file into link
const multer = require("multer");
const {storage} = require("../cloudConfig.js");
//stores the file in a cloudinaryStorage 
const upload = multer({storage});

// using "router.router" we can write all routes  
// together starting with the same path
router.route("/")
    //1.index Route
    .get(wrapAsync(listingController.index))
    //4.Create Route
    .post(isLoggedIn,upload.single("listing[image]"),validateListing,wrapAsync(listingController.createListing));
    //"upload.single("listing[image]")" this line process the data using multer and bring the data to req.file


//we have placed the new route above show route as express thinks new as a id
//3.new Route
router.get("/new",isLoggedIn,listingController.renderNewForm);

//search Route(place above show route as express thinks search as a id)
router.get("/search",isLoggedIn,listingController.searchListings);

router.route("/:id")
    //2.show Route
    .get(wrapAsync(listingController.showListing))
    //6.update Route( saves the changes from that form to the database.)
    .put(isLoggedIn,isOwner,upload.single("listing[image]"),validateListing,wrapAsync(listingController.updateListing))
    // 7.Delete Route
    .delete(isLoggedIn,isOwner,wrapAsync(listingController.destroyListing));

//5.EDIT Route( shows the form to the user, )
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm));

module.exports = router;