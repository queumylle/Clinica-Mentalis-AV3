"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.logout = logout;
const auth_service_1 = require("../servicos/auth.service");
const log_service_1 = require("../servicos/log.service");
//no login
async function login(req, res) {
    try {
        const email = req.body.email;
        const senha = req.body.senha;
        // validação da entrada 
        if (!email || !senha) {
            return res.status(400).json({ erro: "Informe e-mail e senha" });
        }
        const usuario = await (0, auth_service_1.validarLogin)(email, senha);
        if (!usuario) {
            return res.status(401).json({ erro: "E-mail ou senha inválidos" });
        }
        if (usuario.status !== "ativo") {
            return res.status(403).json({ erro: "Usuário inativo ou bloqueado" });
        }
        const token = (0, auth_service_1.gerarToken)(usuario);
        await (0, log_service_1.registrarLog)(usuario.id_usuario, "LOGIN", "Login realizado");
        return res.json({
            token: token,
            usuario: {
                id: usuario.id_usuario,
                nome: usuario.nome_func,
                email: usuario.email_func,
                perfil: usuario.nome_perfil,
            },
        });
    }
    catch (erro) { //mySQL desligado
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
//no logout
async function logout(req, res) {
    try {
        if (req.user) {
            await (0, log_service_1.registrarLog)(req.user.id, "LOGOUT", "Logout realizado");
        }
        //o token é "apagado"
        return res.json({ mensagem: "Logout realizado" });
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
