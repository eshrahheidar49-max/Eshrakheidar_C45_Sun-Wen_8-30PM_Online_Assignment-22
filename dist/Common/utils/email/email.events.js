"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventEmitter = void 0;
const events_1 = require("events");
const email_enum_1 = require("../../enum/email.enum");
exports.eventEmitter = new events_1.EventEmitter();
exports.eventEmitter.on(email_enum_1.emailEnum.confirmEmail, async (fn) => {
    await fn();
});
