"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const user_enum_1 = require("../../Common/enum/user.enum");
const mongoose_2 = require("mongoose");
const userSchema = new mongoose_1.default.Schema({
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
            return this.provider == user_enum_1.providerEnum.google ? false : true;
        },
        trim: true,
        minlength: 6,
    },
    age: {
        type: Number,
        trim: true,
        min: 20,
        max: 80
    },
    phone: {
        type: String,
        trim: true,
    },
    address: {
        type: String,
        trim: true,
    },
    provider: {
        type: String,
        enum: user_enum_1.providerEnum,
        default: user_enum_1.providerEnum.system,
        required: true
    },
    role: {
        type: String,
        enum: user_enum_1.roleEnum,
        trim: true,
        default: user_enum_1.roleEnum.user
    },
    confirmed: {
        type: Boolean
    },
    gender: {
        type: String,
        enum: user_enum_1.genderEnum,
        default: user_enum_1.genderEnum.male
    },
    deletedAt: {
        type: Date,
        default: null
    },
    profilePic: String,
    friends: [{
            type: mongoose_2.Types.ObjectId, ref: "User"
        }],
}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
userSchema.virtual("userName")
    .get(function () {
    return this.firstName + " " + this.lastName;
});
userSchema.pre("findOne", function () {
    console.log("_____________preHook1 findOne_______--");
    console.log(this.getQuery());
    const { paranoid, ...rest } = this.getQuery();
    if (paranoid == false) {
        this.setQuery({ ...rest });
    }
    else {
        this.setQuery({ ...rest, deletedAt: null });
    }
});
const userModel = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
exports.default = userModel;
