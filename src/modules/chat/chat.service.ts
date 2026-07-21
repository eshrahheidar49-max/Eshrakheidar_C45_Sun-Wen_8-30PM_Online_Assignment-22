import { NextFunction, Request, Response } from "express";
import userRepository from "../../DB/repositories/user.repository";
import { AppError } from "../../Common/utils/global-error-handller";
import chatRepository from "../../DB/repositories/chat.repository ";
import { responseSuccess } from "../../Common/utils/response.success";
import { Server, Socket } from "socket.io";
import { create } from "axios";
import rediseService from "../../Common/service/redise.service";
import { send } from "node:process";
import { Types } from "mongoose";
import { upload } from "../../Common/middleware/multer";
import { any, string, uuidv4 } from "zod";
import { uploadToCloudinary } from "../../Common/service/upload.service";
class ChatService {
    private readonly _userRepo = new userRepository()
    private readonly _chatRepo = new chatRepository()

    constructor() {

    }



    getChat = async (req: Request, res: Response, next: NextFunction) => {
        const { userId } = req.params
        let { page, limit = 5 } = req.query as unknown as { page: number, limit: number }
        if (page < 0 || !page) page = 1
        page = page * 1 || 1
        limit = limit * 1 || 5
        const chat = await this._chatRepo.findOne({
            filter: {
                partcipants: {
                    $all: [
                        req.user._id,
                        userId
                    ]
                },
                group: { $exists: false }
            },
            options: {
                populate: [
                    {
                        path: "partcipants"
                    }
                ]
            },
            projection: {
                messages: { $slice: [-(page * limit), limit] }
            }
        })
        if (!chat) {
            throw new AppError("Chat not found", 400)

        }
        responseSuccess({ res, message: "Done", data: chat })

    }
    sendMessage = async (data: any, socket: Socket, io: Server) => {
        const { sendTo, content } = data;
        const createdBy = socket.data._id
        const user = await this._userRepo.findOne({
            filter: { _id: sendTo }
        })
        if (!user) {
            throw new AppError("User not exist")
        }
        const chat = await this._chatRepo.findOneAndUpdate({
            filter: {
                partcipants: { $all: [sendTo, createdBy] },
                group: { $exists: false }
            },
            update: {
                $push: {
                    messages: {
                        content,
                        createdBy
                    }
                }
            }
        })
        if (!chat) {
            await this._chatRepo.create({
                createdBy,
                messages: [{
                    content,
                    createdBy
                }],
                participants: [sendTo, createdBy]
            })
        }
        io.to(await rediseService.getSocket(createdBy)).emit("successMessage", { content })
        io.to(await rediseService.getSocket(sendTo)).emit("newMessage", { content, from: socket.data.user })

    }
    sayHi = async (data: any) => {
        console.log(data);

    }
    getUserChats = async (req: Request, res: Response, next: NextFunction) => {
        const userId = req.user._id

        const chats = await this._chatRepo.find({
            filter: {
                partcipants: { $in: [userId] },
                group: { $exists: false }
            },
            options: {
                populate: [{ path: "partcipants", select: "name profileImage" }],
                sort: { updatedAt: -1 }
            },
            projection: { messages: { $slice: -1 } } // بس آخر رسالة للـ preview
        })

        responseSuccess({ res, message: "Done", data: chats })
    }
    editMessage = async (req: Request, res: Response, next: NextFunction) => {
        const { chatId, messageId } = req.params
        const { content } = req.body
        const userId = req.user._id

        if (!content?.trim()) throw new AppError("Content is required", 400)

        const chat = await this._chatRepo.findOneAndUpdate({
            filter: {
                _id: chatId,
                "messages._id": messageId,
                "messages.createdBy": userId // بس صاحب الرسالة يقدر يعدلها
            },
            update: {
                $set: {
                    "messages.$.content": content,
                    "messages.$.edited": true
                }
            }
        })

        if (!chat) throw new AppError("Message not found or not authorized", 404)
        responseSuccess({ res, message: "Message updated", data: null })
    }
    deleteMessage = async (req: Request, res: Response, next: NextFunction) => {
        const { chatId, messageId } = req.params
        const userId = req.user._id

        const chat = await this._chatRepo.findOneAndUpdate({
            filter: {
                _id: chatId,
                "messages._id": messageId,
                "messages.createdBy": userId
            },
            update: {
                $addToSet: { "messages.$.deletedFor": userId } // soft delete
            }
        })

        if (!chat) throw new AppError("Message not found or not authorized", 404)
        responseSuccess({ res, message: "Message deleted", data: null })
    }
    typing = async (data: any, socket: Socket, io: Server) => {
        const { sendTo } = data
        const from = socket.data._id

        const socketId = await rediseService.getSocket(sendTo)
        if (socketId) io.to(socketId).emit("userTyping", { from })
    }
    stopTyping = async (data: any, socket: Socket, io: Server) => {
        const { sendTo } = data
        const from = socket.data._id

        const socketId = await rediseService.getSocket(sendTo)
        if (socketId) io.to(socketId).emit("userStopTyping", { from })
    }
    createGroupChat = async (req: Request, res: Response, next: NextFunction) => {
        const { group, participants } = req.body // participants: array of userIds
        let { groupImage } = req.body
        const createdBy = req.user?._id
        const dbParticipants = participants.map((participants: string) => Types.ObjectId.createFromHexString(participants))
        const users = await this._userRepo.find({
            filter: {
                _id: { $in: dbParticipants },
                friends: {
                    $in: [createdBy]
                }
            }
        })
        if (users.length !== participants.length) {
            throw new AppError("some users not found", 404)
        }
        const roomId = group?.replaceAll(/\s+/g, "  ") + "_" + uuidv4()
        if (req.file) {
            const result = await uploadToCloudinary(
                req.file.buffer,
                `chat/${roomId}`
            );
            groupImage = {
                url: result.secure_url,
                publicId: result.public_id,
            };
        }
        dbParticipants.puch(createdBy)
        const chat = await this._chatRepo.create({
            createdBy,
            participants: dbParticipants,
            messages: [],
            group,
            roomId,
            groupImage,
        })
        if (!chat) {
            throw new AppError("Chat not created", 404)
        }

    }
    join_room = async (data: any, socket: Socket, io: Server) => {
        const { roomId } = data
        const chat = await this._chatRepo.findOne({
            filter: {
                roomId: roomId!,
                partcipants: {
                    $in: [socket.data.user._id]
                },
                group: { $exists: true }
            }
        })
        if (!chat) {
            throw new AppError("chat not found", 404)
        }
        socket.join(chat?.roomId)
    }
    getGroupChat = async (req: Request, res: Response, next: NextFunction) => {
        const { groupId } = req.params
        let { page, limit = 5 } = req.query as unknown as { page: number, limit: number }
        if (page < 0 || !page) page = 1
        page = page * 1 || 1
        limit = limit * 1 || 5
        const chatGroup = await this._chatRepo.findOne({
            filter: {
                id: groupId,
                partcipants: {
                    $all: [
                        req?.user?._id,
                    ]
                },
                group: { $exists: false }
            },
            options: {
                populate: [
                    {
                        path: "messages.createdBy"
                    }
                ]
            },
            // projection: {
            //     messages: { $slice: [-(page * limit), limit] }
            // }
        })
        if (!chatGroup) {
            throw new AppError("Chat not found", 400)

        }
        responseSuccess({ res, message: "Done", data: chatGroup })

    }
    sendGroupMessage = async (data: any, socket: Socket, io: Server) => {
        const { groupId, content } = data;
        const createdBy = socket.data.user._id
        const chat = await this._chatRepo.findOneAndUpdate({
            filter: {
                _id: groupId,
                partcipants: { $all: [createdBy] },
                group: { $exists: true }
            },
            update: {
                $push: {
                    messages: {
                        content,
                        createdBy
                    }
                }
            }
        })
        if (!chat) {
    throw new AppError("Chat not Found",404)
        }
        io.to(await rediseService.getSocket(createdBy)).emit("successMessage", { content })
        io.to(await chat.roomId!).emit("newMessage", { content, from: socket.data.user,groupId  })

    }

}

export default new ChatService()