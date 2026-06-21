// import { createClient } from "redis";
// import { REDIS_URL } from "../../config/config.service";

// export const redis_client = createClient({
//   url: REDIS_URL as string
// });

// redis_client.on("error", (err) => {
//   console.error("Redis Error:", err);
// });

// export const connectRedis = async () => {
//   try {
//     await redis_client.connect();
//     console.log("✅ Redis connected");
//   } catch (err: any) {
//     console.error("❌ Redis failed to connect:", err.message);
//     process.exit(1);
//   }
// };