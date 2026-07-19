import { createClient, RedisClientType } from "redis";
import { REDIS_URL } from "../../config/config.service";
import { Types } from "mongoose";
import { emailEnum } from "../../Common/enum/email.enum";


export class RedisService {
    private readonly client: RedisClientType
    constructor() {
        this.client = createClient({
            url: REDIS_URL!
        });
        this.handleEvents()

    }
    async connect() {
        await this.client.connect()
        console.log("✅ Redis connected");

    }
    handleEvents() {
        this.client.on("error", (error) => {
            console.error("❌ Redis failed to connect:", error.message);


        })
    }

    revoked_key = ({ userId, jti }: { userId: Types.ObjectId, jti: string }) => {
        return `revoke_token:${userId}:${jti}`;
    };

    get_key = ({ userId }: { userId: Types.ObjectId }) => {
        return `revoke_token:${userId}`;
    };

    otp_key = ({
        email,
        subject = emailEnum.confirmEmail
    }: {
        email: string,
        subject?: string
    }) => {
        return `otp:${email}:${subject}`;
    };

    max_otp_key = ({ email }: { email: string }) => {
        return `${this.otp_key({ email })}:max`;
    };

    blocked_otp_key = ({ email }: { email: string }) => {
        return `${this.otp_key({ email })}:blocked`;
    };

    setValue = async ({ key, value, ttl }:
        {
            key: string,
            value: string | object | any,
            ttl?: number
        }) => {
        try {

            const data =
                typeof value === "string"
                    ? value
                    : JSON.stringify(value);

            return ttl
                ? await this.client.set(key, data, { EX: ttl })
                : await this.client.set(key, data);

        } catch (error) {
            console.log(error, "fail to set operation");
        }
    };


    getValue = async (key: string) => {
        try {
            return await this.client.get(key);
        } catch (error) {
            console.log(error, "fail to get operation");
        }
    };

    deleteValue = async (key: string) => {
        try {
            return await this.client.del(key);
        } catch (error) {
            console.log(error, "fail to delete operation");
        }
    };

    ttl = async (key: string) => {
        try {
            return await this.client.ttl(key);
        } catch (error) {
            console.log(error, "fail to get ttl");
        }
    };

    exists = async (key: string) => {
        try {
            return await this.client.exists(key);
        } catch (error) {
            console.log(error, "fail to check exists");
        }
    };

    expire = async (
        key: string,
        seconds: number
    ) => {
        try {
            return await this.client.expire(key, seconds);
        } catch (error) {
            console.log(error, "fail to set expire");
        }
    };

    updateValue = async (
        key: string,
        value: any
    ) => {
        try {

            const data =
                typeof value === "string"
                    ? value
                    : JSON.stringify(value);

            return await this.client.set(key, data);

        } catch (error) {
            console.log(error, "fail to update operation");
        }
    };
    deleteKey = async (key: string) => {
        try {
            return await this.client.del(key);
        } catch (error) {
            console.log(error, "fail to delete key");
        }
    };
    keys = async (pattern: string = "*") => {
        try {
            return await this.client.keys(pattern);
        } catch (error) {
            console.log(error, "fail to get keys");
        }
    };
    incr = async (key: string) => {
        try {
            return await this.client.incr(key);
        } catch (error) {
            console.log(error, "fail to increment");
        }
    };
    key(userId: Types.ObjectId | string) {
        return `user:FCM :${userId}`
    }

    async addFCM({ userId, FCMToken }: { userId: Types.ObjectId | string, FCMToken: string }) {
        return await this.client.sAdd(this.key(userId), FCMToken);
    }

    async removeFCM({ userId, FCMToken }: { userId: Types.ObjectId | string, FCMToken: string }) {
        return await this.client.sRem(this.key(userId), FCMToken);
    }

    async getFCMs(userId: Types.ObjectId | string) {
        return await this.client.sMembers(this.key(userId));
    }

    async hasFCMs(userId: Types.ObjectId | string) {
        return (await this.client.sCard(this.key(userId))) > 0;
    }

    async removeFCMUser(userId: Types.ObjectId | string) {
        return await this.client.del(this.key(userId));
    }
    socketKey(userId: Types.ObjectId | string) {
        return `user:FCM :${userId}`
    }

    async addSocket({ userId, socketId }: { userId: Types.ObjectId | string, socketId: string }) {
        return await this.client.sAdd(this.socketKey(userId), socketId);
    }

    async removeSocket({ userId, socketId }: { userId: Types.ObjectId | string, socketId: string }) {
        return await this.client.sRem(this.socketKey(userId), socketId);
    }

    async getSocket(userId: Types.ObjectId | string) {
        return await this.client.sMembers(this.socketKey(userId));
    }

    async hasSockets(userId: Types.ObjectId | string) {
        return (await this.client.sCard(this.socketKey(userId))) > 0;
    }

    async removeSocketUser(userId: Types.ObjectId | string) {
        return await this.client.del(this.socketKey(userId));
    }
}
export default new RedisService()












































