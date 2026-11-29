const express =require('express');
const bcrypt=require('bcryptjs');
const User=require('../models/User');
const ApiError=require('../utils/ApiError');
const ApiResponse=require("../utils/ApiResponse");
const jwt=require('jsonwebtoken');
const asyncHandler=require('../utils/asyncHandler');
const protect=require('../middleware/authentication');




const router=express.Router();

router.post('/register',asyncHandler(async(req,res)=>{
    const {username,password}=req.body;
    if(!username||!password){
        throw new ApiError(400,'Username and password are required');
    }
    const existUser=await User.findOne({username});
    if(existUser){
        throw new ApiError(409,"User name alredy taken");
    }
    const hashedPassword=await bcrypt.hash(password,10);
    await User.create({
        username,
        password:hashedPassword
    })
    res.status(201).json(new ApiResponse(201,null,'User registered'));
}))

router.post('/login',asyncHandler(async(req,res)=>{
    const {username,password}=req.body;

    if(!username||!password){
        throw new ApiError(400,'Username and password are require');
    }

    const user=await User.findOne({username}).select('+password');
    if(!user){
        throw new ApiError(401,'Invalid username or password');
    }

    const validuser=await bcrypt.compare(password,user.password);
    if(!validuser){
        throw new ApiError(401,'Invalid username or password');
    }
    const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
     res.cookie('token',token,{
        httpOnly:true,
        sameSite:'lax',
        secure:process.env.NODE_ENV==='production',
        maxAge:7*24*60*60*1000,
     });
     res.status(200).json(new ApiResponse(200,{username:user.username},'Login successful'));


}))
router.post('/logout',asyncHandler(async(req,res)=>{
    res.clearCookie('token',{
        httpOnly:true,
        sameSite:'lax',
        secure:process.env.NODE_ENV==='production',
    });
    res.status(200).json(new ApiResponse(200,null,'Logout successful'));
    })
)


router.get('/me',protect,asyncHandler(async(req,res)=>{
    res.status(200).json(new ApiResponse(200,{username:req.user.username},'User info'));
}))




module.exports=router;
