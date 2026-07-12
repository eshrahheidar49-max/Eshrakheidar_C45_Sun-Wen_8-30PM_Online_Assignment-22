import z from "zod";
import { createPostSchema, updatePostSchema } from "./post.validation";

export type ICreatePostDto = z.infer<typeof createPostSchema.body>
export type IUpdatePostDto = z.infer<typeof updatePostSchema.body>
