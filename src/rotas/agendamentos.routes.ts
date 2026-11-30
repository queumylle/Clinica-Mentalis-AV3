import { Router } from "express";
import { atualizarStatus, cadastrar, listar } from "../controladores/agendamentos.controller";
import { autenticado, permitirPerfis } from "../middlewares/auth";
import { ADMIN, ATENDENTE, PSICOLOGO } from "../utilitarios/perfis";

export const agendamentosRoutes = Router();

agendamentosRoutes.use(autenticado, permitirPerfis(ADMIN, ATENDENTE, PSICOLOGO));

agendamentosRoutes.get("/", listar);
agendamentosRoutes.post("/", cadastrar);
agendamentosRoutes.patch("/:id", atualizarStatus);