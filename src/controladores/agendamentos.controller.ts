import { Response } from "express";
import { RequestComUsuario } from "../middlewares/auth";
import { registrarLog } from "../servicos/log.service";
import { buscarPacientePorId, Paciente } from "../servicos/pacientes.service";
import { idDoPsicologoPorUsuario } from "../servicos/psicologos.service";
import { PSICOLOGO } from "../utilitarios/perfis";
import { erroDuplicado } from "../utilitarios/validacao";
import {
    Agendamento,
    atualizarStatusAgendamento,
    buscarAgendamentoPorId,
    criarAgendamento,
    existeConflito,
    listarAgendamentos,
} from "../servicos/agendamentos.service";

const SITUACOES: string[] = ["agendado", "confirmado", "cancelado", "realizado"];


export async function listar(req: RequestComUsuario, res: Response) {
    try {
        let filtro: number | null = null;

        if (req.user!.perfil === PSICOLOGO) {
            filtro = await idDoPsicologoPorUsuario(req.user!.id);

            if (filtro === null) {
                return res.json([]);
            }
        }

        const agenda: Agendamento[] = await listarAgendamentos(filtro);
        return res.json(agenda);

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}

export async function cadastrar(req: RequestComUsuario, res: Response) {
    try {
        const idPaciente: number = Number(req.body.idPaciente);
        const dataHora: string = String(req.body.dataHora ?? ""); // "2026-12-01T14:30"
        const duracao: number = Number(req.body.duracao) || 50;
        const observacao: string | null = req.body.observacao ? String(req.body.observacao) : null;

        if (!Number.isInteger(idPaciente)) {
            return res.status(400).json({ erro: "Escolha o paciente!" });
        }

        if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dataHora)) {
            return res.status(400).json({ erro: "Informe a data e a hora da sessão" });
        }

        if (duracao < 10 || duracao > 240) {
            return res.status(400).json({ erro: "A duração deve ficar entre 10 e 240 minutos!" });
        }

        const paciente: Paciente | undefined = await buscarPacientePorId(idPaciente);
        if (!paciente) {
            return res.status(404).json({ erro: "Paciente não encontrado" });
        }

        if (paciente.status !== "ativo") {
            return res.status(400).json({ erro: "Paciente inativo não pode ser agendado!" });
        }

        if (req.user!.perfil === PSICOLOGO && paciente.id_psicologo !== (await idDoPsicologoPorUsuario(req.user!.id))) {
            return res.status(403).json({ erro: "Acesso negado a este paciente" });
        }

        const inicio: string = dataHora.replace("T", " ") + ":00";
        if (await existeConflito(paciente.id_psicologo, inicio, duracao)) {
            return res.status(409).json({ erro: "O psicólogo já tem sessão nesse horário!" });
        }

        const idNovo: number = await criarAgendamento({
            idPsicologo: paciente.id_psicologo,
            idPaciente: idPaciente,
            inicio: inicio,
            duracao: duracao,
            observacao: observacao,
        });
        await registrarLog(req.user!.id, "CADASTRO_AGENDAMENTO", `Agendou sessão de ${paciente.nome_paciente}`, "agendamentos", idNovo);

        return res.status(201).json({ id: idNovo });

    } catch (erro) {

        if (erroDuplicado(erro)) {
            return res.status(409).json({ erro: "O psicólogo já tem sessão nesse horário!" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}



export async function atualizarStatus(req: RequestComUsuario, res: Response) {
    try {
        const id: number = Number(req.params.id);
        const status: string = String(req.body.status ?? "");

        if (!SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida!" });
        }

        const agendamento: Agendamento | undefined = await buscarAgendamentoPorId(id);
        if (!agendamento) {
            return res.status(404).json({ erro: "Agendamento não encontrado" });
        }

        if (req.user!.perfil === PSICOLOGO && agendamento.id_psicologo !== (await idDoPsicologoPorUsuario(req.user!.id))) {
            return res.status(403).json({ erro: "Acesso negado a este agendamento" });
        }

        if (agendamento.status === "cancelado" || agendamento.status === "realizado") {
            return res.status(400).json({ erro: "Este agendamento já foi finalizado!" });
        }

        await atualizarStatusAgendamento(id, status);
        await registrarLog(
            req.user!.id,
            "ALTERACAO_STATUS_AGENDAMENTO",
            `Sessão de ${agendamento.nome_paciente}: ${status}`,
            "agendamentos",
            id
        );

        return res.json({ mensagem: "Agendamento atualizado com sucelso!" });

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}