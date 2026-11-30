import { buscar } from "./api.js";
import { escapar, etiqueta, formatarData, formatarDataHora } from "./ui.js";
function cartao(rotulo, numero, marrom = false) {
    return `<div class="indicador ${marrom ? "marrom" : ""}"><span>${escapar(rotulo)}</span><strong>${numero}</strong></div>`;
}
export async function desenharInicio(area, sessao) {
    const isAdmin = sessao.usuario.perfil === "Administrador";
    const indicadores = await buscar("/indicadores");
    const agenda = await buscar("/agendamentos");
    const pacientes = await buscar("/pacientes");
    const logs = isAdmin ? await buscar("/logs?limite=5") : [];
    let cartoes = "";
    if (isAdmin) {
        cartoes += cartao("Usuários ativos", indicadores.usuariosAtivos);
        cartoes += cartao("Inativos / bloqueados", indicadores.usuariosInativos + indicadores.usuariosBloqueados, true);
        cartoes += cartao("Psicólogos", indicadores.psicologos);
    }
    cartoes += cartao("Pacientes ativos", indicadores.pacientesAtivos);
    cartoes += cartao("Sessões hoje", indicadores.agendamentosHoje, true);
    cartoes += cartao("A confirmar", indicadores.agendamentosAConfirmar, true);
    //próximas sessões agendadas ou confirmadas
    const proximas = agenda
        .filter((a) => a.status === "agendado" || a.status === "confirmado")
        .slice(0, 5);
    const linhasSessoes = proximas.length
        ? proximas.map((a) => `
            <div class="sessao">
                <div class="sessao-info">
                    <strong>${escapar(a.nome_paciente)}</strong>
                    <small>${formatarDataHora(a.dt_hora_inicio)} · ${escapar(a.nome_psicologo)}</small>
                </div>
                ${etiqueta(a.status)}
            </div>`).join("")
        : `<p class="vazio">Nenhuma sessão agendada.</p>`;
    //aniversariantes do mês
    const mesAtual = String(new Date().getMonth() + 1).padStart(2, "0");
    const aniversariantes = pacientes.filter((p) => p.status === "ativo" && p.dt_nascimento.substring(5, 7) === mesAtual);
    const listaAniversarios = aniversariantes.length
        ? aniversariantes.map((p) => `
            <li>${escapar(p.nome_paciente)}<small>${formatarData(p.dt_nascimento).substring(0, 5)}</small></li>`).join("")
        : `<li class="vazio">Nenhum aniversário este mês.</li>`;
    const blocoLogs = isAdmin ? `
        <section class="cartao">
            <h3>Últimas ações</h3>
            <p class="legenda">Registro de auditoria</p>
            <ul class="lista-simples">
                ${logs.map((l) => `<li>${escapar(l.acao)}<small>${escapar(l.nome_func)} · ${formatarDataHora(l.dt_hora)}</small></li>`).join("")}
            </ul>
        </section>` : "";
    area.innerHTML = `
        <h2>Bem-vindo(a), ${escapar(sessao.usuario.nome)}!</h2>
        <section class="banner" style="margin-top:14px">
            <div>
                <p class="banner-frase">Mais tempo para cuidar de pessoas.</p>
                <p class="banner-destaque">EQUILÍBRIO</p>
            </div>
            <img src="img/logo-arvore.svg" alt="" class="banner-arvore">
        </section>

        <div class="grade">
            <div>
                <div class="indicadores">${cartoes}</div>
                <section class="cartao">
                    <h3>Próximas sessões</h3>
                    <p class="legenda">Um breve resumo da sua agenda</p>
                    ${linhasSessoes}
                    <p style="text-align:center;margin:8px 0 0"><a href="#agenda">Ver agenda completa</a></p>
                </section>
            </div>
            <div>
                <section class="cartao">
                    <h3>Aniversariantes do mês!</h3>
                    <p class="legenda">Parabenize no tempo certo</p>
                    <ul class="lista-simples">${listaAniversarios}</ul>
                </section>
                ${blocoLogs}
            </div>
        </div>`;
}
