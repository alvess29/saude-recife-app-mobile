import { View, StyleSheet } from "react-native";
import Texto from "./Texto";
import Botao from "./Botao";
import { cores, fontes, raio, sombra } from "../theme";
import { formatarData } from "../utils/formatar";

export default function CartaoHorario({ horario, profissional, clinica, aoAgendar, agendando }) {
  return (
    <View style={estilos.cartao}>
      <View style={estilos.info}>
        <Texto style={estilos.nome}>{profissional?.nome || "Profissional"}</Texto>
        <Texto style={estilos.detalhes}>{clinica?.nome || "Clínica"}</Texto>
        <Texto style={estilos.horario}>
          {formatarData(horario.data)} às {horario.horaInicio}
        </Texto>
      </View>
      <Botao titulo="Agendar" onPress={aoAgendar} carregando={agendando} variante="acento" pequeno />
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    borderLeftWidth: 5,
    borderLeftColor: cores.primaria,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    ...sombra,
  },
  info: { flex: 1 },
  nome: { fontFamily: fontes.tituloNegrito, fontSize: 18, color: cores.primariaEscura },
  detalhes: { fontSize: 14, color: cores.textoSuave, marginTop: 2 },
  horario: { fontSize: 14, color: cores.texto, fontWeight: "600", marginTop: 4 },
});
