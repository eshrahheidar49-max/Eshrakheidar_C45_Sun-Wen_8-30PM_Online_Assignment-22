"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redis_client = void 0;
exports.connectRedis = connectRedis;
const redis_1 = require("redis");
exports.redis_client = (0, redis_1.createClient)({
    url: REDIS_URL
});
function connectRedis() {
    try {
        await exports.redis_client.connect();
        console.log("✅ Redis connected");
    }
    catch (err) {
        console.error("❌ Redis failed to connect:", err.message);
        process.exit(1);
    }
}
