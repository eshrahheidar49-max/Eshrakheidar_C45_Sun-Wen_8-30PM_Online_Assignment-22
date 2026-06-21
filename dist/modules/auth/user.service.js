"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = __importDefault(require("../../DB/repositories/user.repository"));
const encrypt_1 = require("../../Common/utils/securities/encrypt");
const hash_1 = require("../../Common/utils/securities/hash");
const send_email_1 = require("../../Common/utils/email/send.email");
const email_template_1 = require("../../Common/utils/email/email.template");
const global_error_handller_1 = require("../../Common/utils/global-error-handller");
class UserService {
    _userModel = new user_repository_1.default();
    constructor() {
    }
    signUp = async (req, res, next) => {
        const { userName, age, gender, address, phone, email, password } = req.body;
        const emailExist = await this._userModel.findOne({ filter: { email } });
        if (emailExist) {
            throw new global_error_handller_1.AppError("This user is already exist");
        }
        const user = await this._userModel.create({
            userName,
            email,
            password: (0, hash_1.Hash)({ plain_text: password }),
            age,
            gender,
            address,
            phone: phone ? (0, encrypt_1.encrypt)(phone) : null,
        });
        const otp = await (0, send_email_1.generateOtp)();
        await (0, send_email_1.sendEmail)({ to: email, subject: "Email confirmation", html: (0, email_template_1.emailTemplate)(otp) });
        res.status(200).json({ message: "user signup successfully", data: user });
    };
    signIn = async (req, res, next) => {
        res.status(200).json({ message: "user signIn successfully" });
    };
}
exports.default = new UserService;
