const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const userSchema = new Schema ({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    image: {
        type: String,
        default: "",
    },
    imagePublicId: {
        type: String,
        default: "",
    },
    reservas: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Reserva",
        },
    ],
    },
    {
    timestamps: true,
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;