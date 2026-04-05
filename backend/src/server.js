require("dotenv").config();
const http = require("http");
const app = require("./app");
const pool = require("./config/db");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await pool.query("SELECT 1");
        console.log("Database connected successfully");

        const server = http.createServer(app);

        const io = new Server(server, {
            cors: {
                origin: "*",
            },
        });

        global.io = io;

        io.on("connection", (socket) => {
            console.log("Socket client connected:", socket.id);

            socket.on("disconnect", () => {
                console.log("Socket client disconnected:", socket.id);
            });
        });

        server.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();