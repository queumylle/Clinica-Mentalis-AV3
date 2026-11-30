import { buscar, enviar } from "./api.js";
import { abrirDialogo, escapar, etiqueta, formatarDataHora, valor } from "./ui.js";
//PITCH
export async function desenharAgenda(area, sessao) {
    area.innerHTML = `
        <div class="barra-titulo">
            <h2>Agenda</h2>
            <button id="novo" type="button">+ Novo agendamento</button>
        </div>
        <section class="cartao">
            <div class="abas">
                <button type="button" class="aba ativa" data-aba="proximas">Próximas sessões</button>
                <button type="button" class="aba" data-aba="realizadas">Sessões realizadas</button>
                <button type="button" class="aba" data-aba="canceladas">Canceladas</button>
            </div>
            <div class="filtros"><input type="search" id="busca" placeholder="Busque por paciente..."></div>
            <div id="lista"></div>
        </section>`;
    const lista = area.querySelector("#lista");
    const busca = area.querySelector("#busca");
    const botaoNovo = area.querySelector("#novo");
    if (!lista || !busca || !botaoNovo) {
        return;
    }
    let abaAtual = "proximas";
    let agenda = [];
    const STATUS_DA_ABA = {
        proximas: ["agendado", "confirmado"],
        realizadas: ["realizado"],
        canceladas: ["cancelado"],
    };
    function desenharLista() {
        const texto = busca.value.trim().toLowerCase();
        const filtrados = agenda.filter((a) => STATUS_DA_ABA[abaAtual].includes(a.status) && a.nome_paciente.toLowerCase().includes(texto));
        if (filtrados.length === 0) {
            lista.innerHTML = `<p class="vazio">Nenhuma sessão encontrada.</p>`;
            return;
        }
        lista.innerHTML = filtrados.map((a) => {
            let botoes = "";
            if (a.status === "agendado") {
                botoes += `<button class="botao-pequeno" data-id="${a.id_agendamento}" data-status="confirmado">Confirmar</button>`;
            }
            if (a.status === "confirmado") {
                botoes += `<button class="botao-pequeno" data-id="${a.id_agendamento}" data-status="realizado">Marcar realizada</button>`;
            }
            if (a.status === "agendado" || a.status === "confirmado") {
                botoes += `<button class="botao-pequeno botao-marrom" data-id="${a.id_agendamento}" data-status="cancelado">Cancelar</button>`;
            }
            return `
                <div class="sessao">
                    <div class="sessao-info">
                        <strong>${escapar(a.nome_paciente)}</strong>
                        <small>${formatarDataHora(a.dt_hora_inicio)} às ${a.dt_hora_fim.substring(11, 16)} · ${escapar(a.nome_psicologo)}</small>
                        ${a.observacao ? `<small>${escapar(a.observacao)}</small>` : ""}
                    </div>
                    ${etiqueta(a.status)}
                    <div class="acoes">${botoes}</div>
                </div>`;
        }).join("");
    }
    async function carregar() {
        agenda = await buscar("/agendamentos");
        desenharLista();
    }
    //abas
    area.querySelectorAll(".aba").forEach((aba) => {
        aba.addEventListener("click", () => {
            abaAtual = aba.dataset.aba ?? "proximas";
            area.querySelectorAll(".aba").forEach((a) => a.classList.remove("ativa"));
            aba.classList.add("ativa");
            desenharLista();
        });
    });
    busca.addEventListener("input", desenharLista);
    //confirmar, realizar ou cancelar
    lista.addEventListener("click", async (evento) => {
        const botao = evento.target.closest("button[data-status]");
        if (!botao) {
            return;
        }
        const erro = await enviar("PATCH", `/agendamentos/${botao.dataset.id}`, { status: botao.dataset.status });
        if (erro) {
            alert(erro);
        }
        await carregar();
    });
    //novo agendamento
    botaoNovo.addEventListener("click", async () => {
        const pacientes = await buscar("/pacientes?status=ativo");
        const opcoes = pacientes
            .map((p) => `<option value="${p.id_paciente}">${escapar(p.nome_paciente)} (${escapar(p.nome_psicologo)})</option>`)
            .join("");
        abrirDialogo("Novo agendamento", `
            <label for="idPaciente">Paciente</label>
            <select id="idPaciente" name="idPaciente"><option value="">Selecione...</option>${opcoes}</select>
            <label for="dataHora">Data e hora</label>
            <input type="datetime-local" id="dataHora" name="dataHora">
            <label for="duracao">Duração (minutos)</label>
            <input type="number" id="duracao" name="duracao" value="50" min="10" max="240">
            <label for="observacao">Observação</label>
            <input type="text" id="observacao" name="observacao" maxlength="255">`, async (dados) => {
            if (!valor(dados, "idPaciente") || !valor(dados, "dataHora")) {
                return "Escolha o paciente e informe a data e a hora.";
            }
            const erro = await enviar("POST", "/agendamentos", {
                idPaciente: Number(valor(dados, "idPaciente")),
                dataHora: valor(dados, "dataHora"),
                duracao: Number(valor(dados, "duracao")),
                observacao: valor(dados, "observacao"),
            });
            if (!erro) {
                await carregar();
            }
            return erro;
        });
    });
    await carregar();
}
