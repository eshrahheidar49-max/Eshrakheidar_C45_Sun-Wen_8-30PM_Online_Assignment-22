"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.providerEnum = exports.roleEnum = exports.genderEnum = void 0;
var genderEnum;
(function (genderEnum) {
    genderEnum["male"] = "male";
    genderEnum["female"] = "female";
})(genderEnum || (exports.genderEnum = genderEnum = {}));
var roleEnum;
(function (roleEnum) {
    roleEnum["user"] = "user";
    roleEnum["addmin"] = "admin";
    roleEnum["superAdmin"] = "superAdmin";
})(roleEnum || (exports.roleEnum = roleEnum = {}));
exports.providerEnum = {
    system: "System",
    google: "Google"
};
