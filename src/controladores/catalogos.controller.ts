import { Request, Response } from "express";
import { listarContextos, listarPerfis } from "../servicos/catalogos.service";

export async function perfis(req: Request, res: Response) {
    try {
        return res.json(await listarPerfis());
    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}

export async function contextos(req: Request, res: Response) {
    try {
        return res.json(await listarContextos());
    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}