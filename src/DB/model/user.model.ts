import mongoose from "mongoose";
import { genderEnum, providerEnum, roleEnum } from "../../Common/enum/user.enum";
import { Types } from "mongoose";

//عايزين نخلي الجيندر enum عندنا في الoop تايب   enum


export interface IUser {// ليه عملنا ال interface دا
    // شكل ال schema عندنا في الداتا بيز هيكون ازاي 
    _id: Types.ObjectId , //ليه 
    firstName: string,
    lastName: string
    userName?: string
    email: string
    password: string
    age: number
    address?: string
    gender?: genderEnum
    phone?: string
    confirmed?: boolean
    role?: roleEnum
    createdAt?: Date
    updatedat?: Date
    provider?: string
    deletedAt?: string
  friends?: Types.ObjectId[];
  profilePic?:string,
}
// schema هتكون genric من تايب ال IUser
const userSchema = new mongoose.Schema<IUser>({
    firstName: {
        type: String,
        required: true,
        trim: true,
        min: 3,
        max: 10

    },
    lastName: {
        type: String,
        required: true,
        trim: true,
        min: 3,
        max: 10

    },
    email: {
        type: String,
        required: true,
        trim: true,
    },
    password: {
        type: String,
        required: function () {
            return this.provider == providerEnum.google ? false : true;
        },
        trim: true,
        minlength: 6,

    },

    age: {
        type: Number,
        // required: function (): any {
        //     return this.provider == providerEnum.google ? false : true;
        // },

        trim: true,
        min: 20,
        max: 80

    },
    phone: {
        // required: function () {
        //     return this.provider == providerEnum.google ? false : true;
        // },
        type: String,

        trim: true,

    },
    address: {
        type: String,
        trim: true,


    },
    provider: {
        type: String,
        enum: providerEnum,
        default: providerEnum.system,
        required: true

    },
    role: {
        type: String,
        enum: roleEnum,
        trim: true,
        default:roleEnum.user

    },
    confirmed: {
        type: Boolean
    },
    gender: {
        type: String,
        enum: genderEnum,
        default: genderEnum.male


    },
    deletedAt: {
        type: Date,
        default: null  // null = مش محذوف
    },
    profilePic:String
    ,
    friends: [{
        type: Types.ObjectId, ref: "User"
    }],

}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },

})
userSchema.virtual("userName")
    .get(function () {
        return this.firstName + " " + this.lastName;
    })


// userSchema.pre("save", function (this: HydratedDocument<IUser> & { is_new: boolean }) {
//     console.log("_____________preHook1_______--");
//     this.is_new = this.isNew
//     if (this.isModified("password")) {
//         this.password = Hash({ plain_text: this.password })
//     }
//     console.log(this);
// });
// userSchema.post("save", async function () {
//     console.log("_____________postHook1_______--");
//     const that = this as HydratedDocument<IUser> & { is_new: boolean }
//     if (that.is_new) {
//         const otp = await generateOtp()
//         eventEmitter.emit(emailEnum.confirmEmail, async () => {
//             await sendEmail({
//                 to: this.email,
//                 subject: "Email confirmation",
//                 html: emailTemplate(otp)
//             })

//         })

//     }

//     console.log(this);

// });

// لو عايزة اخليها تشتغل علي ايه حاجة سواء updateOne او deleteOne او اي حاجة تانية 
// userSchema.pre(["deleteOne","updateOne","save"],{document:true,query:false}, function () {//updateOne مشتركة بين ال doc and query
//     // by default بتكون لل query
//     // علشان تكون لل doc {document:true}
//     console.log("_____________preHook1_______--");
//     console.log(this);
// });
// userSchema.pre("insertMany", function (doc) {
//     console.log("_____________preHook1 insertMany_______--");
//     console.log(this);
//     console.log(doc);
// });

// userSchema.post("insertMany", function (doc) {
//     console.log("_____________postHook1 insertMany_______--");
//     console.log(this);
//     console.log(doc);
// });
userSchema.pre("findOne", function () {
    console.log("_____________preHook1 findOne_______--");
    console.log(this.getQuery());// بتديني الحاجة اللي بfind بيها  { firstName: 'ahmed' }
    const { paranoid, ...rest } = this.getQuery()
    if (paranoid == false) {
        this.setQuery({ ...rest })
    } else {
        this.setQuery({ ...rest, deletedAt: null })
    }
});


const userModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema)
export default userModel