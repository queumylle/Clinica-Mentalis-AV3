"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = require("express");
const auth_controller_1 = require("../controladores/auth.controller");
const auth_1 = require("../middlewares/auth");
//direcionamento das rotas
exports.authRoutes = (0, express_1.Router)();
exports.authRoutes.post("/login", auth_controller_1.login);
exports.authRoutes.post("/logout", auth_1.autenticado, auth_controller_1.logout);
