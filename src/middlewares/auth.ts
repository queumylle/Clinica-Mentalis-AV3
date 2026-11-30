import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

// quem está logado
export interface RequestComUsuario extends Request {
    user?: { id: number; perfil: string };
}
//o que espera dentro do token
interface DadosDoToken {
    id: number;
    perfil: string;
}

// Autenticação do tpken
export function autenticado(req: RequestComUsuario, res: Response, next: NextFunction) {
    const cabecalho: string | undefined = req.headers.authorization; // "Bearer xxxxx"
    if (!cabecalho) {
        return res.status(401).json({ erro: "Token não informado" });
    }

    const token: string = cabecalho.split(" ")[1];

    try {
        const dados = jwt.verify(token, process.env.JWT_SECRET as string) as DadosDoToken;
        req.user = { id: dados.id, perfil: dados.perfil };
        next();
    } catch (erro) {
        return res.status(401).json({ erro: "Token inválido ou expirado" });
    }
}


export function permitirPerfis(...perfis: string[]) {
    return (req: RequestComUsuario, res: Response, next: NextFunction) => {
        if (!req.user || !perfis.includes(req.user.perfil)) {
            return res.status(403).json({ erro: "Acesso negado" });
        }
        next();
    };
}