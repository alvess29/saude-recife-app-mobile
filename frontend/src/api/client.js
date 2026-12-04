import { auth } from "../firebase/config";
import { API_BASE_URL } from "./config";

async function chamar(caminho, { metodo = "GET", corpo, autenticado = true } = {}) {
  const cabecalhos = { "Content-Type": "application/json" };

  if (autenticado && auth.currentUser) {
    const token = await auth.currentUser.getIdToken();
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  let resposta;
  try {
    resposta = await fetch(`${API_BASE_URL}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new Error("Sem conexão com o servidor. Verifique sua internet e tente novamente.");
  }

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || `Erro na requisição (HTTP ${resposta.status}).`);
  }
  return dados;
}

export const api = {
  registrarPaciente: (dados) =>
    chamar("/auth/registrar-paciente", { metodo: "POST", corpo: dados, autenticado: false }),
  resolverLogin: (identificador) =>
    chamar("/auth/resolver-login", { metodo: "POST", corpo: { identificador }, autenticado: false }),
  perfil: () => chamar("/auth/perfil"),
  atualizarPerfil: (dados) => chamar("/auth/perfil", { metodo: "PUT", corpo: dados }),

  registrarEquipe: (dados) => chamar("/auth/registrar-equipe", { metodo: "POST", corpo: dados }),
  listarPacientes: () => chamar("/auth/pacientes"),
  atualizarPaciente: (id, dados) => chamar(`/auth/pacientes/${id}`, { metodo: "PUT", corpo: dados }),
  excluirPaciente: (id) => chamar(`/auth/pacientes/${id}`, { metodo: "DELETE" }),

  listarClinicas: () => chamar("/clinicas"),
  criarClinica: (dados) => chamar("/clinicas", { metodo: "POST", corpo: dados }),
  desativarClinica: (id) => chamar(`/clinicas/${id}`, { metodo: "DELETE" }),
  ativarClinica: (id) => chamar(`/clinicas/${id}`, { metodo: "PUT", corpo: { ativo: true } }),
  excluirClinica: (id) => chamar(`/clinicas/${id}/permanente`, { metodo: "DELETE" }),

  listarEspecialidades: () => chamar("/especialidades"),
  criarEspecialidade: (dados) => chamar("/especialidades", { metodo: "POST", corpo: dados }),
  desativarEspecialidade: (id) => chamar(`/especialidades/${id}`, { metodo: "DELETE" }),
  ativarEspecialidade: (id) => chamar(`/especialidades/${id}`, { metodo: "PUT", corpo: { ativo: true } }),
  excluirEspecialidade: (id) => chamar(`/especialidades/${id}/permanente`, { metodo: "DELETE" }),

  listarProfissionais: () => chamar("/profissionais"),
  criarProfissional: (dados) => chamar("/profissionais", { metodo: "POST", corpo: dados }),
  atualizarProfissional: (id, dados) => chamar(`/profissionais/${id}`, { metodo: "PUT", corpo: dados }),
  desativarProfissional: (id) => chamar(`/profissionais/${id}`, { metodo: "DELETE" }),
  ativarProfissional: (id) => chamar(`/profissionais/${id}`, { metodo: "PUT", corpo: { ativo: true } }),
  excluirProfissional: (id) => chamar(`/profissionais/${id}/permanente`, { metodo: "DELETE" }),

  listarDisponibilidades: (filtros = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor))
    ).toString();
    return chamar(`/disponibilidades${query ? `?${query}` : ""}`);
  },

  criarDisponibilidadesEmLote: (dados) => chamar("/disponibilidades/lote", { metodo: "POST", corpo: dados }),
  removerDisponibilidade: (id) => chamar(`/disponibilidades/${id}`, { metodo: "DELETE" }),
  removerDisponibilidadesEmLote: (dados) => chamar("/disponibilidades/remover-lote", { metodo: "POST", corpo: dados }),

  listarAgendamentos: () => chamar("/agendamentos"),
  criarAgendamento: (dados) => chamar("/agendamentos", { metodo: "POST", corpo: dados }),
  cancelarAgendamento: (id) => chamar(`/agendamentos/${id}/cancelar`, { metodo: "PATCH" }),

  conversarTriagem: (mensagens) => chamar("/triagem", { metodo: "POST", corpo: { mensagens } }),
};
