const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const reservaSchema = new Schema ({
    fecha: {
        type: Date,
        required: true,
    },
    hora: {
        type: String,
        required: true,
    },
    personas: {
        type: Number,
        required: true,
        min: 1,
    },
    zona: {
        type: String,
        enum: ["interior", "terraza", "barra"],
        default: "interior",
    },
    estado: {
        type: String,
        enum: ["pendiente", "confirmada", "cancelada"],
        default: "pendiente",
    },
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
},
{
    timestamps: true,
}
);

const Reserva = mongoose.model("Reserva", reservaSchema);

module.exports = Reserva;

