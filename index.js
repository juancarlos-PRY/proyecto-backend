require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDb = require("./src/config/connectDb");
const userRoutes = require("./src/routes/userRoutes");
const reservaRoutes = require("./src/routes/reservaRoutes");

const app = express();

connectDb();

app.use(express.json());
app.use(cors());
app.use("/api/reservas", reservaRoutes);
app.use("/api/users", userRoutes);



app.listen(3000, () => {
    console.log("Servidor 3000 conectado con exito!!👍🏽");
})