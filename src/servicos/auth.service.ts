import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";

export interface Usuario extends RowDataPacket {
    id_usuario: number;
    nome_func: string;
    email_func: string;
    senha_hash: string;
    status: string;
    nome_perfil: string;
}

export async function buscarUsuarioPorEmail(email: string): Promise<Usuario | undefined> {
    const [linhas] = await pool.query<Usuario[]>(
        `SELECT u.id_usuario, u.nome_func, u.email_func, u.senha_hash, u.status, p.nome_perfil
           FROM usuarios u
           JOIN perfis p ON p.id_perfil = u.id_perfil
          WHERE u.email_func = ?`,
        [email]
    );
    return linhas[0];
}

export async function validarLogin(email: string, senha: string): Promise<Usuario | null> {
    const usuario: Usuario | undefined = await buscarUsuarioPorEmail(email);
    if (!usuario) {
        return null;
    }

    const senhaCorreta: boolean = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaCorreta) {
        return null;
    }

    return usuario;
}

export function gerarToken(usuario: Usuario): string {
    const segredo: string = process.env.JWT_SECRET as string;
    return jwt.sign(
        { id: usuario.id_usuario, perfil: usuario.nome_perfil },
        segredo,
        { expiresIn: "8h" }
    );
}