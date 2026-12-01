# Gestão Clínica Psico Mentalis — Plataforma de Gestão para Profissionais de Psicologia

Projeto Integrador AV3 — Disciplina: Desenvolvimento Dinâmico
Aplicação web com **front-end em TypeScript**, **API REST em Node.js + TypeScript (Express)** e banco de dados **MySQL**.

Integrantes : Heverton Fortunato, Igor Ribeiro, Lácio Machado, Maria Eduarda Alexandria e Queiza Sâmylle.
---

## 1. Sobre o produto

Sistema web que centraliza a gestão de psicólogos, pacientes, agenda e usuários, com controle de acesso por perfil e registro de auditoria das ações.

**Perfis de acesso**

| Perfil | O que pode fazer |
|---|---|
| Administrador | Gerencia usuários, perfis e situação (ativo/inativo/bloqueado), psicólogos e pacientes; consulta o log de auditoria. |
| Psicólogo | Acessa o próprio perfil, apenas os pacientes vinculados a ele e a própria agenda. |
| Atendente | Faz cadastros e consultas administrativas autorizadas (pacientes, agenda). |

**Funcionalidade de inovação:** agenda com confirmação de atendimento (agendado → confirmado → realizado/cancelado), com bloqueio de conflito de horário e painel de indicadores.

**Segurança:** senhas com hash bcrypt, autenticação por JWT (8 h), autorização validada no back-end, consultas SQL parametrizadas, validação de entrada, segredos em variáveis de ambiente e log de auditoria.

---
## 2. Tecnologias

