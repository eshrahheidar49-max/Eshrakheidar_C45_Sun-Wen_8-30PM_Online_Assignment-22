import z from "zod";
import { createCommentSchema } from "./comment.validation";

export type ICreateCommentDto = z.infer<typeof createCommentSchema.body>
