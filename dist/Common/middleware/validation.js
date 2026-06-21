"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const global_error_handller_1 = require("../utils/global-error-handller");
const validation = (schema) => {
    return (req, res, next) => {
        const errors = [];
        if (schema.body) {
            const result = schema.body.safeParse(req.body ?? {});
            if (!result.success) {
                errors.push(result.error.issues);
            }
        }
        if (schema.query) {
            const result = schema.query.safeParse(req.query ?? {});
            if (!result.success) {
                errors.push(result.error.issues);
            }
        }
        if (schema.params) {
            const result = schema.params.safeParse(req.params ?? {});
            if (!result.success) {
                errors.push(result.error.issues);
            }
        }
        if (errors.length > 0) {
            throw new global_error_handller_1.AppError(errors, 400);
        }
        next();
    };
};
exports.validation = validation;
