DROP DATABASE IF EXISTS psicogestao;
CREATE DATABASE psicogestao
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE psicogestao;

-- ---------------------------------------------------------------------
-- 1. PERFIS  (substitui a tabela ADMIN)
-- ---------------------------------------------------------------------
CREATE TABLE perfis (
  id_perfil    INT          NOT NULL AUTO_INCREMENT,
  nome_perfil  VARCHAR(45)  NOT NULL,
  descricao    VARCHAR(150) NULL,
  PRIMARY KEY (id_perfil),
  UNIQUE KEY uq_perfis_nome (nome_perfil)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. USUARIOS  (antiga FUNCIONARIOS + credenciais de login)
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id_usuario           INT          NOT NULL AUTO_INCREMENT,
  id_perfil            INT          NOT NULL,
  nome_func            VARCHAR(100) NOT NULL,
  email_func           VARCHAR(100) NOT NULL,
  senha_hash           VARCHAR(255) NOT NULL,
  cpf_func             CHAR(11)     NOT NULL,
  telefone_func        VARCHAR(45)  NULL,
  cargo_funcionario    VARCHAR(45)  NULL,
  endereco_funcionario VARCHAR(200) NULL,
  status               ENUM('ativo','inativo','bloqueado') NOT NULL DEFAULT 'ativo',
  dt_cadastro          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario),
  UNIQUE KEY uq_usuarios_email (email_func),
  UNIQUE KEY uq_usuarios_cpf (cpf_func),
  KEY idx_usuarios_status (status),
  CONSTRAINT fk_usuarios_perfil
    FOREIGN KEY (id_perfil) REFERENCES perfis (id_perfil)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. PSICOLOGOS  (1:1 com usuarios)
