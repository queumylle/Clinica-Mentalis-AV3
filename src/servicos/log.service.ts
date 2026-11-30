import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";

export async function registrarLog(
    idUsuario: number,
    acao: string,
    detalhes: string,
    tabela: string | null = null,
    idRegistro: number | null = null
): Promise<void> {
    await pool.query(
        `INSERT INTO logs_acoes (id_usuario, acao, tabela_afetada, id_registro, detalhes) VALUES (?, ?, ?, ?, ?)`,
        [idUsuario, acao, tabela, idRegistro, detalhes]
    );
}

export interface LogAcao extends RowDataPacket {
    id_log: number;
    acao: string;
    tabela_afetada: string | null;
    id_registro: number | null;
    detalhes: string | null;
    dt_hora: Date;
    nome_func: string;
}

export async function listarLogs(limite: number): Promise<LogAcao[]> {
    const [linhas] = await pool.query<LogAcao[]>(
        `SELECT l.id_log, l.acao, l.tabela_afetada, l.id_registro, l.detalhes, l.dt_hora, u.nome_func
           FROM logs_acoes l
           JOIN usuarios u ON u.id_usuario = l.id_usuario
          ORDER BY l.id_log DESC
          LIMIT ?`,
        [limite]
    );
    return linhas;
}
