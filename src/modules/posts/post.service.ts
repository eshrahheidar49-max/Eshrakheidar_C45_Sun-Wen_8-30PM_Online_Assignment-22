
import type { Request, Response, NextFunction } from "express"
import userRepository from "../../DB/repositories/user.repository";
import RedisService from "../../Common/service/redise.service";
import TokenService from "../../Common/utils/securities/token.service";
import notificationService from "../../Common/service/notification.service";
import { ICreatePostDto, IUpdatePostDto } from "./post.Dto";
import { AppError } from "../../Common/utils/global-error-handller";
import { Types } from "mongoose";
import { randomUUID } from "node:crypto";
import postRepository from "../../DB/repositories/post.repository";
import { responseSuccess } from "../../Common/utils/response.success";
import { AvailabilityEnum } from "../../Common/enum/post.enum";
import { any, file, string } from "zod";
import { availabilityPost } from "../../Common/utils/post.utils";
import strict, { Assert } from "node:assert/strict";
import { ifError } from "node:assert";
import { url } from "node:inspector";
import { deleteMultipleFromCloudinary, uploadMultipleToCloudinary } from "../../Common/service/upload.service";



class PostService {
    private readonly _userRepo = new userRepository()
    private readonly _redisService = RedisService
    private readonly _tokenService = TokenService
    private readonly _notiService = notificationService
    private readonly _postRepo = new postRepository()


    constructor() {

    }
    createPost = async (req: Request, res: Response, next: NextFunction) => {
        const { content, allowComments, tages, availability }: ICreatePostDto = req.body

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
        let attachments: { url: string; publicId: string }[] = []
        if (req.files?.length) {
            const results = await uploadMultipleToCloudinary(
                req.files as Express.Multer.File[],
                `users/${req.user?._id}/posts`
            )
            attachments = results.map((r) => ({ url: r.secure_url, publicId: r.public_id }))
        }

        const post = await this._postRepo.create({
            attachments,
            content: content,
            createdBy: req?.user._id,
            tages: mentions,
            availability,
            allowComments
        })

        if (!post) {
            // rollback: امسح أي صور اترفعت لو فشل إنشاء البوست
            if (attachments.length) {
                await deleteMultipleFromCloudinary(attachments.map((a) => a.publicId))
            }
            throw new AppError("fail to create post")
        }

        if (fcmTokens?.length) {
            await this._notiService.sendNotifications({
                tokens: fcmTokens,
                data: {
                    title: `you are mention on new post`,
                    body: content || " "
                }
            })
        }
        responseSuccess({ res, data: post })
    }

