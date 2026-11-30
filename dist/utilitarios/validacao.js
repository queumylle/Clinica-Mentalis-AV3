"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailValido = emailValido;
exports.cpfValido = cpfValido;
exports.dataValida = dataValida;
exports.erroDuplicado = erroDuplicado;
exports.erroChaveEstrangeira = erroChaveEstrangeira;
function emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function cpfValido(cpf) {
    return /^[0-9]{11}$/.test(cpf);
}
function dataValida(data) {
    return /^\d{4}-\d{2}-\d{2}$/.test(data);
}
//evita duplicatas de valores unique
function erroDuplicado(erro) {
    return erro.code === "ER_DUP_ENTRY";
}
//quando o id não existe
function erroChaveEstrangeira(erro) {
    return erro.code === "ER_NO_REFERENCED_ROW_2";
}
