// Funções de apoio usadas por todas as telas
// Evita XSS(Cross-Site Scripting): troca caracteres especiais antes de colocar texto dentro do HTML
export function escapar(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
//1990-03-15 vira 15/03/1990
export function formatarData(iso) {
    if (!iso) {
        return "";
    }
    const [ano, mes, dia] = iso.substring(0, 10).split("-");
    return `${dia}/${mes}/${ano}`;
}
//2026-12-01 14:30:00 vira 01/12/2026 14:30
export function formatarDataHora(iso) {
    return `${formatarData(iso)} ${iso.substring(11, 16)}`;
}
export function etiqueta(status) {
    return `<span class="selo selo-${escapar(status)}">${escapar(status)}</span>`;
}
export function valor(dados, nome) {
    return String(dados.get(nome) ?? "").trim();
}
export function mostrarErro(area, mensagem) {
    area.innerHTML = `<section class="cartao"><p class="mensagem-erro">${escapar(mensagem)}</p></section>`;
}
export function abrirDialogo(titulo, corpoHtml, aoEnviar) {
    const dialogo = document.createElement("dialog");
    dialogo.className = "dialogo";
    dialogo.innerHTML = `
        <form class="form-dialogo" novalidate>
            <h3>${escapar(titulo)}</h3>
            ${corpoHtml}
            <p class="mensagem-erro" role="alert"></p>
            <div class="botoes-dialogo">
                <button type="button" class="botao-secundario" data-cancelar>Cancelar</button>
                <button type="submit">Salvar</button>
            </div>
        </form>`;
    document.body.appendChild(dialogo);
    const formulario = dialogo.querySelector("form");
    const mensagem = dialogo.querySelector(".mensagem-erro");
    const botaoCancelar = dialogo.querySelector("[data-cancelar]");
    if (!formulario || !mensagem || !botaoCancelar) {
        return;
    }
    function fechar() {
        if (typeof dialogo.close === "function") {
            dialogo.close();
        }
        dialogo.remove();
    }
    botaoCancelar.addEventListener("click", fechar);
    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        mensagem.textContent = "";
        const erro = await aoEnviar(new FormData(formulario));
        if (erro) {
            mensagem.textContent = erro;
        }
        else {
            fechar();
        }
    });
    if (typeof dialogo.showModal === "function") {
        dialogo.showModal();
    }
    else {
        dialogo.setAttribute("open", "");
    }
}
