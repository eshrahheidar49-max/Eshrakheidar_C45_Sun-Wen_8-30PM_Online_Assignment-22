import mongoose, { Types } from "mongoose";
import { genderEnum, providerEnum, roleEnum } from "../../Common/enum/user.enum";
import { Hash } from "../../Common/utils/securities/hash";

//عايزين نخلي الجيندر enum عندنا في الoop تايب   enum


export interface IUser {// ليه عملنا ال interface دا
    // شكل ال schema عندنا في الداتا بيز هيكون ازاي 
    // _id: Types.ObjectId, //ليه 
    firstName: string,
    lastName: string
    userName: string
    email: string
    password: string
    age: number
    address?: string
    gender?: genderEnum
    phone?: string
    confirmed?: boolean
    role?: roleEnum
    createdAt: Date
    updatedat: Date
    provider: string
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
        min: 18,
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
    role: {
        type: String,
        enum: roleEnum,

        trim: true,

    },
    confirmed: {
        type: Boolean
    },
    gender: {
        type: String,
        enum: genderEnum,
        default: genderEnum.male


    }

}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }

})
userSchema.virtual("userName")
    .get(function () {
        return this.firstName + " " + this.lastName;
    })
// .set(function (v: string) {
//     this.firstName = v.split(" ")[0] ||" ";
//     this.lastName = v.split(" ")[1]||" ";
// });


//بنعمل هنا لانه عبارة عن middleware بيطبق علي الداتا بيز
userSchema.post("validate", function () {// بيديها annoumuse function
    console.log("____________________postValidate____________");
    console.log(this);
})
userSchema.pre("validate", function () {// بيديها annoumuse function
    console.log("____________________prevalidate____________");
    //this.password= Hash({plain_text:this.password})
    console.log(this);
})
//احنا قولنا ان الهوك بتكون علي الميثود اللي احنا شغالين بيها (save,validate,update)
//ازاي بقا الvalidate شغالة مع اننا اصلا مشغليين await.user.save()
//



const userModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema)
export default userModel