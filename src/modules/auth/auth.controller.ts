import { Router } from "express";
import AuthService   from "./auth.service"
import { validation } from "../../Common/middleware/validation";
import * as UV from "./auth.validation";
import { authentication } from "../../Common/middleware/authentication";
import { upload } from "../../Common/middleware/multer";
import chatRouter from "../chat/chat.controller";

const authRouter = Router()
authRouter.use("/:userId/chat",chatRouter)
authRouter.post("/singUp", validation(UV.signUpSchema),AuthService.signUp)
authRouter.patch("/confirmEmail", validation(UV.confirmEmailSchema),AuthService.confirmEmail)
authRouter.post("/signin", authentication,validation(UV.signInSchema),AuthService.logIn)
authRouter.get("/getProfile",authentication,AuthService.getProfile)
authRouter.patch("/resend-otp",validation(UV.reSendOtpSchema),AuthService.reSendOtp)
authRouter.patch("/forget-password",validation(UV.forgetPasswordShema),AuthService.forgetPassword)
authRouter.patch("/reset-password",validation(UV.resetPasswordSchema),AuthService.resetPassword)
authRouter.patch("/updateProfilePic",authentication,upload.single("profilePic"),AuthService.updateProfilePic)

authRouter.post("/singup/gmail",AuthService.signUpWithGmail)



export default authRouter
