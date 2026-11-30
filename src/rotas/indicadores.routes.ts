import { Router } from "express";
import { resumo } from "../controladores/indicadores.controller";
import { autenticado, permitirPerfis } from "../middlewares/auth";
import { ADMIN, ATENDENTE, PSICOLOGO } from "../utilitarios/perfis";

export const indicadoresRoutes = Router();

indicadoresRoutes.get("/", autenticado, permitirPerfis(ADMIN, ATENDENTE, PSICOLOGO), resumo);