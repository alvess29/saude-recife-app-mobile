import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Texto from "./Texto";
import { cores, fontes } from "../theme";

export default function Marca({ children }) {
  const { top } = useSafeAreaInsets();

  return (
    <View style={[estilos.topo, { paddingTop: top + 12 }]}>
      <View style={estilos.marca}>
        <LinearGradient
          colors={[cores.primaria, cores.acento]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={estilos.selo}
        >
          <Texto style={estilos.siglas}>SR</Texto>
        </LinearGradient>
        <Texto style={estilos.nome}>Saúde Recife</Texto>
      </View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  topo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: cores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 10 },
  selo: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  siglas: { color: "#fff", fontWeight: "800", fontSize: 15 },
  nome: { fontFamily: fontes.tituloNegrito, fontSize: 20, color: cores.primariaEscura },
});
