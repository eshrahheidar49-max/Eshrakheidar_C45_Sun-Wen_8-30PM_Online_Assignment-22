import { Router } from "express";

import { validation } from "../../Common/middleware/validation";

import { authentication } from "../../Common/middleware/authentication";
import postService from "./comment.service";
import * as PV from "./comment.validation";
import commentService from "./comment.service";



const commentRouter = Router({mergeParams:true})


commentRouter.post("/",
    authentication,
    validation(PV.createCommentSchema),
    commentService.createComment)




export default commentRouter
