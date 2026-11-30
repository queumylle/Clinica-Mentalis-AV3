"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.perfis = perfis;
exports.contextos = contextos;
const catalogos_service_1 = require("../servicos/catalogos.service");
async function perfis(req, res) {
    try {
        return res.json(await (0, catalogos_service_1.listarPerfis)());
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
async function contextos(req, res) {
    try {
        return res.json(await (0, catalogos_service_1.listarContextos)());
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor );" });
    }
}
