//هنعمل هنا ال validation
import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { AppError } from "../utils/global-error-handller";

type SchemaType = {
    body?: ZodType;
    query?: ZodType;
    params?: ZodType;
};

export const validation = (schema: SchemaType) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const errors: any[] = [];

        if (schema.body) {
            const result = schema.body.safeParse(req.body ?? {});
            if (!result.success) {
                errors.push(result.error.issues);
            }
        }

        if (schema.query) {
            const result = schema.query.safeParse(req.query ?? {});
            if (!result.success) {
                errors.push(result.error.issues);
            }
        }

        if (schema.params) {
            const result = schema.params.safeParse(req.params ?? {});
            if (!result.success) {
                errors.push(result.error.issues);
            }
        }

        if (errors.length > 0) {
            throw new AppError(errors, 400);
        }

        next();
    };
};




































// import { Request, Response, NextFunction } from "express"
// import { ZodType } from "zod"
// import { AppError } from "../utils/global-error-handller"


// type schemaType = Partial<Record<reqType, ZodType>>
// type reqType = keyof Request
// export const validation = (schema: schemaType) => {//arow Function return middleware علشان نقدر ناخد الاسكيما كبارامتر

//     return (req: Request, res: Response, next: NextFunction) => {
//         const validationError = []
//         for (const key of Object.keys(schema) as reqType[]) {
//             if (!schema[key]) continue
//             console.log("key =", key);
//             console.log("value =", req[key]);
//             const result = schema[key].safeParse(req[key])
//             if (!result.success) {
//                 validationError.push(result.error.message)
//                 validationError.push(result.error.issues)
//             }
//         }
//         if (validationError.length > 0) {
//             throw new AppError(validationError as any, 404)
//         }

//         next()
//     }
// }