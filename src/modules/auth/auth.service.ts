
import type { Request, Response, NextFunction } from "express"
import { IUser } from "../../DB/model/user.model";
import { HydratedDocument, Types } from "mongoose";
import { forgetPasswordDto, IconfirmDto, IResendOtpDto, IsignInDto, IsignUpDto, resetPasswordDto } from "./auth.Dto";
import userRepository from "../../DB/repositories/user.repository";
import { encrypt } from "../../Common/utils/securities/encrypt";
import { compare, Hash } from "../../Common/utils/securities/hash";
import { generateOtp, sendEmail } from "../../Common/utils/email/send.email";
import { emailTemplate } from "../../Common/utils/email/email.template";
import { AppError } from "../../Common/utils/global-error-handller";
import { eventEmitter } from "../../Common/utils/email/email.events";
import { emailEnum } from "../../Common/enum/email.enum";
import { providerEnum, roleEnum } from "../../Common/enum/user.enum";
import { responseSuccess } from "../../Common/utils/response.success";
import RedisService from "../../Common/service/redise.service";
import { ACCESS_SECRETE_KEY_ADMIN, ACCESS_SECRETE_KEY_USER, CLIENT_ID, REFRESH_SECRETE_KEY_ADMIN, REFRESH_SECRETE_KEY_USER } from "../../config/config.service";
import { randomUUID } from "node:crypto";
import TokenService from "../../Common/utils/securities/token.service";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import notificationService from "../../Common/service/notification.service";
import { deleteMultipleFromCloudinary, uploadToCloudinary } from "../../Common/service/upload.service";

const users = [
    { id: 1, name: "eshrak", age: 15, gender: "male" },
    { id: 2, name: "ahmed", age: 25, gender: "male" },

    { id: 3, name: "mary", age: 15, gender: "male" },

]

class AuthService {
    private readonly _userRepo = new userRepository()
    private readonly _redisService = RedisService
    private readonly _tokenService = TokenService
    private readonly _notiService = notificationService



