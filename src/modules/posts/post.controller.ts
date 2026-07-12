import { Router } from "express";

import { validation } from "../../Common/middleware/validation";

import { authentication } from "../../Common/middleware/authentication";
import postService from "./post.service";
import * as PV from "./post.validation";
import commentRouter from "../comment/comment.controller";

const postRouter = Router()
postRouter.use("/:postId/comment{/:commentId/replies}",commentRouter)

postRouter.post("/",
    authentication,
    validation(PV.createPostSchema),
    postService.createPost)
postRouter.get("/",
    authentication,
    postService.getPosts)
postRouter.patch("/:postId",
    authentication,
    validation(PV.likePostSchema),
    postService.likePost)
postRouter.put("/update/:postId",
    authentication,
    validation(PV.updatePostSchema),
    postService.updatePost)



export default postRouter
