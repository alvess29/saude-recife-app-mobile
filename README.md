# Saude Recife - App de Triagem e Agendamento

Projeto Integrador 3º Periodo &middot; UE Client Server &middot; Senac PE
**1ª Entrega (14/10/2026): PWA + Backend + Banco de Dados**

**Integrantes:** Ivan Roberto, Pedro Roberto, Taywan Francisco, Timóteo Batista e Filipe José.

Stack usada em todo o projeto: **HTML + CSS + JavaScript** (front-end, como PWA),
**Node.js + Express** (back-end / API REST) e **Firebase** (Firestore como banco
de dados e Firebase Authentication para login).

---

## 1. Estrutura do projeto

```
saude-recife/
├── backend/              API REST (Node.js + Express + Firebase Admin SDK)
│   ├── src/
│   │   ├── config/        conexao com Firebase, nomes das colecoes
│   │   ├── middleware/     autenticacao (verifica token) e controle de perfil
│   │   ├── controllers/    regras de negocio de cada recurso
│   │   ├── routes/         endpoints da API
│   │   └── server.js       ponto de entrada
│   └── scripts/
│       └── criarAdmin.js   cria o primeiro administrador do sistema
├── frontend/              PWA (HTML/CSS/JS puro, sem framework)
│   ├── index.html          login
│   ├── cadastro.html       cadastro de paciente
│   ├── paciente.html       area do paciente (buscar, agendar, cancelar)
│   ├── profissional.html   area do profissional (cadastrar horarios, ver agenda)
│   ├── admin.html          painel administrativo (cadastros e gestao)
│   ├── manifest.json / sw.js  configuracao PWA
│   ├── css/style.css
│   └── js/                 firebase-config.js, firebase-init.js, api.js, auth-guard.js + 1 js por pagina
└── firestore.rules        regras do Firestore (bloqueia acesso direto do navegador)
```

## 2. Requisitos da 1ª Entrega atendidos

| Requisito do slide | Onde esta implementado |
|---|---|
| Cadastro de Clinicas | `admin.html` (aba Clinicas) + `POST /api/clinicas` |
| Cadastro de Profissionais de Saude | `admin.html` (aba Profissionais) + `POST /api/profissionais` |
| Cadastro de Especialidades | `admin.html` (aba Especialidades) + `POST /api/especialidades` |
| Cadastro de Pacientes | `cadastro.html` + `POST /api/auth/registrar-paciente` |
| Login e Autenticacao | `index.html` (Firebase Authentication, e-mail/senha) |
| Perfis e Controle de Acesso | `tipoUsuario` (paciente/profissional/administrador) + middleware `permitir()` |
| Criacao de conta para Profissionais/Equipe | `admin.html` (aba Contas da equipe) + `POST /api/auth/registrar-equipe` |
| Consulta do Perfil Logado | `GET /api/auth/perfil` |
| Consulta de Clinicas/Profissionais/Especialidades | `GET /api/clinicas`, `/api/profissionais`, `/api/especialidades` |
| Cadastro de Disponibilidade do Profissional | `profissional.html` + `POST /api/disponibilidades` |
| Consulta de Horarios Disponiveis | `paciente.html` + `GET /api/disponibilidades` |
| Agendamento de Consulta | `paciente.html` + `POST /api/agendamentos` |
| Gerenciamento de Agendamentos | abas "Meus agendamentos" / "Minha agenda" / "Agendamentos" (admin) |
| Cancelamento de Agendamento | `PATCH /api/agendamentos/:id/cancelar` |
| Gerenciamento Administrativo | `admin.html` (todas as abas) |
| Integracao Client-Server (API REST + JSON) | `frontend/js/api.js` &harr; `backend/src/routes` |
| Persistencia em Banco de Dados | Firebase Firestore |
| Interface Responsiva e Acessivel | CSS com foco visivel, alvos de toque >= 44px, layout fluido, `prefers-reduced-motion` |

## 3. Configurar o Firebase

1. Crie um projeto em https://console.firebase.google.com
2. Ative **Authentication > Sign-in method > E-mail/senha**.
3. Ative **Firestore Database** (modo producao).
4. Em *Configuracoes do projeto > Contas de servico*, gere uma chave privada
   (arquivo JSON) e salve como `backend/serviceAccountKey.json`.
5. Em *Configuracoes do projeto > Geral > Seus apps*, crie um app Web e copie
   as chaves para `frontend/js/firebase-config.js`.
6. Publique as regras de `firestore.rules` (bloqueiam acesso direto do
   navegador; toda escrita/leitura passa pela API, que usa o Admin SDK).

## 4. Rodar o backend

O arquivo `.env` e **opcional**: se voce colocou `serviceAccountKey.json`
dentro de `backend/` (passo 4 acima), o backend encontra ele sozinho.

