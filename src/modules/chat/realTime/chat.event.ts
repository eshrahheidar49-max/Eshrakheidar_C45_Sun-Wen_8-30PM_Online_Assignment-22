import { Server, Socket } from "socket.io";
import chatService from "../chat.service";

class chatEvent {
    constructor() {

    }
    sayHi = async (socket: Socket) => {
        socket.on("sayHi", (data) => {
            chatService.sayHi(data)

        })


    }
    sendMessage = async (socket: Socket, io: Server) => {
        socket.on("sendMessage", (data) => {
            chatService.sendMessage(data, socket, io)

        })
    }
    typing = async (socket: Socket, io: Server) => {
        socket.on("typing", (data) => {
            chatService.typing(data, socket, io)
        })
    }

    stopTyping = async (socket: Socket, io: Server) => {
        socket.on("stopTyping", (data) => {
            chatService.stopTyping(data, socket, io)
        })
    }
    join_room = async (socket: Socket, io: Server) => {
        socket.on("join_room", (data) => {
            chatService.typing(data, socket, io)
        })
    }
    sendGroupMessage = async (socket: Socket, io: Server) => {
        socket.on("sendGroupMessage", (data) => {
            chatService.typing(data, socket, io)
        })
    }
}
export default new chatEvent()