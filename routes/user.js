 const {Router,express}= require("express");
 const User= require("../models/user");
const { findByIdAndUpdate } = require("../models/blog");
 const router = Router();
 const multer= require('multer');
 const path= require('path');
const { createTokenForUser, validateToken } = require('../services/authentication');

const { restrictTo,restrictToThat} = require("../middleware/authentication");


const storage = multer.diskStorage({

  destination: function (req, file, cb) {
    cb(null, path.resolve(`./public/pfp`));
  },

  filename: function (req, file, cb) {
   
    const fileName= `${Date.now()} - ${file.originalname}`
    cb(null, fileName)
  }
})


const upload = multer({ storage: storage })


router.get('/signin',(req,res)=>{
    return res.render("Signin");
})
router.get('/signup', (req,res)=>{
    return res.render("Signup");
})
router.get('/logout',(req,res)=>{

    res.clearCookie("token").redirect("/")
   
})
router.get('/edit', (req,res)=>{
    return res.render("edituser");
})


// not rlly nessecry but someone can get my id and maybe send a post req and edit the data so good !

router.post('/edit' ,upload.single("profileimg"), async(req,res)=>{

   try{ const updateobj= {fullName: req.body.fullName, email:req.body.email}
    if(req.file && req.file.filename){  updateobj.profileImageURL= `/pfp/${req.file.filename}` }


    await User.findByIdAndUpdate({_id:req.user._id}, updateobj)
    const user= await User.findById(req.user._id)
 

    const token= createTokenForUser(user);
    return res.cookie("token",token).redirect('/');}

    catch(e){
       return res.end({error:e});
    }

   
})



router.post('/signup', async (req,res)=>{

    
    
    const { fullName, email , password }=  req.body;
    // console.log(req.email);
    await User.create({
        fullName,email,password,
    });
    return res.redirect("/");
})

router.post('/signin', async (req,res)=>{
    
    const {  email , password }=  req.body;

    try{
    const token= await User.matchPasswordAndToken(email,password)

   res.cookie("token",token).redirect('/');}
   
   catch{
    return res.render("signIn",{ error:"Incorrect Email or Password"})
   }
    
})

 module.exports= router;