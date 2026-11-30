"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
require("dotenv/config");
const promise_1 = __importDefault(require("mysql2/promise"));
exports.pool = promise_1.default.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    dateStrings: true,
});
//No inputs were found in config file 'C:/Users/Mariselma/Documents/Programação Queiza/Trabalho AV3 CELSO/gestaopsicologia-api/frontend/tsconfig.json'. Specified 'include' paths were '["src/**/*.ts"]' and 'exclude' paths were '["C:/Users/Mariselma/Documents/Programação Queiza/Trabalho AV3 CELSO/gestaopsicologia-api/frontend/js"]'.
