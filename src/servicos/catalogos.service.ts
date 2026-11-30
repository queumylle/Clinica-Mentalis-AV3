import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";

export async function listarPerfis(): Promise<RowDataPacket[]> {
    const [linhas] = await pool.query<RowDataPacket[]>(

        "SELECT id_perfil, nome_perfil, descricao FROM perfis ORDER BY id_perfil"

    );
    return linhas;
}

export async function listarContextos(): Promise<RowDataPacket[]> {
    const [linhas] = await pool.query<RowDataPacket[]>(

        "SELECT id_contexto, nome_contexto FROM contextos ORDER BY nome_contexto"
        
    );
    return linhas;
}