"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.incr = exports.keys = exports.deleteKey = exports.updateValue = exports.expire = exports.exists = exports.ttl = exports.deleteValue = exports.getValue = exports.setValue = exports.blocked_otp_key = exports.max_otp_key = exports.otp_key = exports.get_key = exports.revoked_key = void 0;
const email_enum_1 = require("../../Common/enum/email.enum");
const redis_connect_1 = require("./redis.connect");
const revoked_key = ({ userId, jti }) => {
    return `revoke_token:${userId}:${jti}`;
};
exports.revoked_key = revoked_key;
const get_key = ({ userId }) => {
    return `revoke_token:${userId}`;
};
exports.get_key = get_key;
const otp_key = ({ email, subject = email_enum_1.emailEnum.confirmEmail }) => {
    return `otp:${email}:${subject}`;
};
exports.otp_key = otp_key;
const max_otp_key = ({ email }) => {
    return `${(0, exports.otp_key)({ email })}:max`;
};
exports.max_otp_key = max_otp_key;
const blocked_otp_key = ({ email }) => {
    return `${(0, exports.otp_key)({ email })}:blocked`;
};
exports.blocked_otp_key = blocked_otp_key;
const setValue = async ({ key, value, ttl }) => {
    try {
        const data = typeof value === "string"
            ? value
            : JSON.stringify(value);
        return ttl
            ? await redis_connect_1.redis_client.set(key, data, { EX: ttl })
            : await redis_connect_1.redis_client.set(key, data);
    }
    catch (error) {
        console.log(error, "fail to set operation");
    }
};
exports.setValue = setValue;
const getValue = async (key) => {
    try {
        return await redis_connect_1.redis_client.get(key);
    }
    catch (error) {
        console.log(error, "fail to get operation");
    }
};
exports.getValue = getValue;
const deleteValue = async (key) => {
    try {
        return await redis_connect_1.redis_client.del(key);
    }
    catch (error) {
        console.log(error, "fail to delete operation");
    }
};
exports.deleteValue = deleteValue;
const ttl = async (key) => {
    try {
        return await redis_connect_1.redis_client.ttl(key);
    }
    catch (error) {
        console.log(error, "fail to get ttl");
    }
};
exports.ttl = ttl;
const exists = async (key) => {
    try {
        return await redis_connect_1.redis_client.exists(key);
    }
    catch (error) {
        console.log(error, "fail to check exists");
    }
};
exports.exists = exists;
const expire = async (key, seconds) => {
    try {
        return await redis_connect_1.redis_client.expire(key, seconds);
    }
    catch (error) {
        console.log(error, "fail to set expire");
    }
};
exports.expire = expire;
const updateValue = async (key, value) => {
    try {
        const data = typeof value === "string"
            ? value
            : JSON.stringify(value);
        return await redis_connect_1.redis_client.set(key, data);
    }
    catch (error) {
        console.log(error, "fail to update operation");
    }
};
exports.updateValue = updateValue;
const deleteKey = async (key) => {
    try {
        return await redis_connect_1.redis_client.del(key);
    }
    catch (error) {
        console.log(error, "fail to delete key");
    }
};
exports.deleteKey = deleteKey;
const keys = async (pattern = "*") => {
    try {
        return await redis_connect_1.redis_client.keys(pattern);
    }
    catch (error) {
        console.log(error, "fail to get keys");
    }
};
exports.keys = keys;
const incr = async (key) => {
    try {
        return await redis_connect_1.redis_client.incr(key);
    }
    catch (error) {
        console.log(error, "fail to increment");
    }
};
exports.incr = incr;
