// import { Types } from "mongoose";
// import { emailEnum } from "../../Common/enum/email.enum";
// import { redis_client } from "./redis.connect";

// export const revoked_key = ({ userId, jti }: { userId: Types.ObjectId, jti: string }) => {
//     return `revoke_token:${userId}:${jti}`;
// };

// export const get_key = ({ userId }: { userId: Types.ObjectId }) => {
//     return `revoke_token:${userId}`;
//  };

// export const otp_key = ({
//     email,
//     subject = emailEnum.confirmEmail
// }: {
//     email: string,
//     subject?: string
// }) => {
//     return `otp:${email}:${subject}`;
// };

// export const max_otp_key = ({ email }: { email: string }) => {
//     return `${otp_key({ email })}:max`;
// };

// export const blocked_otp_key = ({ email }: { email: string }) => {
//     return `${otp_key({ email })}:blocked`;
// };

// export const setValue = async ({key,value,ttl}:
// {
//     key: string,
//     value: string | object| any,
//     ttl?: number
// }) => {
//     try {

//         const data =
//             typeof value === "string"
//                 ? value
//                 : JSON.stringify(value);

//         return ttl
//             ? await redis_client.set(key, data, { EX: ttl })
//             : await redis_client.set(key, data);

//     } catch (error) {
//         console.log(error, "fail to set operation");
//     }
// };


// export const getValue = async (key: string) => {
//     try {
//         return await redis_client.get(key);
//     } catch (error) {
//         console.log(error, "fail to get operation");
//     }
// };

// export const deleteValue = async (key: string) => {
//     try {
//         return await redis_client.del(key);
//     } catch (error) {
//         console.log(error, "fail to delete operation");
//     }
// };

// export const ttl = async (key: string) => {
//     try {
//         return await redis_client.ttl(key);
//     } catch (error) {
//         console.log(error, "fail to get ttl");
//     }
// };

// export const exists = async (key: string) => {
//     try {
//         return await redis_client.exists(key);
//     } catch (error) {
//         console.log(error, "fail to check exists");
//     }
// };

// export const expire = async (
//     key: string,
//     seconds: number
// ) => {
//     try {
//         return await redis_client.expire(key, seconds);
//     } catch (error) {
//         console.log(error, "fail to set expire");
//     }
// };

// export const updateValue = async (
//     key: string,
//     value: any
// ) => {
//     try {

//         const data =
//             typeof value === "string"
//                 ? value
//                 : JSON.stringify(value);

//         return await redis_client.set(key, data);

//     } catch (error) {
//         console.log(error, "fail to update operation");
//     }
// };
// export const deleteKey = async (key: string) => {
//     try {
//         return await redis_client.del(key);
//     } catch (error) {
//         console.log(error, "fail to delete key");
//     }
// };
// export const keys = async (pattern: string = "*") => {
//     try {
//         return await redis_client.keys(pattern);
//     } catch (error) {
//         console.log(error, "fail to get keys");
//     }
// };
// export const incr = async (key: string) => {
//     try {
//         return await redis_client.incr(key);
//     } catch (error) {
//         console.log(error, "fail to increment");
//     }
// };