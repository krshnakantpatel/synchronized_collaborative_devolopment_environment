import { Server } from "socket.io";

const initializeSocket = (httpServer) => {
    const io = new Server(httpServer , {
        cors: {
            origin : process.env.CLIENT_URL,
            credentials : true
        },
    });

    io.on("connection" , (socket) => {
        console.log("User connected : " , socket.id);

        socket.on("disconnect" , () => {
            console.log("User disconnected : " , socket.id);
        });
    });

    return io;
}

export default initializeSocket;