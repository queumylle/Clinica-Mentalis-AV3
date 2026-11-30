"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarPacientes = listarPacientes;
exports.buscarPacientePorId = buscarPacientePorId;
exports.criarPaciente = criarPaciente;
exports.atualizarPaciente = atualizarPaciente;
const db_1 = require("../config/db");
const SELECT_BASE = `SELECT pa.id_paciente, pa.id_psicologo, ps.nome_psicologo, pa.nome_paciente, pa.cpf_paciente,
           pa.contato_paciente, pa.dt_nascimento, pa.status, pa.dt_cadastro
      FROM pacientes pa
      JOIN psicologos ps ON ps.id_psicologo = pa.id_psicologo`;
async function listarPacientes(nome, status, idPsicologo) {
    let sql = SELECT_BASE + " WHERE 1 = 1";
    const parametros = [];
    if (nome) {
        sql += " AND pa.nome_paciente LIKE ?";
        parametros.push(`%${nome}%`);
    }
    if (status) {
        sql += " AND pa.status = ?";
        parametros.push(status);
    }
    if (idPsicologo !== null) {
        sql += " AND pa.id_psicologo = ?";
        parametros.push(idPsicologo);
    }
    sql += " ORDER BY pa.nome_paciente";
    const [linhas] = await db_1.pool.query(sql, parametros);
    return linhas;
}
async function buscarPacientePorId(id) {
    const [linhas] = await db_1.pool.query(SELECT_BASE + " WHERE pa.id_paciente = ?", [id]);
    return linhas[0];
}
async function criarPaciente(dados) {
    const [resultado] = await db_1.pool.query(`INSERT INTO pacientes (id_psicologo, nome_paciente, cpf_paciente, contato_paciente, dt_nascimento)
         VALUES (?, ?, ?, ?, ?)`, [dados.idPsicologo, dados.nome, dados.cpf, dados.contato, dados.dtNascimento]);
    return resultado.insertId;
}
async function atualizarPaciente(id, dados) {
    await db_1.pool.query(`UPDATE pacientes
            SET id_psicologo = COALESCE(?, id_psicologo),
                nome_paciente = COALESCE(?, nome_paciente),
                cpf_paciente = COALESCE(?, cpf_paciente),
                contato_paciente = COALESCE(?, contato_paciente),
                dt_nascimento = COALESCE(?, dt_nascimento),
                status = COALESCE(?, status)
          WHERE id_paciente = ?`, [dados.idPsicologo, dados.nome, dados.cpf, dados.contato, dados.dtNascimento, dados.status, id]);
}
