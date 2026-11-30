"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.indicadoresRoutes = void 0;
const express_1 = require("express");
const indicadores_controller_1 = require("../controladores/indicadores.controller");
const auth_1 = require("../middlewares/auth");
const perfis_1 = require("../utilitarios/perfis");
exports.indicadoresRoutes = (0, express_1.Router)();
exports.indicadoresRoutes.get("/", auth_1.autenticado, (0, auth_1.permitirPerfis)(perfis_1.ADMIN, perfis_1.ATENDENTE, perfis_1.PSICOLOGO), indicadores_controller_1.resumo);
