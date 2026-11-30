export const URL_API = "/api";
const CHAVE = "sessao";
export function salvarSessao(sessao) {
    localStorage.setItem(CHAVE, JSON.stringify(sessao));
}
export function lerSessao() {
    const texto = localStorage.getItem(CHAVE);
    if (!texto) {
        return null;
    }
    return JSON.parse(texto);
}
export function limparSessao() {
    localStorage.removeItem(CHAVE);
}
export async function chamarApi(caminho, opcoes = {}) {
    const sessao = lerSessao();
    const cabecalhos = { "Content-Type": "application/json" };
    if (sessao) {
        cabecalhos["Authorization"] = `Bearer ${sessao.token}`;
    }
    const resposta = await fetch(`${URL_API}${caminho}`, { ...opcoes, headers: cabecalhos });
    if (resposta.status === 401) {
        limparSessao();
        window.location.href = "index.html";
    }
    return resposta;
}
export async function buscar(caminho) {
    const resposta = await chamarApi(caminho);
    if (!resposta.ok) {
        const erro = (await resposta.json());
        throw new Error(erro.erro ?? "Erro ao carregar os dados );");
    }
    return (await resposta.json());
}
export async function enviar(metodo, caminho, corpo) {
    const resposta = await chamarApi(caminho, { method: metodo, body: JSON.stringify(corpo) });
    if (resposta.ok) {
        return null;
    }
    const erro = (await resposta.json());
    return erro.erro ?? "Erro ao salvar );";
}
