import { chamarApi, lerSessao, limparSessao } from "./api.js";
import { mostrarErro } from "./ui.js";
import { desenharAgenda } from "./agenda.js";
import { desenharInicio } from "./inicio.js";
import { desenharLogs } from "./logs.js";
import { desenharPacientes } from "./pacientes.js";
import { desenharPerfil } from "./perfil.js";
import { desenharPsicologos } from "./psicologos.js";
import { desenharUsuarios } from "./usuarios.js";
const ADMIN = "Administrador";
const PSICOLOGO = "Psicologo";
const ATENDENTE = "Atendente";
const ITENS = [
    { id: "inicio", texto: "Painel", perfis: [ADMIN, PSICOLOGO, ATENDENTE], desenhar: desenharInicio },
    { id: "agenda", texto: "Agenda", perfis: [ADMIN, PSICOLOGO, ATENDENTE], desenhar: desenharAgenda },
    { id: "pacientes", texto: "Pacientes", perfis: [ADMIN, PSICOLOGO, ATENDENTE], desenhar: desenharPacientes },
    { id: "psicologos", texto: "Psicólogos", perfis: [ADMIN, ATENDENTE], desenhar: desenharPsicologos },
    { id: "usuarios", texto: "Usuários", perfis: [ADMIN], desenhar: desenharUsuarios },
    { id: "perfil", texto: "Meu perfil", perfis: [PSICOLOGO], desenhar: desenharPerfil },
    { id: "logs", texto: "Logs de ações", perfis: [ADMIN], desenhar: desenharLogs },
];
const TITULOS = {
    Administrador: "Administrador",
    Psicologo: "Psicólogo",
    Atendente: "Atendente",
};
function montarTela(sessao) {
    const saudacao = document.querySelector("#saudacao");
    const perfil = document.querySelector("#perfil-usuario");
    const menu = document.querySelector("#menu");
    const area = document.querySelector("#area");
    const botaoSair = document.querySelector("#botao-sair");
    if (!saudacao || !perfil || !menu || !area || !botaoSair) {
        return;
    }
    saudacao.textContent = `Olá, ${sessao.usuario.nome}`;
    perfil.textContent = TITULOS[sessao.usuario.perfil] ?? sessao.usuario.perfil;
    const permitidos = ITENS.filter((item) => item.perfis.includes(sessao.usuario.perfil));
    menu.innerHTML = "";
    for (const item of permitidos) {
        const link = document.createElement("a");
        link.href = `#${item.id}`;
        link.textContent = item.texto;
        link.dataset.id = item.id;
        menu.appendChild(link);
    }
    async function navegar() {
        const id = window.location.hash.replace("#", "") || "inicio";
        const item = permitidos.find((i) => i.id === id) ?? permitidos[0];
        menu.querySelectorAll("a").forEach((a) => {
            a.classList.toggle("ativo", a.dataset.id === item.id);
        });
        area.innerHTML = "<p>Carregando...</p>";
        try {
            await item.desenhar(area, sessao);
        }
        catch (erro) {
            mostrarErro(area, erro instanceof Error ? erro.message : "Erro ao carregar a tela");
        }
    }
    window.addEventListener("hashchange", navegar);
    navegar();
    botaoSair.addEventListener("click", async () => {
        try {
            await chamarApi("/auth/logout", { method: "POST" });
        }
        catch (erro) {
            console.log(erro);
        }
        limparSessao();
        window.location.href = "index.html";
    });
}
const sessao = lerSessao();
if (!sessao) {
    window.location.href = "index.html";
}
else {
    montarTela(sessao);
}
