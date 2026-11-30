import { Router } from "express";
import { listar } from "../controladores/logs.controller";
import { autenticado, permitirPerfis } from "../middlewares/auth";
import { ADMIN } from "../utilitarios/perfis";

export const logsRoutes = Router();

logsRoutes.get("/", autenticado, permitirPerfis(ADMIN), listar);