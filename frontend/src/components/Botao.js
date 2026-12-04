import { Pressable, StyleSheet, ActivityIndicator } from "react-native";
import Texto from "./Texto";
import { cores, raio } from "../theme";

const fundoPorVariante = {
  primario: cores.primaria,
  acento: cores.acento,
  secundario: cores.superficie,
  perigo: cores.perigoFundo,
  contorno: "transparent",
};

const textoPorVariante = {
  primario: "#fff",
  acento: "#fff",
  secundario: cores.primariaEscura,
  perigo: cores.perigo,
  contorno: "#fff",
};

export default function Botao({ titulo, onPress, variante = "primario", carregando, desabilitado, pequeno, style }) {
  const estaDesabilitado = desabilitado || carregando;

  return (
    <Pressable
      onPress={onPress}
      disabled={estaDesabilitado}
      accessibilityRole="button"
      accessibilityState={{ disabled: estaDesabilitado }}
      style={({ pressed }) => [
        estilos.base,
        pequeno && estilos.pequeno,
        { backgroundColor: fundoPorVariante[variante] },
        variante === "secundario" && { borderColor: cores.borda },
        variante === "perigo" && { borderColor: "#F0CACA" },
        variante === "contorno" && { borderColor: "rgba(255,255,255,0.5)" },
        estaDesabilitado && estilos.desabilitado,
        pressed && !estaDesabilitado && estilos.pressionado,
        style,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={textoPorVariante[variante]} />
      ) : (
        <Texto style={[estilos.texto, pequeno && estilos.textoPequeno, { color: textoPorVariante[variante] }]}>
          {titulo}
        </Texto>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: raio.padrao,
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  pequeno: { minHeight: 38, paddingVertical: 8, paddingHorizontal: 14 },
  desabilitado: { opacity: 0.55 },
  pressionado: { opacity: 0.88, transform: [{ translateY: 1 }] },
  texto: { fontSize: 16, fontWeight: "600" },
  textoPequeno: { fontSize: 14 },
});
