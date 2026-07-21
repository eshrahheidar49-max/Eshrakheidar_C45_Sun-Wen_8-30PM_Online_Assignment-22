import { Server, Socket } from "socket.io";
import chatEvent from "./chat.event";


class chatGatway {
    constructor() {

    }
    registerEvent = async (socket: Socket, io: Server) => {
        chatEvent.sayHi(socket)
        chatEvent.sendMessage(socket, io)

        chatEvent.typing(socket, io)
        chatEvent.stopTyping(socket, io)
        chatEvent.join_room(socket, io)
        chatEvent.sendGroupMessage(socket, io)

    }
}
export default new chatGatway()