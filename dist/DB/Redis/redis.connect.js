"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = exports.redis_client = void 0;
const redis_1 = require("redis");
const config_service_1 = require("../../config/config.service");
exports.redis_client = (0, redis_1.createClient)({
    url: config_service_1.REDIS_URL
});
exports.redis_client.on("error", (err) => {
    console.error("Redis Error:", err);
});
const connectRedis = async () => {
    try {
        await exports.redis_client.connect();
        console.log("✅ Redis connected");
    }
    catch (err) {
        console.error("❌ Redis failed to connect:", err.message);
        process.exit(1);
    }
};
exports.connectRedis = connectRedis;
