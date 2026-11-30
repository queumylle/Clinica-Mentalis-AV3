"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.autenticado = autenticado;
exports.permitirPerfis = permitirPerfis;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Autenticação do tpken
function autenticado(req, res, next) {
    const cabecalho = req.headers.authorization; // "Bearer xxxxx"
    if (!cabecalho) {
        return res.status(401).json({ erro: "Token não informado" });
    }
    const token = cabecalho.split(" ")[1];
    try {
        const dados = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        req.user = { id: dados.id, perfil: dados.perfil };
        next();
    }
    catch (erro) {
        return res.status(401).json({ erro: "Token inválido ou expirado" });
    }
}
function permitirPerfis(...perfis) {
    return (req, res, next) => {
        if (!req.user || !perfis.includes(req.user.perfil)) {
            return res.status(403).json({ erro: "Acesso negado" });
        }
        next();
    };
}
