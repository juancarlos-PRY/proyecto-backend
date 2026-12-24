const mongoose = require("mongoose");
const User = require("../models/users");
const Reserva = require("../models/reserva");

const getReservas = async (req, res) => {
    try {
        const filtros = 
        req.user.role === "admin" ? {} : { usuario: req.user._id };

        const reservas = await Reserva.find(filtros)
        .populate("usuario", "name email role")
        .sort({ fecha: 1 });

        return res.status(200).json(reservas);
    } catch (error) {
        return res.status(500).json({
            message: "Error al obtener la reserva",
            error: error.message,
        });
    }
};

const getReservaById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID de la reserva no es válido",
            });
        }

        const reserva = await Reserva.findById(id).populate(
            "usuario",
            "name email role"
        );
        
        if (!reserva) {
            return res.status(404).json({
                message: "Reserva no encontrada",
            });
        }

        const  isOwner = reserva.usuario._id.toString() === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "No tienes permiso para ver la reserva",
            });
        }

        return res.status(200).json(reserva);
    } catch (error) {
        return res.status(500).json({
            message: " Error al obtener la reserva",
            error: error.message,
        });
    }
};

const createReserva = async (req, res) => {
    try {
        const { fecha, hora, personas, zona } = req.body;

        if (!fecha || !hora || !personas) {
            return res.status(400).json({
                message: "Faltan datos: fecha, hora y personas son obligatorias"
            });
        }

        const fechaReserva = new Date(fecha);

        if (Number.isNaN(fechaReserva.getTime())) {
            return res.status(400).json({
                message: "La fecha no es válida",
            });
        }

        const reserva = await Reserva.create({
            fecha: fechaReserva,
            hora,
            personas,
            zona: zona || "interior",
            estado: "pendiente",
            usuario: req.user._id,
        });

        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: { reservas: reserva._id },
        });

        const reservaCompleta = await Reserva.findById(reserva._id).populate(
            "usuario",
            "name email role"
        );

        return res.status(201).json({
            message: "Reserva creada correctamente",
            reserva: reservaCompleta,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Datos de la reserva no válido",
                error: error.message,
            });
        }

        return res.status(500).json({
            message: "Error al crear la reserva",
            error: error.message,
        });
    }
}

const updateReserva = async (req, res) => {
    try {
        const {id} = req.params;

        if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
        message: "El ID de la reserva no es válido",
    });
}
    const reserva = await Reserva.findById(id);

    if (!reserva) {
        return res.status(404).json({
            message: "Reserva no encotrada",
        });
    }

    const isOwner = reserva.usuario.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
        return res.status(403).json({
            message: "No tienes permiso para modificar la reserva",
        });
    }

    const { fecha, hora, personas, zona, estado } = req.body;

    if(fecha !== undefined) {
        const fechaReserva = new Date(fecha);

        if (Number.isNaN(fechaReserva.getTime())) {
            return res.status(400).json({
                message: "La fecha no es valida",
            });
        }
        reserva.fecha = fechaReserva;
    }

    if (hora !== undefined) reserva.hora = hora;
    if (personas !== undefined) reserva.personas = personas;
    if (zona !== undefined) reserva.zona = zona;

    if (estado !== undefined && isAdmin) {
        reserva.estado = estado;
    }
    await reserva.save();

    const reservaCompleta = await Reserva.findById(reserva._id).populate(
        "usuario",
        "name email role"
    );

    return res.status(200).json({
        message: "Reserva actualizada correctamente",
        reserva: reservaCompleta,
    });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Datos de la reserva no validos",
                error: error.message,
            })
        }
        return res.status(500).json({
            message: "Error al actualizar la reserva",
            error: error.message,
        });
    }
};

const cancelarReserva = async (req, res) => {
    try {
        const {id} = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return  res.status(400).json({
                message: "El ID de la reserva no es válido",
            });
        }

        const reserva = await Reserva.findById(id);

        if (!reserva) {
            return res.status(404).json({
                message: "Reserva no encontrada",
            });
        }

        const isOwner = reserva.usuario.toString() === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "No tienes permiso para cancelar esta reserva",
            });
        }

        reserva.estado = "cancelada";
        await reserva.save();

        return res.status(200).json({
            message: "Reserva cancelada correctamente",
            reserva,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error al cancelar la reserva",
            error: error.message,
        });
    }
};

const deleteReserva = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "El ID de la reserva no es válido"
            });
        }

        const reserva = await Reserva.findById(id);

        if (!reserva) {
            return res.status(404).json({
                message: "Reserva no encontrada",
            });
        }

        const isOwner = reserva.usuario.toString() === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if(!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "No tienes permiso para eliminar esta reserva",
            });
        }

        await Reserva.findByIdAndDelete(id);

        await User.findByIdAndUpdate(reserva.usuario, {
            $pull: { reservas: reserva._id },
        });

        return res.status(200).json({
            message: "Reserva eliminada correctamente",
        });
    } catch (error) {
        return res.status(500).json({
            message: " Error al eliminar la reserva",
            error: error.message,
        });
    }
}

module.exports = {
    getReservas,
    getReservaById,
    createReserva,
    updateReserva,
    cancelarReserva,
    deleteReserva
};