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
const email_events_1 = require("../../Common/utils/email/email.events");
const email_enum_1 = require("../../Common/enum/email.enum");
const user_enum_1 = require("../../Common/enum/user.enum");
const response_success_1 = require("../../Common/utils/response.success");
const redise_service_1 = __importDefault(require("../../Common/service/redise.service"));
const config_service_1 = require("../../config/config.service");
const node_crypto_1 = require("node:crypto");
const token_service_1 = __importDefault(require("../../Common/utils/securities/token.service"));
const google_auth_library_1 = require("google-auth-library");
const notification_service_1 = __importDefault(require("../../Common/service/notification.service"));
const upload_service_1 = require("../../Common/service/upload.service");
const users = [
    { id: 1, name: "eshrak", age: 15, gender: "male" },
    { id: 2, name: "ahmed", age: 25, gender: "male" },
    { id: 3, name: "mary", age: 15, gender: "male" },
];
class AuthService {
    _userRepo = new user_repository_1.default();
    _redisService = redise_service_1.default;
    _tokenService = token_service_1.default;
    _notiService = notification_service_1.default;
    constructor() {
    }
    signUp = async (req, res, next) => {
        const { firstName, lastName, age, gender, address, phone, email, password } = req.body;
        if (await this._userRepo.findOne({ filter: { email } })) {
            throw new global_error_handller_1.AppError("This user is already exist");
        }
        const otp = await (0, send_email_1.generateOtp)();
        email_events_1.eventEmitter.emit(email_enum_1.emailEnum.confirmEmail, async () => {
            await (0, send_email_1.sendEmail)({
                to: email,
                subject: "Email confirmation",
                html: (0, email_template_1.emailTemplate)(otp)
            });
            await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject: email_enum_1.emailEnum.confirmEmail }), value: (0, hash_1.Hash)({ plain_text: `${otp}` }), ttl: 60 * 30 });
            await this._redisService.setValue({ key: this._redisService.max_otp_key({ email }), value: 1, ttl: 60 * 30 });
        });
        const user = await this._userRepo.create({
            firstName,
            lastName,
            email,
            password: (0, hash_1.Hash)({ plain_text: password }),
            age,
            gender,
            address,
            phone: phone ? (0, encrypt_1.encrypt)(phone) : null,
        });
        res.status(200).json({ message: "user signup successfully", data: user });
    };
    confirmEmail = async (req, res, next) => {
        const { code, email } = req.body;
        const otpValue = await this._redisService.getValue(this._redisService.otp_key({ email }));
        if (!otpValue) {
            throw new global_error_handller_1.AppError("otp expired");
        }
        if (!(0, hash_1.compare)({
            plain_text: code,
            cipher_text: otpValue
        })) {
            throw new global_error_handller_1.AppError("invalid otp");
        }
        const user = await this._userRepo.findOneAndUpdate({
            filter: {
                email,
                confirmed: { $exists: false },
                provider: user_enum_1.providerEnum.system
            },
            update: {
                confirmed: true
            }
        });
        if (!user) {
            throw new global_error_handller_1.AppError("user not exist or already confirmed");
        }
        await this._redisService.deleteValue(this._redisService.otp_key({ email }));
        return (0, response_success_1.responseSuccess)({
            res,
            message: "email confirmed successfully"
        });
    };
    logIn = async (req, res, next) => {
        try {
            const { email, password, } = req.body;
            const user = await this._userRepo.findOne({
                filter: {
                    email,
                    provider: user_enum_1.providerEnum.system,
                    confirmed: true
                },
            });
            console.log("Found user:", user);
            if (!user)
                return next(new global_error_handller_1.AppError("Invalid credentials", 400));
            const match = (0, hash_1.compare)({
                plain_text: password,
                cipher_text: user.password,
            });
            if (!match)
                return next(new Error("Wrong password", { cause: 400 }));
            const uuid = (0, node_crypto_1.randomUUID)();
            const access_token = this._tokenService.GenerateToken({
                payload: { id: user._id, email: user.email },
                secret_key: user?.role == user_enum_1.roleEnum.user ? config_service_1.ACCESS_SECRETE_KEY_USER : config_service_1.ACCESS_SECRETE_KEY_ADMIN,
                options: {
                    expiresIn: "1day",
                    jwtid: uuid
                },
            });
            const refresh_token = this._tokenService.GenerateToken({
                payload: { id: user._id, email: user.email },
                secret_key: user?.role == user_enum_1.roleEnum.user ? config_service_1.REFRESH_SECRETE_KEY_USER : config_service_1.REFRESH_SECRETE_KEY_ADMIN,
                options: {
                    expiresIn: "1y",
                    jwtid: uuid
                },
            });
            (0, response_success_1.responseSuccess)({ res, data: { access_token, refresh_token }, message: "user signIn successfully" });
        }
        catch (err) {
            console.log("❌ LOGIN ERROR:", err);
            next(err);
        }
    };
    getProfile = async (req, res, next) => {
        try {
            (0, response_success_1.responseSuccess)({ res, data: req.user });
        }
        catch (err) {
            next(err);
        }
    };
    reSendOtp = async (req, res, next) => {
        const { email } = req.body;
        const user = await this._userRepo.findOne({
            filter: { email }
        });
        if (!user) {
            throw new global_error_handller_1.AppError("this user is not exist");
        }
        await this.sendEmailOtp({ email, subject: email_enum_1.emailEnum.confirmEmail });
        (0, response_success_1.responseSuccess)({ res, });
    };
    sendEmailOtp = async ({ email, subject }) => {
        const isBlocked = await this._redisService.ttl(this._redisService.blocked_otp_key({ email }));
        if (isBlocked > 0) {
            throw new Error(`you blocked please try again after ${isBlocked} seconds`);
        }
        const ttlOtp = await this._redisService.ttl(this._redisService.otp_key({ email, subject }));
        if (ttlOtp > 0) {
            throw new Error(`you already have otp not expired yet please try again after ${ttlOtp} seconds`);
        }
        const trials = Number((await this._redisService.getValue(this._redisService.max_otp_key({ email }))) ?? 0);
        if (trials >= 3) {
            await this._redisService.setValue({
                key: this._redisService.blocked_otp_key({ email }),
                value: 1,
                ttl: 15 * 60
            });
            throw new Error("you exceed maximum number of trials");
        }
        const otp = await (0, send_email_1.generateOtp)();
        email_events_1.eventEmitter.emit(email_enum_1.emailEnum.confirmEmail, async () => {
            await (0, send_email_1.sendEmail)({
                to: email,
                subject: "hello from socialmedia app",
                html: (0, email_template_1.emailTemplate)(otp)
            });
        });
        await this._redisService.setValue({
            key: this._redisService.otp_key({ email, subject }),
            value: (0, hash_1.Hash)({ plain_text: `${otp}` }),
            ttl: 60 * 2
        });
        await this._redisService.incr(this._redisService.max_otp_key({ email }));
    };
    forgetPassword = async (req, res, next) => {
        const { email } = req.body;
        const user = await this._userRepo.findOne({
            filter: {
                email,
                confirmed: { $exists: true },
                provider: user_enum_1.providerEnum.system
            }
        });
        if (!user) {
            throw new global_error_handller_1.AppError("user not exist or already deleted");
        }
        await this.sendEmailOtp({
            email,
            subject: email_enum_1.emailEnum.forgetPassword
        });
        (0, response_success_1.responseSuccess)({ res });
    };
    resetPassword = async (req, res, next) => {
        const { email, code, password } = req.body;
        const otpValue = await this._redisService.getValue(this._redisService.otp_key({
            email,
            subject: email_enum_1.emailEnum.forgetPassword
        }));
        if (!otpValue) {
            throw new global_error_handller_1.AppError("otp expire");
        }
        const isMatch = await (0, hash_1.compare)({
            plain_text: code,
            cipher_text: otpValue
        });
        if (!isMatch) {
            throw new global_error_handller_1.AppError("invalid otp");
        }
        const user = await this._userRepo.findOneAndUpdate({
            filter: {
                email,
                confirmed: true,
                provider: user_enum_1.providerEnum.system
            },
            update: {
                password: await (0, hash_1.Hash)({
                    plain_text: password
                }),
                changeCredentialTime: new Date()
            },
        });
        if (!user) {
            throw new global_error_handller_1.AppError("user not found");
        }
        await this._redisService.deleteValue(this._redisService.otp_key({
            email,
            subject: email_enum_1.emailEnum.forgetPassword
        }));
        (0, response_success_1.responseSuccess)({ res });
    };
    signUpWithGmail = async (req, res, next) => {
        try {
            const { idToken } = req.body;
            const client = new google_auth_library_1.OAuth2Client();
            const ticket = await client.verifyIdToken({
                idToken,
                audience: config_service_1.CLIENT_ID
            });
            const payload = ticket.getPayload();
            const { email, email_verified, name, picture } = payload;
            let user = await this._userRepo.findOne({
                filter: {
                    email: email
                }
            });
            if (user && user.provider === user_enum_1.providerEnum.system) {
                return next(new Error("You signed up with system, please login normally", {
                    cause: 400,
                }));
            }
            if (!user) {
                user = await this._userRepo.create({
                    email: email,
                    confirmed: email_verified,
                    userName: name,
                    provider: user_enum_1.providerEnum.google,
                });
            }
            const access_token = this._tokenService.GenerateToken({
                payload: {
                    id: user?._id,
                    email: user?.email
                },
                secret_key: user?.role == user_enum_1.roleEnum.user ? config_service_1.ACCESS_SECRETE_KEY_USER : config_service_1.ACCESS_SECRETE_KEY_ADMIN,
                options: { expiresIn: "1day" },
            });
            (0, response_success_1.responseSuccess)({ res, data: { access_token } });
        }
        catch (err) {
            console.log("❌ GOOGLE LOGIN ERROR:", err);
            next(err);
        }
    };
    updateProfilePic = async (req, res, next) => {
        const file = req.file;
        if (!file) {
            throw new global_error_handller_1.AppError("no file uploaded");
        }
        const result = await (0, upload_service_1.uploadToCloudinary)(file.buffer, `users/${req.user?._id}/profile`);
        if (req.user?.profilePic) {
            await (0, upload_service_1.deleteMultipleFromCloudinary)([req.user.profilePic]);
        }
        const user = await this._userRepo.findOneAndUpdate({
            filter: { _id: req.user?._id },
            update: { profilePic: result.public_id }
        });
        (0, response_success_1.responseSuccess)({ res, data: user });
    };
    getUsers = async () => {
        return await this._userRepo.find({
            filter: {}
        });
    };
    getUser = async (userId) => {
        return await this._userRepo.findOne({
            filter: { _id: userId }
        });
    };
}
exports.default = new AuthService;
