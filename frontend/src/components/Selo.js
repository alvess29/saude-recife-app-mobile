import { View, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores } from "../theme";

const variantes = {
  confirmado: { fundo: cores.sucessoFundo, texto: cores.sucesso },
  cancelado: { fundo: cores.perigoFundo, texto: cores.perigo },
  disponivel: { fundo: cores.sucessoFundo, texto: cores.sucesso },
  neutro: { fundo: cores.primariaClara, texto: cores.primariaEscura },
};

export default function Selo({ texto, variante = "neutro" }) {
  const cor = variantes[variante];
  return (
    <View style={[estilos.selo, { backgroundColor: cor.fundo }]}>
      <Texto style={[estilos.texto, { color: cor.texto }]}>{texto}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  selo: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  texto: { fontSize: 12.5, fontWeight: "700" },
});
