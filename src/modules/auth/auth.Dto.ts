// بدال ما كنا بنستخدم IsignUpType في ال DTO 
// هنعمله هنا من signUpSchema  => ازااااي 
//بدال من نقعد نعدل ال الاتنين علشان يكونوا مناسبين مع بعض هنعمل interface lk hgjhkdm 
import * as z from "zod";
import { confirmEmailSchema,  forgetPasswordShema, reSendOtpSchema, resetPasswordSchema, signInSchema, signUpSchema } from "./auth.validation";

export type IsignUpDto = z.infer<typeof signUpSchema.body>

export type IconfirmDto = z.infer<typeof confirmEmailSchema.body>

export type IsignInDto = z.infer<typeof signInSchema.body>

export type IResendOtpDto = z.infer<typeof reSendOtpSchema.body>
export type resetPasswordDto = z.infer<typeof resetPasswordSchema.body>
export type forgetPasswordDto = z.infer<typeof forgetPasswordShema.body>
