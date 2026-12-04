# Saúde Recife — App Mobile

App em React Native (Expo) do PI "Saúde na Palma da Mão". Consome a mesma API REST/Firebase usada pelo frontend web. A única adição no backend para esta versão foi a exclusão de horários em lote (`POST /api/disponibilidades/remover-lote`).

## Repositórios e READMEs do projeto

| Parte | O que é | Repositório |
|---|---|---|
| Backend | API REST (Node.js, Express, Firebase), a mesma usada pelo PWA | [saude-recife-backend](https://github.com/alvess29/saude-recife-backend) |
| Frontend web (1ª entrega) | PWA em HTML, CSS e JavaScript | [saude-recife-frontend](https://github.com/alvess29/saude-recife-frontend) |
| App mobile (2ª entrega) | Este repositório | [saude-recife-app-mobile](https://github.com/alvess29/saude-recife-app-mobile) |

O app consome a mesma API e o mesmo projeto Firebase do PWA. O backend precisa estar rodando (veja o README do backend).

## Divisão de responsabilidades (front-end)

Baseada nos roteiros de explicação de código das duas entregas.

| Integrante | 1ª entrega (PWA) | 2ª entrega (app mobile) |
|---|---|---|
| **Pedro Roberto** | `js/api.js`: camada que fala com a API (token do Firebase, tratamento de erro, uma função por operação) | `src/utils/notificacoes.js`: lembrete local de consulta 1 hora antes, no app React Native |
| **Taywan Francisco** | `sw.js`: service worker do PWA (cache network first, funcionamento básico offline) | Sem arquivo próprio no roteiro de explicação da 2ª entrega |

O back-end tem equipe e README próprios: [saude-recife-backend](https://github.com/alvess29/saude-recife-backend#readme).

## Tecnologias

- React Native + Expo (SDK 58)
- React Navigation (bottom tabs + native stack)
- Design do frontend web antigo: cores #0B5D5D e #E8734A, fontes Zilla Slab e Inter
- Firebase JS SDK (Auth, com persistência em AsyncStorage)
- Expo Notifications (lembrete local de consulta)

## Pré-requisitos

- Node.js 22.13 ou superior (exigência do React Native 0.88)
- App "Expo Go" no celular, ou um emulador Android/iOS
- O backend do Saúde Recife rodando (`cd backend && npm start`)

## Como rodar

Descompacte o zip e entre na pasta que contém o `package.json` (ela se chama `app-mobile`). Rodar os comandos em outra pasta causa o erro "package.json does not exist".

```bash
cd app-mobile
npm install
```

Antes de iniciar, ajuste a URL da API em `src/api/config.js`:

- **Emulador Android**: `http://10.0.2.2:3000/api` (já é o valor padrão)
- **Celular físico**: `http://SEU_IP_NA_REDE:3000/api` (ex.: `http://192.168.0.10:3000/api`)
- **Backend publicado**: a URL pública da API

```bash
npx expo start
```

Para abrir no navegador, pressione `w` no terminal (a URL da API usa `localhost` automaticamente).

Escaneie o QR code com o Expo Go (Android) ou a câmera (iOS), ou pressione `a`/`i` para abrir num emulador.

## Publicar o app (APK para demonstração)

1. Publique o backend (Render) e anote a URL, por exemplo `https://saude-recife-backend.onrender.com`.
2. Em `eas.json`, troque `https://SEU-BACKEND.onrender.com/api` pela URL da sua API, terminando em `/api`.
3. Instale a CLI e gere o APK (precisa de conta gratuita em expo.dev):

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

O comando devolve um link para baixar o `.apk`, que serve para instalar no celular Android e para entregar no Teams.

Alternativa sem build: com o backend publicado, rode `EXPO_PUBLIC_API_URL=https://SEU-BACKEND.onrender.com/api npx expo start` (no Windows PowerShell: `$env:EXPO_PUBLIC_API_URL="https://..."; npx expo start`) e abra no Expo Go.

## Estrutura

```
src/
  api/          cliente HTTP e configuração da URL base
  firebase/     inicialização do Firebase Auth (mesmo projeto do frontend web)
  contexts/      AuthContext (login, cadastro, logout, perfil)
  navigation/    RootNavigator (auth/app) e AppTabs (abas internas)
  screens/       telas do app
  components/    componentes reutilizáveis (botão, campo de texto, cartões, etc.)
  utils/         formatação de dados e lembretes locais
```

## Funcionalidades implementadas

- Cadastro e login de paciente (CPF ou e-mail), com sessão persistida
- Consulta de clínicas, especialidades e profissionais já cadastrados
- Busca de horários por especialidade, clínica e nome de profissional ou clínica
- Agendamento de consulta, com lembrete local 1h antes (cancelado junto com a consulta)
- Próximas consultas e histórico separados, com cancelamento e reagendamento
- Três perfis, como no frontend web: o app abre a área certa conforme o `tipoUsuario` da conta
- Exclusão de horários em lote: profissional (aba Horários) e administrador (aba Horários, com filtro por profissional e por profissionais removidos), com "selecionar todos", seleção por dia e "Excluir selecionados"; horários reservados nunca são apagados
- Administrador: clínicas, profissionais (com criação de login), especialidades, pacientes, administradores e agendamentos
- Profissional: agenda de atendimentos confirmados e abertura/remoção de horários (geração em lote por calendário)
- Pré-triagem por IA (chat), reaproveitando a rota `/api/triagem` já existente, com aviso de orientação inicial, botão do SAMU em emergência e redirecionamento para os horários da especialidade recomendada
- Histórico das pré-triagens no perfil, e resumo da triagem enviado junto com a consulta (campo `observacao`)
- Edição de perfil e logout

## Observações

- A autenticação usa o Firebase Auth diretamente (como no frontend web): o app faz login/cadastro no Firebase e envia o ID token para a API nas rotas protegidas.
- A pré-triagem por IA depende da variável `GEMINI_API_KEY` já configurada no backend; nada precisa mudar lá.
- O backend não tem coleção de pré-triagens; por isso o histórico fica salvo no aparelho. Se a coleção for criada no futuro, basta trocar `src/utils/triagens.js`.
- O lembrete de consulta é uma notificação local agendada no próprio aparelho (sem servidor de push), suficiente para o item de "notificações" desta entrega.
