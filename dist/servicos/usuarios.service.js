"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarUsuarios = listarUsuarios;
exports.buscarUsuarioPorId = buscarUsuarioPorId;
exports.criarUsuario = criarUsuario;
exports.atualizarUsuario = atualizarUsuario;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../config/db");
const CAMPOS = `u.id_usuario, u.nome_func, u.email_func, u.cpf_func, u.telefone_func,
    u.cargo_funcionario, u.status, u.id_perfil, p.nome_perfil, u.dt_cadastro`;
async function listarUsuarios(status) {
    let sql = `SELECT ${CAMPOS} FROM usuarios u JOIN perfis p ON p.id_perfil = u.id_perfil`;
    const parametros = [];
    if (status) {
        sql += " WHERE u.status = ?";
        parametros.push(status);
    }
    sql += " ORDER BY u.nome_func";
    const [linhas] = await db_1.pool.query(sql, parametros);
    return linhas;
}
async function buscarUsuarioPorId(id) {
    const [linhas] = await db_1.pool.query(`SELECT ${CAMPOS} FROM usuarios u JOIN perfis p ON p.id_perfil = u.id_perfil
          WHERE u.id_usuario = ?`, [id]);
    return linhas[0];
}
async function criarUsuario(dados) {
    const hash = await bcryptjs_1.default.hash(dados.senha, 10);
    const [resultado] = await db_1.pool.query(`INSERT INTO usuarios (id_perfil, nome_func, email_func, senha_hash, cpf_func, telefone_func, cargo_funcionario)
         VALUES (?, ?, ?, ?, ?, ?, ?)`, [dados.idPerfil, dados.nome, dados.email, hash, dados.cpf, dados.telefone, dados.cargo]);
    return resultado.insertId;
}
async function atualizarUsuario(id, dados) {
    await db_1.pool.query(`UPDATE usuarios
            SET nome_func = COALESCE(?, nome_func),
                id_perfil = COALESCE(?, id_perfil),
                status = COALESCE(?, status),
                telefone_func = COALESCE(?, telefone_func),
                cargo_funcionario = COALESCE(?, cargo_funcionario)
          WHERE id_usuario = ?`, [dados.nome, dados.idPerfil, dados.status, dados.telefone, dados.cargo, id]);
}
