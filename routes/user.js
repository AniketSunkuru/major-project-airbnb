const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync")
const passport = require("passport");
//"saveRedirectUrl" is middleware
const { saveRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js");

//"router.route" is used to write all the routes together which has same path
router.route("/signup")
    .get(userController.renderSignupForm) 
    .post(wrapAsync(userController.signUp));


router.route("/login")
    .get(userController.renderLoginForm)
    .post(saveRedirectUrl,passport.authenticate("local"
    ,{failureRedirect:"/login",failureFlash:true,}),userController.login);

router.get("/logout",userController.logout)

module.exports = router;