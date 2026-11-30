import { chamarApi, lerSessao, limparSessao, Sessao } from "./api.js";
import { mostrarErro } from "./ui.js";
import { desenharAgenda } from "./agenda.js";
import { desenharInicio } from "./inicio.js";
import { desenharLogs } from "./logs.js";
import { desenharPacientes } from "./pacientes.js";
import { desenharPerfil } from "./perfil.js";
import { desenharPsicologos } from "./psicologos.js";
import { desenharUsuarios } from "./usuarios.js";

const ADMIN: string = "Administrador";
const PSICOLOGO: string = "Psicologo";
const ATENDENTE: string = "Atendente";

interface ItemMenu {
    id: string;
    texto: string;
    perfis: string[];
    desenhar: (area: HTMLElement, sessao: Sessao) => Promise<void>;
}

const ITENS: ItemMenu[] = [
    { id: "inicio", texto: "Painel", perfis: [ADMIN, PSICOLOGO, ATENDENTE], desenhar: desenharInicio },
    { id: "agenda", texto: "Agenda", perfis: [ADMIN, PSICOLOGO, ATENDENTE], desenhar: desenharAgenda },
    { id: "pacientes", texto: "Pacientes", perfis: [ADMIN, PSICOLOGO, ATENDENTE], desenhar: desenharPacientes },
    { id: "psicologos", texto: "Psicólogos", perfis: [ADMIN, ATENDENTE], desenhar: desenharPsicologos },
    { id: "usuarios", texto: "Usuários", perfis: [ADMIN], desenhar: desenharUsuarios },
    { id: "perfil", texto: "Meu perfil", perfis: [PSICOLOGO], desenhar: desenharPerfil },
    { id: "logs", texto: "Logs de ações", perfis: [ADMIN], desenhar: desenharLogs },
];

const TITULOS: Record<string, string> = {
    Administrador: "Administrador",
    Psicologo: "Psicólogo",
    Atendente: "Atendente",
};

function montarTela(sessao: Sessao): void {
    const saudacao = document.querySelector<HTMLElement>("#saudacao");
    const perfil = document.querySelector<HTMLElement>("#perfil-usuario");
    const menu = document.querySelector<HTMLElement>("#menu");
    const area = document.querySelector<HTMLElement>("#area");
    const botaoSair = document.querySelector<HTMLButtonElement>("#botao-sair");

    if (!saudacao || !perfil || !menu || !area || !botaoSair) {
        return;
    }

    saudacao.textContent = `Olá, ${sessao.usuario.nome}`;
    perfil.textContent = TITULOS[sessao.usuario.perfil] ?? sessao.usuario.perfil;


    const permitidos: ItemMenu[] = ITENS.filter((item: ItemMenu) => item.perfis.includes(sessao.usuario.perfil));


    menu.innerHTML = "";
    for (const item of permitidos) {
        const link: HTMLAnchorElement = document.createElement("a");
        link.href = `#${item.id}`;
        link.textContent = item.texto;
        link.dataset.id = item.id;
        menu.appendChild(link);
    }

    async function navegar(): Promise<void> {
        const id: string = window.location.hash.replace("#", "") || "inicio";
        const item: ItemMenu = permitidos.find((i: ItemMenu) => i.id === id) ?? permitidos[0];

        menu!.querySelectorAll("a").forEach((a: HTMLAnchorElement) => {
            a.classList.toggle("ativo", a.dataset.id === item.id);
        });

        area!.innerHTML = "<p>Carregando...</p>";
        try {
            await item.desenhar(area!, sessao);
        } catch (erro) {
            mostrarErro(area!, erro instanceof Error ? erro.message : "Erro ao carregar a tela");
        }
    }

    window.addEventListener("hashchange", navegar);
    navegar();

    botaoSair.addEventListener("click", async () => {

        try {
            await chamarApi("/auth/logout", { method: "POST" });
        } catch (erro) {
            console.log(erro);
        }
        
        limparSessao();
        window.location.href = "index.html";
    });
}

const sessao: Sessao | null = lerSessao();

if (!sessao) {
    window.location.href = "index.html";
} else {
    montarTela(sessao);
}
