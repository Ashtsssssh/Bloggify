
require("dotenv").config();

const path= require("path");
const express= require("express");
const mongoose = require("mongoose");
const app = express();
const cookieParser = require("cookie-parser");


const  PORT= process.env.PORT  ;

const userRoute= require("./routes/user");
const blogRoute= require("./routes/blog");
const blog= require("./models/blog")
const Tags=require('./models/tag')
const { checkForAuthenticationCookie ,restrictTo} = require("./middleware/authentication");


mongoose.connect(process.env.MONGO_URL).then( e => console.log("MongoDBConnected"));



app.set('view engine', 'ejs' );
app.set('views', path.resolve("./views") );


//MWS
// Handles form POST bodies

app.use(express.urlencoded({extended:false}));
app.use(express.static(path.resolve("./public"))); // middleware tells express ki isko directly serve kar skte !!!
app.use(cookieParser());
//customes >
app.use(checkForAuthenticationCookie("token"));


//routes 
app.get("/",
restrictTo(['USER']),
 async(req,res)=>{

 //const findObj={}

 const allBlogs = await blog.find({}).sort('createdAt');
 const tags= await Tags.find({})
    res.render("home",{
        user:req.user,
        blogs:allBlogs,
        tags
    });
});

app.use("/blog",blogRoute);
app.use("/user",userRoute);


app.listen(
    PORT,
     () => console.log(`Server started at PORT:${PORT}`))