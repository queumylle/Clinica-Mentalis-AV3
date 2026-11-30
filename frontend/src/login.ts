import { lerSessao, salvarSessao, Sessao, URL_API } from "./api.js";

interface RespostaLogin {
    token?: string;
    usuario?: Sessao["usuario"];
    erro?: string;
}

//se tiver logado, vai direto pra o painel
if (lerSessao()) {
    window.location.href = "painel.html";
}

const formulario = document.querySelector<HTMLFormElement>("#form-login");
const campoEmail = document.querySelector<HTMLInputElement>("#email");
const campoSenha = document.querySelector<HTMLInputElement>("#senha");
const mensagem = document.querySelector<HTMLParagraphElement>("#mensagem");
const botao = document.querySelector<HTMLButtonElement>("#botao-entrar");

if (formulario && campoEmail && campoSenha && mensagem && botao) {
    formulario.addEventListener("submit", async (evento: SubmitEvent) => {
        evento.preventDefault();
        mensagem.textContent = "";

        const email: string = campoEmail.value.trim();
        const senha: string = campoSenha.value;

//validação no front
        if (!email || !senha) {
            mensagem.textContent = "Preencha o e-mail e a senha.";
            return;
        }

        botao.disabled = true;
        botao.textContent = "Entrando...";

        try {
            const resposta: Response = await fetch(`${URL_API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email, senha: senha }),
            });
            const dados = (await resposta.json()) as RespostaLogin;

            if (resposta.ok && dados.token && dados.usuario) {
                salvarSessao({ token: dados.token, usuario: dados.usuario });
                window.location.href = "painel.html";
            } else {
                mensagem.textContent = dados.erro ?? "Não foi possível entrar.";
            }
        } catch (erro) {
            mensagem.textContent = "Servidor indisponível. Tente novamente.";
        }

        botao.disabled = false;
        botao.textContent = "Entrar";
    });
}