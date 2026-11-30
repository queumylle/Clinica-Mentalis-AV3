"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registrarLog = registrarLog;
exports.listarLogs = listarLogs;
const db_1 = require("../config/db");
async function registrarLog(idUsuario, acao, detalhes, tabela = null, idRegistro = null) {
    await db_1.pool.query(`INSERT INTO logs_acoes (id_usuario, acao, tabela_afetada, id_registro, detalhes) VALUES (?, ?, ?, ?, ?)`, [idUsuario, acao, tabela, idRegistro, detalhes]);
}
async function listarLogs(limite) {
    const [linhas] = await db_1.pool.query(`SELECT l.id_log, l.acao, l.tabela_afetada, l.id_registro, l.detalhes, l.dt_hora, u.nome_func
           FROM logs_acoes l
           JOIN usuarios u ON u.id_usuario = l.id_usuario
          ORDER BY l.id_log DESC
          LIMIT ?`, [limite]);
    return linhas;
}
