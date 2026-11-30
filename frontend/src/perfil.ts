import { buscar, enviar, Sessao } from "./api.js";
import { Contexto, Psicologo } from "./tipos.js";
import { escapar, valor } from "./ui.js";


export async function desenharPerfil(area: HTMLElement, sessao: Sessao): Promise<void> {
    const lista: Psicologo[] = await buscar<Psicologo[]>("/psicologos");
    const eu: Psicologo | undefined = lista[0];

    if (!eu) {
        area.innerHTML = `<section class="cartao"><p>Seu cadastro de psicólogo ainda não foi feito. Procure e nnformar o administrador.</p></section>`;
        return;
    }

    
    const todas: Contexto[] = await buscar<Contexto[]>("/contextos");
    const minhas: Contexto[] = await buscar<Contexto[]>(`/psicologos/${eu.id_psicologo}/contextos`);
    const idsMinhas: number[] = minhas.map((c: Contexto) => c.id_contexto);

    const caixas: string = todas.map((c: Contexto) => `
        <label><input type="checkbox" name="contextos" value="${c.id_contexto}" ${idsMinhas.includes(c.id_contexto) ? "checked" : ""}>
        ${escapar(c.nome_contexto)}</label>`).join("");


    area.innerHTML = `
        <h2>Meu perfil</h2>
        <section class="cartao" style="margin-top:14px;max-width:640px">
            <form id="form-perfil" novalidate>
                <label for="nome">Nome</label>
                <input type="text" id="nome" name="nome" value="${escapar(eu.nome_psicologo)}">
                <label for="email">E-mail</label>
                <input type="email" id="email" name="email" value="${escapar(eu.email_psicologo)}">
                <label for="crp">CRP</label>
                <input type="text" id="crp" value="${escapar(eu.crp)}" disabled>
                <label>Áreas de atuação</label>
                <div class="caixas">${caixas}</div>
                <p id="mensagem" class="mensagem-erro" role="alert"></p>
                <button type="submit">Salvar alterações</button>
            </form>
        </section>`;

    const formulario = area.querySelector<HTMLFormElement>("#form-perfil");
    const mensagem = area.querySelector<HTMLElement>("#mensagem");

    if (!formulario || !mensagem) {
        return;
    }


    formulario.addEventListener("submit", async (evento: SubmitEvent) => {
        evento.preventDefault();
        mensagem.className = "mensagem-erro";
        mensagem.textContent = "";

        const dados: FormData = new FormData(formulario);
        const ids: number[] = dados.getAll("contextos").map((v: FormDataEntryValue) => Number(v));

        let erro: string | null = await enviar("PATCH", `/psicologos/${eu.id_psicologo}`, {
            nome: valor(dados, "nome"),
            email: valor(dados, "email"),
        });

        if (!erro) {
            erro = await enviar("PUT", `/psicologos/${eu.id_psicologo}/contextos`, { contextos: ids });
        }

        if (erro) {
            mensagem.textContent = erro;
        } else {
            mensagem.className = "mensagem-erro mensagem-ok";
            mensagem.textContent = "Perfil atualizado com sucesso.";
        }
    });
}