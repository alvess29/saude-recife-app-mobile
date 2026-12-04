import { View, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores, fontes, raio, sombra } from "../theme";

export default function Cartao({ titulo, children, style }) {
  return (
    <View style={[estilos.cartao, style]}>
      {titulo ? <Texto style={estilos.titulo}>{titulo}</Texto> : null}
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 20,
    marginBottom: 16,
    ...sombra,
  },
  titulo: { fontFamily: fontes.titulo, fontSize: 20, color: cores.primariaEscura, marginBottom: 12 },
});
