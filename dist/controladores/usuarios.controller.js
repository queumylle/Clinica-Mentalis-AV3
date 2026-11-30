"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listar = listar;
exports.consultar = consultar;
exports.cadastrar = cadastrar;
exports.atualizar = atualizar;
const log_service_1 = require("../servicos/log.service");
const usuarios_service_1 = require("../servicos/usuarios.service");
const validacao_1 = require("../utilitarios/validacao");
const SITUACOES = ["ativo", "inativo", "bloqueado"];
async function listar(req, res) {
    try {
        const status = String(req.query.status ?? "");
        if (status && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida" });
        }
        const usuarios = await (0, usuarios_service_1.listarUsuarios)(status);
        return res.json(usuarios);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
async function consultar(req, res) {
    try {
        const id = Number(req.params.id);
        const usuario = await (0, usuarios_service_1.buscarUsuarioPorId)(id);
        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }
        return res.json(usuario);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
async function cadastrar(req, res) {
    try {
        const novo = {
            nome: String(req.body.nome ?? "").trim(),
            email: String(req.body.email ?? "").trim(),
            senha: String(req.body.senha ?? ""),
            cpf: String(req.body.cpf ?? "").trim(),
            idPerfil: Number(req.body.idPerfil),
            telefone: req.body.telefone ? String(req.body.telefone) : null,
            cargo: req.body.cargo ? String(req.body.cargo) : null,
        };
        if (!novo.nome) {
            return res.status(400).json({ erro: "Informe o nome" });
        }
        if (!(0, validacao_1.emailValido)(novo.email)) {
            return res.status(400).json({ erro: "E-mail inválido" });
        }
        if (novo.senha.length < 8) {
            return res.status(400).json({ erro: "A senha precisa ter pelo menos 8 caracteres" });
        }
        if (!(0, validacao_1.cpfValido)(novo.cpf)) {
            return res.status(400).json({ erro: "CPF deve ter 11 números" });
        }
        if (!Number.isInteger(novo.idPerfil)) {
            return res.status(400).json({ erro: "Informe o perfil" });
        }
        const idNovo = await (0, usuarios_service_1.criarUsuario)(novo);
        await (0, log_service_1.registrarLog)(req.user.id, "CADASTRO_USUARIO", `Cadastrou o usuário ${novo.nome}`, "usuarios", idNovo);
        return res.status(201).json({ id: idNovo });
    }
    catch (erro) {
        if ((0, validacao_1.erroDuplicado)(erro)) {
            return res.status(409).json({ erro: "E-mail ou CPF já cadastrado" });
        }
        if ((0, validacao_1.erroChaveEstrangeira)(erro)) {
            return res.status(400).json({ erro: "Perfil não existe" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
async function atualizar(req, res) {
    try {
        const id = Number(req.params.id);
        const usuario = await (0, usuarios_service_1.buscarUsuarioPorId)(id);
        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }
        const idPerfil = req.body.idPerfil !== undefined ? Number(req.body.idPerfil) : null;
        const status = req.body.status !== undefined ? String(req.body.status) : null;
        if (id === req.user.id && (idPerfil !== null || status !== null)) {
            return res.status(403).json({ erro: "Você não pode alterar o seu próprio perfil ou situação" });
        }
        if (status !== null && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida" });
        }
        if (idPerfil !== null && !Number.isInteger(idPerfil)) {
            return res.status(400).json({ erro: "Perfil inválido" });
        }
        await (0, usuarios_service_1.atualizarUsuario)(id, {
            nome: req.body.nome ? String(req.body.nome).trim() : null,
            idPerfil: idPerfil,
            status: status,
            telefone: req.body.telefone ? String(req.body.telefone) : null,
            cargo: req.body.cargo ? String(req.body.cargo) : null,
        });
        let acao = "ATUALIZACAO_USUARIO";
        if (status !== null) {
            acao = "ALTERACAO_SITUACAO_USUARIO";
        }
        else if (idPerfil !== null) {
            acao = "ALTERACAO_PERFIL_USUARIO";
        }
        await (0, log_service_1.registrarLog)(req.user.id, acao, `Alterou o usuário ${usuario.nome_func}`, "usuarios", id);
        return res.json({ mensagem: "Usuário atualizado" });
    }
    catch (erro) {
        if ((0, validacao_1.erroChaveEstrangeira)(erro)) {
            return res.status(400).json({ erro: "Perfil não existe" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
