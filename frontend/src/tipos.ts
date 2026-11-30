export interface Perfil {
    id_perfil: number;
    nome_perfil: string;
}

export interface UsuarioItem {
    id_usuario: number;
    nome_func: string;
    email_func: string;
    cpf_func: string;
    telefone_func: string | null;
    cargo_funcionario: string | null;
    status: string;
    id_perfil: number;
    nome_perfil: string;
}

export interface Psicologo {
    id_psicologo: number;
    id_usuario: number;
    crp: string;
    nome_psicologo: string;
    email_psicologo: string;
}

export interface Contexto {
    id_contexto: number;
    nome_contexto: string;
}

export interface Paciente {
    id_paciente: number;
    id_psicologo: number;
    nome_psicologo: string;
    nome_paciente: string;
    cpf_paciente: string;
    contato_paciente: string | null;
    dt_nascimento: string;
    status: string;
}

export interface Agendamento {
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

export interface LogAcao {
    id_log: number;
    acao: string;
    detalhes: string | null;
    dt_hora: string;
    nome_func: string;
}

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