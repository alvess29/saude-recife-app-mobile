import { View, StyleSheet } from "react-native";
import Texto from "./Texto";
import Botao from "./Botao";
import Selo from "./Selo";
import { cores, fontes, raio, sombra } from "../theme";
import { formatarDataHora } from "../utils/formatar";

export default function CartaoAgendamento({ agendamento, profissional, clinica, especialidade, aoCancelar, aoReagendar, cancelando, futuro }) {
  const confirmado = agendamento.status === "confirmado";

  return (
    <View style={[estilos.cartao, confirmado && futuro && estilos.cartaoAtivo]}>
      <View style={estilos.cabecalho}>
        <Texto style={estilos.nome}>{profissional?.nome || "Profissional"}</Texto>
        <Selo texto={confirmado ? "Confirmado" : "Cancelado"} variante={confirmado ? "confirmado" : "cancelado"} />
      </View>
      <Texto style={estilos.detalhes}>
        {[especialidade?.nome, clinica?.nome || "Clínica"].filter(Boolean).join(" · ")}
      </Texto>
      <Texto style={estilos.horario}>{formatarDataHora(agendamento.dataHora)}</Texto>
      {agendamento.observacao ? <Texto style={estilos.observacao}>{agendamento.observacao}</Texto> : null}
      {confirmado && futuro ? (
        <View style={estilos.acoes}>
          <Botao titulo="Reagendar" onPress={aoReagendar} variante="secundario" pequeno style={estilos.acao} />
          <Botao titulo="Cancelar" onPress={aoCancelar} carregando={cancelando} variante="perigo" pequeno style={estilos.acao} />
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 16,
    marginBottom: 12,
    gap: 4,
    ...sombra,
  },
  cartaoAtivo: { borderLeftWidth: 5, borderLeftColor: cores.primaria },
  cabecalho: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  nome: { fontFamily: fontes.tituloNegrito, fontSize: 18, color: cores.primariaEscura, flexShrink: 1 },
  detalhes: { fontSize: 14, color: cores.textoSuave },
  horario: { fontSize: 14, color: cores.texto, fontWeight: "600" },
  observacao: { fontSize: 13, color: cores.textoSuave, marginTop: 4 },
  acoes: { flexDirection: "row", gap: 8, marginTop: 10 },
  acao: { flex: 1 },
});
