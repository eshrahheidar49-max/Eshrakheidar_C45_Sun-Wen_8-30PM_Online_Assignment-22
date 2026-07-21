import { Router } from "express";
import ChatService from "./chat.service"
import { upload } from "../../Common/middleware/multer";

import { authentication } from "../../Common/middleware/authentication";
const chatRouter = Router({ mergeParams: true })

chatRouter.get("/", authentication, ChatService.getChat)

chatRouter.get("/", authentication, ChatService.getChat)
chatRouter.patch("/:chatId/messages/:messageId", authentication, ChatService.editMessage)
chatRouter.delete("/:chatId/messages/:messageId", authentication, ChatService.deleteMessage)
chatRouter.post("/group", authentication, upload.single("groupImage"),ChatService.createGroupChat)


chatRouter.get("/group/:groupId", authentication, ChatService.getGroupChat)

export default chatRouter
