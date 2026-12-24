const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "No tienes permiso: Se requiere rol admin",
        });
    }
    next();
};

module.exports = isAdmin;