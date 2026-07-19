"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const redis_1 = require("redis");
const config_service_1 = require("../../config/config.service");
const email_enum_1 = require("../../Common/enum/email.enum");
class RedisService {
    client;
    constructor() {
        this.client = (0, redis_1.createClient)({
            url: config_service_1.REDIS_URL
        });
        this.handleEvents();
    }
    async connect() {
        await this.client.connect();
        console.log("✅ Redis connected");
    }
    handleEvents() {
        this.client.on("error", (error) => {
            console.error("❌ Redis failed to connect:", error.message);
        });
    }
    revoked_key = ({ userId, jti }) => {
        return `revoke_token:${userId}:${jti}`;
    };
    get_key = ({ userId }) => {
        return `revoke_token:${userId}`;
    };
    otp_key = ({ email, subject = email_enum_1.emailEnum.confirmEmail }) => {
        return `otp:${email}:${subject}`;
    };
    max_otp_key = ({ email }) => {
        return `${this.otp_key({ email })}:max`;
    };
    blocked_otp_key = ({ email }) => {
        return `${this.otp_key({ email })}:blocked`;
    };
    setValue = async ({ key, value, ttl }) => {
        try {
            const data = typeof value === "string"
                ? value
                : JSON.stringify(value);
            return ttl
                ? await this.client.set(key, data, { EX: ttl })
                : await this.client.set(key, data);
        }
        catch (error) {
            console.log(error, "fail to set operation");
        }
    };
    getValue = async (key) => {
        try {
            return await this.client.get(key);
        }
        catch (error) {
            console.log(error, "fail to get operation");
        }
    };
    deleteValue = async (key) => {
        try {
            return await this.client.del(key);
        }
        catch (error) {
            console.log(error, "fail to delete operation");
        }
    };
    ttl = async (key) => {
        try {
            return await this.client.ttl(key);
        }
        catch (error) {
            console.log(error, "fail to get ttl");
        }
    };
    exists = async (key) => {
        try {
            return await this.client.exists(key);
        }
        catch (error) {
            console.log(error, "fail to check exists");
        }
    };
    expire = async (key, seconds) => {
        try {
            return await this.client.expire(key, seconds);
        }
        catch (error) {
            console.log(error, "fail to set expire");
        }
    };
    updateValue = async (key, value) => {
        try {
            const data = typeof value === "string"
                ? value
                : JSON.stringify(value);
            return await this.client.set(key, data);
        }
        catch (error) {
            console.log(error, "fail to update operation");
        }
    };
    deleteKey = async (key) => {
        try {
            return await this.client.del(key);
        }
        catch (error) {
            console.log(error, "fail to delete key");
        }
    };
    keys = async (pattern = "*") => {
        try {
            return await this.client.keys(pattern);
        }
        catch (error) {
            console.log(error, "fail to get keys");
        }
    };
    incr = async (key) => {
        try {
            return await this.client.incr(key);
        }
        catch (error) {
            console.log(error, "fail to increment");
        }
    };
    key(userId) {
        return `user:FCM :${userId}`;
    }
    async addFCM({ userId, FCMToken }) {
        return await this.client.sAdd(this.key(userId), FCMToken);
    }
    async removeFCM({ userId, FCMToken }) {
        return await this.client.sRem(this.key(userId), FCMToken);
    }
    async getFCMs(userId) {
        return await this.client.sMembers(this.key(userId));
    }
    async hasFCMs(userId) {
        return (await this.client.sCard(this.key(userId))) > 0;
    }
    async removeFCMUser(userId) {
        return await this.client.del(this.key(userId));
    }
    socketKey(userId) {
        return `user:FCM :${userId}`;
    }
    async addSocket({ userId, socketId }) {
        return await this.client.sAdd(this.socketKey(userId), socketId);
    }
    async removeSocket({ userId, socketId }) {
        return await this.client.sRem(this.socketKey(userId), socketId);
    }
    async getSocket(userId) {
        return await this.client.sMembers(this.socketKey(userId));
    }
    async hasSockets(userId) {
        return (await this.client.sCard(this.socketKey(userId))) > 0;
    }
    async removeSocketUser(userId) {
        return await this.client.del(this.socketKey(userId));
    }
}
exports.RedisService = RedisService;
exports.default = new RedisService();
