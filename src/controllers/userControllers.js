const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Reserva = require("../models/reserva");
const User = require("../models/users");
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Faltan datos: name, email y password son obligatorios",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "La imagen es obligatoria",
            });
        }

        const emailNormal = email.trim().toLowerCase();

        const userExisting = await User.findOne({
            email: emailNormal,
        });

        if (userExisting) {
            return res.status(400).json({
                message: "Ya existe este usario con este email ❌",
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: emailNormal,
            password: passwordHash,
            role: "user",
            image: req.file.path,
            imagePublicId: req.file.filename,
            reservas: [],
        });

        return res.status(201).json({
            message: "Usuario creado correctamente",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                image: user.image,
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error al registrar el usuario",
            error: error.message,
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Falta datos: email y password son obligatorios",
            });
        }

        const user =  await User.findOne({
            email: email.trim().toLowerCase(),
        });

        if (!user) {
            return res.status(401).json({
                message: "Email o contraseña incorrectos",
            });
        }

    const passwordCorrect = await bcrypt.compare(password, user.password);

    if (!passwordCorrect) {
        return res.status(401).json({
            message: "Email o contraseña incorrecta",
        });
    }

    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "10d" }
    );

    return res.status(200).json({
        message: "Login correcto",
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            image: user.image,
        },
    });
    } catch (error) {
        return res.status(500).json({
            message: "Error al iniciar sesion",
            error: error.message,
        });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find()
        .select("-password")
        .populate("reservas");

        return res.status(200).json(users);
    } catch (error) {
        return res.status(500).json({
            message: "Error al obtener los usuarios",
            error: error.message,
        });
    }
}

const updateUserRol = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "El ID del usuario no es válido",
            });
        }

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                message: "El rol debe ser user o admin",
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "Usuario no encontrado",
            });
        }

        user.role = role;
        await user.save();

        return res.status(200).json({
            message: "Rol actualizado correctamente",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                image: user.image,
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error al actualizar el rol",
            error: error.message,
        });
    }
};

const getUserById = async ( req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "El ID del usuario no es válido",
            });
        }

        const isOwner = id === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if(!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "No tienes permiso para ver este usuario",
            });
        }

        const user = await User.findById(id)
        .select("-password")
        .populate("reservas");

        if (!user) {
            return res.status(404).json({
                message: "Usuario no encontrado",
            });
        }

        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({
            message: "Error al obtener el usuario",
            error: error.message,
        });
    }
}

const updateUser = async (req,res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "El ID del usuario no es válido",
            });
        }

        const isOwner = id === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "No tienes permiso para actualizar este usuario ❌",
            });
        }

        const user = await User.findById(id);

        if(!user) {
            return res.status(404).json({
                message: "Usuario no encontrado",
            })
        }

        const { name, email, password } = req.body;

        if (name !== undefined) {
            user.name = name.trim();
        }

        if (email !== undefined) {
            const emailNormal = email.trim().toLowerCase();
        

        const emailUse = await User.findOne({
            email: emailNormal,
            _id: { $ne: id },
        });

        if (emailUse) {
            return res.status(400).json({
                message: "Ya existe un usuario con ese email",
            });
        }
        user.email = emailNormal;
    }

    if (password !== undefined) {
        user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    return res.status(200).json({
        message: "Usuario actualizado correctamente",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            image: user.image,
        },
    });
    } catch (error) {
        return res.status(500).json({
            message: "Error al actualizar el usuario",
            error: error.message,
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "El ID del usuario no es valido❌",
            });
        }

        const isOwner = id === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if(!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "No tienes permiso para eliminar este usuario❗",
            });
        }

        const user = await User.findById(id);

        if(!user) {
            return res.status(404).json({
                message: "Usuario no encontrado",
            });
        }

        if (user.imagePublicId) {
            await cloudinary.uploader.destroy(user.imagePublicId);
        }

        await Reserva.deleteMany({ usuario: id });
        await User.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Usuario eliminado correctamente",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error al eliminar el usuario",
            error: error.message,
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUsers,
    updateUserRol,
    getUserById,
    updateUser,
    deleteUser
};