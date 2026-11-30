import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";


export interface Indicadores {
    usuariosAtivos: number;
    usuariosInativos: number;
    usuariosBloqueados: number;
    psicologos: number;
    pacientesAtivos: number;
    pacientesInativos: number;
    agendamentosHoje: number;
    agendamentosAConfirmar: number;
}


async function contar(sql: string, parametros: number[] = []): Promise<number> {
    const [linhas] = await pool.query<RowDataPacket[]>(sql, parametros);
    return Number(linhas[0].total);
}


export async function buscarIndicadores(idPsicologo: number | null): Promise<Indicadores> {
    const filtroPaciente: string = idPsicologo !== null ? " AND id_psicologo = ?" : "";
    const filtroAgenda: string = idPsicologo !== null ? " AND id_psicologo = ?" : "";
    const parametros: number[] = idPsicologo !== null ? [idPsicologo] : [];

    return {
        usuariosAtivos: await contar("SELECT COUNT(*) AS total FROM usuarios WHERE status = 'ativo'"),
        usuariosInativos: await contar("SELECT COUNT(*) AS total FROM usuarios WHERE status = 'inativo'"),
        usuariosBloqueados: await contar("SELECT COUNT(*) AS total FROM usuarios WHERE status = 'bloqueado'"),
        psicologos: await contar("SELECT COUNT(*) AS total FROM psicologos"),
        pacientesAtivos: await contar(`SELECT COUNT(*) AS total FROM pacientes WHERE status = 'ativo'${filtroPaciente}`, parametros),
        pacientesInativos: await contar(`SELECT COUNT(*) AS total FROM pacientes WHERE status = 'inativo'${filtroPaciente}`, parametros),
        agendamentosHoje: await contar(
            `SELECT COUNT(*) AS total FROM agendamentos WHERE DATE(dt_hora_inicio) = CURDATE() AND status <> 'cancelado'${filtroAgenda}`,
            parametros
        ),
        agendamentosAConfirmar: await contar(
            `SELECT COUNT(*) AS total FROM agendamentos WHERE status = 'agendado'${filtroAgenda}`,
            parametros
        ),
    };
}