const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  //listings is the folder name
  res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
  console.log(req.user);
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  //.populate() is a function that replaces the ID of a document in one
  // collection with the actual data of that document from another collection.
  const listing = await Listing.findById(id)
    //nested populate
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
  
  let response = await geocodingClient
    .forwardGeocode({
      query: req.body.listing.location,
      limit: 1,
    })
    .send();

  let url = req.file.path;
  let filename = req.file.filename;
  // let{title,description,image,price,country,location} = req.body; // or
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  newListing.geometry = response.body.features[0].geometry;

  await newListing.save();
  req.flash("success", "New Listing Created");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res, next) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for update does not exist");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;
  //here we are decreasing the quality of the image show in edit form because it is not imp
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
  res.render("listings/edit.ejs", { listing, originalImageUrl });
};
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  // Find the listing first
  let listing = await Listing.findById(id);

  // Update the text fields from the form
  // Object.assign is a safe way to update the properties
  Object.assign(listing, req.body.listing);

  // Re-run the geocoding logic every time an update happens
  let response = await geocodingClient
    .forwardGeocode({
      query: req.body.listing.location,
      limit: 1,
    })
    .send();
  listing.geometry = response.body.features[0].geometry;
  
  // Handle a new file upload
  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
  }

  await listing.save(); // Save all changes at once
  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", " Listing DEleted");
  res.redirect("/listings");
};

module.exports.searchListings = async(req,res)=>{
  const{q} = req.query;

  if (!q) {
        req.flash("error", "Please enter something to search!");
        return res.redirect("/listings");
    }
  // Find listings where the title, location, or country matches the query
  const listings = await Listing.find({
  // $regex: q: Finds any listing where the title contains the search query q.
  // $options: "i": Makes the search case-insensitive.
    $or:[
      {title:{ $regex: q, $options: 'i' }},
      {location:{ $regex: q, $options: 'i' }},
      {country:{ $regex: q, $options: 'i' }},
    ],
  });
  res.render("listings/index.ejs",{allListings:listings});
}