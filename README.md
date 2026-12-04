# Saúde Recife — App Mobile

App em React Native (Expo) do PI "Saúde na Palma da Mão". Consome a mesma API REST/Firebase já usada pelo frontend web, sem nenhuma alteração no backend.
[saude-recife-frontend](https://github.com/alvess29/saude-recife-frontend).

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
