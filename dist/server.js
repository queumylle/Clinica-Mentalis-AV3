"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = require("./app");
//liga o servidor
const PORTA = Number(process.env.PORT) || 3000;
app_1.app.listen(PORTA, () => {
    console.log(`API rodando em http://localhost:${PORTA}`);
});
