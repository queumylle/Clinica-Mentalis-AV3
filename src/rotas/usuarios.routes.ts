import { Router } from "express";
import { atualizar, cadastrar, consultar, listar } from "../controladores/usuarios.controller";
import { autenticado, permitirPerfis } from "../middlewares/auth";
import { ADMIN } from "../utilitarios/perfis";

export const usuariosRoutes = Router();

//apenas do admin

usuariosRoutes.use(autenticado, permitirPerfis(ADMIN));

usuariosRoutes.get("/", listar);
usuariosRoutes.get("/:id", consultar);
usuariosRoutes.post("/", cadastrar);
usuariosRoutes.patch("/:id", atualizar);