"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.forgetPasswordShema = exports.reSendOtpSchema = exports.confirmEmailSchema = exports.signUpSchema = exports.signInSchema = exports.getUserSchema = void 0;
const z = __importStar(require("zod"));
const user_enum_1 = require("../../Common/enum/user.enum");
exports.getUserSchema = z.strictObject({
    token: z.string()
});
exports.signInSchema = {
    body: z.strictObject({
        email: z.string().email("Invalid email"),
        password: z.string(),
        fcm: z.string()
    })
};
exports.signUpSchema = {
    body: z.strictObject({
        firstName: z.string().min(3, "firstName must be at least 3 characters"),
        lastName: z.string().min(3, "lastName must be at least 3 characters"),
        gender: z.enum(user_enum_1.genderEnum).optional().default(user_enum_1.genderEnum.male),
        phone: z.string(),
        age: z.number().min(15),
        confirmPassword: z.string(),
        address: z.string().optional().default(" "),
        email: z.string().email("Invalid email"),
        password: z.string()
    }).superRefine((data, ctx) => {
        console.log(ctx);
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: "custom",
                path: ["confirmPassword"],
                message: "password do not match"
            });
        }
        if (data.age > 80) {
            ctx.addIssue({
                code: "custom",
                path: ["age"],
                message: "age must be less than 80"
            });
        }
    }),
    query: z.object({})
};
exports.confirmEmailSchema = {
    body: z.strictObject({
        email: z.string().email("Invalid email"),
        code: z.string()
    })
};
exports.reSendOtpSchema = {
    body: z.strictObject({
        email: z.string().email("Invalid email")
    })
};
exports.forgetPasswordShema = {
    body: z.strictObject({
        email: z.string().email("Invalid email")
    })
};
exports.resetPasswordSchema = {
    body: exports.confirmEmailSchema.body.safeExtend({
        password: z.string()
    })
};
