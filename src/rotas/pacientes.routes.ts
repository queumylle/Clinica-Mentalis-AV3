import { Router } from "express";
import { atualizar, cadastrar, consultar, listar } from "../controladores/pacientes.controller";
import { autenticado, permitirPerfis } from "../middlewares/auth";
import { ADMIN, ATENDENTE, PSICOLOGO } from "../utilitarios/perfis";

export const pacientesRoutes = Router();

pacientesRoutes.use(autenticado);

pacientesRoutes.get("/", permitirPerfis(ADMIN, ATENDENTE, PSICOLOGO), listar);
pacientesRoutes.get("/:id", permitirPerfis(ADMIN, ATENDENTE, PSICOLOGO), consultar);
pacientesRoutes.post("/", permitirPerfis(ADMIN, ATENDENTE, PSICOLOGO), cadastrar);
pacientesRoutes.patch("/:id", permitirPerfis(ADMIN, PSICOLOGO), atualizar);