import { Request, Response } from "express";
import { RequestComUsuario } from "../middlewares/auth";
import { gerarToken, Usuario, validarLogin } from "../servicos/auth.service";
import { registrarLog } from "../servicos/log.service";

//no login

export async function login(req: Request, res: Response) {
    try {
        const email: string = req.body.email;
        const senha: string = req.body.senha;

    // validação da entrada 
        if (!email || !senha) {
            return res.status(400).json({ erro: "Informe e-mail e senha" });
        }

        const usuario: Usuario | null = await validarLogin(email, senha);
        if (!usuario) {
            return res.status(401).json({ erro: "E-mail ou senha inválidos" });
        }

        if (usuario.status !== "ativo") {
            return res.status(403).json({ erro: "Usuário inativo ou bloqueado" });
        }

        const token: string = gerarToken(usuario);
        await registrarLog(usuario.id_usuario, "LOGIN", "Login realizado");

        return res.json({
            token: token,
            usuario: {
                id: usuario.id_usuario,
                nome: usuario.nome_func,
                email: usuario.email_func,
                perfil: usuario.nome_perfil,
            },
        });
        
    } catch (erro) { //mySQL desligado
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}


//no logout

export async function logout(req: RequestComUsuario, res: Response) {
    try {
        if (req.user) {
            await registrarLog(req.user.id, "LOGOUT", "Logout realizado");
        }

    //o token é "apagado"
        return res.json({ mensagem: "Logout realizado" });

    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}