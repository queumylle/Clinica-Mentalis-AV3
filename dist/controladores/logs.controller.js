"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listar = listar;
const log_service_1 = require("../servicos/log.service");
async function listar(req, res) {
    try {
        let limite = Number(req.query.limite) || 50;
        if (limite > 200) {
            limite = 200;
        }
        const logs = await (0, log_service_1.listarLogs)(limite);
        return res.json(logs);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
