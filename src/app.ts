import cors from "cors";
import express from "express";
import path from "path";
import { agendamentosRoutes } from "./rotas/agendamentos.routes";
import { authRoutes } from "./rotas/auth.routes";
import { contextosRoutes, perfisRoutes } from "./rotas/catalogos.routes";
import { indicadoresRoutes } from "./rotas/indicadores.routes";
import { logsRoutes } from "./rotas/logs.routes";
import { pacientesRoutes } from "./rotas/pacientes.routes";
import { psicologosRoutes } from "./rotas/psicologos.routes";
import { usuariosRoutes } from "./rotas/usuarios.routes";

export const app = express();

app.use(cors());
app.use(express.json());


app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/psicologos", psicologosRoutes);
app.use("/api/pacientes", pacientesRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/perfis", perfisRoutes);
app.use("/api/contextos", contextosRoutes);
app.use("/api/agendamentos", agendamentosRoutes);
app.use("/api/indicadores", indicadoresRoutes);