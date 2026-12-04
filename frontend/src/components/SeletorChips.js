import { ScrollView, Pressable, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores } from "../theme";

export default function SeletorChips({ opcoes, valorSelecionado, aoSelecionar, rotuloTodos = "Todos" }) {
  const lista = [{ id: "", nome: rotuloTodos }, ...opcoes];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.container}>
      {lista.map((opcao) => {
        const selecionado = valorSelecionado === opcao.id;
        return (
          <Pressable
            key={opcao.id || "todos"}
            onPress={() => aoSelecionar(opcao.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: selecionado }}
            style={[estilos.chip, selecionado && estilos.chipSelecionado]}
          >
            <Texto style={[estilos.texto, selecionado && estilos.textoSelecionado]}>{opcao.nome}</Texto>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: { gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  chipSelecionado: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  texto: { fontSize: 13.5, color: cores.primariaEscura, fontWeight: "600" },
  textoSelecionado: { color: "#fff" },
});
