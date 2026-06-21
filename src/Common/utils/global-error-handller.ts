// هنا هنعمل هاندلنج للايرور بتاعة الكود
//عايزين بدال ما نستخدم الكلاس اللي هو Error
// نعمل كلاس خاص بينا بيحث ازود حجات انا عايزاها 
//مشكلة كلاس ال Error
//انه بياخد الmessage as string ومقدرش ابعتله نوع ماسج تاني
//وعلشان اكتب الاستستس لازم اعمل كدا status:{} وانا عايزة اكتب الرقم علطول
// علشان نحل الحجات دي هنعمل كلاس بيورث من كلاس الايرور
 

import type { NextFunction,Response,Request } from "express"

export class  AppError extends Error {
   constructor(public message :any ,public statusCode?:number){  //لما برح اcall AppError عايزة اتسلم ايه ؟ بكتيها في ال constructor
    
    super(message)
    this.message=message

   }
   
}


export const globalErrorHandling =(err:AppError,req:Request,res:Response,next :NextFunction)=>{
    console.log(err.cause);

    const status =err.statusCode as number||500
    
    res.status(status).json({
        message:err.message,
        status,
        stack:err.stack

     
    })

}


































// import type { Request, Response, NextFunction } from "express"

// export class AppError extends Error {
//             constructor(public message: any, public statusCode: number) {// طيب دلوقتي لما اcall الكلاس اللي اسمه AppError هستلم ايه؟

//                 super(message) // super المتصل بالكلاس الاصلي هيكون محتاج ال message
//                 // الفايدة هنا ني ممكن ابعت ال statuscode علطول منغير ما اقعد افتح {}
//                 //وكمان اني ممكن ابعت ماسيج من اي نوع مش شرط string
//                 this.message=message;// مش فاهمه الجزء دا
//             }
//         }
// export const globalErrorHandling = (
//     err: AppError,
//     req: Request,
//     res: Response,
//     next: NextFunction) => {
//     console.log(err.statusCode);
//     //ليه بقول as number ? لان المفروض ال status تكون number دا بنسميه ال assertion
//     const status = err.statusCode as number || 500;
//     res.status(status)
//         .json({
//             message: err.message
           
//             ,status
//              , stack: err.stack
//         })
// }