- Node.js 20+ (testado com Node 22) e npm
- TypeScript, Express 4, `mysql2`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`
- MySQL 8+ 
- Front-end: HTML + CSS + TypeScript (sem framework)
- Testes: test runner nativo do Node (`node:test`)
---
## 3. Estrutura do projeto
```
gestaopsicologia-api/
├── banco/schema.sql          # cria o banco, tabelas, relacionamentos e dados fictícios
├── src/                      # back-end (TypeScript)
│   ├── server.ts             # inicia o servidor
│   ├── app.ts                # configura o Express e monta as rotas
│   ├── config/db.ts          # pool de conexão MySQL (lê o .env)
│   ├── rotas/                # URLs e perfis permitidos em cada uma
│   ├── middlewares/auth.ts   # autenticado (JWT) e permitirPerfis (autorização)
│   ├── controladores/        # recebem a requisição, validam e respondem
│   ├── servicos/             # acesso ao banco (SQL)
│   ├── utilitarios/          # validações e constantes de perfis
│   ├── scripts/definir-senhas.ts  # gera os hashes bcrypt do seed
│   └── tests/api.test.ts     # testes automatizados
├── frontend/                 # interface web
│   ├── index.html            # tela de login
│   ├── painel.html           # painel interno
│   ├── css/style.css
│   ├── src/*.ts              # código-fonte do front (compilado para frontend/js)
│   └── js/                   # gerado pelo build (não versionado)
├── .env                      # configuração local (NÃO versionado)
├── package.json
└── tsconfig.json
```
---

## 4. Instalação e execução

### 4.1 Pré-requisitos
Node.js 20+, npm e MySQL 8+ em execução.

### 4.2 Passo a passo

1. **Instale as dependências**
   ```bash
   npm install
   ```

2. **Crie o arquivo `.env`** na raiz (use `.env.example` como modelo):
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=sua_senha_do_mysql
   DB_NAME=psicomentalis
   JWT_SECRET=escreva-uma-frase-longa-unica-e-secreta
   ```

3. **Crie o banco e os dados fictícios.** O script apaga e recria o banco `psicomentalis`:
   ```bash
   mysql -u root -p < banco/schema.sql
   ```
   (ou abra o arquivo no MySQL Workbench e execute tudo).

4. **Compile o projeto** (back-end e front-end):
   ```bash
   npm run build
   ```

5. **Defina as senhas de demonstração.** O seed traz hashes de exemplo; este comando grava hashes bcrypt reais:
   ```bash
   npm run seed:senhas
   ```

6. **Inicie o servidor**
   ```bash
   npm start
   ```
   Acesse **http://localhost:3000**.

### 4.3 Usuários de demonstração (dados fictícios)

Senha de todos: **`Senha@123`**

| Perfil | E-mail | Observação |
|---|---|---|
| Administrador | admin@psicogestao.test | acesso total |
| Psicólogo | bruno@psicogestao.test | pacientes 1 e 2 |
| Psicólogo | carla@psicogestao.test | pacientes 3 e 4 |
| Atendente | diego@psicogestao.test | cadastros e agenda |
| Psicólogo (bloqueada) | elisa@psicogestao.test | login deve ser negado |

> Todos os dados do sistema são fictícios. Não use dados reais de pacientes.

---

## 5. Testes automatizados

Com o MySQL ligado, o `schema.sql` executado e o `npm run seed:senhas` rodado:

```bash
npm test
```

O comando compila e executa:
- **Testes unitários** (não precisam de banco): validação de CPF/e-mail/data e middlewares de autenticação e autorização.
- **Testes de integração** (API + MySQL): login válido e inválido, usuário bloqueado, rota sem token (401), psicólogo sem acesso a rotas de admin (403), isolamento dos pacientes por psicólogo, cadastro de paciente persistido no MySQL (com log e CPF duplicado barrado) e agenda com bloqueio de conflito de horário.

Se o MySQL estiver fora do ar, os testes de integração são pulados e aparecem como `SKIP`. Os registros criados pelos testes são removidos ao final.

---

## 6. API REST

Todas as rotas (exceto o login) exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Perfis | Objetivo |
|---|---|---|---|
| POST | `/api/auth/login` | público | Autentica e devolve o token |
| POST | `/api/auth/logout` | autenticado | Registra o logout |
| GET | `/api/usuarios` (`?status=`) | Admin | Lista usuários |
| GET | `/api/usuarios/:id` | Admin | Consulta um usuário |
| POST | `/api/usuarios` | Admin | Cadastra usuário |
| PATCH | `/api/usuarios/:id` | Admin | Altera dados, perfil ou situação |
| GET | `/api/psicologos` | Admin, Atendente, Psicólogo | Lista psicólogos (psicólogo vê só a si) |
| POST | `/api/psicologos` | Admin | Cadastra psicólogo |
| PATCH | `/api/psicologos/:id` | Admin, Psicólogo | Atualiza psicólogo |
| GET/PUT | `/api/psicologos/:id/contextos` | Admin, Psicólogo | Áreas de atuação |
| GET | `/api/pacientes` (`?nome=&status=`) | Admin, Atendente, Psicólogo | Lista pacientes autorizados |
| GET | `/api/pacientes/:id` | Admin, Atendente, Psicólogo | Consulta paciente autorizado |
| POST | `/api/pacientes` | Admin, Atendente, Psicólogo | Cadastra paciente |
| PATCH | `/api/pacientes/:id` | Admin, Psicólogo | Atualiza, ativa/inativa, vincula |
| GET | `/api/agendamentos` | Admin, Atendente, Psicólogo | Lista a agenda |
| POST | `/api/agendamentos` | Admin, Atendente, Psicólogo | Cria agendamento |
| PATCH | `/api/agendamentos/:id` | Admin, Atendente, Psicólogo | Altera o status (confirmar, cancelar…) |
| GET | `/api/indicadores` | Admin, Atendente, Psicólogo | Contadores do painel |
| GET | `/api/logs` | Admin | Log de auditoria |
| GET | `/api/perfis`, `/api/contextos` | autenticado | Listas auxiliares |

Códigos usados: `200/201` sucesso · `400` entrada inválida · `401` não autenticado · `403` acesso negado · `404` não encontrado · `409` duplicidade/conflito · `500` erro interno (sem detalhes internos).

---

## 7. Banco de dados

Tabelas: `perfis`, `usuarios`, `psicologos`, `contextos`, `psicologo_has_contexto`, `pacientes`, `logs_acoes`, `agendamentos`.

- `usuarios` → `perfis` (N:1); `psicologos` ↔ `usuarios` (1:1); `pacientes` → `psicologos` (N:1).
- `psicologos` ↔ `contextos` (N:N) por `psicologo_has_contexto`.
- `agendamentos` liga psicólogo e paciente; a chave única `(id_psicologo, dt_hora_inicio)` e o `CHECK` de horário garantem integridade.
- `logs_acoes` guarda a auditoria e não é apagada pelo sistema.
- Chaves estrangeiras com `ON DELETE RESTRICT`; o sistema inativa registros em vez de excluí-los.

---

## 8. Regras de negócio principais

1. Só usuário autenticado acessa o sistema.
2. Só o administrador ativa, bloqueia, libera usuários e altera perfis.
3. Ninguém altera o próprio perfil ou situação.
4. Senhas nunca são exibidas e são guardadas com bcrypt.
5. Psicólogo só vê e altera pacientes e agenda vinculados a ele; a checagem é feita no back-end.
6. Pacientes são inativados, não excluídos.
7. Dados são validados antes de gravar; erros não expõem detalhes internos.
8. Ações relevantes geram registro em `logs_acoes`.
9. Não é possível agendar dois atendimentos sobrepostos para o mesmo psicólogo, nem agendar paciente inativo.

---

## 9. Limitações conhecidas

- O logout apenas registra a ação; o token continua válido até expirar (8 h).
- Não há recuperação de senha nem troca de senha pela interface.
- O vínculo psicólogo–paciente é direto (1 psicólogo por paciente).

## 10. Possíveis melhorias

Invalidação de tokens no logout, lembretes por e-mail/SMS, relatórios exportáveis, formulários por área de atuação e mais cobertura de testes.

---

## 11. Referências

Documentação oficial de Node.js, Express, TypeScript, MySQL, `mysql2`, `jsonwebtoken` e `bcryptjs`. _(acrescente outras fontes usadas)_
