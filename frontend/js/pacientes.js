import { buscar, enviar } from "./api.js";
import { abrirDialogo, escapar, etiqueta, formatarData, valor } from "./ui.js";
const ADMIN = "Administrador";
const PSICOLOGO = "Psicologo";
export async function desenharPacientes(area, sessao) {
    const perfil = sessao.usuario.perfil;
    const podeEditar = perfil === ADMIN || perfil === PSICOLOGO;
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
    const corpo = area.querySelector("#corpo");
    const busca = area.querySelector("#busca");
    const filtro = area.querySelector("#filtro-status");
    const botaoNovo = area.querySelector("#novo");
    if (!corpo || !busca || !filtro || !botaoNovo) {
        return;
    }
    let pacientes = [];
    async function carregar() {
        const parametros = `?nome=${encodeURIComponent(busca.value.trim())}&status=${filtro.value}`;
        pacientes = await buscar(`/pacientes${parametros}`);
        if (pacientes.length === 0) {
            corpo.innerHTML = `<tr><td colspan="7" class="vazio">Nenhum paciente encontrado.</td></tr>`;
            return;
        }
        corpo.innerHTML = pacientes.map((p) => {
            const proximo = p.status === "ativo" ? "inativo" : "ativo";
            const acoes = podeEditar ? `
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
    async function campoPsicologo(selecionado, permitirTrocar) {
        if (perfil === PSICOLOGO || !permitirTrocar) {
            return "";
        }
        const psicologos = await buscar("/psicologos");
        const opcoes = psicologos
            .map((ps) => `<option value="${ps.id_psicologo}" ${ps.id_psicologo === selecionado ? "selected" : ""}>${escapar(ps.nome_psicologo)}</option>`)
            .join("");
        return `<label for="idPsicologo">Psicólogo responsável</label>
                <select id="idPsicologo" name="idPsicologo"><option value="">Selecione...</option>${opcoes}</select>`;
    }
    function camposPaciente(p) {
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
    let temporizador;
    busca.addEventListener("input", () => {
        window.clearTimeout(temporizador); // espera o usuário parar de digitar
        temporizador = window.setTimeout(carregar, 300);
    });
    filtro.addEventListener("change", carregar);
    //cadastrar
    botaoNovo.addEventListener("click", async () => {
        const seletor = await campoPsicologo(null, true);
        abrirDialogo("Novo paciente", camposPaciente(null) + seletor, async (dados) => {
            if (!valor(dados, "nome")) {
                return "Informe o nome.";
            }
            if (!/^[0-9]{11}$/.test(valor(dados, "cpf"))) {
                return "O CPF deve ter 11 números.";
            }
            if (!valor(dados, "dtNascimento")) {
                return "Informe a data de nascimento.";
            }
            const corpoEnvio = {
                nome: valor(dados, "nome"),
                cpf: valor(dados, "cpf"),
                contato: valor(dados, "contato"),
                dtNascimento: valor(dados, "dtNascimento"),
            };
            if (perfil !== PSICOLOGO) {
                corpoEnvio.idPsicologo = Number(valor(dados, "idPsicologo"));
            }
            const erro = await enviar("POST", "/pacientes", corpoEnvio);
            if (!erro) {
                await carregar();
            }
            return erro;
        });
    });
    //editar e ativar ou inativar
    corpo.addEventListener("click", async (evento) => {
        const botao = evento.target.closest("button[data-acao]");
        if (!botao) {
            return;
        }
        const paciente = pacientes.find((p) => p.id_paciente === Number(botao.dataset.id));
        if (!paciente) {
            return;
        }
        if (botao.dataset.acao === "situacao") {
            const erro = await enviar("PATCH", `/pacientes/${paciente.id_paciente}`, { status: botao.dataset.status });
            if (erro) {
                alert(erro);
            }
            await carregar();
            return;
        }
        //edita... apenas o admin
        const seletor = await campoPsicologo(paciente.id_psicologo, perfil === ADMIN);
        abrirDialogo("Editar paciente", camposPaciente(paciente) + seletor, async (dados) => {
            if (!/^[0-9]{11}$/.test(valor(dados, "cpf"))) {
                return "O CPF deve ter 11 números.";
            }
            const corpoEnvio = {
                nome: valor(dados, "nome"),
                cpf: valor(dados, "cpf"),
                contato: valor(dados, "contato"),
                dtNascimento: valor(dados, "dtNascimento"),
            };
            if (perfil === ADMIN && valor(dados, "idPsicologo")) {
                corpoEnvio.idPsicologo = Number(valor(dados, "idPsicologo"));
            }
            const erro = await enviar("PATCH", `/pacientes/${paciente.id_paciente}`, corpoEnvio);
            if (!erro) {
                await carregar();
            }
            return erro;
        });
    });
    await carregar();
}
