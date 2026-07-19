
import type { Request, Response, NextFunction } from "express"
import userRepository from "../../DB/repositories/user.repository";
import RedisService from "../../Common/service/redise.service";
import TokenService from "../../Common/utils/securities/token.service";
import notificationService from "../../Common/service/notification.service";
import { ICreateCommentDto } from "./comment.Dto";
import { AppError } from "../../Common/utils/global-error-handller";
import { HydratedDocument, Types } from "mongoose";
import { randomUUID } from "node:crypto";
import postRepository from "../../DB/repositories/post.repository";
import { responseSuccess } from "../../Common/utils/response.success";
import { Allow_Comment_Enum, AvailabilityEnum, On_Model_Enum } from "../../Common/enum/post.enum";
import { any, file, string } from "zod";
import { availabilityPost } from "../../Common/utils/post.utils";
import strict, { Assert } from "node:assert/strict";
import { ifError } from "node:assert";
import { url } from "node:inspector";
import commentRepository from "../../DB/repositories/comment.repository";
import { populate } from "dotenv";
import { IAttachment, IPost } from "../../DB/model/post.model";
import { IComment } from "../../DB/model/comment.model";
import { Doc } from "zod/v4/core";
import { deleteMultipleFromCloudinary, uploadMultipleToCloudinary } from "../../Common/service/upload.service";



class PostService {
    private readonly _userRepo = new userRepository()
    private readonly _redisService = RedisService
    private readonly _tokenService = TokenService
    private readonly _notiService = notificationService
    private readonly _postRepo = new postRepository()
    private readonly _commentRepo = new commentRepository()

    constructor() {

    }
    createComment = async (req: Request, res: Response, next: NextFunction) => {
    const { content, tages, onModel }: ICreateCommentDto = req.body
    const { postId, commentId } = req.params
    let doc: HydratedDocument<IPost | IComment> | null = null

    if (onModel === On_Model_Enum.post && !commentId) {
        doc = await this._postRepo.findOne({
            filter: {
                _id: postId,
                $or: [availabilityPost(req)],
                allowComments: Allow_Comment_Enum.allow
            }
        })
        if (!doc) {
            throw new AppError("Post not found or your are not allowed to comment on it")
        }
    } else if (onModel === On_Model_Enum.comment && commentId) {
        let comment = await this._commentRepo.findOne({
            filter: { _id: commentId, refId: postId! },
            options: {
                populate: [{
                    path: "postId",
                    match: {
                        $or: [availabilityPost(req)],
                        allowComments: Allow_Comment_Enum.allow
                    }
                }]
            }
        })
        if (!comment?.refId) {
            throw new AppError("You can not replay in this comment")
        }
        doc = comment
    }
    if (!doc) {
        throw new AppError("Invalid onModel", 400)
    }

    let mentions: Types.ObjectId[] = []
    let fcmTokens: string[] = []
    if (tages?.length) {
        const mentionTages = await this._userRepo.find({
            filter: { _id: { $in: tages } }
        })
        if (tages.length != mentionTages.length) {
            throw new AppError("Invalid tage id")
        }
        for (const tages of mentionTages) {
            if (tages.id.toString() == req.user?.id.toString()) {
                throw new AppError("you can not make mention to yourself")
            }
            mentions.push(tages._id);
            (await this._redisService.getFCMs(tages._id)).map((token) => fcmTokens.push(token))
        }
    }

    // رفع الصور عبر Cloudinary بدل S3
    let attachments: IAttachment[] = []
    if (req.files?.length) {
        const folderPath = onModel === On_Model_Enum.comment
            ? `users/${req.user?._id}/posts/${(doc as any).folderId}/comments/${(doc as any)._id}`
            : `users/${req.user?._id}/posts/${(doc as any).folderId}/comments`

        const results = await uploadMultipleToCloudinary(
            req.files as Express.Multer.File[],
            folderPath
        )
        attachments = results.map((r) => ({ url: r.secure_url, publicId: r.public_id }))
    }

    const Comment = await this._commentRepo.create({
        attachments,
        content: content || " ",
        createdBy: req?.user._id,
        tages: mentions,
        refId: doc?._id!,
        onModel: onModel
    })

    if (!Comment) {
        // rollback: امسح أي صور اترفعت لو فشل إنشاء الكومنت
        if (attachments.length) {
            await deleteMultipleFromCloudinary(attachments.map((a) => a.publicId))
        }
        throw new AppError("fail to create comment")
    }

    if (fcmTokens?.length) {
        await this._notiService.sendNotifications({
            tokens: fcmTokens,
            data: {
                title: `you are mention on new comment`,
                body: content || " "
            }
        })
    }
    responseSuccess({ res, data: Comment })
}
    // createComment = async (req: Request, res: Response, next: NextFunction) => {
    //     const { content, tages, onModel }: ICreateCommentDto = req.body
    //     const { postId, commentId } = req.params
    //     let doc: HydratedDocument<IPost | IComment> | null = null
    //     if (onModel === On_Model_Enum.post && !commentId) {
    //         const doc = await this._postRepo.findOne({
    //             filter: {
    //                 _id: postId,
    //                 $or: [availabilityPost(req)],
    //                 allowComments: Allow_Comment_Enum.allow
    //             }
    //         })
    //         if (!doc) {
    //             throw new AppError("Post not found or your are not allowed to comment on it")
    //         }
    //     } else if (onModel === On_Model_Enum.comment && commentId) {
    //         let comment = await this._commentRepo.findOne({
    //             filter: {
    //                 _id: commentId,
    //                 refId: postId!,
    //             },
    //             options: {
    //                 populate: [{
    //                     path: "postId",
    //                     match: {
    //                         $or: [availabilityPost(req)],
    //                         allowComments: Allow_Comment_Enum.allow
    //                     }
    //                 }]
    //             }
    //         })
    //         if (!comment?.refId) {
    //             throw new AppError("You can not replay in this comment")
    //         }
    //         doc = comment
    //     }
    //     if(!doc){
    //         throw new AppError("Invalid onModel",400)
    //     }
    //     //ممكن الناس اللي هعملهم تاجس دول ميكونوش موجودين عندي اصلا في الداتا بيز 
    //     let mentions: Types.ObjectId[] = []
    //     let fcmTokens: string[] = []
    //     if (tages?.length) {
    //         const mentionTages = await this._userRepo.find({
    //             filter: {
    //                 _id: { $in: tages },
    //             }
    //         })
    //         if (tages.length != mentionTages.length) {
    //             throw new AppError("Invalid tage id")
    //         }
    //         // عايزين نخزن ال ids دي في الداتا بيز بس عندنا مشكلة انها جايه من البادي كstring واحنا هنخزنها في البادي كobjectId
    //         //ايه الحل 
    //         for (const tages of mentionTages) {
    //             if (tages.id.toString() == req.user?.id.toString()) {
    //                 throw new AppError("you can not make mention to yourself")

