import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";


export interface Psicologo extends RowDataPacket {
    id_psicologo: number;
    id_usuario: number;
    crp: string;
    nome_psicologo: string;
    email_psicologo: string;
}


export async function listarPsicologos(): Promise<Psicologo[]> {
    const [linhas] = await pool.query<Psicologo[]>(
        "SELECT id_psicologo, id_usuario, crp, nome_psicologo, email_psicologo FROM psicologos ORDER BY nome_psicologo"
    );
    return linhas;
}


export async function buscarPsicologoPorId(id: number): Promise<Psicologo | undefined> {
    const [linhas] = await pool.query<Psicologo[]>(
        "SELECT id_psicologo, id_usuario, crp, nome_psicologo, email_psicologo FROM psicologos WHERE id_psicologo = ?",
        [id]
    );
    return linhas[0];
}


export async function buscarPsicologoPorUsuario(idUsuario: number): Promise<Psicologo | undefined> {
    const [linhas] = await pool.query<Psicologo[]>(
        "SELECT id_psicologo, id_usuario, crp, nome_psicologo, email_psicologo FROM psicologos WHERE id_usuario = ?",
        [idUsuario]
    );
    return linhas[0];
}


export async function criarPsicologo(idUsuario: number, crp: string): Promise<number> {
    const [resultado] = await pool.query<ResultSetHeader>(
        `INSERT INTO psicologos (id_usuario, crp, nome_psicologo, email_psicologo)
         SELECT id_usuario, ?, nome_func, email_func FROM usuarios WHERE id_usuario = ?`,
        [crp, idUsuario]
    );
    return resultado.insertId;
}


export async function atualizarPsicologo(id: number, nome: string | null, email: string | null): Promise<void> {
    await pool.query(
        `UPDATE psicologos
            SET nome_psicologo = COALESCE(?, nome_psicologo),
                email_psicologo = COALESCE(?, email_psicologo)
          WHERE id_psicologo = ?`,
        [nome, email, id]
    );
}


export async function definirContextos(idPsicologo: number, contextos: number[]): Promise<void> {
    await pool.query("DELETE FROM psicologo_has_contexto WHERE id_psicologo = ?", [idPsicologo]);

    for (const idContexto of contextos) {
        await pool.query(
            "INSERT INTO psicologo_has_contexto (id_psicologo, id_contexto) VALUES (?, ?)",
            [idPsicologo, idContexto]
        );
    }
}


export async function idDoPsicologoPorUsuario(idUsuario: number): Promise<number | null> {
    const psicologo: Psicologo | undefined = await buscarPsicologoPorUsuario(idUsuario);
    return psicologo ? psicologo.id_psicologo : null;
}


export async function listarContextosDoPsicologo(idPsicologo: number): Promise<RowDataPacket[]> {
    const [linhas] = await pool.query<RowDataPacket[]>(
        
        `SELECT c.id_contexto, c.nome_contexto
           FROM psicologo_has_contexto pc
           JOIN contextos c ON c.id_contexto = pc.id_contexto
          WHERE pc.id_psicologo = ?
          ORDER BY c.nome_contexto`,
        [idPsicologo]
    );
    return linhas;
}