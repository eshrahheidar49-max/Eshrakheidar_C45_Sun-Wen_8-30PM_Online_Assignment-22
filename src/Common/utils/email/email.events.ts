import { EventEmitter } from "events";
import { emailEnum } from "../../enum/email.enum";

export const eventEmitter = new EventEmitter();

eventEmitter.on(emailEnum.confirmEmail, async (fn) => {

    await fn()

});