// Add these lines at the top
require('dotenv').config({ path: '../.env' });
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
// ---

const mongoose = require("mongoose");
const { data: sampleListings } = require("./data.js");
const Listing = require("../models/listing.js");

// Set up the Geocoding Client
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });
// ---

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("Connected to db");
    initDB();
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}
const initDB = async () => {
  await Listing.deleteMany({});

  for (let listing of sampleListings) {
    console.log(`Fetching coordinates for: ${listing.location}`); // <-- ADD THIS LINE
    
    let response = await geocodingClient
      .forwardGeocode({
        query: listing.location,
        limit: 1,
      })
      .send();

    // Log the response from the API to see what's inside
    console.log(response.body.features); // <-- AND ADD THIS LINE

    if (response.body.features.length > 0) {
      listing.geometry = response.body.features[0].geometry;
    } else {
      console.log(`Could not find coordinates for ${listing.location}, using default.`);
      // Fallback to a default if location is not found
      listing.geometry = { type: "Point", coordinates: [0, 0] }; 
    }
    
    listing.owner = "68caed4054802fa4168f0d6c"; // Your user ID
  }

  await Listing.insertMany(sampleListings);
  console.log("Data was initialized with unique locations!");
};