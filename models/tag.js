
const {Schema,model}= require("mongoose")

const tagSchema = new Schema({

    name:{
        type:String,
        required:true,
        unique:true
    }

},{timestamps:true})

const Tag= model("tag",tagSchema)// in db access name is "tag"

module.exports = Tag

