import * as z from "zod"
import { genderEnum, roleEnum } from "../../Common/enum/user.enum";
import { PASSWORD } from "../../config/config.service";

export const getUserSchema=z.strictObject({
    token:z.string()
})
export const signInSchema = {
    body: z.strictObject({
    
     email: z.string().email("Invalid email"),
     password: z.string() ,
     //  fcm :z.string()

     })

    }
//  body:signInSchema.body.safeExtend({//    email , passwordعلشان كدا مفيش signUpSchemaواحطه في signInSchema ويعني كاني ياخد اللي في
  
export const signUpSchema = {
    body: z.strictObject({//    email , passwordعلشان كدا مفيش signUpSchemaواحطه في signInSchema ويعني كاني ياخد اللي في
        // default هنا ان الحجات دي required
        firstName: z.string().min(3, "firstName must be at least 3 characters"),
        lastName: z.string().min(3, "lastName must be at least 3 characters"),
        gender: z.enum(genderEnum).optional().default(genderEnum.male),
        phone: z.string(),
        age: z.number().min(15),
        confirmPassword: z.string(),
        address:z.string().optional().default(" "),
            email: z.string().email("Invalid email"),
        password: z.string() 

        // ازاي اتاكد انهم زي بعض ازاي 
    }).superRefine((data, ctx) => {// افكرة هنا اني اقدر اعمل شرط علي اكتر من field
        console.log(ctx);// لو طبعنا دا هيدينا 
        // issues: [],
        // addIssue: [Function (anonymous)]
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: "custom",
                path: ["confirmPassword"],
                message: "password do not match"
            })
        }
        if (data.age as any > 80) {
            ctx.addIssue({
                code: "custom",
                path: ["age"],
                message: "age must be less than 80"
            })
        }



    }),
 
    query: z.object({

    })


}
export const confirmEmailSchema = {
    body: z.strictObject({
      
         email: z.string().email("Invalid email"),
         code:z.string()
       })  
}

export const reSendOtpSchema= {
    body: z.strictObject({
      
         email: z.string().email("Invalid email")
       })  
}

export const forgetPasswordShema= {
    body: z.strictObject({
      
         email: z.string().email("Invalid email")
       })  
}
export const resetPasswordSchema = {
    body: confirmEmailSchema.body.safeExtend({
           password: z.string() 
  
      
         })  
}

































//.refine((data) => {
    //     //لو في اي داتا غلط غير الباسورد هيديني ايرور عليها هيه بس 
    //     //لأن Zod بيعمل التحقق من الـ fields الأول. ولما حقل مطلوب يكون ناقص
    //     // ، أحيانًا الـ refine() مش بيتنفذ أصلًا لأن الـ object نفسه فشل في الـ validation الأساسي.
    //     console.log(data);//لو طلعنا دي هيدينا الداتا اللي اليوزر مدخهلها
    //     return data.password === data.confirmPassword
    // }, {
    //     error: "password do not match cpassword",
    //     path: ["confirmPassword"]

    // })








