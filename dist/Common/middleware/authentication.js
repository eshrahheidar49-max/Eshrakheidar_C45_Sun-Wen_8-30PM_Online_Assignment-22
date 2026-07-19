"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authentication_gql = exports.authentication = exports.decodedToken_and_fetchUser = void 0;
const config_service_1 = require("../../config/config.service");
const user_repository_1 = __importDefault(require("../../DB/repositories/user.repository"));
const redise_service_1 = __importDefault(require("../service/redise.service"));
const global_error_handller_1 = require("../utils/global-error-handller");
const token_service_1 = __importDefault(require("../utils/securities/token.service"));
const _userRepo = new user_repository_1.default();
const decodedToken_and_fetchUser = async (authorization) => {
    if (!authorization) {
        throw new global_error_handller_1.AppError("authorization not exist");
    }
    const [prefix, token] = authorization.split(" ");
    let ACCESS_SECRETE_KEY = "";
    if (prefix == "bearer") {
        ACCESS_SECRETE_KEY = config_service_1.ACCESS_SECRETE_KEY_USER;
    }
    else if (prefix == "admin") {
        ACCESS_SECRETE_KEY = config_service_1.ACCESS_SECRETE_KEY_ADMIN;
    }
    else {
        throw new global_error_handller_1.AppError("Invalide token prefix");
    }
    if (!token) {
        throw new global_error_handller_1.AppError("Token not found");
    }
    const decoded = token_service_1.default.VerifyToken({ token: token, secret_key: ACCESS_SECRETE_KEY });
    if (!decoded || !decoded?.id) {
        throw new global_error_handller_1.AppError(" invalide token");
    }
    const user = await _userRepo.findOne({
        filter: { _id: decoded.id },
    });
    if (!user) {
        throw new Error("user not exist ", { cause: 400 });
    }
    if (!user?.confirmed) {
        throw new global_error_handller_1.AppError("User is not confirmed", 400);
    }
    const revokeToken = await redise_service_1.default.getValue(redise_service_1.default.revoked_key({
        userId: decoded.id,
        jti: decoded.jti
    }));
    if (revokeToken) {
        throw new global_error_handller_1.AppError("Invalid token revoked");
    }
    return { user, decoded };
};
exports.decodedToken_and_fetchUser = decodedToken_and_fetchUser;
const authentication = async (req, res, next) => {
    const authorization = req.headers.authorization;
    const { user, decoded } = await (0, exports.decodedToken_and_fetchUser)(authorization);
    req.user = user;
    req.decoded = decoded;
    next();
};
exports.authentication = authentication;
const authentication_gql = async (authorization) => {
    if (!authorization) {
        throw new Error("authorization not exist");
    }
    const [prefix, token] = authorization.split(" ");
    let ACCESS_SECRETE_KEY = "";
    if (prefix == "bearer") {
        ACCESS_SECRETE_KEY = config_service_1.ACCESS_SECRETE_KEY_USER;
    }
    else if (prefix == "admin") {
        ACCESS_SECRETE_KEY = config_service_1.ACCESS_SECRETE_KEY_ADMIN;
    }
    else {
        throw new global_error_handller_1.AppError("Invalide token prefix");
    }
    if (!token) {
        throw new global_error_handller_1.AppError("Token not found");
    }
    const decoded = token_service_1.default.VerifyToken({ token: token, secret_key: ACCESS_SECRETE_KEY });
    if (!decoded || !decoded?.id) {
        throw new Error(" invalide token");
    }
    const user = await _userRepo.findOne({
        filter: { _id: decoded.id },
    });
    if (!user) {
        throw new Error("user not exist ", { cause: 400 });
    }
    if (!user?.confirmed) {
        throw new global_error_handller_1.AppError("User is not confirmed", 400);
    }
    return { user, decoded };
};
exports.authentication_gql = authentication_gql;
