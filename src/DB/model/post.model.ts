
import mongoose, { Types } from "mongoose";
import { Allow_Comment_Enum, AvailabilityEnum } from "../../Common/enum/post.enum";

// interfaces/post.interface.ts (أو مكان تعريف IPost عندك)

export interface IAttachment {
  url: string
  publicId: string
}

export interface IPost {
    content?: string,
    attachments?: IAttachment[] ,
    createdBy: Types.ObjectId,
    tages?: Types.ObjectId[],
    likes?: Types.ObjectId[],
    allowComments?: Allow_Comment_Enum,
    availability?: AvailabilityEnum,
    folderId: string, // لاننا هنرفع attachments للبوستات دي وانا عايز يكون كل بوست يكون ليه الفولدر بتاعة علشان لما امسح البوست امسح معاه الفولدرز علطول

}

const postSchema = new mongoose.Schema<IPost>({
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
    allowComments: {
        type: String,
        enum: Allow_Comment_Enum,
        default: Allow_Comment_Enum.allow
    },
    availability: {
        type: String,
        enum: AvailabilityEnum,
        default: AvailabilityEnum.public
    },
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
postSchema.virtual("comments", {
    ref: "Comment", //=> هيشير علي الcommentModel
    localField: "_id",//=>الفيلد اللي في البوست سكيما هيساوي الفيلد اللي في الكومنت سكيما
    foreignField: "postId",
    
})



// postSchema.pre("findOne", function () {
//     console.log("_____________preHook1 findOne_______--");
//     console.log(this.getQuery());// بتديني الحاجة اللي بfind بيها  { firstName: 'ahmed' }
//     const { paranoid, ...rest } = this.getQuery()
//     if (paranoid == false) {
//         this.setQuery({ ...rest })
//     } else {
//         this.setQuery({ ...rest, deletedAt: null })
//     }
// });


const postModel = mongoose.models.Post || mongoose.model<IPost>("Post", postSchema)
export default postModel