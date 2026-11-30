"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listar = listar;
exports.consultar = consultar;
exports.cadastrar = cadastrar;
exports.atualizar = atualizar;
const log_service_1 = require("../servicos/log.service");
const psicologos_service_1 = require("../servicos/psicologos.service");
const perfis_1 = require("../utilitarios/perfis");
const validacao_1 = require("../utilitarios/validacao");
const pacientes_service_1 = require("../servicos/pacientes.service");
const SITUACOES = ["ativo", "inativo"];
async function idDoPsicologoLogado(req) {
    const psicologo = await (0, psicologos_service_1.buscarPsicologoPorUsuario)(req.user.id);
    return psicologo ? psicologo.id_psicologo : null;
}
async function listar(req, res) {
    try {
        const nome = String(req.query.nome ?? "").trim();
        const status = String(req.query.status ?? "");
        if (status && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida" });
        }
        let filtroPsicologo = null;
        if (req.user.perfil === perfis_1.PSICOLOGO) {
            filtroPsicologo = await idDoPsicologoLogado(req);
            if (filtroPsicologo === null) {
                return res.json([]);
            }
        }
        const pacientes = await (0, pacientes_service_1.listarPacientes)(nome, status, filtroPsicologo);
        return res.json(pacientes);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function consultar(req, res) {
    try {
        const paciente = await (0, pacientes_service_1.buscarPacientePorId)(Number(req.params.id));
        if (!paciente) {
            return res.status(404).json({ erro: "Paciente não encontrado" });
        }
        //psicólogo só vê paciente vinculado a ele
        if (req.user.perfil === perfis_1.PSICOLOGO && paciente.id_psicologo !== (await idDoPsicologoLogado(req))) {
            return res.status(403).json({ erro: "Acesso negado a este paciente" });
        }
        return res.json(paciente);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function cadastrar(req, res) {
    try {
        const nome = String(req.body.nome ?? "").trim();
        const cpf = String(req.body.cpf ?? "").trim();
        const dtNascimento = String(req.body.dtNascimento ?? "");
        const contato = req.body.contato ? String(req.body.contato) : null;
        if (!nome) {
            return res.status(400).json({ erro: "Informe o nome" });
        }
        if (!(0, validacao_1.cpfValido)(cpf)) {
            return res.status(400).json({ erro: "CPF deve ter 11 números" });
        }
        if (!(0, validacao_1.dataValida)(dtNascimento)) {
            return res.status(400).json({ erro: "Data de nascimento inválida (use AAAA-MM-DD)" });
        }
        let idPsicologo = null;
        if (req.user.perfil === perfis_1.PSICOLOGO) {
            idPsicologo = await idDoPsicologoLogado(req);
        }
        else {
            idPsicologo = Number(req.body.idPsicologo);
        }
        if (idPsicologo === null || !Number.isInteger(idPsicologo)) {
            return res.status(400).json({ erro: "Informe o psicólogo responsável" });
        }
        const idNovo = await (0, pacientes_service_1.criarPaciente)({ idPsicologo, nome, cpf, contato, dtNascimento });
        await (0, log_service_1.registrarLog)(req.user.id, "CADASTRO_PACIENTE", `Cadastrou o paciente ${nome}`, "pacientes", idNovo);
        return res.status(201).json({ id: idNovo });
    }
    catch (erro) {
        if ((0, validacao_1.erroDuplicado)(erro)) {
            return res.status(409).json({ erro: "CPF já cadastrado" });
        }
        if ((0, validacao_1.erroChaveEstrangeira)(erro)) {
            return res.status(400).json({ erro: "Psicólogo não existe!" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function atualizar(req, res) {
    try {
        const id = Number(req.params.id);
        const paciente = await (0, pacientes_service_1.buscarPacientePorId)(id);
        if (!paciente) {
            return res.status(404).json({ erro: "Paciente não encontrado" });
        }
        const isPsicologo = req.user.perfil === perfis_1.PSICOLOGO;
        if (isPsicologo && paciente.id_psicologo !== (await idDoPsicologoLogado(req))) {
            return res.status(403).json({ erro: "Acesso negado a este paciente" });
        }
        if (isPsicologo && req.body.idPsicologo !== undefined) {
            return res.status(403).json({ erro: "Somente o administrador altera o vínculo!" });
        }
        const status = req.body.status !== undefined ? String(req.body.status) : null;
        const cpf = req.body.cpf !== undefined ? String(req.body.cpf).trim() : null;
        const dtNascimento = req.body.dtNascimento !== undefined ? String(req.body.dtNascimento) : null;
        const idPsicologo = req.body.idPsicologo !== undefined ? Number(req.body.idPsicologo) : null;
        if (status !== null && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida!" });
        }
        if (cpf !== null && !(0, validacao_1.cpfValido)(cpf)) {
            return res.status(400).json({ erro: "CPF deve ter 11 números" });
        }
        if (dtNascimento !== null && !(0, validacao_1.dataValida)(dtNascimento)) {
            return res.status(400).json({ erro: "Data de nascimento inválida (use AAAA-MM-DD)" });
        }
        if (idPsicologo !== null && !Number.isInteger(idPsicologo)) {
            return res.status(400).json({ erro: "Psicólogo inválido!" });
        }
        await (0, pacientes_service_1.atualizarPaciente)(id, {
            idPsicologo,
            nome: req.body.nome ? String(req.body.nome).trim() : null,
            cpf,
            contato: req.body.contato ? String(req.body.contato) : null,
            dtNascimento,
            status,
        });
        let acao = "ATUALIZACAO_PACIENTE";
        if (idPsicologo !== null) {
            acao = "VINCULO_PACIENTE";
        }
        else if (status !== null) {
            acao = "ALTERACAO_SITUACAO_PACIENTE";
        }
        await (0, log_service_1.registrarLog)(req.user.id, acao, `Alterou o paciente ${paciente.nome_paciente}`, "pacientes", id);
        return res.json({ mensagem: "Paciente atualizado com sucelso!" });
    }
    catch (erro) {
        if ((0, validacao_1.erroDuplicado)(erro)) {
            return res.status(409).json({ erro: "CPF já cadastrado!" });
        }
        if ((0, validacao_1.erroChaveEstrangeira)(erro)) {
            return res.status(400).json({ erro: "Psicólogo não existe!" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
