"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logsRoutes = void 0;
const express_1 = require("express");
const logs_controller_1 = require("../controladores/logs.controller");
const auth_1 = require("../middlewares/auth");
const perfis_1 = require("../utilitarios/perfis");
exports.logsRoutes = (0, express_1.Router)();
exports.logsRoutes.get("/", auth_1.autenticado, (0, auth_1.permitirPerfis)(perfis_1.ADMIN), logs_controller_1.listar);