    constructor() {

    }
    signUp = async (req: Request, res: Response, next: NextFunction) => {
        const { firstName, lastName, age, gender, address, phone, email, password }: IsignUpDto = req.body
        if (await this._userRepo.findOne({ filter: { email } })) {
            throw new AppError("This user is already exist")
        }
        const otp = await generateOtp()
        eventEmitter.emit(emailEnum.confirmEmail, async () => {
            await sendEmail({
                to: email,
                subject: "Email confirmation",
                html: emailTemplate(otp)
            })
            await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject: emailEnum.confirmEmail }), value: Hash({ plain_text: `${otp}` }), ttl: 60 * 30 })
            await this._redisService.setValue({ key: this._redisService.max_otp_key({ email }), value: 1, ttl: 60 * 30 })
        })


        const user: HydratedDocument<IUser> = await this._userRepo.create({
            firstName,
            lastName,
            email,
            password: Hash({ plain_text: password }),
            age,
            gender,
            address,
            phone: phone ? encrypt(phone) : null,// لو فيه phone اعمله تشفير
        });

        res.status(200).json({ message: "user signup successfully", data: user })
    }
    confirmEmail = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        const { code, email }: IconfirmDto = req.body;

        const otpValue = await this._redisService.getValue(
            this._redisService.otp_key({ email })
        );

        if (!otpValue) {
            throw new AppError("otp expired");
        }

        if (
            !compare({
                plain_text: code,
                cipher_text: otpValue
            })
        ) {
            throw new AppError("invalid otp");
        }

        const user = await this._userRepo.findOneAndUpdate({
            filter: {
                email,
                confirmed: { $exists: false },
                provider: providerEnum.system
            },
            update: {
                confirmed: true
            }
        });

        if (!user) {
            throw new AppError(
                "user not exist or already confirmed"
            );
        }

        await this._redisService.deleteValue(
            this._redisService.otp_key({ email })
        );

        return responseSuccess({
            res,
            message: "email confirmed successfully"
        });
    };

    logIn = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, password,
                //  fcm 
            }: IsignInDto = req.body;

            const user = await this._userRepo.findOne({
                filter: {
                    email,
                    provider: providerEnum.system,
                    confirmed: true //{ $exists: true }
                },
            });
            console.log("Found user:", user);

            if (!user) return next(new AppError("Invalid credentials", 400));

            const match = compare({
                plain_text: password,
                cipher_text: user.password,
            });

            if (!match) return next(new Error("Wrong password", { cause: 400 }));
            const uuid = randomUUID()
            const access_token = this._tokenService.GenerateToken({
                payload: { id: user._id, email: user.email },
                secret_key: user?.role == roleEnum.user ? ACCESS_SECRETE_KEY_USER : ACCESS_SECRETE_KEY_ADMIN,
                options: {
                    expiresIn: "1day",
                    jwtid: uuid
                },
            });

            const refresh_token = this._tokenService.GenerateToken({
                payload: { id: user._id, email: user.email },
                secret_key: user?.role == roleEnum.user ? REFRESH_SECRETE_KEY_USER : REFRESH_SECRETE_KEY_ADMIN,
                options: {
                    expiresIn: "1y",
                    jwtid: uuid
                },
            });
            // if (fcm) {
            //     await this._redisService.addFCM({ userId: user._id, FCMToken: fcm })
            //     const tokens = await this._redisService.getFCMs(user._id) as any
            //     await this._notiService.sendNotifications({
            //         tokens,
            //         data: {
            //             title: "hiiiiiiii",
            //             body: "Helooooooo"

            //         }
            //   })
            //   }


            responseSuccess({ res, data: { access_token, refresh_token }, message: "user signIn successfully" });
        } catch (err) {
            console.log("❌ LOGIN ERROR:", err);
            next(err);
        }
    };
    getProfile = async (req: Request, res: Response, next: NextFunction) => {
        try {
            //عملنا هنا IRequest علشان ال Request مفيهوش user
            responseSuccess({ res, data: req.user });
        } catch (err) {
            next(err);
        }
    };
    reSendOtp = async (req: Request, res: Response, next: NextFunction) => {
        const { email }: IResendOtpDto = req.body
        const user = await this._userRepo.findOne({
            filter: { email }
        })
        if (!user) {
            throw new AppError("this user is not exist")

        }
        await this.sendEmailOtp({ email, subject: emailEnum.confirmEmail })
        responseSuccess({ res, })




    }
    sendEmailOtp = async ({ email, subject }: { email: string, subject: string }) => {

        const isBlocked = await this._redisService.ttl(this._redisService.blocked_otp_key({ email }))

        if (isBlocked! > 0) {
            throw new Error(
                `you blocked please try again after ${isBlocked} seconds`
            )
        }

        const ttlOtp = await this._redisService.ttl(this._redisService.otp_key({ email, subject }))

        if (ttlOtp! > 0) {
            throw new Error(
                `you already have otp not expired yet please try again after ${ttlOtp} seconds`
            )
        }
        const trials = Number(
            (await this._redisService.getValue(
                this._redisService.max_otp_key({ email })
            )) ?? 0
        );
        if (trials >= 3) {

            await this._redisService.setValue({
                key: this._redisService.blocked_otp_key({ email }),
                value: 1,
                ttl: 15 * 60
            })

            throw new Error(
                "you exceed maximum number of trials"
            )
        }

        const otp = await generateOtp()

        eventEmitter.emit(emailEnum.confirmEmail, async () => {

            await sendEmail({
                to: email,
                subject: "hello from socialmedia app",
                html: emailTemplate(otp)
            })

        })

        await this._redisService.setValue({
            key: this._redisService.otp_key({ email, subject }),
            value: Hash({ plain_text: `${otp}` }),
            ttl: 60 * 2
        })

        await this._redisService.incr(this._redisService.max_otp_key({ email }))
    }
    forgetPassword = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        const { email }: forgetPasswordDto = req.body;

        const user = await this._userRepo.findOne({
            filter: {
                email,
                confirmed: { $exists: true },
                provider: providerEnum.system
            }
        });

        if (!user) {
            throw new AppError(
                "user not exist or already deleted"
            );
        }

        await this.sendEmailOtp({
            email,
            subject: emailEnum.forgetPassword
        });

        responseSuccess({ res });
    };
    resetPassword = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        const {
            email,
            code,
            password
        }: resetPasswordDto = req.body;

        const otpValue = await this._redisService.getValue(
            this._redisService.otp_key({
                email,
                subject: emailEnum.forgetPassword
            })
        );

        if (!otpValue) {
            throw new AppError("otp expire");
        }

        const isMatch = await compare({
            plain_text: code,
            cipher_text: otpValue
        });

        if (!isMatch) {
            throw new AppError("invalid otp");
        }

        const user = await this._userRepo.findOneAndUpdate({
            filter: {
                email,
                confirmed: true,
                provider: providerEnum.system
            },
            update: {

                password: await Hash({
                    plain_text: password
                }),
                changeCredentialTime: new Date()
            },

        })



        if (!user) {
            throw new AppError("user not found");
        }

        await this._redisService.deleteValue(
            this._redisService.otp_key({
                email,
                subject: emailEnum.forgetPassword
            })
        );

        responseSuccess({ res });
    };
    signUpWithGmail = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { idToken } = req.body;
            const client = new OAuth2Client();

            const ticket = await client.verifyIdToken({
                idToken,
                audience: CLIENT_ID
                //    "906908698604-spulv6urv60qdg08if275djs0ghnafhv.apps.googleusercontent.com",
            });

            const payload = ticket.getPayload();
            const { email, email_verified, name, picture } = payload as TokenPayload;

            let user = await this._userRepo.findOne({
                filter: {
                    email: email!
                }
            });


            // ✅ لو موجود بالـ system مش هيقدر يدخل بـ google
            if (user && user.provider === providerEnum.system) {
                return next(
                    new Error("You signed up with system, please login normally", {
                        cause: 400,
                    }),
                );
            }

            // ✅ لو مش موجود نعمله signUp
            if (!user) {
                user = await this._userRepo.create({

                    email: email,
                    confirmed: email_verified,
                    userName: name,
                    provider: providerEnum.google,

                }) as any;
            }

            const access_token = this._tokenService.GenerateToken({
                payload: {
                    id: user?._id,
                    email: user?.email
                },
                secret_key: user?.role == roleEnum.user ? ACCESS_SECRETE_KEY_USER : ACCESS_SECRETE_KEY_ADMIN,
                options: { expiresIn: "1day" },
            });

            responseSuccess({ res, data: { access_token } });
        } catch (err) {
            console.log("❌ GOOGLE LOGIN ERROR:", err);
            next(err);
        }
    };
    updateProfilePic = async (req: Request, res: Response, next: NextFunction) => {
        const file = req.file as Express.Multer.File
        if (!file) {
            throw new AppError("no file uploaded")
        }

        const result = await uploadToCloudinary(file.buffer, `users/${req.user?._id}/profile`)

        // نمسح الصورة القديمة لو موجودة
        if (req.user?.profilePic) {
            await deleteMultipleFromCloudinary([req.user.profilePic])
        }

        // بنخزن الـ public_id بس، عشان يتوافق مع endpoint الـ /upload/*path
        const user = await this._userRepo.findOneAndUpdate({
            filter: { _id: req.user?._id },
            update: { profilePic: result.public_id }
        })

        responseSuccess({ res, data: user })
    }

    //++++++++++++++++++++++++++++++++++GrphQl++++++++++++++++++++

    getUsers = async () => {
        return await this._userRepo.find({
            filter: {}
        })
    }
    getUser = async (userId: Types.ObjectId) => {
        return await this._userRepo.findOne({
            filter: { _id: userId }
        })
    }

}

export default new AuthService 