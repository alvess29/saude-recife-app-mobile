import { View, Pressable, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores } from "../theme";

export default function SeletorMultiplo({ rotulo, opcoes, valores, aoMudar }) {
  function alternar(id) {
    aoMudar(valores.includes(id) ? valores.filter((v) => v !== id) : [...valores, id]);
  }

  return (
    <View style={estilos.container}>
      {rotulo ? <Texto style={estilos.rotulo}>{rotulo}</Texto> : null}
      <View style={estilos.chips}>
        {opcoes.length === 0 ? <Texto style={estilos.vazio}>Nenhuma opção cadastrada.</Texto> : null}
        {opcoes.map((opcao) => {
          const marcado = valores.includes(opcao.id);
          return (
            <Pressable
              key={opcao.id}
              onPress={() => alternar(opcao.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: marcado }}
              style={[estilos.chip, marcado && estilos.chipMarcado]}
            >
              <Texto style={[estilos.texto, marcado && estilos.textoMarcado]}>{opcao.nome}</Texto>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { marginBottom: 16 },
  rotulo: { fontSize: 15, fontWeight: "600", color: cores.texto, marginBottom: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  chipMarcado: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  texto: { fontSize: 13.5, color: cores.primariaEscura, fontWeight: "600" },
  textoMarcado: { color: "#fff" },
  vazio: { color: cores.textoSuave, fontSize: 14 },
});
