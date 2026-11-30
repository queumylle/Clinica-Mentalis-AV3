"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listar = listar;
exports.cadastrar = cadastrar;
exports.atualizar = atualizar;
exports.atualizarContextos = atualizarContextos;
exports.consultarContextos = consultarContextos;
const log_service_1 = require("../servicos/log.service");
const usuarios_service_1 = require("../servicos/usuarios.service");
const validacao_1 = require("../utilitarios/validacao");
const perfis_1 = require("../utilitarios/perfis");
const psicologos_service_1 = require("../servicos/psicologos.service");
async function listar(req, res) {
    try {
        if (req.user.perfil === perfis_1.PSICOLOGO) {
            const eu = await (0, psicologos_service_1.buscarPsicologoPorUsuario)(req.user.id);
            return res.json(eu ? [eu] : []);
        }
        const lista = await (0, psicologos_service_1.listarPsicologos)();
        return res.json(lista);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function cadastrar(req, res) {
    try {
        const idUsuario = Number(req.body.idUsuario);
        const crp = String(req.body.crp ?? "").trim();
        if (!Number.isInteger(idUsuario) || !crp) {
            return res.status(400).json({ erro: "Informe o usuário e o CRP" });
        }
        const usuario = await (0, usuarios_service_1.buscarUsuarioPorId)(idUsuario);
        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }
        if (usuario.nome_perfil !== perfis_1.PSICOLOGO) {
            return res.status(400).json({ erro: "O usuário precisa ter o perfil de psicólogo" });
        }
        const idNovo = await (0, psicologos_service_1.criarPsicologo)(idUsuario, crp);
        await (0, log_service_1.registrarLog)(req.user.id, "CADASTRO_PSICOLOGO", `Cadastrou o psicólogo ${usuario.nome_func}`, "psicologos", idNovo);
        return res.status(201).json({ id: idNovo });
    }
    catch (erro) {
        if ((0, validacao_1.erroDuplicado)(erro)) {
            return res.status(409).json({ erro: "CRP já cadastrado ou usuário já é psicólogo :/" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function podeEditar(req, psicologo) {
    return req.user.perfil === perfis_1.ADMIN || psicologo.id_usuario === req.user.id;
}
async function atualizar(req, res) {
    try {
        const id = Number(req.params.id);
        const psicologo = await (0, psicologos_service_1.buscarPsicologoPorId)(id);
        if (!psicologo) {
            return res.status(404).json({ erro: "Psicólogo não encontrado" });
        }
        if (!(await podeEditar(req, psicologo))) {
            return res.status(403).json({ erro: "Acesso negado!" });
        }
        const nome = req.body.nome ? String(req.body.nome).trim() : null;
        const email = req.body.email ? String(req.body.email).trim() : null;
        if (email !== null && !(0, validacao_1.emailValido)(email)) {
            return res.status(400).json({ erro: "E-mail inválido!" });
        }
        await (0, psicologos_service_1.atualizarPsicologo)(id, nome, email);
        await (0, log_service_1.registrarLog)(req.user.id, "ATUALIZACAO_PSICOLOGO", `Alterou o psicólogo ${psicologo.nome_psicologo}`, "psicologos", id);
        return res.json({ mensagem: "Psicólogo atualizado com sucelso!" });
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function atualizarContextos(req, res) {
    try {
        const id = Number(req.params.id);
        const psicologo = await (0, psicologos_service_1.buscarPsicologoPorId)(id);
        if (!psicologo) {
            return res.status(404).json({ erro: "Psicólogo não encontrado" });
        }
        if (!(await podeEditar(req, psicologo))) {
            return res.status(403).json({ erro: "Acesso negado!" });
        }
        const contextos = Array.isArray(req.body.contextos) ? req.body.contextos.map(Number) : [];
        if (contextos.some((c) => !Number.isInteger(c))) {
            return res.status(400).json({ erro: "Áreas de atuação inválidas!" });
        }
        await (0, psicologos_service_1.definirContextos)(id, contextos);
        await (0, log_service_1.registrarLog)(req.user.id, "ATUALIZACAO_AREAS", `Alterou as áreas de ${psicologo.nome_psicologo}`, "psicologos", id);
        return res.json({ mensagem: "Áreas de atuação atualizadas com sucelso!" });
    }
    catch (erro) {
        if ((0, validacao_1.erroChaveEstrangeira)(erro)) {
            return res.status(400).json({ erro: "Alguma área de atuação não existe!" });
        }
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function consultarContextos(req, res) {
    try {
        const id = Number(req.params.id);
        const psicologo = await (0, psicologos_service_1.buscarPsicologoPorId)(id);
        if (!psicologo) {
            return res.status(404).json({ erro: "Psicólogo não encontrado" });
        }
        if (!(await podeEditar(req, psicologo))) {
            return res.status(403).json({ erro: "Acesso negado" });
        }
        return res.json(await (0, psicologos_service_1.listarContextosDoPsicologo)(id));
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor  );" });
    }
}
