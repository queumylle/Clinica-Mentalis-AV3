"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarPerfis = listarPerfis;
exports.listarContextos = listarContextos;
const db_1 = require("../config/db");
async function listarPerfis() {
    const [linhas] = await db_1.pool.query("SELECT id_perfil, nome_perfil, descricao FROM perfis ORDER BY id_perfil");
    return linhas;
}
async function listarContextos() {
    const [linhas] = await db_1.pool.query("SELECT id_contexto, nome_contexto FROM contextos ORDER BY nome_contexto");
    return linhas;
}
