const User = require("../models/user.js");


module.exports.renderSignupForm = (req,res)=>{
    res.render("users/signup.ejs");
};

module.exports.signUp = async(req,res)=>{
   try{
        let{username,email,password} = req.body;
        const newUser = new User({email,username});
        const registeredUser = await User.register(newUser,password);
//req.login is method in passport which loges in the user who sign  ups        
        req.login(registeredUser,(err)=>{
            if(err){
                return next(err);
            }
            req.flash("success","Welcome To Wonderlust");
            res.redirect("/listings");
        })
   }catch(e){
    req.flash("error",e.message);
    res.redirect("/signup");
   }
};

module.exports.renderLoginForm = (req,res)=>{
    res.render("users/login.ejs");
};

module.exports.login = async(req,res)=>{
    req.flash("success","welcome back to wonderLust");
//redirect to the same page from where it came for login
    // res.redirect(res.locals.redirectUrl);
    //we are writing like this because if we login directly the "redirectUrl" is empty & it will show error
    //so here we are checking if "redirectUrl" is empty then redirect to "/listings"
    let redirectUrl =res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req,res,next)=>{
    // "req.logout" is a method in passport
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","you are loged out now!");
        res.redirect("/listings");
    })
};