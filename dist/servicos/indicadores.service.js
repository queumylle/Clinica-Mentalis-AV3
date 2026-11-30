"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buscarIndicadores = buscarIndicadores;
const db_1 = require("../config/db");
async function contar(sql, parametros = []) {
    const [linhas] = await db_1.pool.query(sql, parametros);
    return Number(linhas[0].total);
}
async function buscarIndicadores(idPsicologo) {
    const filtroPaciente = idPsicologo !== null ? " AND id_psicologo = ?" : "";
    const filtroAgenda = idPsicologo !== null ? " AND id_psicologo = ?" : "";
    const parametros = idPsicologo !== null ? [idPsicologo] : [];
    return {
        usuariosAtivos: await contar("SELECT COUNT(*) AS total FROM usuarios WHERE status = 'ativo'"),
        usuariosInativos: await contar("SELECT COUNT(*) AS total FROM usuarios WHERE status = 'inativo'"),
        usuariosBloqueados: await contar("SELECT COUNT(*) AS total FROM usuarios WHERE status = 'bloqueado'"),
        psicologos: await contar("SELECT COUNT(*) AS total FROM psicologos"),
        pacientesAtivos: await contar(`SELECT COUNT(*) AS total FROM pacientes WHERE status = 'ativo'${filtroPaciente}`, parametros),
        pacientesInativos: await contar(`SELECT COUNT(*) AS total FROM pacientes WHERE status = 'inativo'${filtroPaciente}`, parametros),
        agendamentosHoje: await contar(`SELECT COUNT(*) AS total FROM agendamentos WHERE DATE(dt_hora_inicio) = CURDATE() AND status <> 'cancelado'${filtroAgenda}`, parametros),
        agendamentosAConfirmar: await contar(`SELECT COUNT(*) AS total FROM agendamentos WHERE status = 'agendado'${filtroAgenda}`, parametros),
    };
}
