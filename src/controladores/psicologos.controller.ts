import { Response } from "express";
import { RequestComUsuario } from "../middlewares/auth";
import { registrarLog } from "../servicos/log.service";
import { buscarUsuarioPorId, UsuarioLista } from "../servicos/usuarios.service";
import { emailValido, erroChaveEstrangeira, erroDuplicado } from "../utilitarios/validacao";
import { ADMIN, PSICOLOGO } from "../utilitarios/perfis";
import {
    atualizarPsicologo,
    buscarPsicologoPorId,
    buscarPsicologoPorUsuario,
    criarPsicologo,
    definirContextos,
    listarPsicologos,
    Psicologo,
    listarContextosDoPsicologo,
} from "../servicos/psicologos.service";


export async function listar(req: RequestComUsuario, res: Response) {
    try {

        if (req.user!.perfil === PSICOLOGO) {
            const eu: Psicologo | undefined = await buscarPsicologoPorUsuario(req.user!.id);
            return res.json(eu ? [eu] : []);
        }

        const lista: Psicologo[] = await listarPsicologos();
        return res.json(lista);

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}

export async function cadastrar(req: RequestComUsuario, res: Response) {
    try {
        const idUsuario: number = Number(req.body.idUsuario);
        const crp: string = String(req.body.crp ?? "").trim();

        if (!Number.isInteger(idUsuario) || !crp) {
            return res.status(400).json({ erro: "Informe o usuário e o CRP" });
        }

        const usuario: UsuarioLista | undefined = await buscarUsuarioPorId(idUsuario);
        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }

        if (usuario.nome_perfil !== PSICOLOGO) {
            return res.status(400).json({ erro: "O usuário precisa ter o perfil de psicólogo" });
        }

        const idNovo: number = await criarPsicologo(idUsuario, crp);
        await registrarLog(req.user!.id, "CADASTRO_PSICOLOGO", `Cadastrou o psicólogo ${usuario.nome_func}`, "psicologos", idNovo);

        return res.status(201).json({ id: idNovo });

    } catch (erro) {

        if (erroDuplicado(erro)) {
            return res.status(409).json({ erro: "CRP já cadastrado ou usuário já é psicólogo :/" });
        }        
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}

async function podeEditar(req: RequestComUsuario, psicologo: Psicologo): Promise<boolean> {
    return req.user!.perfil === ADMIN || psicologo.id_usuario === req.user!.id;
}

export async function atualizar(req: RequestComUsuario, res: Response) {
    try {
        const id: number = Number(req.params.id);
        const psicologo: Psicologo | undefined = await buscarPsicologoPorId(id);

        if (!psicologo) {
            return res.status(404).json({ erro: "Psicólogo não encontrado" });
        }

        if (!(await podeEditar(req, psicologo))) {
            return res.status(403).json({ erro: "Acesso negado!" });
        }

        const nome: string | null = req.body.nome ? String(req.body.nome).trim() : null;
        const email: string | null = req.body.email ? String(req.body.email).trim() : null;

        if (email !== null && !emailValido(email)) {
            return res.status(400).json({ erro: "E-mail inválido!" });
        }

        await atualizarPsicologo(id, nome, email);
        await registrarLog(req.user!.id, "ATUALIZACAO_PSICOLOGO", `Alterou o psicólogo ${psicologo.nome_psicologo}`, "psicologos", id);

        return res.json({ mensagem: "Psicólogo atualizado com sucelso!" });

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}


export async function atualizarContextos(req: RequestComUsuario, res: Response) {
    try {
        const id: number = Number(req.params.id);
        const psicologo: Psicologo | undefined = await buscarPsicologoPorId(id);

        if (!psicologo) {
            return res.status(404).json({ erro: "Psicólogo não encontrado" });
        }

        if (!(await podeEditar(req, psicologo))) {
            return res.status(403).json({ erro: "Acesso negado!" });
        }

        const contextos: number[] = Array.isArray(req.body.contextos) ? req.body.contextos.map(Number) : [];
        if (contextos.some((c: number) => !Number.isInteger(c))) {
            return res.status(400).json({ erro: "Áreas de atuação inválidas!" });
        }

        await definirContextos(id, contextos);
        await registrarLog(req.user!.id, "ATUALIZACAO_AREAS", `Alterou as áreas de ${psicologo.nome_psicologo}`, "psicologos", id);

        return res.json({ mensagem: "Áreas de atuação atualizadas com sucelso!" });

    } catch (erro) {

        if (erroChaveEstrangeira(erro)) {
            return res.status(400).json({ erro: "Alguma área de atuação não existe!" });
        }

        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}


export async function consultarContextos(req: RequestComUsuario, res: Response) {
    try {
        const id: number = Number(req.params.id);
        const psicologo: Psicologo | undefined = await buscarPsicologoPorId(id);

        if (!psicologo) {
            return res.status(404).json({ erro: "Psicólogo não encontrado" });
        }

        if (!(await podeEditar(req, psicologo))) {
            return res.status(403).json({ erro: "Acesso negado" });
        }
        return res.json(await listarContextosDoPsicologo(id));

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor  );" });
    }
}