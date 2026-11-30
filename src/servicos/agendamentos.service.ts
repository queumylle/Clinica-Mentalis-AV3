import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";

export interface Agendamento extends RowDataPacket {
    id_agendamento: number;
    id_psicologo: number;
    nome_psicologo: string;
    id_paciente: number;
    nome_paciente: string;
    dt_hora_inicio: string;
    dt_hora_fim: string;
    status: string;
    observacao: string | null;
}

const SELECT_BASE: string = 
`SELECT a.id_agendamento, a.id_psicologo, ps.nome_psicologo, a.id_paciente, pa.nome_paciente,
           a.dt_hora_inicio, a.dt_hora_fim, a.status, a.observacao
      FROM agendamentos a
      JOIN psicologos ps ON ps.id_psicologo = a.id_psicologo
      JOIN pacientes pa ON pa.id_paciente = a.id_paciente`;


export async function listarAgendamentos(idPsicologo: number | null): Promise<Agendamento[]> {
    let sql: string = SELECT_BASE;
    const parametros: number[] = [];

    if (idPsicologo !== null) {
        sql += " WHERE a.id_psicologo = ?";
        parametros.push(idPsicologo);
    }
    sql += " ORDER BY a.dt_hora_inicio";

    const [linhas] = await pool.query<Agendamento[]>(sql, parametros);
    return linhas;
}

export async function buscarAgendamentoPorId(id: number): Promise<Agendamento | undefined> {
    const [linhas] = await pool.query<Agendamento[]>(SELECT_BASE + " WHERE a.id_agendamento = ?", [id]);
    return linhas[0];
}

//evita duplo agendamento
export async function existeConflito(idPsicologo: number, inicio: string, duracao: number): Promise<boolean> {
    const [linhas] = await pool.query<RowDataPacket[]>(
        `SELECT id_agendamento FROM agendamentos
          WHERE id_psicologo = ?
            AND status IN ('agendado', 'confirmado')
            AND dt_hora_inicio < DATE_ADD(?, INTERVAL ? MINUTE)
            AND dt_hora_fim > ?
          LIMIT 1`,
        [idPsicologo, inicio, duracao, inicio]
    );
    return linhas.length > 0;
}

export interface NovoAgendamento {
    idPsicologo: number;
    idPaciente: number;
    inicio: string;
    duracao: number;
    observacao: string | null;
}

export async function criarAgendamento(dados: NovoAgendamento): Promise<number> {
    const [resultado] = await pool.query<ResultSetHeader>(
        `INSERT INTO agendamentos (id_psicologo, id_paciente, dt_hora_inicio, dt_hora_fim, observacao)
         VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? MINUTE), ?)`,
        [dados.idPsicologo, dados.idPaciente, dados.inicio, dados.inicio, dados.duracao, dados.observacao]
    );
    return resultado.insertId;
}

export async function atualizarStatusAgendamento(id: number, status: string): Promise<void> {
    await pool.query("UPDATE agendamentos SET status = ? WHERE id_agendamento = ?", [status, id]);
}