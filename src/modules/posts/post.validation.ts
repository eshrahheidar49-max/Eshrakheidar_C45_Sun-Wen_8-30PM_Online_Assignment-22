import * as z from "zod"
import { Allow_Comment_Enum, AvailabilityEnum } from "../../Common/enum/post.enum"

import { generalRules } from "../../Common/utils/generalRules"
export const createPostSchema = {
    body: z.strictObject({
        content: z.string().optional(),
        attachments: z.array(generalRules.file).optional(),
        tages: z.array(generalRules.id).optional(),
        //  likes:هتكون مش بناخدها من ال body هنعملها api ايه حد هيعمل like 
        availability: z.enum(AvailabilityEnum).default(AvailabilityEnum.friends),
        allowComments: z.enum(Allow_Comment_Enum).default(Allow_Comment_Enum.allow)
    }).superRefine((args, ctx) => {
          if (!args.content && !args.attachments?.length) {
              ctx.addIssue({
                code: "custom",
                path: ["content"],
                message: "Post must have either content or attachments"
            })
        }
        if (args?.tages) {
             const uniqueTages = new Set(args.tages)
            if (args.tages.length !== uniqueTages.size) {
                ctx.addIssue({
                    code: "custom",
                    path: ["tages"],
                    message: "Duplicated tages"
                })

            }

        }
    })
}


export const likePostSchema = {
    params: z.strictObject({
        postId: generalRules.id
    })
}


export const updatePostSchema = {
    body: z.strictObject({
        content: z.string().optional(),
        attachments: z.array(generalRules.file).optional(),
        // الفرق بينهم انه لما يجي يمسحهم مش هيبعتهم هما شخصيا لا هو هيبعت ال keys بتاعهم
        removeFiles: z.array(z.string()).optional(),
        tages: z.array(generalRules.id).optional(),
        removeTages: z.array(generalRules.id).optional(),

        //  likes:هتكون مش بناخدها من ال body هنعملها api ايه حد هيعمل like 
        availability: z.enum(AvailabilityEnum).default(AvailabilityEnum.friends),
        allowComments: z.enum(Allow_Comment_Enum).default(Allow_Comment_Enum.allow),

    }).superRefine((args, ctx) => {
        // المشكلة التانية => ان ممكن الشخص وهو بيعمل منشن يكرر ال id يعني يعمل منشن لشخص مرتين 

        // هنحل المشكلة التانية هنا 
        if (args?.tages) {
            //check for doublicated id 
            // هنستخدم ال set مش فاهمهاه 
            const uniqueTages = new Set(args.tages)
            if (args.tages.length !== uniqueTages.size) {
                ctx.addIssue({
                    code: "custom",
                    path: ["tages"],
                    message: "Duplicated tages"
                })

            }

        }
    }),
    params:z.strictObject({
        postId:generalRules.id
    })


}

































