import { buscar } from "./api.js";
import { escapar, formatarDataHora } from "./ui.js";
export async function desenharLogs(area, sessao) {
    area.innerHTML = `
        <div class="barra-titulo"><h2>Logs de ações</h2></div>
        <section class="cartao">
            <div class="filtros">
                <select id="limite">
                    <option value="50">Últimos 50</option>
                    <option value="100">Últimos 100</option>
                    <option value="200">Últimos 200</option>
                </select>
            </div>
            <div class="tabela-rolagem">
                <table class="tabela">
                    <thead><tr><th>Data/hora</th><th>Usuário</th><th>Ação</th><th>Detalhes</th></tr></thead>
                    <tbody id="corpo"></tbody>
                </table>
            </div>
        </section>`;
    const corpo = area.querySelector("#corpo");
    const limite = area.querySelector("#limite");
    if (!corpo || !limite) {
        return;
    }
    async function carregar() {
        const logs = await buscar(`/logs?limite=${limite.value}`);
        corpo.innerHTML = logs.length
            ? logs.map((l) => `<tr>
                    <td>${formatarDataHora(l.dt_hora)}</td>
                    <td>${escapar(l.nome_func)}</td>
                    <td>${escapar(l.acao)}</td>
                    <td>${escapar(l.detalhes)}</td>
                </tr>`).join("")
            : `<tr><td colspan="4" class="vazio">Nenhum registro.</td></tr>`;
    }
    limite.addEventListener("change", carregar);
    await carregar();
}
