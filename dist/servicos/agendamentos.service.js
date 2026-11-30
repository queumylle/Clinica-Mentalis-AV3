"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarAgendamentos = listarAgendamentos;
exports.buscarAgendamentoPorId = buscarAgendamentoPorId;
exports.existeConflito = existeConflito;
exports.criarAgendamento = criarAgendamento;
exports.atualizarStatusAgendamento = atualizarStatusAgendamento;
const db_1 = require("../config/db");
const SELECT_BASE = `SELECT a.id_agendamento, a.id_psicologo, ps.nome_psicologo, a.id_paciente, pa.nome_paciente,
           a.dt_hora_inicio, a.dt_hora_fim, a.status, a.observacao
      FROM agendamentos a
      JOIN psicologos ps ON ps.id_psicologo = a.id_psicologo
      JOIN pacientes pa ON pa.id_paciente = a.id_paciente`;
async function listarAgendamentos(idPsicologo) {
    let sql = SELECT_BASE;
    const parametros = [];
    if (idPsicologo !== null) {
        sql += " WHERE a.id_psicologo = ?";
        parametros.push(idPsicologo);
    }
    sql += " ORDER BY a.dt_hora_inicio";
    const [linhas] = await db_1.pool.query(sql, parametros);
    return linhas;
}
async function buscarAgendamentoPorId(id) {
    const [linhas] = await db_1.pool.query(SELECT_BASE + " WHERE a.id_agendamento = ?", [id]);
    return linhas[0];
}
//evita duplo agendamento
async function existeConflito(idPsicologo, inicio, duracao) {
    const [linhas] = await db_1.pool.query(`SELECT id_agendamento FROM agendamentos
          WHERE id_psicologo = ?
            AND status IN ('agendado', 'confirmado')
            AND dt_hora_inicio < DATE_ADD(?, INTERVAL ? MINUTE)
            AND dt_hora_fim > ?
          LIMIT 1`, [idPsicologo, inicio, duracao, inicio]);
    return linhas.length > 0;
}
async function criarAgendamento(dados) {
    const [resultado] = await db_1.pool.query(`INSERT INTO agendamentos (id_psicologo, id_paciente, dt_hora_inicio, dt_hora_fim, observacao)
         VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? MINUTE), ?)`, [dados.idPsicologo, dados.idPaciente, dados.inicio, dados.inicio, dados.duracao, dados.observacao]);
    return resultado.insertId;
}
async function atualizarStatusAgendamento(id, status) {
    await db_1.pool.query("UPDATE agendamentos SET status = ? WHERE id_agendamento = ?", [status, id]);
}
