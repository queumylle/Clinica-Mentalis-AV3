export function emailValido(email: string): boolean{
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function cpfValido(cpf: string): boolean{
    return /^[0-9]{11}$/.test(cpf); 
}

export function dataValida(data: string): boolean{
    return /^\d{4}-\d{2}-\d{2}$/.test(data);
}

//evita duplicatas de valores unique
export function erroDuplicado(erro: unknown): boolean {
    return (erro as { code?: string }).code === "ER_DUP_ENTRY";
}


//quando o id não existe
export function erroChaveEstrangeira(erro: unknown): boolean {
    return (erro as { code?: string }).code === "ER_NO_REFERENCED_ROW_2";
}