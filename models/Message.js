const mongoose=require('mongoose');


const messageSchema=new mongoose.Schema({
    text:{
        type:String,
        required:true,
        trim:true,
        maxlength:1000,
    },
    username:{
        type:String,
        required:true,
        trim:true,
        maxlength:100,
    },
    room:{
        type:String,
        default:'general',
    },
},{
    timestamps:true
}
);

messageSchema.index({ room: 1, createdAt: -1 });

module.exports=mongoose.model('Message',messageSchema);
