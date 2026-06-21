

// هننزل شوية حجات محاتجينها 
// npm i express cors dotenv helmet express-rate-limit
import express from "express";
import type { Request, Response, NextFunction } from "express"
import cors from "cors"
import helmet from "helmet"
import { rateLimit } from "express-rate-limit"
import { PORT } from "./config/config.service";
import { globalErrorHandling, AppError } from "./Common/utils/global-error-handller";
import authRouter from "./modules/auth/auth.controller";
import { checkConnectionDB } from "./DB/connectionDB";
import rediseService, { RedisService } from "./Common/service/redise.service";
import userModel, { IUser } from "./DB/model/user.model";
import userRepository from "./DB/repositories/user.repository";
import { HydratedDocument } from "mongoose";


// هنا error لان لازم انزل التايبس بتاعةاي بكدج باستخدمها في ال ts 
//npm i --save-dev @types/express
//هتنزل في ال"devDependencies" لاننا محاجينها وقت ال dev بس
//هننزل بقية التايبس بتاعة بقية الباكدج
const app: express.Application = express();
const port = PORT;

const _userModel=new userRepository

const bootstrap = async() => {
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        message: "Too many requests from this IP please try later",
        legacyHeaders: false,
        handler: (req, res, next, options) => {
            throw new AppError("Too many requests from this ip ,please try again", 429)
        }
    })

    app.use(express.json())

    app.use(cors(), helmet(), limiter,)
    checkConnectionDB()

    await rediseService.connect()
    app.get("/", (req: Request, res: Response, next: NextFunction) => {
        res.status(200).json({
            message: `Welcome on socialmedia App`
        })
    })
    // const user: HydratedDocument<IUser> = await _userModel.create({
    //         firstName,
    //         lastName,
    //         email,
    //         password: Hash({ plain_text: password }),
    //         age,
    //         gender,
    //         address,
    //         phone: phone ? encrypt(phone) : null,// لو فيه phone اعمله تشفير
    //     });
    async function test(){
        const user = new userModel ({
            firstName:"Eshrak ",
            lastName:"gebrel",
            email:"eshrahheidar49@gmail.com",
            password:"123452334",
            age:24
        })
        await user.save({validateBeforeSave:true})//هو دا الابشن اللي بيشغل الهوك بتاع الفاليديت
        console.log("user is created");
    }
    test()



    app.use("/auth", authRouter)

    app.use("{/*demo}", (req: Request, res: Response, next: NextFunction) => {
        throw new AppError(`Url ${req.originalUrl} with method ${req.method} not found`, 404)

    })
    app.use(globalErrorHandling)
    app.listen(port, () => {
        console.log(`server is running on port ${port} `);

    })



}
export default bootstrap