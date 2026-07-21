
import { Server as HttpServer } from "http"
import { decodedToken_and_fetchUser } from "../../Common/middleware/authentication"
import rediseService, { RedisService } from "../../Common/service/redise.service"
import chatGatway from "../chat/realTime/chat.gatway"
import { Server, Socket } from "socket.io";

class SocketGateway {
    constructor() {

    }
    initIo = async (httpServer: HttpServer) => {
        const io = new Server(httpServer, {
            cors: {
                origin: "*"
            }
        }

        )
        // io.of("/admin").on("connection", (socket) => {
        //     console.log(socket.id);

        //     socket.on("hi", (data) => {
        //         console.log(data);
        //         socket.emit("sayHiBack", {
        //             message: "Hi from Backend"
        //         })
        //         // cb("hi from Backend")
        //     })
        // })
        // const connections: string[]=[];

        io.use(async (socket, next) => {
            try {
                //  console.log(socket);
                const { user } = await decodedToken_and_fetchUser(
                    socket.handshake.auth.authorization || socket.handshake.headers.authorization)
                socket.data.user = user
                next()
            } catch (error: any) {
                next(error)
            }
        })
        io.on("connection", async (socket) => {
            rediseService.addSocket({ userId: socket.data.user._id, socketId: socket.id })
            await chatGatway.registerEvent(socket,io)
           
           
            console.log({ userSocketIds: await rediseService.getSocket(socket.data.user._id) });
            socket.on("disconnect", async () => {
                await rediseService.removeSocket({ userId: socket.data.user._id, socketId: socket.id })
                console.log({ userSocketIdsAfterDisconnect: await rediseService.getSocket(socket.data.user._id) });

            })

        })

    }
}
export default new SocketGateway()