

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
import userRepository from "./DB/repositories/user.repository";
import postRouter from "./modules/posts/post.controller";
import { createHandler } from "graphql-http/lib/use/express";
import { gql_schema } from "./modules/graphQl/graphql.schema";
import { Server } from "socket.io";
import { decodedToken_and_fetchUser } from "./Common/middleware/authentication"
import socketGetway from "./modules/realtime/socket.getway";
import axios from "axios";
import { pipeline } from "stream/promises";
import cloudinary from "./config/cloudinary.config";
import { responseSuccess } from "./Common/utils/response.success";
import chatRouter from "./modules/chat/chat.controller";

// هنا error لان لازم انزل التايبس بتاعةاي بكدج باستخدمها في ال ts 
//npm i --save-dev @types/express
//هتنزل في ال"devDependencies" لاننا محاجينها وقت ال dev بس
//هننزل بقية التايبس بتاعة بقية الباكدج
const app: express.Application = express();
const port = PORT;

const _userModel = new userRepository

const bootstrap = async () => {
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
    app.use("/graphql", createHandler({ schema: gql_schema, context: (req) => ({ req }) }))


    app.use("/auth", authRouter)
    app.use("/post", postRouter)
    app.use("/chat", chatRouter)


    app.use("{/*demo}", (req: Request, res: Response, next: NextFunction) => {
        throw new AppError(`Url ${req.originalUrl} with method ${req.method} not found`, 404)

    })
    app.use(globalErrorHandling)
    const httpServer = app.listen(port, () => {
        console.log(`server is running on port ${port} `);

    })

    socketGetway.initIo(httpServer)
}
export default bootstrap