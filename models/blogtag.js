
const {Schema,model}= require("mongoose")


const blogtagSchema = new Schema({

    tag:{
       type:Schema.Types.ObjectId,
        ref:"tag",
    },
    blog: {
        type:Schema.Types.ObjectId,
        ref:"blog",
    },
  

},{timestamps:true})

const BlogTag= model('blogtag',blogtagSchema)// bahar acches name is "tag"

module.exports =BlogTag

