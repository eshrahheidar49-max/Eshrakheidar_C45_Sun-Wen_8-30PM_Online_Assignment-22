import * as z from "zod"

import { generalRules } from "../../Common/utils/generalRules"
import { On_Model_Enum } from "../../Common/enum/post.enum"
export const createCommentSchema = {
    body: z.strictObject({
        content: z.string().optional(),
        attachments: z.array(generalRules.file).optional(),
        tages: z.array(generalRules.id).optional(),
        onModel: z.enum(On_Model_Enum),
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
    }),
    params: z.strictObject({
        postId: generalRules.id,
        commentId: generalRules.id.optional(),
    })
}






































