"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Hash = Hash;
exports.compare = compare;
const bcrypt_1 = require("bcrypt");
const config_service_1 = require("../../../config/config.service");
function Hash({ plain_text, saltRounds = config_service_1.SALT_ROUNDS }) {
    return (0, bcrypt_1.hashSync)(plain_text.toString(), Number(saltRounds));
}
;
function compare({ plain_text, cipher_text }) {
    if (!plain_text || !cipher_text) {
        throw new Error("data and hash arguments required");
    }
    return (0, bcrypt_1.compareSync)(plain_text, cipher_text);
}
