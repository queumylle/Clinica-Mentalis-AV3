import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";

export interface Paciente extends RowDataPacket {
    id_paciente: number;
    id_psicologo: number;
    nome_psicologo: string;
    nome_paciente: string;
    cpf_paciente: string;
    contato_paciente: string | null;
    dt_nascimento: Date;
    status: string;
    dt_cadastro: Date;
}

const SELECT_BASE: string = 
    `SELECT pa.id_paciente, pa.id_psicologo, ps.nome_psicologo, pa.nome_paciente, pa.cpf_paciente,
           pa.contato_paciente, pa.dt_nascimento, pa.status, pa.dt_cadastro
      FROM pacientes pa
      JOIN psicologos ps ON ps.id_psicologo = pa.id_psicologo`;


export async function listarPacientes(
    nome: string,
    status: string,
    idPsicologo: number | null
): Promise<Paciente[]> {
    let sql: string = SELECT_BASE + " WHERE 1 = 1";
    const parametros: (string | number)[] = [];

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

    const [linhas] = await pool.query<Paciente[]>(sql, parametros);
    return linhas;
}


export async function buscarPacientePorId(id: number): Promise<Paciente | undefined> {
    const [linhas] = await pool.query<Paciente[]>(SELECT_BASE + " WHERE pa.id_paciente = ?", [id]);
    return linhas[0];
}


export interface NovoPaciente {
    idPsicologo: number;
    nome: string;
    cpf: string;
    contato: string | null;
    dtNascimento: string;
}


export async function criarPaciente(dados: NovoPaciente): Promise<number> {
    const [resultado] = await pool.query<ResultSetHeader>(
        `INSERT INTO pacientes (id_psicologo, nome_paciente, cpf_paciente, contato_paciente, dt_nascimento)
         VALUES (?, ?, ?, ?, ?)`,
        [dados.idPsicologo, dados.nome, dados.cpf, dados.contato, dados.dtNascimento]
    );
    return resultado.insertId;
}


export interface AlteracaoPaciente {
    idPsicologo: number | null;
    nome: string | null;
    cpf: string | null;
    contato: string | null;
    dtNascimento: string | null;
    status: string | null;
}


export async function atualizarPaciente(id: number, dados: AlteracaoPaciente): Promise<void> {
    await pool.query(
        `UPDATE pacientes
            SET id_psicologo = COALESCE(?, id_psicologo),
                nome_paciente = COALESCE(?, nome_paciente),
                cpf_paciente = COALESCE(?, cpf_paciente),
                contato_paciente = COALESCE(?, contato_paciente),
                dt_nascimento = COALESCE(?, dt_nascimento),
                status = COALESCE(?, status)
          WHERE id_paciente = ?`,
        [dados.idPsicologo, dados.nome, dados.cpf, dados.contato, dados.dtNascimento, dados.status, id]
    );
}