-- ---------------------------------------------------------------------
CREATE TABLE psicologos (
  id_psicologo    INT          NOT NULL AUTO_INCREMENT,
  id_usuario      INT          NOT NULL,
  crp             VARCHAR(45)  NOT NULL,
  nome_psicologo  VARCHAR(100) NOT NULL,
  email_psicologo VARCHAR(100) NOT NULL,
  PRIMARY KEY (id_psicologo),
  UNIQUE KEY uq_psicologos_crp (crp),
  UNIQUE KEY uq_psicologos_usuario (id_usuario),
  CONSTRAINT fk_psicologos_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. CONTEXTOS  (áreas de atuação; sem ENUM, valores vêm do seed)
-- ---------------------------------------------------------------------
CREATE TABLE contextos (
  id_contexto   INT          NOT NULL AUTO_INCREMENT,
  nome_contexto VARCHAR(80)  NOT NULL,
  PRIMARY KEY (id_contexto),
  UNIQUE KEY uq_contextos_nome (nome_contexto)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. PSICOLOGO_HAS_CONTEXTO  (N:N)
-- ---------------------------------------------------------------------
CREATE TABLE psicologo_has_contexto (
  id_psicologo INT NOT NULL,
  id_contexto  INT NOT NULL,
  PRIMARY KEY (id_psicologo, id_contexto),
  KEY idx_phc_contexto (id_contexto),
  CONSTRAINT fk_phc_psicologo
    FOREIGN KEY (id_psicologo) REFERENCES psicologos (id_psicologo)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_phc_contexto
    FOREIGN KEY (id_contexto) REFERENCES contextos (id_contexto)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. PACIENTES  (1 psicólogo : N pacientes)
-- ---------------------------------------------------------------------
CREATE TABLE pacientes (
  id_paciente      INT          NOT NULL AUTO_INCREMENT,
  id_psicologo     INT          NOT NULL,
  nome_paciente    VARCHAR(100) NOT NULL,
  cpf_paciente     CHAR(11)     NOT NULL,
  contato_paciente VARCHAR(45)  NULL,
  dt_nascimento    DATE         NOT NULL,
  status           ENUM('ativo','inativo') NOT NULL DEFAULT 'ativo',
  dt_cadastro      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_paciente),
  UNIQUE KEY uq_pacientes_cpf (cpf_paciente),
  KEY idx_pacientes_nome (nome_paciente),
  KEY idx_pacientes_status (status),
  KEY idx_pacientes_psicologo (id_psicologo),
  CONSTRAINT fk_pacientes_psicologo
    FOREIGN KEY (id_psicologo) REFERENCES psicologos (id_psicologo)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7. LOGS_ACOES  (auditoria; não deve ser apagada pelo sistema)
-- ---------------------------------------------------------------------
CREATE TABLE logs_acoes (
  id_log          BIGINT       NOT NULL AUTO_INCREMENT,
  id_usuario      INT          NOT NULL,
  acao            VARCHAR(100) NOT NULL,
  tabela_afetada  VARCHAR(60)  NULL,
  id_registro     INT          NULL,
  detalhes        VARCHAR(255) NULL,
  dt_hora         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_log),
  KEY idx_logs_usuario (id_usuario),
  KEY idx_logs_data (dt_hora),
  CONSTRAINT fk_logs_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 8. AGENDAMENTOS  (entidade da funcionalidade de inovação)
--    Agenda com confirmação de atendimento
-- ---------------------------------------------------------------------
CREATE TABLE agendamentos (
  id_agendamento INT          NOT NULL AUTO_INCREMENT,
  id_psicologo   INT          NOT NULL,
  id_paciente    INT          NOT NULL,
  dt_hora_inicio DATETIME     NOT NULL,
  dt_hora_fim    DATETIME     NOT NULL,
  status         ENUM('agendado','confirmado','cancelado','realizado')
                 NOT NULL DEFAULT 'agendado',
  observacao     VARCHAR(255) NULL,
  PRIMARY KEY (id_agendamento),
  UNIQUE KEY uq_agenda_psicologo_horario (id_psicologo, dt_hora_inicio),
  KEY idx_agenda_paciente (id_paciente),
  CONSTRAINT ck_agenda_horario CHECK (dt_hora_fim > dt_hora_inicio),
  CONSTRAINT fk_agenda_psicologo
    FOREIGN KEY (id_psicologo) REFERENCES psicologos (id_psicologo)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_agenda_paciente
    FOREIGN KEY (id_paciente) REFERENCES pacientes (id_paciente)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================================
-- SEED: DADOS FICTÍCIOS PARA DEMONSTRAÇÃO
-- ATENÇÃO: as senhas abaixo são apenas PLACEHOLDERS no formato bcrypt.
-- Gere os hashes reais pelo back-end (ex.: bcrypt.hash('senha', 10))
-- e substitua antes de testar o login.
-- =====================================================================

INSERT INTO perfis (nome_perfil, descricao) VALUES
  ('Administrador', 'Gerencia usuarios, perfis, permissoes e cadastros'),
  ('Psicologo',     'Acessa seu painel e os pacientes vinculados'),
  ('Atendente',     'Realiza cadastros e consultas administrativas');

INSERT INTO contextos (nome_contexto) VALUES
  ('Psicologia Clinica'),
  ('Organizacional e do Trabalho'),
  ('Escolar e Educacional'),
  ('Hospitalar'),
  ('Social'),
  ('Juridica'),
  ('Esporte'),
  ('Transito'),
  ('Neuropsicologia'),
  ('Pesquisa e Docencia');

INSERT INTO usuarios
  (id_perfil, nome_func, email_func, senha_hash, cpf_func, telefone_func,
   cargo_funcionario, endereco_funcionario, status)
VALUES
  (1, 'Ana Administradora', 'admin@psicogestao.test',
   '$2b$10$PLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDER12',
   '00000000001', '(71) 90000-0001', 'Administradora',
   'Rua Exemplo, 100 - Salvador/BA', 'ativo'),
  (2, 'Bruno Psicologo', 'bruno@psicogestao.test',
   '$2b$10$PLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDER12',
   '00000000002', '(71) 90000-0002', 'Psicologo',
   'Av. Teste, 200 - Salvador/BA', 'ativo'),
  (2, 'Carla Psicologa', 'carla@psicogestao.test',
   '$2b$10$PLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDER12',
   '00000000003', '(71) 90000-0003', 'Psicologa',
   'Rua Modelo, 300 - Salvador/BA', 'ativo'),
  (3, 'Diego Atendente', 'diego@psicogestao.test',
   '$2b$10$PLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDER12',
   '00000000004', '(71) 90000-0004', 'Atendente',
   'Rua Fictícia, 400 - Salvador/BA', 'ativo'),
  (2, 'Elisa Bloqueada', 'elisa@psicogestao.test',
   '$2b$10$PLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDERPLACEHOLDER12',
   '00000000005', '(71) 90000-0005', 'Psicologa',
   'Rua Demo, 500 - Salvador/BA', 'bloqueado');

INSERT INTO psicologos (id_usuario, crp, nome_psicologo, email_psicologo) VALUES
  (2, '03/00001', 'Bruno Psicologo', 'bruno@psicogestao.test'),
  (3, '03/00002', 'Carla Psicologa', 'carla@psicogestao.test'),
  (5, '03/00003', 'Elisa Bloqueada', 'elisa@psicogestao.test');

INSERT INTO psicologo_has_contexto (id_psicologo, id_contexto) VALUES
  (1, 1), (1, 9),
  (2, 1), (2, 2), (2, 3),
  (3, 4);

INSERT INTO pacientes
  (id_psicologo, nome_paciente, cpf_paciente, contato_paciente, dt_nascimento, status)
VALUES
  (1, 'Paciente Ficticio Um',     '10000000001', '(71) 98888-0001', '1990-03-15', 'ativo'),
  (1, 'Paciente Ficticio Dois',   '10000000002', '(71) 98888-0002', '1985-07-22', 'ativo'),
  (2, 'Paciente Ficticio Tres',   '10000000003', '(71) 98888-0003', '2001-11-05', 'ativo'),
  (2, 'Paciente Ficticio Quatro', '10000000004', '(71) 98888-0004', '1978-01-30', 'inativo');

INSERT INTO agendamentos
  (id_psicologo, id_paciente, dt_hora_inicio, dt_hora_fim, status, observacao)
VALUES
  (1, 1, '2026-11-16 09:00:00', '2026-11-16 09:50:00', 'confirmado', 'Primeira sessao'),
  (1, 2, '2026-11-16 10:00:00', '2026-11-16 10:50:00', 'agendado',   NULL),
  (2, 3, '2026-11-17 14:00:00', '2026-11-17 14:50:00', 'agendado',   'Retorno');

INSERT INTO logs_acoes (id_usuario, acao, tabela_afetada, id_registro, detalhes) VALUES
  (1, 'CADASTRO_USUARIO',  'usuarios',  2, 'Admin cadastrou psicologo Bruno'),
  (1, 'BLOQUEIO_USUARIO',  'usuarios',  5, 'Admin bloqueou o acesso de Elisa'),
  (2, 'CADASTRO_PACIENTE', 'pacientes', 1, 'Psicologo cadastrou paciente');
