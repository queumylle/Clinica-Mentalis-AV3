import bcrypt from "bcryptjs";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";

export interface UsuarioLista extends RowDataPacket {
    id_usuario: number;
    nome_func: string;
    email_func: string;
    cpf_func: string;
    telefone_func: string | null;
    cargo_funcionario: string | null;
    status: string;
    id_perfil: number;
    nome_perfil: string;
    dt_cadastro: Date;
}


const CAMPOS: string = `u.id_usuario, u.nome_func, u.email_func, u.cpf_func, u.telefone_func,
    u.cargo_funcionario, u.status, u.id_perfil, p.nome_perfil, u.dt_cadastro`;


export async function listarUsuarios(status: string): Promise<UsuarioLista[]> {
    let sql: string = `SELECT ${CAMPOS} FROM usuarios u JOIN perfis p ON p.id_perfil = u.id_perfil`;
    const parametros: string[] = [];

    if (status) {
        sql += " WHERE u.status = ?";
        parametros.push(status);
    }
    sql += " ORDER BY u.nome_func";

    const [linhas] = await pool.query<UsuarioLista[]>(sql, parametros);
    return linhas;
}


export async function buscarUsuarioPorId(id: number): Promise<UsuarioLista | undefined> {
    const [linhas] = await pool.query<UsuarioLista[]>(
        `SELECT ${CAMPOS} FROM usuarios u JOIN perfis p ON p.id_perfil = u.id_perfil
          WHERE u.id_usuario = ?`,
        [id]
    );
    return linhas[0];
}


export interface NovoUsuario {
    nome: string;
    email: string;
    senha: string;
    cpf: string;
    idPerfil: number;
    telefone: string | null;
    cargo: string | null;
}


export async function criarUsuario(dados: NovoUsuario): Promise<number> {
    const hash: string = await bcrypt.hash(dados.senha, 10);
    const [resultado] = await pool.query<ResultSetHeader>(
        `INSERT INTO usuarios (id_perfil, nome_func, email_func, senha_hash, cpf_func, telefone_func, cargo_funcionario)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [dados.idPerfil, dados.nome, dados.email, hash, dados.cpf, dados.telefone, dados.cargo]
    );
    return resultado.insertId;
}


export interface AlteracaoUsuario {
    nome: string | null;
    idPerfil: number | null;
    status: string | null;
    telefone: string | null;
    cargo: string | null;
}


export async function atualizarUsuario(id: number, dados: AlteracaoUsuario): Promise<void> {
    await pool.query(
        `UPDATE usuarios
            SET nome_func = COALESCE(?, nome_func),
                id_perfil = COALESCE(?, id_perfil),
                status = COALESCE(?, status),
                telefone_func = COALESCE(?, telefone_func),
                cargo_funcionario = COALESCE(?, cargo_funcionario)
          WHERE id_usuario = ?`,
        [dados.nome, dados.idPerfil, dados.status, dados.telefone, dados.cargo, id]
    );
}