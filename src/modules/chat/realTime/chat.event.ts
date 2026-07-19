import { Socket } from "socket.io";
import chatService from "../chat.service";

class chatEvent {
    constructor() {

    }
    sayHi = async (socket: Socket) => {
        socket.on("sayHi", (data) => {
            chatService.sayHi(data)

        })
    }
}
export default new chatEvent()