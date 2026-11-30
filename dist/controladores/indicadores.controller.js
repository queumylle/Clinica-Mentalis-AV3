"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resumo = resumo;
const indicadores_service_1 = require("../servicos/indicadores.service");
const psicologos_service_1 = require("../servicos/psicologos.service");
const perfis_1 = require("../utilitarios/perfis");
async function resumo(req, res) {
    try {
        let filtro = null;
        if (req.user.perfil === perfis_1.PSICOLOGO) {
            filtro = (await (0, psicologos_service_1.idDoPsicologoPorUsuario)(req.user.id)) ?? 0;
        }
        const indicadores = await (0, indicadores_service_1.buscarIndicadores)(filtro);
        return res.json(indicadores);
    }
    catch (erro) {
        console.log(erro);
        return res.status(500).json({ erro: "Erro interno do servidor" });
    }
}