    updatePost = async (req: Request, res: Response, next: NextFunction) => {
        const { postId } = req.params
        const { content, allowComments, tages, availability, removeFiles, removeTages }: IUpdatePostDto = req.body

        const post = await this._postRepo.findOne({
            filter: { _id: postId, createdBy: req.user?._id! }
        })
        if (!post) {
            throw new AppError("you are not allowed to updatepost")
        }

        // حذف مرفقات معينة (matching بـ publicId بدل الرابط الكامل)
        if (removeFiles?.length) {
            const invalidFiles = removeFiles.filter((publicId: string) => {
                return !post.attachments?.some((a) => a.publicId === publicId)
            })
            if (invalidFiles?.length) {
                throw new AppError("file not exist to update")
            }

            // امسحهم فعليًا من Cloudinary
            await deleteMultipleFromCloudinary(removeFiles)
            // بعد
            post.attachments = (post.attachments ?? []).filter((a) => {
                return !removeFiles.includes(a.publicId)
            })
        }

        const updateTages = new Set(post?.tages?.map(id => id.toString()))
        removeTages?.forEach((tage: string) => updateTages.delete(tage))

        let fcmTokens: string[] = []
        if (tages?.length) {
            const mentionTages = await this._userRepo.find({
                filter: { _id: { $in: tages } }
            })
            if (tages.length != mentionTages.length) {
                throw new AppError("Invalid tage id")
            }
            for (const tage of mentionTages) {
                if (tage.id.toString() == req.user?.id.toString()) {
                    throw new AppError("you can not make mention to yourself")
                }
                updateTages.add(tage._id.toString());
                (await this._redisService.getFCMs(tage._id)).map((token) => fcmTokens.push(token))
            }
            post.tages = [...updateTages].map((id: string) => new Types.ObjectId(id))

            // رفع صور جديدة عبر Cloudinary بدل S3
            if (req.files?.length) {
                const results = await uploadMultipleToCloudinary(
                    req.files as Express.Multer.File[],
                    `users/${req.user?._id}/posts`
                )
                const newAttachments = results.map((r) => ({ url: r.secure_url, publicId: r.public_id }))
                post.attachments = [...(post.attachments || []), ...newAttachments]
            }

            if (fcmTokens?.length) {
                await this._notiService.sendNotifications({
                    tokens: fcmTokens,
                    data: { title: `you are mention on new post`, body: content || " " }
                })
            }

            if (content) post.content = content
            if (availability) post.availability = availability
            if (allowComments) post.allowComments = allowComments

            await post.save()
            responseSuccess({ res })
        }
    }



  
    getPosts = async (req: Request, res: Response, next: NextFunction) => {
        //find by pagination
        // const posts = await this._postRepo.pagination({
        //     page: +req?.query?.page!,
        //     limit: + req?.query?.limit!,
        //     search: {
        //         ...availabilityPost(req),
        //         ...(req.query.search ? {
        //             $or: [
        //                 { content: { $regex: req.query.search, $options: "i" } }
        //             ]
        //         } : {})

        //     }
        // })

        //علشان اجيب البوست والكومنتس والريبلايز
        const posts = await this._postRepo.find({
            filter: {
                $or: [
                    availabilityPost(req)
                ]
            },
            options: {
                populate: [{
                    path: "comments",
                    match: {
                        commentId: { $exists: false }
                    },
                    populate: [{
                        path: "replies"
                    }]

                }]
            }
        })

        responseSuccess({ res, data: posts })
    }
    likePost = async (req: Request, res: Response, next: NextFunction) => {
        const { postId } = req.params
        const { flag } = req.query
        let UpdateQuery: any = {
            $addToSet: { likes: req.user?._id }
        }
        if (flag && flag === "disLike") {
            UpdateQuery = {
                $pull: { likes: req.user?._id }
            }
        }
        //الفكرة ان اي حد يعمل لايك نpush id بتاعه جوا الاراي 
        //بس في مشكلة انه ممكن يفضل يعمل لايك كتير وكل مره نعمله بوش
        const post = await this._postRepo.findOneAndUpdate({
            filter: {
                _id: postId,
                // علشان احدد اللي مسمحوله يعملي لايك
                ...availabilityPost(req)

            },
            update:
                UpdateQuery

        })
        if (!post) {
            throw new AppError("Your are not authorized to like this post")
        }
        responseSuccess({ res, data: post })
    }
      // createPost = async (req: Request, res: Response, next: NextFunction) => {
    //     const { content, allowComments, tages, availability }: ICreatePostDto = req.body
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
    //     //         path;`users/${req?.user?._id}/posts/${folderId}`,
    //     //         store_type:Strore_Enum.memory,
    //     //     })
    //     // }
    //     const post = await this._postRepo.create({
    //         // attachments:urls,
    //         //  folderId,
    //         content: content,
    //         createdBy: req?.user._id,
    //         tages: mentions,
    //         availability,
    //         allowComments
    //     })
    //     if (!post) {
    //         //     await this._s3service.deleteFils(urls)
    //         throw new AppError("fail to create post")
    //     }
    //     if (fcmTokens?.length) {
    //         await this._notiService.sendNotifications({
    //             tokens: fcmTokens,
    //             data: {
    //                 title: `you are mention on new post`,
    //                 body: content || " "
    //             }
    //         })
    //     }
    //     responseSuccess({ res, data: post })
    // }
    // updatePost = async (req: Request, res: Response, next: NextFunction) => {
    //     const { postId } = req.params
    //     const { content, allowComments, tages, availability, removeFiles, removeTages }: IUpdatePostDto = req.body