    //             }
    //             mentions.push(tages._id);
    //             //طيب عايزين نبعت notification للناس اللي بنعملها منشن 
    //             (await this._redisService.getFCMs(tages._id)).map((token) => fcmTokens.push(token))
    //         }
    //     }
    //     // الجزء دا بتاع رفع الصور هبقي اعمله لما اظبط ال aws
    //     // let urls:string[]=[]
    //     // let folderId= randomUUID()
    //     // if(req?.files){
    //     //     urls:await this._s3service.uploadFiles({
    //     //         files:req.files as Express.Multer.File[],
    //     //         path;`users/${req?.user?._id}/posts/${doc?.folderId/comments/${folderId}`,
    //     //         store_type:Strore_Enum.memory,
    //     //     })
    //     // }



    //     const Comment = await this._commentRepo.create({
    //         // attachments:urls,
    //         //  folderId,
    //         content: content || " ",
    //         createdBy: req?.user._id,
    //         tages: mentions,
    //         refId: doc?._id!,
    //         onModel: onModel

    //     })
    //     if (!Comment) {
    //         //     await this._s3service.deleteFils(urls)
    //         throw new AppError("fail to create comment")
    //     }

    //     if (fcmTokens?.length) {
    //         await this._notiService.sendNotifications({
    //             tokens: fcmTokens,
    //             data: {
    //                 title: `you are mention on new comment`,
    //                 body: content || " "
    //             }
    //         })
    //     }
    //     responseSuccess({ res, data: Comment })
    // }



    // دلوقتي تقريبا لوجيك الكود بتاع الكومنت والريبلاي واحد احنا عايزين نعملهم في api واحدة 
    // علشان كدا عملنا ال  refId and onModel


}

export default new PostService 