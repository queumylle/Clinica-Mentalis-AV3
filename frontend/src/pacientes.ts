import { buscar, enviar, Sessao } from "./api.js";
import { Paciente, Psicologo } from "./tipos.js";
import { abrirDialogo, escapar, etiqueta, formatarData, valor } from "./ui.js";

const ADMIN: string = "Administrador";
const PSICOLOGO: string = "Psicologo";

export async function desenharPacientes(area: HTMLElement, sessao: Sessao): Promise<void> {
    const perfil: string = sessao.usuario.perfil;
    const podeEditar: boolean = perfil === ADMIN || perfil === PSICOLOGO;

    area.innerHTML = `
        <div class="barra-titulo">
            <h2>Pacientes</h2>
            <button id="novo" type="button">+ Novo paciente</button>
        </div>
        <section class="cartao">
            <div class="filtros">
                <input type="search" id="busca" placeholder="Buscar por nome...">
                <select id="filtro-status">
                    <option value="">Todas as situações</option>
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                </select>
            </div>
            <div class="tabela-rolagem">
                <table class="tabela">
                    <thead><tr><th>Nome</th><th>CPF</th><th>Contato</th><th>Nascimento</th><th>Psicólogo</th><th>Situação</th><th>Ações</th></tr></thead>
                    <tbody id="corpo"></tbody>
                </table>
            </div>
        </section>`;

    const corpo = area.querySelector<HTMLTableSectionElement>("#corpo");
    const busca = area.querySelector<HTMLInputElement>("#busca");
    const filtro = area.querySelector<HTMLSelectElement>("#filtro-status");
    const botaoNovo = area.querySelector<HTMLButtonElement>("#novo");
    if (!corpo || !busca || !filtro || !botaoNovo) {
        return;
    }

    let pacientes: Paciente[] = [];

    async function carregar(): Promise<void> {
        const parametros: string = `?nome=${encodeURIComponent(busca!.value.trim())}&status=${filtro!.value}`;
        pacientes = await buscar<Paciente[]>(`/pacientes${parametros}`);

        if (pacientes.length === 0) {
            corpo!.innerHTML = `<tr><td colspan="7" class="vazio">Nenhum paciente encontrado.</td></tr>`;
            return;
        }

        corpo!.innerHTML = pacientes.map((p: Paciente) => {
            const proximo: string = p.status === "ativo" ? "inativo" : "ativo";
            const acoes: string = podeEditar ? `
                <button class="botao-pequeno" data-acao="editar" data-id="${p.id_paciente}">Editar</button>
                <button class="botao-pequeno botao-marrom" data-acao="situacao" data-id="${p.id_paciente}" data-status="${proximo}">${proximo === "inativo" ? "Inativar" : "Ativar"}</button>`
                : "—";
            return `<tr>
                <td>${escapar(p.nome_paciente)}</td>
                <td>${escapar(p.cpf_paciente)}</td>
                <td>${escapar(p.contato_paciente)}</td>
                <td>${formatarData(p.dt_nascimento)}</td>
                <td>${escapar(p.nome_psicologo)}</td>
                <td>${etiqueta(p.status)}</td>
                <td class="acoes">${acoes}</td>
            </tr>`;
        }).join("");
    }


    async function campoPsicologo(selecionado: number | null, permitirTrocar: boolean): Promise<string> {
        if (perfil === PSICOLOGO || !permitirTrocar) {
            return "";
        }
        const psicologos: Psicologo[] = await buscar<Psicologo[]>("/psicologos");
        const opcoes: string = psicologos
            .map((ps: Psicologo) => `<option value="${ps.id_psicologo}" ${ps.id_psicologo === selecionado ? "selected" : ""}>${escapar(ps.nome_psicologo)}</option>`)
            .join("");
        return `<label for="idPsicologo">Psicólogo responsável</label>
                <select id="idPsicologo" name="idPsicologo"><option value="">Selecione...</option>${opcoes}</select>`;
    }

    function camposPaciente(p: Paciente | null): string {
        return `
            <label for="nome">Nome</label>
            <input type="text" id="nome" name="nome" value="${escapar(p?.nome_paciente)}">
            <label for="cpf">CPF (só números)</label>
            <input type="text" id="cpf" name="cpf" maxlength="11" value="${escapar(p?.cpf_paciente)}">
            <label for="contato">Contato</label>
            <input type="text" id="contato" name="contato" value="${escapar(p?.contato_paciente)}">
            <label for="dtNascimento">Data de nascimento</label>
            <input type="date" id="dtNascimento" name="dtNascimento" value="${escapar(p ? p.dt_nascimento.substring(0, 10) : "")}">`;
    }



//filtros
    let temporizador: number | undefined;
    busca.addEventListener("input", () => {
        window.clearTimeout(temporizador); // espera o usuário parar de digitar
        temporizador = window.setTimeout(carregar, 300);
    });
    filtro.addEventListener("change", carregar);



//cadastrar
    botaoNovo.addEventListener("click", async () => {
        const seletor: string = await campoPsicologo(null, true);
        abrirDialogo("Novo paciente", camposPaciente(null) + seletor, async (dados: FormData) => {
            if (!valor(dados, "nome")) {
                return "Informe o nome.";
            }

            if (!/^[0-9]{11}$/.test(valor(dados, "cpf"))) {
                return "O CPF deve ter 11 números.";
            }

            if (!valor(dados, "dtNascimento")) {
                return "Informe a data de nascimento.";
            }

            const corpoEnvio: Record<string, string | number> = {
                nome: valor(dados, "nome"),
                cpf: valor(dados, "cpf"),
                contato: valor(dados, "contato"),
                dtNascimento: valor(dados, "dtNascimento"),
            };

            if (perfil !== PSICOLOGO) {
                corpoEnvio.idPsicologo = Number(valor(dados, "idPsicologo"));
            }

            const erro: string | null = await enviar("POST", "/pacientes", corpoEnvio);
            if (!erro) {
                await carregar();
            }
            return erro;
        });
    });

//editar e ativar ou inativar
    corpo.addEventListener("click", async (evento: MouseEvent) => {
        const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-acao]");
        if (!botao) {
            return;
        }
        const paciente: Paciente | undefined = pacientes.find((p: Paciente) => p.id_paciente === Number(botao.dataset.id));
        if (!paciente) {
            return;
        }

        if (botao.dataset.acao === "situacao") {
            const erro: string | null = await enviar("PATCH", `/pacientes/${paciente.id_paciente}`, { status: botao.dataset.status });
            if (erro) {
                alert(erro);
            }
            await carregar();
            return;
        }

//edita... apenas o admin
        const seletor: string = await campoPsicologo(paciente.id_psicologo, perfil === ADMIN);
        abrirDialogo("Editar paciente", camposPaciente(paciente) + seletor, async (dados: FormData) => {
            if (!/^[0-9]{11}$/.test(valor(dados, "cpf"))) {
                return "O CPF deve ter 11 números.";
            }
            const corpoEnvio: Record<string, string | number> = {
                nome: valor(dados, "nome"),
                cpf: valor(dados, "cpf"),
                contato: valor(dados, "contato"),
                dtNascimento: valor(dados, "dtNascimento"),
            };
            
            if (perfil === ADMIN && valor(dados, "idPsicologo")) {
                corpoEnvio.idPsicologo = Number(valor(dados, "idPsicologo"));
            }
            const erro: string | null = await enviar("PATCH", `/pacientes/${paciente.id_paciente}`, corpoEnvio);
            if (!erro) {
                await carregar();
            }
            return erro;
        });
    });

    await carregar();
}