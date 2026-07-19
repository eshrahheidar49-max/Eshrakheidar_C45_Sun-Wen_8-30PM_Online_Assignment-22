import { Socket } from "socket.io";
import chatEvent from "./chat.event";


class chatGatway {
    constructor() {

    }
    registerEvent = async (socket:Socket ) => {
       chatEvent.sayHi(socket)

    }
}
export default new chatGatway()