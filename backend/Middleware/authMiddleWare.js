import jwt from "jsonwebtoken";
import User from "../Models/UserModel.js";

export const authMiddleware = async(req,res,next)=>{
    let token;
    if(req.cookies && req.cookies.token){
        try {
            console.log('--- AUTH MIDDLEWARE RUNNING ---');
            console.log('Request Path:', req.originalUrl);
            console.log('Cookies Received:', req.cookies);
            token = req.cookies.token;
            console.log('Token found in cookie.');
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('JWT decoded successfully:', decoded);

            const user = await User.findById(decoded.id).select('+accessToken')
            if(!user){
                console.error('ERROR: User not found in database for ID:', decoded.id);
                return res.status(401).json({message: "Unauthorized hai"})
            }
            console.log('SUCCESS: User authenticated:', user.id);
            req.user = user;
            next();
        } catch (error) {
            console.error('ERROR: No token found in cookies.');
            return res.status(401).json({message: "Unauthorized"})  
        }
    }
    if(!token){
        return res.status(401).json({message: "Unauthorized"})
    }
}