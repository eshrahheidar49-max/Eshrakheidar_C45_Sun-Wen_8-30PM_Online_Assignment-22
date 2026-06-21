"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const base_repository_1 = __importDefault(require("./base.repository"));
const user_model_1 = __importDefault(require("../model/user.model"));
const global_error_handller_1 = require("../../Common/utils/global-error-handller");
class userRepository extends base_repository_1.default {
    model;
    constructor(model = user_model_1.default) {
        super(model);
        this.model = model;
    }
    async checkUser(email) {
        const userExist = await this.model.findOne({ filter: { email } });
        if (userExist) {
            throw new global_error_handller_1.AppError("This user is arleady exist", 409);
        }
    }
}
exports.default = userRepository;
