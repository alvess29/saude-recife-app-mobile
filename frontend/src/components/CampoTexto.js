import { useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores, fontes, raio } from "../theme";

export default function CampoTexto({ rotulo, erro, style, ...props }) {
  const [focado, setFocado] = useState(false);

  return (
    <View style={[estilos.container, style]}>
      {rotulo ? <Texto style={estilos.rotulo}>{rotulo}</Texto> : null}
      <TextInput
        placeholderTextColor={cores.textoSuave}
        style={[estilos.campo, focado && estilos.campoFocado, erro && estilos.campoComErro]}
        accessibilityLabel={rotulo}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
        {...props}
      />
      {erro ? <Texto style={estilos.textoErro}>{erro}</Texto> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { marginBottom: 16 },
  rotulo: { fontSize: 15, fontWeight: "600", color: cores.texto, marginBottom: 6 },
  campo: {
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.padrao,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    fontSize: 16,
    fontFamily: fontes.corpo,
    color: cores.texto,
    backgroundColor: cores.superficie,
  },
  campoFocado: { borderColor: cores.primaria, backgroundColor: cores.superficie },
  campoComErro: { borderColor: cores.perigo },
  textoErro: { color: cores.perigo, fontSize: 13, marginTop: 4 },
});
