"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listar = listar;
exports.cadastrar = cadastrar;
exports.atualizarStatus = atualizarStatus;
const log_service_1 = require("../servicos/log.service");
const pacientes_service_1 = require("../servicos/pacientes.service");
const psicologos_service_1 = require("../servicos/psicologos.service");
const perfis_1 = require("../utilitarios/perfis");
const validacao_1 = require("../utilitarios/validacao");
const agendamentos_service_1 = require("../servicos/agendamentos.service");
const SITUACOES = ["agendado", "confirmado", "cancelado", "realizado"];
async function listar(req, res) {
    try {
        let filtro = null;
        if (req.user.perfil === perfis_1.PSICOLOGO) {
            filtro = await (0, psicologos_service_1.idDoPsicologoPorUsuario)(req.user.id);
            if (filtro === null) {
                return res.json([]);
            }
        }
        const agenda = await (0, agendamentos_service_1.listarAgendamentos)(filtro);
        return res.json(agenda);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
async function cadastrar(req, res) {
    try {
        const idPaciente = Number(req.body.idPaciente);
        const dataHora = String(req.body.dataHora ?? ""); // "2026-12-01T14:30"
        const duracao = Number(req.body.duracao) || 50;
        const observacao = req.body.observacao ? String(req.body.observacao) : null;
        if (!Number.isInteger(idPaciente)) {
            return res.status(400).json({ erro: "Escolha o paciente!" });
        }
        if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dataHora)) {
            return res.status(400).json({ erro: "Informe a data e a hora da sessão" });
        }
        if (duracao < 10 || duracao > 240) {
            return res.status(400).json({ erro: "A duração deve ficar entre 10 e 240 minutos!" });
        }
        const paciente = await (0, pacientes_service_1.buscarPacientePorId)(idPaciente);
        if (!paciente) {
            return res.status(404).json({ erro: "Paciente não encontrado" });
        }
        if (paciente.status !== "ativo") {
            return res.status(400).json({ erro: "Paciente inativo não pode ser agendado!" });
        }
        if (req.user.perfil === perfis_1.PSICOLOGO && paciente.id_psicologo !== (await (0, psicologos_service_1.idDoPsicologoPorUsuario)(req.user.id))) {
            return res.status(403).json({ erro: "Acesso negado a este paciente" });
        }
        const inicio = dataHora.replace("T", " ") + ":00";
        if (await (0, agendamentos_service_1.existeConflito)(paciente.id_psicologo, inicio, duracao)) {
            return res.status(409).json({ erro: "O psicólogo já tem sessão nesse horário!" });
        }
        const idNovo = await (0, agendamentos_service_1.criarAgendamento)({
            idPsicologo: paciente.id_psicologo,
            idPaciente: idPaciente,
            inicio: inicio,
            duracao: duracao,
            observacao: observacao,
        });
        await (0, log_service_1.registrarLog)(req.user.id, "CADASTRO_AGENDAMENTO", `Agendou sessão de ${paciente.nome_paciente}`, "agendamentos", idNovo);
        return res.status(201).json({ id: idNovo });
    }
    catch (erro) {
        if ((0, validacao_1.erroDuplicado)(erro)) {
            return res.status(409).json({ erro: "O psicólogo já tem sessão nesse horário!" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function atualizarStatus(req, res) {
    try {
        const id = Number(req.params.id);
        const status = String(req.body.status ?? "");
        if (!SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida!" });
        }
        const agendamento = await (0, agendamentos_service_1.buscarAgendamentoPorId)(id);
        if (!agendamento) {
            return res.status(404).json({ erro: "Agendamento não encontrado" });
        }
        if (req.user.perfil === perfis_1.PSICOLOGO && agendamento.id_psicologo !== (await (0, psicologos_service_1.idDoPsicologoPorUsuario)(req.user.id))) {
            return res.status(403).json({ erro: "Acesso negado a este agendamento" });
        }
        if (agendamento.status === "cancelado" || agendamento.status === "realizado") {
            return res.status(400).json({ erro: "Este agendamento já foi finalizado!" });
        }
        await (0, agendamentos_service_1.atualizarStatusAgendamento)(id, status);
        await (0, log_service_1.registrarLog)(req.user.id, "ALTERACAO_STATUS_AGENDAMENTO", `Sessão de ${agendamento.nome_paciente}: ${status}`, "agendamentos", id);
        return res.json({ mensagem: "Agendamento atualizado com sucelso!" });
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
