//هنا هنحدد مين يقدر يتفاعل مع البوست بتاعي او يكومنت او حتي يشوفه
import { Request } from "express";
import { AvailabilityEnum } from "../enum/post.enum";

export const availabilityPost = (req: Request) => {
    return {
        $or: [
            { availability: AvailabilityEnum.public },
            { availability: AvailabilityEnum.only_me, createdBy: req.user?._id },
            {
                availability: AvailabilityEnum.friends,
                createdBy: { $in: [...(req.user?.friends || []), req.user?._id] }
            },
            { tages: { $in: [req.user?._id] } }

        ]
    }
}