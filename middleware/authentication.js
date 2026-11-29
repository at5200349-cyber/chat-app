const jwt =require('jsonwebtoken');
const ApiError=require('../utils/ApiError');
const User=require('../models/User');
const asyncHandler=require('../utils/asyncHandler');



const protect=asyncHandler(async(req,res,next)=>{
    const token=req.cookies?.token;
    if(!token){
        throw new ApiError(401,"Not logged in");
    }
   let decodedtoken;
   try{
    decodedtoken=jwt.verify(token,process.env.JWT_SECRET);
   }
   catch(e){
    throw new ApiError(401,"Invalid token");
   }
        req.user=await User.findById(decodedtoken.id).select('-password');
      if(!req.user){
        throw new ApiError(401,"User not found");
      }
        next();
})
module.exports=protect;
