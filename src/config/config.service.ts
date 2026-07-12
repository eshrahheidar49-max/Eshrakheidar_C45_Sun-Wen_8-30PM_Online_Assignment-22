//اولا لازم نعم ال فولد ال config جوا ال src علشان يتعمله compile


import { resolve } from "path"

import { config } from "dotenv";

const env = process.env.NODE_ENV || "dev"

config({ path: resolve(__dirname, `../../.env.${env}`) })
export const PORT = process.env.PORT

export const MONGO_URL: string = process.env.MONGO_URL!
export const SALT_ROUNDS: number = Number(process.env.SALT_ROUNDS!)
export const ACCESS_SECRETE_KEY_USER: string = process.env.ACCESS_SECRETE_KEY_USER!
export const ACCESS_SECRETE_KEY_ADMIN: string = process.env.ACCESS_SECRETE_KEY_ADMIN!
export const REFRESH_SECRETE_KEY_ADMIN: string = process.env.REFRESH_SECRETE_KEY_ADMIN!
export const REFRESH_SECRETE_KEY_USER: string = process.env.REFRESH_SECRETE_KEY_USER!
export const CLIENT_ID: string = process.env.CLIENT_ID!

export const EMAIL: string = process.env.EMAIL!
export const PASSWORD: string = process.env.PASSWORD!
export const REDIS_URL = process.env.REDIS_URL;
export const PREFIX_USER = process.env.PREFIX_USER?.trim();
export const PREFIX_ADMIN = process.env.PREFIX_ADMIN?.trim();

// بحط العلامة دي كاني بقوله ان اكيد علي ضمنتي مش undefined ! لانه بيدين ايرور لانه بيقول ان ممكن يجي undefined 
