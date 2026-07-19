
import { NextFunction, Request, Response } from "express";
import { ACCESS_SECRETE_KEY_ADMIN, ACCESS_SECRETE_KEY_USER } from "../../config/config.service";
import userRepository from "../../DB/repositories/user.repository";
import RedisService from "../service/redise.service";

import { AppError } from "../utils/global-error-handller";
import tokenService from "../utils/securities/token.service";
// import { HydratedDocument } from "mongoose";
// import { IUser } from "../../DB/model/post.model";
// import { JwtPayload } from "jsonwebtoken";

const _userRepo = new userRepository()

export const decodedToken_and_fetchUser=async(authorization:string)=>{
  if (!authorization) {
    throw new AppError("authorization not exist");
  }
  const [prefix, token] = authorization.split(" ");
  // if (prefix !== PREFIX) {
  //   throw new AppError("Invalide token prefix")
  // }
  let ACCESS_SECRETE_KEY = "";
  if (prefix == "bearer") {
    ACCESS_SECRETE_KEY = ACCESS_SECRETE_KEY_USER

  } else if (prefix == "admin") {
    ACCESS_SECRETE_KEY = ACCESS_SECRETE_KEY_ADMIN

  } else {
    throw new AppError("Invalide token prefix")
  }
  if (!token) {
    throw new AppError("Token not found")
  }

  const decoded = tokenService.VerifyToken({ token: token, secret_key: ACCESS_SECRETE_KEY });

  if (!decoded || !decoded?.id) {
    throw new AppError(" invalide token");
  }
  const user = await _userRepo.findOne({
    filter: { _id: decoded.id },

  });
  if (!user) {
    throw new Error("user not exist ", { cause: 400 })
  }
  if (!user?.confirmed) {
    throw new AppError("User is not confirmed", 400)
  }
  // if(user?.changeCredential?.getTime()>decoded.iat*1000){
  //   throw new AppError("Token expired")
  // }
  const revokeToken = await RedisService.getValue(RedisService.revoked_key({
    userId: decoded.id,
    jti: decoded.jti!
  }))
  if (revokeToken) {
    throw new AppError("Invalid token revoked")
  }
  return {user,decoded}
}

export const authentication = async (req: Request, res: Response, next: NextFunction) => {
  const authorization: any = req.headers.authorization;
 const{user,decoded}= await decodedToken_and_fetchUser(authorization)
  req.user = user;
  req.decoded = decoded;
  next();
};
export const authentication_gql = async (authorization: string) => {
  if (!authorization) {
    throw new Error("authorization not exist");
  }
  const [prefix, token] = authorization.split(" ");
  // if (prefix !== PREFIX) {
  //   throw new AppError("Invalide token prefix")
  // }
  let ACCESS_SECRETE_KEY = "";
  if (prefix == "bearer") {
    ACCESS_SECRETE_KEY = ACCESS_SECRETE_KEY_USER

  } else if (prefix == "admin") {
    ACCESS_SECRETE_KEY = ACCESS_SECRETE_KEY_ADMIN

  } else {
    throw new AppError("Invalide token prefix")
  }
  if (!token) {
    throw new AppError("Token not found")
  }

  const decoded = tokenService.VerifyToken({ token: token, secret_key: ACCESS_SECRETE_KEY });

  if (!decoded || !decoded?.id) {
    throw new Error(" invalide token");
  }
  const user = await _userRepo.findOne({
    filter: { _id: decoded.id },

  });
  if (!user) {
    throw new Error("user not exist ", { cause: 400 })
  }
  if (!user?.confirmed) {
    throw new AppError("User is not confirmed", 400)
  }
  // if(user?.changeCredential?.getTime()>decoded.iat*1000){
  //   throw new AppError("Token expired")
  // }
  // const revokeToken = await RedisService.getValue(RedisService.revoked_key({
  //   userId: decoded.id,
  //   jti: decoded.jti!
  // }))
  // if (revokeToken) {
  //   throw new AppError("Invalid token revoked")
  // }
  return { user, decoded }
};