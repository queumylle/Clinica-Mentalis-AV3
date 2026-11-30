"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../config/db");
async function main() {
    const hash = await bcryptjs_1.default.hash("Senha@123", 10);
    await db_1.pool.query("UPDATE usuarios SET senha_hash = ?", [hash]);
    console.log("Senhas atualizadas. Senha de teste: Senha@123");
    await db_1.pool.end();
}
main();
