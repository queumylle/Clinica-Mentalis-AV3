import { buscar, enviar, Sessao } from "./api.js";
import { Agendamento, Paciente } from "./tipos.js";
import { abrirDialogo, escapar, etiqueta, formatarDataHora, valor } from "./ui.js";

//PITCH
export async function desenharAgenda(area: HTMLElement, sessao: Sessao): Promise<void> {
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

    const lista = area.querySelector<HTMLElement>("#lista");
    const busca = area.querySelector<HTMLInputElement>("#busca");
    const botaoNovo = area.querySelector<HTMLButtonElement>("#novo");
    if (!lista || !busca || !botaoNovo) {
        return;
    }


    let abaAtual: string = "proximas";
    let agenda: Agendamento[] = [];


    const STATUS_DA_ABA: Record<string, string[]> = {
        proximas: ["agendado", "confirmado"],
        realizadas: ["realizado"],
        canceladas: ["cancelado"],
    };


    function desenharLista(): void {
        const texto: string = busca!.value.trim().toLowerCase();
        const filtrados: Agendamento[] = agenda.filter(
            (a: Agendamento) =>
                STATUS_DA_ABA[abaAtual].includes(a.status) && a.nome_paciente.toLowerCase().includes(texto)
        );

        if (filtrados.length === 0) {
            lista!.innerHTML = `<p class="vazio">Nenhuma sessão encontrada.</p>`;
            return;
        }

        lista!.innerHTML = filtrados.map((a: Agendamento) => {
            let botoes: string = "";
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

    async function carregar(): Promise<void> {
        agenda = await buscar<Agendamento[]>("/agendamentos");
        desenharLista();
    }

//abas
    area.querySelectorAll<HTMLButtonElement>(".aba").forEach((aba: HTMLButtonElement) => {
        aba.addEventListener("click", () => {
            abaAtual = aba.dataset.aba ?? "proximas";
            area.querySelectorAll(".aba").forEach((a: Element) => a.classList.remove("ativa"));
            aba.classList.add("ativa");
            desenharLista();
        });
    });
    busca.addEventListener("input", desenharLista);

//confirmar, realizar ou cancelar
    lista.addEventListener("click", async (evento: MouseEvent) => {
        const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-status]");
        if (!botao) {
            return;
        }
        const erro: string | null = await enviar("PATCH", `/agendamentos/${botao.dataset.id}`, { status: botao.dataset.status });
        if (erro) {
            alert(erro);
        }
        await carregar();
    });

//novo agendamento
    botaoNovo.addEventListener("click", async () => {
        const pacientes: Paciente[] = await buscar<Paciente[]>("/pacientes?status=ativo");
        const opcoes: string = pacientes
            .map((p: Paciente) => `<option value="${p.id_paciente}">${escapar(p.nome_paciente)} (${escapar(p.nome_psicologo)})</option>`)
            .join("");

        abrirDialogo("Novo agendamento", `
            <label for="idPaciente">Paciente</label>
            <select id="idPaciente" name="idPaciente"><option value="">Selecione...</option>${opcoes}</select>
            <label for="dataHora">Data e hora</label>
            <input type="datetime-local" id="dataHora" name="dataHora">
            <label for="duracao">Duração (minutos)</label>
            <input type="number" id="duracao" name="duracao" value="50" min="10" max="240">
            <label for="observacao">Observação</label>
            <input type="text" id="observacao" name="observacao" maxlength="255">`,
            async (dados: FormData) => {
                if (!valor(dados, "idPaciente") || !valor(dados, "dataHora")) {
                    return "Escolha o paciente e informe a data e a hora.";
                }

                const erro: string | null = await enviar("POST", "/agendamentos", {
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