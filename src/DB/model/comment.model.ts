import mongoose, { Types } from "mongoose";
import { Allow_Comment_Enum, AvailabilityEnum, On_Model_Enum } from "../../Common/enum/post.enum";



export interface IComment {
    content?: string,
    attachments?: string[],
    createdBy: Types.ObjectId,
    tages?: Types.ObjectId[],
    likes?: Types.ObjectId[],
    folderId: string,
    refId: Types.ObjectId,
    onModel: On_Model_Enum,//=> علشان اعمل reply on comment
}

const commentSchema = new mongoose.Schema<IComment>({
    content: {
        type: String,
        min: 1,
        required: function (this) {
            return !this.attachments?.length // يعني ملهاش length
        }
    },
    attachments: [{
        type: String,
        required: function (this) {
            return this.content?.length
        }
    }],
    createdBy: {
        type: Types.ObjectId,
        required: true,
        ref: "User"
    },
    tages: [{
        type: Types.ObjectId,
        ref: "User"
    }],
    likes: [{
        type: [Types.ObjectId],
        ref: "User"
    }],
    refId: {
        type: Types.ObjectId,
        required: true,
        refPath: "onModel"
    },// commentId or postId
    onModel: {
        type: String,
        enum: On_Model_Enum,
        required: true,

    },//post or model

   

    folderId: String,

}
    , {
        timestamps: true,
        strict: true,
        strictQuery: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },

    }

)
commentSchema.virtual("replies", {
    ref: "Comment",
    localField: "_id",
    foreignField: "commentId",
    // justOne: false   لو عندك اكتر من ريبلاي بيعرض اول واحد بس
})


// commentSchema.pre("findOne", function () {
//     console.log("_____________preHook1 findOne_______--");
//     console.log(this.getQuery());// بتديني الحاجة اللي بfind بيها  { firstName: 'ahmed' }
//     const { paranoid, ...rest } = this.getQuery()
//     if (paranoid == false) {
//         this.setQuery({ ...rest })
//     } else {
//         this.setQuery({ ...rest, deletedAt: null })
//     }
// });


const commentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema)
export default commentModel