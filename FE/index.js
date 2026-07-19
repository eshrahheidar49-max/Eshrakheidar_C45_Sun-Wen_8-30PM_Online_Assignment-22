const clientIo = io("http://localhost:3000", {
    auth: {
        authorization: `user ${localStorage.getItem("authorization")}`

    }
})
clientIo.emit("hi", { id: localStorage.getItem("socketId") })
clientIo.on("connect_error", (error) => {
    console.log(error.message);

})
// const clientIoAdmin = io("http://localhost:3000/admin")

// clientIoAdmin.emit("hi", "hi from Frontend")
// clientIoAdmin.on("sayHiBack", (data) => {
//     console.log(data);

// })