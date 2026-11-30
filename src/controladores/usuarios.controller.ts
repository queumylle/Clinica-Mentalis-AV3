import { Response } from "express";
import { RequestComUsuario } from "../middlewares/auth";
import { registrarLog } from "../servicos/log.service";
import {
    atualizarUsuario,
    buscarUsuarioPorId,
    criarUsuario,
    listarUsuarios,
    NovoUsuario,
    UsuarioLista,
} from "../servicos/usuarios.service";
import { cpfValido, emailValido, erroChaveEstrangeira, erroDuplicado } from "../utilitarios/validacao";


const SITUACOES: string[] = ["ativo", "inativo", "bloqueado"];

export async function listar(req: RequestComUsuario, res: Response) {
    try {
        const status: string = String(req.query.status ?? "");

        if (status && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida" });
        }

        const usuarios: UsuarioLista[] = await listarUsuarios(status);
        return res.json(usuarios);

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });

    }
}

export async function consultar(req: RequestComUsuario, res: Response) {
    try {
        const id: number = Number(req.params.id);
        const usuario: UsuarioLista | undefined = await buscarUsuarioPorId(id);

        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }

        return res.json(usuario);

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}

export async function cadastrar(req: RequestComUsuario, res: Response) {
    try {
        const novo: NovoUsuario = {
            nome: String(req.body.nome ?? "").trim(),
            email: String(req.body.email ?? "").trim(),
            senha: String(req.body.senha ?? ""),
            cpf: String(req.body.cpf ?? "").trim(),
            idPerfil: Number(req.body.idPerfil),
            telefone: req.body.telefone ? String(req.body.telefone) : null,
            cargo: req.body.cargo ? String(req.body.cargo) : null,
        };

        if (!novo.nome) {
            return res.status(400).json({ erro: "Informe o nome" });
        }
        if (!emailValido(novo.email)) {
            return res.status(400).json({ erro: "E-mail inválido" });
        }
        if (novo.senha.length < 8) {
            return res.status(400).json({ erro: "A senha precisa ter pelo menos 8 caracteres" });
        }
        if (!cpfValido(novo.cpf)) {
            return res.status(400).json({ erro: "CPF deve ter 11 números" });
        }
        if (!Number.isInteger(novo.idPerfil)) {
            return res.status(400).json({ erro: "Informe o perfil" });
        }

        const idNovo: number = await criarUsuario(novo);
        await registrarLog(req.user!.id, "CADASTRO_USUARIO", `Cadastrou o usuário ${novo.nome}`, "usuarios", idNovo);

        return res.status(201).json({ id: idNovo });

    } catch (erro) {

        if (erroDuplicado(erro)) {
            return res.status(409).json({ erro: "E-mail ou CPF já cadastrado" });
        }

        if (erroChaveEstrangeira(erro)) {
            return res.status(400).json({ erro: "Perfil não existe" });
        }

        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}

export async function atualizar(req: RequestComUsuario, res: Response) {
    try {
        const id: number = Number(req.params.id);
        const usuario: UsuarioLista | undefined = await buscarUsuarioPorId(id);

        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }

        const idPerfil: number | null = req.body.idPerfil !== undefined ? Number(req.body.idPerfil) : null;
        const status: string | null = req.body.status !== undefined ? String(req.body.status) : null;

        if (id === req.user!.id && (idPerfil !== null || status !== null)) {
            return res.status(403).json({ erro: "Você não pode alterar o seu próprio perfil ou situação" });
        }

        if (status !== null && !SITUACOES.includes(status)) {
            return res.status(400).json({ erro: "Situação inválida" });
        }

        if (idPerfil !== null && !Number.isInteger(idPerfil)) {
            return res.status(400).json({ erro: "Perfil inválido" });
        }

        await atualizarUsuario(id, {
            nome: req.body.nome ? String(req.body.nome).trim() : null,
            idPerfil: idPerfil,
            status: status,
            telefone: req.body.telefone ? String(req.body.telefone) : null,
            cargo: req.body.cargo ? String(req.body.cargo) : null,
        });

        let acao: string = "ATUALIZACAO_USUARIO";
        if (status !== null) {
            acao = "ALTERACAO_SITUACAO_USUARIO";
        } else if (idPerfil !== null) {
            acao = "ALTERACAO_PERFIL_USUARIO";
        }
        
        await registrarLog(req.user!.id, acao, `Alterou o usuário ${usuario.nome_func}`, "usuarios", id);

        return res.json({ mensagem: "Usuário atualizado" });

    } catch (erro) {

        if (erroChaveEstrangeira(erro)) {
            return res.status(400).json({ erro: "Perfil não existe" });
        }

        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}