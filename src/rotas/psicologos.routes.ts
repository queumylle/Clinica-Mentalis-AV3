import { Router } from "express";
import { atualizar, atualizarContextos, consultarContextos, cadastrar, listar } from "../controladores/psicologos.controller";
import { autenticado, permitirPerfis } from "../middlewares/auth";
import { ADMIN, ATENDENTE, PSICOLOGO } from "../utilitarios/perfis";

export const psicologosRoutes = Router();

psicologosRoutes.use(autenticado);

psicologosRoutes.get("/", permitirPerfis(ADMIN, ATENDENTE, PSICOLOGO), listar);
psicologosRoutes.post("/", permitirPerfis(ADMIN), cadastrar);
psicologosRoutes.patch("/:id", permitirPerfis(ADMIN, PSICOLOGO), atualizar);
psicologosRoutes.put("/:id/contextos", permitirPerfis(ADMIN, PSICOLOGO), atualizarContextos);
psicologosRoutes.get("/:id/contextos", permitirPerfis(ADMIN, PSICOLOGO), consultarContextos);