// عندنا طريقة ممكن اعدل فيها علي ال Request ذات نفسه 
  
import { JwtPayload } from "jsonwebtoken"
import { HydratedDocument } from "mongoose"
import { IUser } from "../../DB/model/user.model"

declare module "express-serve-static-core"{
    interface Request{
        user:HydratedDocument<IUser>,
        decoded:JwtPayload
    }
}