"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.responseSuccess = void 0;
const responseSuccess = ({ res, status = 200, message = "Done", data = undefined, }) => {
    return res.status(status).json({ message, data });
};
exports.responseSuccess = responseSuccess;
