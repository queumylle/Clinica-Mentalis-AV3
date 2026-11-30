import { Response } from "express";
import { RequestComUsuario } from "../middlewares/auth";
import { registrarLog } from "../servicos/log.service";
import { buscarPsicologoPorUsuario, Psicologo } from "../servicos/psicologos.service";
import { PSICOLOGO } from "../utilitarios/perfis";
import { cpfValido, dataValida, erroChaveEstrangeira, erroDuplicado } from "../utilitarios/validacao";
import {
    atualizarPaciente,
    buscarPacientePorId,
    criarPaciente,
    listarPacientes,
    Paciente,
} from "../servicos/pacientes.service";

const SITUACOES: string[] = ["ativo", "inativo"];


async function idDoPsicologoLogado(req: RequestComUsuario): Promise<number | null> {
    const psicologo: Psicologo | undefined = await buscarPsicologoPorUsuario(req.user!.id);
    return psicologo ? psicologo.id_psicologo : null;
}


export async function listar(req: RequestComUsuario, res: Response) {
    try {
        const nome: string = String(req.query.nome ?? "").trim();
        const status: string = String(req.query.status ?? "");

        if (status && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida" });
        }

        let filtroPsicologo: number | null = null;
        if (req.user!.perfil === PSICOLOGO) {
            filtroPsicologo = await idDoPsicologoLogado(req);

            if (filtroPsicologo === null) {
                return res.json([]);
            }
        }

        const pacientes: Paciente[] = await listarPacientes(nome, status, filtroPsicologo);
        return res.json(pacientes);

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}

export async function consultar(req: RequestComUsuario, res: Response) {
    try {
        const paciente: Paciente | undefined = await buscarPacientePorId(Number(req.params.id));

        if (!paciente) {
            return res.status(404).json({ erro: "Paciente não encontrado" });
        }
//psicólogo só vê paciente vinculado a ele
        if (req.user!.perfil === PSICOLOGO && paciente.id_psicologo !== (await idDoPsicologoLogado(req))) {
            return res.status(403).json({ erro: "Acesso negado a este paciente" });
        }
        return res.json(paciente);

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}

export async function cadastrar(req: RequestComUsuario, res: Response) {
    try {
        const nome: string = String(req.body.nome ?? "").trim();
        const cpf: string = String(req.body.cpf ?? "").trim();
        const dtNascimento: string = String(req.body.dtNascimento ?? "");
        const contato: string | null = req.body.contato ? String(req.body.contato) : null;

        if (!nome) {
            return res.status(400).json({ erro: "Informe o nome" });
        }

        if (!cpfValido(cpf)) {
            return res.status(400).json({ erro: "CPF deve ter 11 números" });
        }

        if (!dataValida(dtNascimento)) {
            return res.status(400).json({ erro: "Data de nascimento inválida (use AAAA-MM-DD)" });
        }

        let idPsicologo: number | null = null;
        if (req.user!.perfil === PSICOLOGO) {
            idPsicologo = await idDoPsicologoLogado(req);
        } else {
            idPsicologo = Number(req.body.idPsicologo);
        }

        if (idPsicologo === null || !Number.isInteger(idPsicologo)) {
            return res.status(400).json({ erro: "Informe o psicólogo responsável" });
        }

        const idNovo: number = await criarPaciente({ idPsicologo, nome, cpf, contato, dtNascimento });
        await registrarLog(req.user!.id, "CADASTRO_PACIENTE", `Cadastrou o paciente ${nome}`, "pacientes", idNovo);

        return res.status(201).json({ id: idNovo });

    } catch (erro) {

        if (erroDuplicado(erro)) {
            return res.status(409).json({ erro: "CPF já cadastrado" });
        }

        if (erroChaveEstrangeira(erro)) {
            return res.status(400).json({ erro: "Psicólogo não existe!" });
        }

        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}

export async function atualizar(req: RequestComUsuario, res: Response) {
    try {
        const id: number = Number(req.params.id);
        const paciente: Paciente | undefined = await buscarPacientePorId(id);

        if (!paciente) {
            return res.status(404).json({ erro: "Paciente não encontrado" });
        }

        const isPsicologo: boolean = req.user!.perfil === PSICOLOGO;
        if (isPsicologo && paciente.id_psicologo !== (await idDoPsicologoLogado(req))) {
            return res.status(403).json({ erro: "Acesso negado a este paciente" });
        }

        if (isPsicologo && req.body.idPsicologo !== undefined) {
            return res.status(403).json({ erro: "Somente o administrador altera o vínculo!" });
        }

        const status: string | null = req.body.status !== undefined ? String(req.body.status) : null;
        const cpf: string | null = req.body.cpf !== undefined ? String(req.body.cpf).trim() : null;
        const dtNascimento: string | null = req.body.dtNascimento !== undefined ? String(req.body.dtNascimento) : null;
        const idPsicologo: number | null = req.body.idPsicologo !== undefined ? Number(req.body.idPsicologo) : null;

        if (status !== null && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida!" });
        }

        if (cpf !== null && !cpfValido(cpf)) {
            return res.status(400).json({ erro: "CPF deve ter 11 números" });
        }

        if (dtNascimento !== null && !dataValida(dtNascimento)) {
            return res.status(400).json({ erro: "Data de nascimento inválida (use AAAA-MM-DD)" });
        }

        if (idPsicologo !== null && !Number.isInteger(idPsicologo)) {
            return res.status(400).json({ erro: "Psicólogo inválido!" });
        }

        await atualizarPaciente(id, {
            idPsicologo,
            nome: req.body.nome ? String(req.body.nome).trim() : null,
            cpf,
            contato: req.body.contato ? String(req.body.contato) : null,
            dtNascimento,
            status,
        });


        let acao: string = "ATUALIZACAO_PACIENTE";
        if (idPsicologo !== null) {
            acao = "VINCULO_PACIENTE";
        } else if (status !== null) {
            acao = "ALTERACAO_SITUACAO_PACIENTE";
        }
        await registrarLog(req.user!.id, acao, `Alterou o paciente ${paciente.nome_paciente}`, "pacientes", id);

        return res.json({ mensagem: "Paciente atualizado com sucelso!" });

    } catch (erro) {

        if (erroDuplicado(erro)) {
            return res.status(409).json({ erro: "CPF já cadastrado!" });
        }

        if (erroChaveEstrangeira(erro)) {
            return res.status(400).json({ erro: "Psicólogo não existe!" });
        }

        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}