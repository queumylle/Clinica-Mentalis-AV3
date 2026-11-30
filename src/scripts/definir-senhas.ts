import bcrypt from "bcryptjs";
import { pool } from "../config/db";

async function main(): Promise<void> {
    const hash: string = await bcrypt.hash("Senha@123", 10);
    await pool.query("UPDATE usuarios SET senha_hash = ?", [hash]);
    console.log("Senhas atualizadas. Senha de teste: Senha@123");
    await pool.end();
}

main();