const mongoose = require("mongoose");

async function  connectDb() {
    try {
        await mongoose.connect(process.env.DB_URL);
        console.log("conectado con MongoDB ✔️");
    } catch (error) {
        console.error("Error al conectar en base de datos MongoDB 😓")
    }
}

module.exports = connectDb;