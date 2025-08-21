 const {Router}= require("express");
 const router = Router();
 const multer= require('multer');
 const path= require('path');

const Blog= require("../models/blog")
const Comment=require("../models/comment")
const Tag= require("../models/tag")
const BlogTag= require("../models/blogtag")

const { restrictTo,restrictToThat} = require("../middleware/authentication");


const storage = multer.diskStorage({

  destination: function (req, file, cb) {
    cb(null, path.resolve(`./public/uploads`));
  },

  filename: function (req, file, cb) {
   
    const fileName= `${Date.now()} - ${file.originalname}`
    cb(null, fileName)
  }
})


const upload = multer({ storage: storage })


router.get('/addblog',restrictTo(['USER']),async (req,res)=>{
       
 
  const tags=await Tag.find({})
  // all available tags 
    return res.render("addBlog",{
       user:req.user,
       tags:tags
    });
})

router.get('/search',restrictTo(['USER']), async (req,res)=>{
 

const temptags = req.query['tags[]'];


const tags = Array.isArray(temptags) ? temptags : [temptags];
 


const matchedblogs= 
  await BlogTag
  .find({tag:{$in:tags }})
  .populate('blog')
  .then( matchedblogs =>matchedblogs.map( mb => mb.blog))

  // const matchedblogs=  await BlogTag.aggregate([
  //   { $match: { tag: { $in: tags }}},
  //   { $group: { _id: "$blog", matchedtags: { $addToSet: "$tag" }}},
  //   { $match:{ $expr:{ $eq: [ { $size: "$matchedtags" }, tags.length ]}}}
  // ])
 

// tags => tags.map(t => t.tag.name) why is this here?

   const tgs= await Tag.find({})

   res.render("home",{
        user:req.user,
        blogs:matchedblogs,
        tags:tgs
    });
})




router.get('/:id',restrictTo(['USER']),async (req,res)=>{

 const id = req.params.id
  const blog = await Blog.findById(id).populate('createdBy'); // creator of blog
 // populate this blog obj. w user

  const comments = await Comment.find({blogId:id}).populate('createdBy')// creator of that comment
 
//  console.log(comments) // console.log(blog.title)  //console.log(id) // console.log(blog)
 const tags= 
 await BlogTag
 .find({blog:id})
 .populate('tag')
 .then(tags => tags.map(t => t.tag));

 
// console.log(tags)

return res.render("blog", { blog, comments,tags } )
})

router.post('/addblog',
    restrictTo(['USER']),
    upload.single('coverImage'),
    async (req,res)=>{
 
  
   const { title, body, tags } = req.body;

     imgref="/uploads/base.png"


    if( req.file && req.file.filename ){imgref=`/uploads/${req.file.filename}`}

   const blog = await Blog.create({
         body,
         title,
         createdBy:req.user._id,
         coverImageURL: imgref,
    });

  
    for (const tag of tags) {
        await BlogTag.create({ tag, blog: blog._id });
      }

  


    return res.redirect(`/blog/${blog.id}`);
})

router.post("/edit/:blogId",restrictToThat(['USER']), upload.single('coverImage'), async(req,res)=>{

    
  const updatedata={ body:req.body.body}
   
   
    if( req.file && req.file.filename ){
      updatedata.coverImageURL=`/uploads/${req.file.filename}`;
      //console.log(updatedata)
    }

  
   const blog = await Blog.findByIdAndUpdate({_id:req.params.blogId},
   updatedata);

  return res.redirect(`/blog/${blog.id}`);
})


router.post("/delete/:blogId",restrictToThat(['USER']),async(req,res)=>{
  
 
   await Blog.findByIdAndDelete(req.params.blogId);
   
  return res.redirect(`/`);
})


router.post("/comment/:blogId",restrictTo(['USER']), async (req,res)=>{


 
  await Comment.create({
    content:req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user._id   
   })
    
   return res.redirect(`/blog/${req.params.blogId}`)
})



 module.exports= router;