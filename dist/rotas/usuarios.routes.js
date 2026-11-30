"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usuariosRoutes = void 0;
const express_1 = require("express");
const usuarios_controller_1 = require("../controladores/usuarios.controller");
const auth_1 = require("../middlewares/auth");
const perfis_1 = require("../utilitarios/perfis");
exports.usuariosRoutes = (0, express_1.Router)();
//apenas do admin
exports.usuariosRoutes.use(auth_1.autenticado, (0, auth_1.permitirPerfis)(perfis_1.ADMIN));
exports.usuariosRoutes.get("/", usuarios_controller_1.listar);
exports.usuariosRoutes.get("/:id", usuarios_controller_1.consultar);
exports.usuariosRoutes.post("/", usuarios_controller_1.cadastrar);
exports.usuariosRoutes.patch("/:id", usuarios_controller_1.atualizar);
