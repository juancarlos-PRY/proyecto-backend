require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const User = require("../models/users");
const Reserva = require("../models/reserva");

const fechaDia = (dias) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dias);
    return fecha;
};

const seed = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        console.log("conectado a MongoDB para la semilla");

        const emailSemilla = "semilla@ejemplo.com";

        const usuarioAnterior = await User.findOne({email: emailSemilla});

        if(usuarioAnterior) {
            await Reserva.deleteMany({ usuario: usuarioAnterior._id });
            await User.deleteOne({ _id: usuarioAnterior._id });
        }

        const passwordCifrada = await bcrypt.hash("gsa6sbds333", 10);

        const usuarios = await User.create({
            name: "Usuario Semilla",
            email: emailSemilla,
            password: passwordCifrada,
            role: "user",
            image: "",
            imagePublicId: "",
            reservas: [],
        });

        const reservasFecha = [
            {
            fecha: fechaDia(2),
            hora: "13:30",
            personas: 2,
            zona: "interior",
            estado: "confirmada",
            usuario: usuarios._id,
            },
            {
            fecha: fechaDia(5),
            hora: "21:00",
            personas: 4,
            zona: "terraza",
            estado: "pendiente",
            usuario: usuarios._id,
            },
            {
            fecha: fechaDia(9),
            hora: "14:00",
            personas: 6,
            zona: "interior",
            estado: "pendiente",
            usuario: usuarios._id,
            },
        ];

        const reservasCreadas = await Reserva.insertMany(reservasFecha);
        const idReservas = reservasCreadas.map((reserva) => reserva._id);

        await User.findByIdAndUpdate(usuarios._id, {
            $addToSet: {
                reservas: { $each: idReservas },
            },
        });

        console.log("Semilla creada correctamente");
        console.log(`Usuarios: ${usuarios.email}`);
        console.log(`Reservas creadas: ${reservasCreadas.length}`);
    } catch (error) {
        console.error("Error al ejecutar semilla:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("Desconectado de MongoDB");
    }
    };

    seed();
