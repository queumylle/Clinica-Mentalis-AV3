export const URL_API: string = "/api";

export interface UsuarioSessao {
    id: number;
    nome: string;
    email: string;
    perfil: string;
}

export interface Sessao {
    token: string;
    usuario: UsuarioSessao;
}

const CHAVE: string = "sessao";

export function salvarSessao(sessao: Sessao): void {
    localStorage.setItem(CHAVE, JSON.stringify(sessao));
}


export function lerSessao(): Sessao | null {
    const texto: string | null = localStorage.getItem(CHAVE);

    if (!texto) {
        return null;
    }

    return JSON.parse(texto) as Sessao;
}


export function limparSessao(): void {
    localStorage.removeItem(CHAVE);
}


export async function chamarApi(caminho: string, opcoes: RequestInit = {}): Promise<Response> {
    const sessao: Sessao | null = lerSessao();
    const cabecalhos: Record<string, string> = { "Content-Type": "application/json" };

    if (sessao) {
        cabecalhos["Authorization"] = `Bearer ${sessao.token}`;
    }

    const resposta: Response = await fetch(`${URL_API}${caminho}`, { ...opcoes, headers: cabecalhos });

    if (resposta.status === 401) {
        limparSessao();
        window.location.href = "index.html";
    }

    return resposta;
}


export async function buscar<T>(caminho: string): Promise<T> {
    const resposta: Response = await chamarApi(caminho);

    if (!resposta.ok) {
        const erro = (await resposta.json()) as { erro?: string };
        throw new Error(erro.erro ?? "Erro ao carregar os dados );");
    }

    return (await resposta.json()) as T;
}


export async function enviar(metodo: string, caminho: string, corpo: object): Promise<string | null> {
    const resposta: Response = await chamarApi(caminho, { method: metodo, body: JSON.stringify(corpo) });

    if (resposta.ok) {
        return null;
    }

    const erro = (await resposta.json()) as { erro?: string };
    return erro.erro ?? "Erro ao salvar );";
}