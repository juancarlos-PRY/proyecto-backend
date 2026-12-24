const express = require("express");
const {
    getReservas,
    getReservaById,
    createReserva,
    updateReserva,
    cancelarReserva,
    deleteReserva
} = require("../controllers/reservaControllers.js");
const auth = require("../middlewares/auth.js");

const router = express.Router();

router.get("/", auth, getReservas);
router.get("/:id", auth, getReservaById);
router.post("/", auth, createReserva);
router.patch("/:id", auth, updateReserva);
router.patch("/:id/cancelar", auth, cancelarReserva);
router.delete("/:id", auth, deleteReserva);

module.exports = router;