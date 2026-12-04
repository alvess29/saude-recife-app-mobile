import AsyncStorage from "@react-native-async-storage/async-storage";

const LIMITE_HISTORICO = 20;

// O backend ainda não tem coleção de pré-triagens, então o histórico fica no aparelho,
// separado por paciente. O resumo também segue em "observacao" ao agendar a consulta.
function chaveDoPaciente(pacienteId) {
  return `triagens_${pacienteId}`;
}

export async function salvarTriagem(pacienteId, triagem) {
  const historico = await listarTriagens(pacienteId);
  const atualizado = [{ ...triagem, criadaEm: new Date().toISOString() }, ...historico].slice(0, LIMITE_HISTORICO);
  await AsyncStorage.setItem(chaveDoPaciente(pacienteId), JSON.stringify(atualizado));
}

export async function listarTriagens(pacienteId) {
  const bruto = await AsyncStorage.getItem(chaveDoPaciente(pacienteId));
  return bruto ? JSON.parse(bruto) : [];
}

export function montarResumoTriagem(mensagens, especialidadeNome) {
  const relato = mensagens
    .filter((m) => m.papel === "usuario")
    .map((m) => m.texto)
    .join(" | ");
  return `Pré-triagem por IA (orientação inicial): ${especialidadeNome}. Relato: ${relato}`.slice(0, 500);
}
