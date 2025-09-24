//we write in if condition because "env" file contain imp
// crendentials that we donot share when we deploy the project
if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
//it helps to create mutiple layouts(navbars,footer)
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// if you want to store data in local DB use MONGO_URL
// const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";

// if you want to store data in Atlas DB use dbUrl
const dbUrl = process.env.ATLASDB_URL;

//calling async function main return promise
main()
  .then(() => {
    console.log("Connected to db");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

//it helps to parse the data that has come in request
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
  mongoUrl : dbUrl,
  crypto:{
    secret:process.env.SECRET,
  },
  //touchAfter is the time after which the session will be logged out
  touchAfter:24*60*60 //in seconds
})

store.on("error",function(e){
  console.log("Session Store Error",e);
});

const sessionOptions = {
  store:store,
  secret:process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    //we set the expiry ,to stop login again and again
    //the expriery should be in miliseconds(1s = 1000ms)
    expries: Date.now() + 7 * 24 * 60 * 60 * 1000, //(1 week)
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

// //api
// app.get("/", (req, res) => {
//   res.send("Hi I am Root");
// });

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
//the "authenticate is used for login and sign up"
passport.use(new LocalStrategy(User.authenticate()));

//storing user info is know as serializeing
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  //using the key(success) we can excess the msg
  //the msg is in "listing.js"
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// app.get("/demouser",async(req,res)=>{
//     let fakeUser = new User({
//         email:"student@gmail.com",
//         username:'sigma-student'
//     });

//     //here "helloworld" is the password & "fakeUser" is the user
//     let registeredUser = await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
//     //register method automaticaly checks unique username
// })

//to get all the routes of listing
app.use("/listings", listingRouter);
//"/listings" is the parent Route(the common part)

//to get all the routes of reviews
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// app.get("/testListing",async(req,res)=>{
//     let sampleListing = new Listing({
//         title:"my new Villa",
//         description:"By the House",
//         price:1300,
//         location:"Goa",
//         country:"India",
//     });ddddddddd

//     await sampleListing.save();
//     console.log("Sample Was Saved");
//     res.send("Successful testing");
// });

//works for all path
app.all(/.*/, (req, res, next) => {
  next(new ExpressError(404, "Page Not Found")); //this line calls the error handling middleware
});

//Error handling middle ware
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("listings/error.ejs", { message });
});
app.listen(8080, () => {
  console.log("Server is listion on port 8080");
});
