import { Router } from "express";
import { contextos, perfis } from "../controladores/catalogos.controller";
import { autenticado } from "../middlewares/auth";

export const perfisRoutes = Router();
export const contextosRoutes = Router();

perfisRoutes.get("/", autenticado, perfis);
contextosRoutes.get("/", autenticado, contextos);
