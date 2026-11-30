"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buscarUsuarioPorEmail = buscarUsuarioPorEmail;
exports.validarLogin = validarLogin;
exports.gerarToken = gerarToken;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../config/db");
async function buscarUsuarioPorEmail(email) {
    const [linhas] = await db_1.pool.query(`SELECT u.id_usuario, u.nome_func, u.email_func, u.senha_hash, u.status, p.nome_perfil
           FROM usuarios u
           JOIN perfis p ON p.id_perfil = u.id_perfil
          WHERE u.email_func = ?`, [email]);
    return linhas[0];
}
async function validarLogin(email, senha) {
    const usuario = await buscarUsuarioPorEmail(email);
    if (!usuario) {
        return null;
    }
    const senhaCorreta = await bcryptjs_1.default.compare(senha, usuario.senha_hash);
    if (!senhaCorreta) {
        return null;
    }
    return usuario;
}
function gerarToken(usuario) {
    const segredo = process.env.JWT_SECRET;
    return jsonwebtoken_1.default.sign({ id: usuario.id_usuario, perfil: usuario.nome_perfil }, segredo, { expiresIn: "8h" });
}