```bash
cd backend
npm install
node scripts/criarAdmin.js "Seu Nome" admin@saude-recife.com SenhaForte123
npm start
```

Se der erro `credenciais do Firebase nao encontradas`, confira se o arquivo
esta exatamente em `backend/serviceAccountKey.json` (mesmo nivel do
`package.json`, nome exato, extensao `.json`).

A API sobe em `http://localhost:3000`. Teste com `GET http://localhost:3000/api/saude`.

## 5. Rodar o frontend

O front-end e HTML/CSS/JS puro (PWA). Basta servir a pasta `frontend/` com
qualquer servidor estatico, por exemplo:

```bash
cd frontend
npx serve .
# ou: python3 -m http.server 5500
```

Abra o endereco indicado no navegador. Entre com o e-mail/senha do
administrador criado no passo anterior para acessar `admin.html` e cadastrar
clinicas, especialidades e profissionais. Pacientes se cadastram sozinhos em
`cadastro.html`.

## 6. Como testar

### 6.1 Teste manual (checklist)

Com o backend rodando (`npm start`) e o front-end servido (passo 5), siga esta
sequencia — ela cobre todos os requisitos da 1ª Entrega:

1. Abra `admin.html`, entre com o administrador criado no bootstrap.
2. Aba **Especialidades**: cadastre 1 ou 2 (ex.: "Ortopedia", "Clinica Geral").
3. Aba **Clinicas**: cadastre 1 clinica.
4. Aba **Profissionais**: cadastre 1 profissional, marcando a especialidade e a clinica.
5. Aba **Contas da equipe**: crie uma conta de login vinculada a esse profissional.
6. Saia (Sair) e entre com o e-mail/senha dessa conta em `index.html` — deve cair em `profissional.html`.
7. Aba **Cadastrar horarios**: cadastre um horario para amanha.
8. Saia e abra `cadastro.html` para criar um paciente novo.
9. Como paciente, va em **Agendar consulta**, filtre pela especialidade cadastrada e confirme que o horario aparece. Clique em **Agendar**.
10. Va em **Meus agendamentos** e confirme que a consulta aparece como "Confirmado".
11. Clique em **Cancelar** e confirme que o status muda para "Cancelado".
12. Volte como administrador e confira, na aba **Agendamentos**, que o mesmo registro aparece com status "Cancelado".
13. Volte como profissional e confira que o horario voltou a aparecer como "Disponivel" em **Cadastrar horarios**.

### 6.2 Teste automatizado (smoke test)

Depois do backend estar rodando com Firebase real configurado, existe um
script que executa esse mesmo fluxo via linha de comando (mais rapido para
repetir a cada alteracao no codigo):

```bash
cd backend
FIREBASE_API_KEY=SUA_WEB_API_KEY \
ADMIN_EMAIL=admin@saude-recife.com \
ADMIN_SENHA=SenhaForte123 \
node scripts/smokeTest.js
```

- `FIREBASE_API_KEY` fica em *Configuracoes do projeto > Geral > Chave de API
  da Web* no Console do Firebase (o mesmo valor que vai em `apiKey` no
  `frontend/js/firebase-config.js`).
- `ADMIN_EMAIL`/`ADMIN_SENHA` sao os dados do administrador criado com
  `scripts/criarAdmin.js`.

O script cadastra especialidade/clinica/profissional/horario de teste, cria
um paciente, agenda, confere as listagens de cada perfil, cancela e confere
que o horario voltou a ficar disponivel, imprimindo o resultado de cada etapa
no terminal.

### 6.3 Testar a API sem o front-end (curl)

```bash
# Rota publica
curl http://localhost:3000/api/saude

# Cadastro de paciente (nao exige token)
curl -X POST http://localhost:3000/api/auth/registrar-paciente \
  -H "Content-Type: application/json" \
  -d '{"nome":"Ana Teste","email":"ana@teste.com","senha":"123456","cpf":"11122233344"}'
```

Rotas protegidas exigem `Authorization: Bearer <idToken>`. Para obter um
`idToken` rapidamente fora do navegador, use o endpoint REST do Firebase Auth:

```bash
curl -X POST "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=SUA_WEB_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@teste.com","password":"123456","returnSecureToken":true}'
```

## 7. Fluxo de uso sugerido

1. Administrador cadastra **especialidades**, **clinicas** e **profissionais**.
2. Administrador cria uma **conta de acesso** para cada profissional (aba
   "Contas da equipe"), vinculando-a ao cadastro do profissional.
3. Profissional entra e cadastra seus **horarios disponiveis**.
4. Paciente cria conta, busca horarios por especialidade/clinica e **agenda**.
5. Paciente ou administrador podem **cancelar** um agendamento; o horario
   volta a ficar disponivel automaticamente.
