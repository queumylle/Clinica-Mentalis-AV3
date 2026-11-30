import "dotenv/config";
import { app } from "./app";

//liga o servidor

const PORTA: number = Number(process.env.PORT) || 3000;

app.listen(PORTA, () => {
    console.log(`API rodando em http://localhost:${PORTA}`);
});