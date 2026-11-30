import { Response } from "express";
import { RequestComUsuario } from "../middlewares/auth";
import { listarLogs, LogAcao } from "../servicos/log.service";

export async function listar(req: RequestComUsuario, res: Response) {
    try {
        let limite: number = Number(req.query.limite) || 50;

        if (limite > 200) {
            limite = 200;
        }        
        const logs: LogAcao[] = await listarLogs(limite);
        return res.json(logs);
        
    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}