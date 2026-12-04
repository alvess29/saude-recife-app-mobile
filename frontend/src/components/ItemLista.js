import { View, StyleSheet } from "react-native";
import Texto from "./Texto";
import Botao from "./Botao";
import { cores } from "../theme";

export default function ItemLista({ titulo, meta, selo, acoes = [] }) {
  return (
    <View style={estilos.item}>
      <View style={estilos.cabecalho}>
        <View style={estilos.textos}>
          <Texto style={estilos.titulo}>{titulo}</Texto>
          {meta ? <Texto style={estilos.meta}>{meta}</Texto> : null}
        </View>
        {selo}
      </View>
      {acoes.length ? (
        <View style={estilos.acoes}>
          {acoes.map((acao) => (
            <Botao
              key={acao.titulo}
              titulo={acao.titulo}
              variante={acao.variante || "secundario"}
              onPress={acao.aoPressionar}
              carregando={acao.carregando}
              pequeno
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  item: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: cores.borda, gap: 10 },
  cabecalho: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  textos: { flex: 1 },
  titulo: { fontWeight: "700", fontSize: 16, color: cores.primariaEscura },
  meta: { fontSize: 14, color: cores.textoSuave, marginTop: 2, lineHeight: 20 },
  acoes: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
