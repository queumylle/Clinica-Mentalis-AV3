import { Response } from "express";
import { RequestComUsuario } from "../middlewares/auth";
import { buscarIndicadores, Indicadores } from "../servicos/indicadores.service";
import { idDoPsicologoPorUsuario } from "../servicos/psicologos.service";
import { PSICOLOGO } from "../utilitarios/perfis";

export async function resumo(req: RequestComUsuario, res: Response) {
    try {
        let filtro: number | null = null;

        if (req.user!.perfil === PSICOLOGO) {

            filtro = (await idDoPsicologoPorUsuario(req.user!.id)) ?? 0;
        }
        const indicadores: Indicadores = await buscarIndicadores(filtro);
        return res.json(indicadores);
        
    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}