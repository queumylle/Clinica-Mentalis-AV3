import { buscar, enviar } from "./api.js";
import { abrirDialogo, escapar, etiqueta, valor } from "./ui.js";
export async function desenharUsuarios(area, sessao) {
    area.innerHTML = `
        <div class="barra-titulo">
            <h2>Usuários</h2>
            <button id="novo" type="button">+ Novo usuário</button>
        </div>
        <section class="cartao">
            <div class="filtros">
                <select id="filtro-status">
                    <option value="">Todas as situações</option>
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                    <option value="bloqueado">Bloqueado</option>
                </select>
            </div>
            <div class="tabela-rolagem">
                <table class="tabela">
                    <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th><th>Ações</th></tr></thead>
                    <tbody id="corpo"></tbody>
                </table>
            </div>
        </section>`;
    const corpo = area.querySelector("#corpo");
    const filtro = area.querySelector("#filtro-status");
    const botaoNovo = area.querySelector("#novo");
    if (!corpo || !filtro || !botaoNovo) {
        return;
    }
    const perfis = await buscar("/perfis");
    let usuarios = [];
    function opcoesPerfil(selecionado) {
        return perfis
            .map((p) => `<option value="${p.id_perfil}" ${p.id_perfil === selecionado ? "selected" : ""}>${escapar(p.nome_perfil)}</option>`)
            .join("");
    }
    async function carregar() {
        usuarios = await buscar(`/usuarios?status=${filtro.value}`);
        if (usuarios.length === 0) {
            corpo.innerHTML = `<tr><td colspan="5" class="vazio">Nenhum usuário encontrado.</td></tr>`;
            return;
        }
        corpo.innerHTML = usuarios.map((u) => {
            const proximo = u.status === "ativo" ? "bloqueado" : "ativo";
            const rotulo = u.status === "ativo" ? "Bloquear" : "Liberar";
            return `<tr>
                <td>${escapar(u.nome_func)}</td>
                <td>${escapar(u.email_func)}</td>
                <td>${escapar(u.nome_perfil)}</td>
                <td>${etiqueta(u.status)}</td>
                <td class="acoes">
                    <button class="botao-pequeno" data-acao="editar" data-id="${u.id_usuario}">Editar</button>
                    <button class="botao-pequeno botao-marrom" data-acao="situacao" data-id="${u.id_usuario}" data-status="${proximo}">${rotulo}</button>
                </td>
            </tr>`;
        }).join("");
    }
    filtro.addEventListener("change", carregar);
    //cadastra
    botaoNovo.addEventListener("click", () => {
        abrirDialogo("Novo usuário", `
            <label for="nome">Nome</label>
            <input type="text" id="nome" name="nome">
            <label for="email">E-mail</label>
            <input type="email" id="email" name="email">
            <label for="senha">Senha (mínimo 8 caracteres)</label>
            <input type="password" id="senha" name="senha" autocomplete="new-password">
            <label for="cpf">CPF (só números)</label>
            <input type="text" id="cpf" name="cpf" maxlength="11">
            <label for="idPerfil">Perfil</label>
            <select id="idPerfil" name="idPerfil">${opcoesPerfil(null)}</select>`, async (dados) => {
            if (!valor(dados, "nome") || !valor(dados, "email")) {
                return "Informe o nome e o e-mail.";
            }
            if (valor(dados, "senha").length < 8) {
                return "A senha precisa ter pelo menos 8 caracteres.";
            }
            if (!/^[0-9]{11}$/.test(valor(dados, "cpf"))) {
                return "O CPF deve ter 11 números.";
            }
            const erro = await enviar("POST", "/usuarios", {
                nome: valor(dados, "nome"),
                email: valor(dados, "email"),
                senha: String(dados.get("senha") ?? ""),
                cpf: valor(dados, "cpf"),
                idPerfil: Number(valor(dados, "idPerfil")),
            });
            if (!erro) {
                await carregar();
            }
            return erro;
        });
    });
    //edita, bloquea e libera
    corpo.addEventListener("click", async (evento) => {
        const botao = evento.target.closest("button[data-acao]");
        if (!botao) {
            return;
        }
        const usuario = usuarios.find((u) => u.id_usuario === Number(botao.dataset.id));
        if (!usuario) {
            return;
        }
        if (botao.dataset.acao === "situacao") {
            const erro = await enviar("PATCH", `/usuarios/${usuario.id_usuario}`, { status: botao.dataset.status });
            if (erro) {
                alert(erro);
            }
            await carregar();
            return;
        }
        //ninguém altera o próprio perfil ou situação
        const isEle = usuario.id_usuario === sessao.usuario.id;
        const bloqueio = isEle ? "disabled" : "";
        abrirDialogo("Editar usuário", `
            <label for="nome">Nome</label>
            <input type="text" id="nome" name="nome" value="${escapar(usuario.nome_func)}">
            <label for="telefone">Telefone</label>
            <input type="text" id="telefone" name="telefone" value="${escapar(usuario.telefone_func)}">
            <label for="cargo">Cargo</label>
            <input type="text" id="cargo" name="cargo" value="${escapar(usuario.cargo_funcionario)}">
            <label for="idPerfil">Perfil</label>
            <select id="idPerfil" name="idPerfil" ${bloqueio}>${opcoesPerfil(usuario.id_perfil)}</select>
            <label for="status">Situação</label>
            <select id="status" name="status" ${bloqueio}>
                <option value="ativo" ${usuario.status === "ativo" ? "selected" : ""}>Ativo</option>
                <option value="inativo" ${usuario.status === "inativo" ? "selected" : ""}>Inativo</option>
                <option value="bloqueado" ${usuario.status === "bloqueado" ? "selected" : ""}>Bloqueado</option>
            </select>`, async (dados) => {
            const corpoEnvio = {
                nome: valor(dados, "nome"),
                telefone: valor(dados, "telefone"),
                cargo: valor(dados, "cargo"),
            };
            if (!isEle) {
                corpoEnvio.idPerfil = Number(valor(dados, "idPerfil"));
                corpoEnvio.status = valor(dados, "status");
            }
            const erro = await enviar("PATCH", `/usuarios/${usuario.id_usuario}`, corpoEnvio);
            if (!erro) {
                await carregar();
            }
            return erro;
        });
    });
    await carregar();
}
