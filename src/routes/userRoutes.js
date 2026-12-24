const express = require("express");
const {
    registerUser,
    loginUser,
    getUsers,
    updateUserRol,
    getUserById,
    updateUser,
    deleteUser
} = require("../controllers/userControllers");
const auth = require("../middlewares/auth");
const isAdmin = require("../middlewares/isAdmin");
const upload = require("../middlewares/upload");

const router = express.Router();

router.post("/register", upload.single("image"), registerUser);
router.post("/login", loginUser);
router.get("/", auth, isAdmin, getUsers);
router.get("/:id", auth, getUserById)
router.patch("/:id/role", auth, isAdmin, updateUserRol);
router.patch("/:id", auth, updateUser);
router.delete("/:id", auth, deleteUser);

module.exports = router;
