import { ScrollView, Pressable, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores } from "../theme";

export default function AbasTopo({ abas, ativa, aoMudar }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={estilos.barra}
      contentContainerStyle={estilos.conteudo}
    >
      {abas.map((aba) => {
        const selecionada = aba.id === ativa;
        return (
          <Pressable
            key={aba.id}
            onPress={() => aoMudar(aba.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: selecionada }}
            style={[estilos.aba, selecionada && estilos.abaAtiva]}
          >
            <Texto style={[estilos.texto, selecionada && estilos.textoAtivo]}>{aba.titulo}</Texto>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexGrow: 0,
    backgroundColor: cores.superficie,
    borderBottomWidth: 2,
    borderBottomColor: cores.borda,
  },
  conteudo: { paddingHorizontal: 12 },
  aba: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
    marginBottom: -2,
    justifyContent: "center",
  },
  abaAtiva: { borderBottomColor: cores.acento },
  texto: { fontSize: 15, fontWeight: "600", color: cores.textoSuave },
  textoAtivo: { color: cores.primariaEscura },
});
