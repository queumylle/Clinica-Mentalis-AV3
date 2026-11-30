import { lerSessao, salvarSessao, URL_API } from "./api.js";
//se tiver logado, vai direto pra o painel
if (lerSessao()) {
    window.location.href = "painel.html";
}
const formulario = document.querySelector("#form-login");
const campoEmail = document.querySelector("#email");
const campoSenha = document.querySelector("#senha");
const mensagem = document.querySelector("#mensagem");
const botao = document.querySelector("#botao-entrar");
if (formulario && campoEmail && campoSenha && mensagem && botao) {
    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        mensagem.textContent = "";
        const email = campoEmail.value.trim();
        const senha = campoSenha.value;
        //validação no front
        if (!email || !senha) {
            mensagem.textContent = "Preencha o e-mail e a senha.";
            return;
        }
        botao.disabled = true;
        botao.textContent = "Entrando...";
        try {
            const resposta = await fetch(`${URL_API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email, senha: senha }),
            });
            const dados = (await resposta.json());
            if (resposta.ok && dados.token && dados.usuario) {
                salvarSessao({ token: dados.token, usuario: dados.usuario });
                window.location.href = "painel.html";
            }
            else {
                mensagem.textContent = dados.erro ?? "Não foi possível entrar.";
            }
        }
        catch (erro) {
            mensagem.textContent = "Servidor indisponível. Tente novamente.";
        }
        botao.disabled = false;
        botao.textContent = "Entrar";
    });
}
