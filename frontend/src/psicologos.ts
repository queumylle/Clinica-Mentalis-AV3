import { buscar, enviar, Sessao } from "./api.js";
import { Psicologo, UsuarioItem } from "./tipos.js";
import { abrirDialogo, escapar, valor } from "./ui.js";

export async function desenharPsicologos(area: HTMLElement, sessao: Sessao): Promise<void> {
    const ehAdmin: boolean = sessao.usuario.perfil === "Administrador";

    area.innerHTML = `
        <div class="barra-titulo">
            <h2>Psicólogos</h2>
            ${ehAdmin ? `<button id="novo" type="button">+ Novo psicólogo</button>` : ""}
        </div>
        <section class="cartao">
            <div class="tabela-rolagem">
                <table class="tabela">
                    <thead><tr><th>Nome</th><th>CRP</th><th>E-mail</th></tr></thead>
                    <tbody id="corpo"></tbody>
                </table>
            </div>
        </section>`;

    const corpo = area.querySelector<HTMLTableSectionElement>("#corpo");
    if (!corpo) {
        return;
    }

    let psicologos: Psicologo[] = [];

    async function carregar(): Promise<void> {
        psicologos = await buscar<Psicologo[]>("/psicologos");
        corpo!.innerHTML = psicologos.length
            ? psicologos.map((p: Psicologo) => `<tr>
                    <td>${escapar(p.nome_psicologo)}</td>
                    <td>${escapar(p.crp)}</td>
                    <td>${escapar(p.email_psicologo)}</td>
                </tr>`).join("")
            : `<tr><td colspan="3" class="vazio">Nenhum psicólogo cadastrado.</td></tr>`;
    }


    const botaoNovo = area.querySelector<HTMLButtonElement>("#novo");
    if (botaoNovo) {
        botaoNovo.addEventListener("click", async () => {
//usuarios psicologos que não estão cadastrados ainda
            const usuarios: UsuarioItem[] = await buscar<UsuarioItem[]>("/usuarios");
            const jaCadastrados: number[] = psicologos.map((p: Psicologo) => p.id_usuario);
            const candidatos: UsuarioItem[] = usuarios.filter(
                (u: UsuarioItem) => u.nome_perfil === "Psicologo" && !jaCadastrados.includes(u.id_usuario)
            );

            if (candidatos.length === 0) {
                alert("Não há usuários com perfil de psicólogo sem cadastro. Crie o usuário primeiro, na tela Usuários.");
                return;
            }

            const opcoes: string = candidatos
                .map((u: UsuarioItem) => `<option value="${u.id_usuario}">${escapar(u.nome_func)}</option>`)
                .join("");

            abrirDialogo("Novo psicólogo", `
                <label for="idUsuario">Usuário</label>
                <select id="idUsuario" name="idUsuario">${opcoes}</select>
                <label for="crp">CRP</label>
                <input type="text" id="crp" name="crp" placeholder="03/12345">`,
                async (dados: FormData) => {

                    if (!valor(dados, "crp")) {
                        return "Informe o CRP.";
                    }

                    const erro: string | null = await enviar("POST", "/psicologos", {
                        idUsuario: Number(valor(dados, "idUsuario")),
                        crp: valor(dados, "crp"),
                    });
                    
                    if (!erro) {
                        await carregar();
                    }
                    return erro;
                });
        });
    }

    await carregar();
}