import { Router } from "express";
import { login, logout } from "../controladores/auth.controller";
import { autenticado } from "../middlewares/auth";

//direcionamento das rotas

export const authRoutes = Router();

authRoutes.post("/login", login);
authRoutes.post("/logout", autenticado, logout);