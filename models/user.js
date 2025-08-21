
const {Schema,model}=  require('mongoose')
const {createHmac,randomBytes } = require("node:crypto");
const { createTokenForUser } = require('../services/authentication');


const userSchema = new Schema({

    fullName: {
        type:String,
        require:true,
    },
    email: {
        type:String,
        require:true,
        unique:true
    },
    salt: {
        type:String,
    },
    password: {
        type:String,
        require:true,
    },
    profileImageURL: {
        type:String,
        default:"/images/default.webp"
    },
    Role : {
    type:String,
    enmu:["USER","ADMIN"],
    default:"USER"
    },
},
 {timestamps:true}
);

//prehook 
userSchema.pre("save", function(next){
    const user= this;

    if(!user.isModified('password')) return next();

    const salt= randomBytes(16).toString(); // cwrazy random bytes
    const hashPassword = createHmac('sha256', salt)
    .update(user.password) // pass kiya hai password ko
    .digest("hex");  // do compute it
    // hsh banao aur usko password me set krdo

    this.salt= salt; // pass ki key
    this.password= hashPassword; // cryped passy

    next();
}); 


userSchema.static('matchPasswordAndToken',async function(email,password) {

const user = await this.findOne({email});
    if(!user) throw new Error("User Not Found")

    
    const salt = user.salt
    const tryPassword = user.password
    const hashPassword  = createHmac('sha256', salt).update(password).digest("hex");

   if(hashPassword !== tryPassword) 
     throw new Error('Incorrect Password');
   
   
   const token= createTokenForUser(user);
   return token;

})

const User = model('user', userSchema);

module.exports=User
