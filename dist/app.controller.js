"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = require("express-rate-limit");
const config_service_1 = require("./config/config.service");
const global_error_handller_1 = require("./Common/utils/global-error-handller");
const auth_controller_1 = __importDefault(require("./modules/auth/auth.controller"));
const connectionDB_1 = require("./DB/connectionDB");
const redise_service_1 = __importDefault(require("./Common/service/redise.service"));
const user_repository_1 = __importDefault(require("./DB/repositories/user.repository"));
const post_controller_1 = __importDefault(require("./modules/posts/post.controller"));
const express_2 = require("graphql-http/lib/use/express");
const graphql_schema_1 = require("./modules/graphQl/graphql.schema");
const socket_getway_1 = __importDefault(require("./modules/realtime/socket.getway"));
const chat_controller_1 = __importDefault(require("./modules/chat/chat.controller"));
const app = (0, express_1.default)();
const port = config_service_1.PORT;
const _userModel = new user_repository_1.default;
const bootstrap = async () => {
    const limiter = (0, express_rate_limit_1.rateLimit)({
        windowMs: 15 * 60 * 1000,
        max: 100,
        message: "Too many requests from this IP please try later",
        legacyHeaders: false,
        handler: (req, res, next, options) => {
            throw new global_error_handller_1.AppError("Too many requests from this ip ,please try again", 429);
        }
    });
    app.use(express_1.default.json());
    app.use((0, cors_1.default)(), (0, helmet_1.default)(), limiter);
    (0, connectionDB_1.checkConnectionDB)();
    await redise_service_1.default.connect();
    app.get("/", (req, res, next) => {
        res.status(200).json({
            message: `Welcome on socialmedia App`
        });
    });
    app.use("/graphql", (0, express_2.createHandler)({ schema: graphql_schema_1.gql_schema, context: (req) => ({ req }) }));
    app.use("/auth", auth_controller_1.default);
    app.use("/post", post_controller_1.default);
    app.use("/chat", chat_controller_1.default);
    app.use("{/*demo}", (req, res, next) => {
        throw new global_error_handller_1.AppError(`Url ${req.originalUrl} with method ${req.method} not found`, 404);
    });
    app.use(global_error_handller_1.globalErrorHandling);
    const httpServer = app.listen(port, () => {
        console.log(`server is running on port ${port} `);
    });
    socket_getway_1.default.initIo(httpServer);
};
exports.default = bootstrap;
