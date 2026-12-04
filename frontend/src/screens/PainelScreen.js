import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import Marca from "../components/Marca";
import AbasTopo from "../components/AbasTopo";
import Botao from "../components/Botao";
import Texto from "../components/Texto";
import { cores, fontes } from "../theme";

const ROTULOS = { administrador: "Administrador", profissional: "Profissional de saúde" };

export default function PainelScreen({ titulo, subtitulo, abas }) {
  const { perfil, sair } = useAuth();
  const [abaAtiva, setAbaAtiva] = useState(abas[0].id);
  const Conteudo = abas.find((aba) => aba.id === abaAtiva).componente;

  return (
    <View style={estilos.tela}>
      <Marca>
        <View style={estilos.usuario}>
          <View style={estilos.identificacao}>
            <Texto style={estilos.nome} numberOfLines={1}>
              {perfil?.nome || perfil?.email}
            </Texto>
            <Texto style={estilos.tipo}>{ROTULOS[perfil?.tipoUsuario]}</Texto>
          </View>
          <Botao titulo="Sair" variante="secundario" pequeno onPress={sair} />
        </View>
      </Marca>

      <View style={estilos.cabecalho}>
        <Texto style={estilos.titulo}>{titulo}</Texto>
        <Texto style={estilos.subtitulo}>{subtitulo}</Texto>
      </View>

      <AbasTopo abas={abas} ativa={abaAtiva} aoMudar={setAbaAtiva} />
      <View style={estilos.conteudo}>
        <Conteudo key={abaAtiva} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  usuario: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  identificacao: { alignItems: "flex-end", flexShrink: 1, maxWidth: 140 },
  nome: { fontSize: 13, fontWeight: "700", color: cores.texto },
  tipo: { fontSize: 11.5, color: cores.textoSuave },
  cabecalho: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12 },
  titulo: { fontFamily: fontes.tituloNegrito, fontSize: 26, color: cores.primariaEscura },
  subtitulo: { fontSize: 14.5, color: cores.textoSuave, marginTop: 2 },
  conteudo: { flex: 1 },
});
