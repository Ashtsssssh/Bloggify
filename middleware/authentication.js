const { validateToken } = require("../services/authentication");

const Blog= require("../models/blog")

function checkForAuthenticationCookie(cookie){

    return (req , res, next) =>{

        const tokenCookieValue= req.cookies[cookie]

       if(tokenCookieValue){
       
        try{
        const userPayload = validateToken(tokenCookieValue);
        req.user = userPayload;
        res.locals.user = req.user; 
        }
        catch(error){}}
        
        next();
        
    };
}


//AUTHORIZATION
function restrictTo(roles) {

   return function(req,res,next) {
    if(!req.user) return res.status(401).redirect("/user/signin")

   if(!roles.includes(req.user.role)) return res.status(401).render("signin",{error:"UNAUTHORIZED ACCESS"})

    return next();


};
                       
}


// allows only the maker to access the delete and edit routes for that blog
function restrictToThat(roles) {

   return async function(req,res,next) {
    if(!req.user) return res.status(401).redirect("/user/signin")

   if(!roles.includes(req.user.role)) return res.status(401).render("signin",{error:"UNAUTHORIZED ACCESS"})
   
    
    const id = req.params.blogId
    const blog = await Blog.findById(id)
    const allblogs = await Blog.find({}).sort('createdAt');
   //  console.log(req.user)

     if( blog.createdBy!=req.user._id){ return res.status(401).render("home",{ blogs:allblogs,error:"UNAUTHORIZED EDIT REQUEST"})}
    // if youre making a post req but not the og user you wont be able to edit it !!

    return next();


};
                       
}




module.exports={
    checkForAuthenticationCookie, restrictTo,restrictToThat
}