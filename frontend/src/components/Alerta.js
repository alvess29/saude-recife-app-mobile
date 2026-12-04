import { View, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores, raio } from "../theme";

const tipos = {
  erro: { fundo: cores.perigoFundo, texto: cores.perigo, borda: "#F0CACA" },
  sucesso: { fundo: cores.sucessoFundo, texto: cores.sucesso, borda: "#BFE3CB" },
  info: { fundo: cores.primariaClara, texto: cores.primariaEscura, borda: "#BFDAD7" },
  aviso: { fundo: cores.avisoFundo, texto: cores.acentoEscuro, borda: "#F5D7B0" },
};

export default function Alerta({ tipo = "erro", mensagem }) {
  if (!mensagem) return null;
  const cor = tipos[tipo];

  return (
    <View
      style={[estilos.base, { backgroundColor: cor.fundo, borderColor: cor.borda }]}
      accessibilityLiveRegion="polite"
    >
      <Texto style={[estilos.texto, { color: cor.texto }]}>{mensagem}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  base: { borderRadius: raio.padrao, borderWidth: 1, padding: 12, marginBottom: 16 },
  texto: { fontSize: 14.5, lineHeight: 20 },
});