    //     // نجيب البوست بشرط إنه يكون بتاع اليوزر الحالي
    //     const post = await this._postRepo.findOne({
    //         filter: {
    //             _id: postId,
    //             createdBy: req.user?._id!
    //         }
    //     })

    //     if (!post) {
    //         throw new AppError("you are not allowed to updatepost")
    //     }

    //     // حذف مرفقات معينة
    //     if (removeFiles?.length) {
    //         // تأكد إن الملفات المطلوب حذفها موجودة أصلاً
    //         const invalidFiles = removeFiles.filter((file: string) => {
    //             return !post.attachments?.includes(file)
    //         })

    //         if (invalidFiles?.length) {
    //             throw new AppError("file not exist to update")
    //         }

    //         // سيب بس الملفات اللي مش في قائمة الحذف
    //         post.attachments = post.attachments?.filter((file: string) => {
    //             return !removeFiles.includes(file)
    //         }) as string[]
    //     }

    //     // Set عشان نمنع تكرار التاجز
    //     const updateTages = new Set(post?.tages?.map(id => id.toString()))

    //     // حذف التاجز المطلوب إزالتها
    //     removeTages?.forEach((tage: string) => {
    //         return updateTages.delete(tage)
    //     })

    //     let fcmTokens: string[] = []
    //     if (tages?.length) {
    //         // نتأكد إن اليوزرز المطلوب عمل منشن لهم موجودين فعلاً
    //         const mentionTages = await this._userRepo.find({
    //             filter: {
    //                 _id: { $in: tages },
    //             }
    //         })

    //         if (tages.length != mentionTages.length) {
    //             throw new AppError("Invalid tage id")
    //         }

    //         for (const tage of mentionTages) {
    //             // منع عمل منشن لنفسك
    //             if (tage.id.toString() == req.user?.id.toString()) {
    //                 throw new AppError("you can not make mention to yourself")
    //             }

    //             updateTages.add(tage._id.toString());

    //             // جمع الـ FCM tokens عشان نبعت إشعار بعدين
    //             (await this._redisService.getFCMs(tage._id)).map((token) => {
    //                 fcmTokens.push(token)
    //             })
    //         }

    //         // رجّع التاجز لصيغة ObjectId قبل الحفظ
    //         post.tages = [...updateTages].map((id: string) => new Types.ObjectId)
    //         // الجزء دا بتاع رفع الصور هبقي اعمله لما اظبط ال aws
    //         //    if(req?.files?.length){
    //         //         urls:await this._s3service.uploadFiles({
    //         //             files:req.files as Express.Multer.File[],
    //         //             path;`users/${req?.user?._id}/posts/${folderId}`,
    //         //             store_type:Strore_Enum.memory,
    //         //         })
    //         //           post.attachments?.push(...urls)
    //         // }
    //         // ابعت إشعار لكل اليوزرز اللي اتعمل لهم منشن
    //         if (fcmTokens?.length) {
    //             await this._notiService.sendNotifications({
    //                 tokens: fcmTokens,
    //                 data: {
    //                     title: `you are mention on new post`,
    //                     body: content || " "
    //                 }
    //             })
    //         }

    //         // تحديث باقي الحقول لو اتبعتت
    //         if (content) post.content = content
    //         if (availability) post.availability = availability
    //         if (allowComments) post.allowComments = allowComments

    //         await post.save()
    //         responseSuccess({ res })
    //     }
    // }

}

export default new PostService 