"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarPsicologos = listarPsicologos;
exports.buscarPsicologoPorId = buscarPsicologoPorId;
exports.buscarPsicologoPorUsuario = buscarPsicologoPorUsuario;
exports.criarPsicologo = criarPsicologo;
exports.atualizarPsicologo = atualizarPsicologo;
exports.definirContextos = definirContextos;
exports.idDoPsicologoPorUsuario = idDoPsicologoPorUsuario;
exports.listarContextosDoPsicologo = listarContextosDoPsicologo;
const db_1 = require("../config/db");
async function listarPsicologos() {
    const [linhas] = await db_1.pool.query("SELECT id_psicologo, id_usuario, crp, nome_psicologo, email_psicologo FROM psicologos ORDER BY nome_psicologo");
    return linhas;
}
async function buscarPsicologoPorId(id) {
    const [linhas] = await db_1.pool.query("SELECT id_psicologo, id_usuario, crp, nome_psicologo, email_psicologo FROM psicologos WHERE id_psicologo = ?", [id]);
    return linhas[0];
}
async function buscarPsicologoPorUsuario(idUsuario) {
    const [linhas] = await db_1.pool.query("SELECT id_psicologo, id_usuario, crp, nome_psicologo, email_psicologo FROM psicologos WHERE id_usuario = ?", [idUsuario]);
    return linhas[0];
}
async function criarPsicologo(idUsuario, crp) {
    const [resultado] = await db_1.pool.query(`INSERT INTO psicologos (id_usuario, crp, nome_psicologo, email_psicologo)
         SELECT id_usuario, ?, nome_func, email_func FROM usuarios WHERE id_usuario = ?`, [crp, idUsuario]);
    return resultado.insertId;
}
async function atualizarPsicologo(id, nome, email) {
    await db_1.pool.query(`UPDATE psicologos
            SET nome_psicologo = COALESCE(?, nome_psicologo),
                email_psicologo = COALESCE(?, email_psicologo)
          WHERE id_psicologo = ?`, [nome, email, id]);
}
async function definirContextos(idPsicologo, contextos) {
    await db_1.pool.query("DELETE FROM psicologo_has_contexto WHERE id_psicologo = ?", [idPsicologo]);
    for (const idContexto of contextos) {
        await db_1.pool.query("INSERT INTO psicologo_has_contexto (id_psicologo, id_contexto) VALUES (?, ?)", [idPsicologo, idContexto]);
    }
}
async function idDoPsicologoPorUsuario(idUsuario) {
    const psicologo = await buscarPsicologoPorUsuario(idUsuario);
    return psicologo ? psicologo.id_psicologo : null;
}
async function listarContextosDoPsicologo(idPsicologo) {
    const [linhas] = await db_1.pool.query(`SELECT c.id_contexto, c.nome_contexto
           FROM psicologo_has_contexto pc
           JOIN contextos c ON c.id_contexto = pc.id_contexto
          WHERE pc.id_psicologo = ?
          ORDER BY c.nome_contexto`, [idPsicologo]);
    return linhas;
}
