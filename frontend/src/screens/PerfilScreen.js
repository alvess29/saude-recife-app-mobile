import { useCallback, useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import Text from "../components/Texto";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../api/client";
import CampoTexto from "../components/CampoTexto";
import Botao from "../components/Botao";
import Alerta from "../components/Alerta";
import { cores, fontes } from "../theme";
import { listarTriagens } from "../utils/triagens";
import { formatarDataHora } from "../utils/formatar";

export default function PerfilScreen() {
  const { perfil, usuarioFirebase, atualizarPerfilLocal, sair } = useAuth();
  const [triagens, setTriagens] = useState([]);
  const [nome, setNome] = useState(perfil?.nome || "");
  const [telefone, setTelefone] = useState(perfil?.telefone || "");
  const [observacoes, setObservacoes] = useState(perfil?.observacoes || "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useFocusEffect(
    useCallback(() => {
      listarTriagens(usuarioFirebase.uid).then(setTriagens);
    }, [usuarioFirebase.uid])
  );

  async function salvar() {
    setSalvando(true);
    setErro("");
    setSucesso("");
    try {
      const dados = { nome: nome.trim(), telefone: telefone.trim(), observacoes: observacoes.trim() };
      await api.atualizarPerfil(dados);
      atualizarPerfilLocal(dados);
      setSucesso("Dados atualizados com sucesso.");
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <Text style={estilos.titulo}>Meu perfil</Text>
      <Text style={estilos.email}>{perfil?.email}</Text>

      <Alerta mensagem={erro} tipo="erro" />
      <Alerta mensagem={sucesso} tipo="sucesso" />

      <CampoTexto rotulo="Nome completo" value={nome} onChangeText={setNome} />
      <CampoTexto rotulo="Telefone" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
      <CampoTexto
        rotulo="Observações"
        value={observacoes}
        onChangeText={setObservacoes}
        multiline
        numberOfLines={3}
      />

      <Botao titulo="Salvar alterações" onPress={salvar} carregando={salvando} />

      <Text style={estilos.secao}>Minhas pré-triagens</Text>
      {triagens.length === 0 ? (
        <Text style={estilos.vazio}>Você ainda não fez nenhuma pré-triagem.</Text>
      ) : (
        triagens.map((triagem) => (
          <View key={triagem.criadaEm} style={estilos.triagem}>
            <Text style={estilos.triagemTitulo}>{triagem.especialidadeNome}</Text>
            <Text style={estilos.triagemData}>{formatarDataHora(triagem.criadaEm.slice(0, 16))}</Text>
          </View>
        ))
      )}

      <View style={estilos.rodape}>
        <Botao titulo="Sair da conta" variante="perigo" onPress={sair} />
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    padding: 20,
  },
  titulo: {
    fontSize: 22,
    fontFamily: fontes.tituloNegrito,
    color: cores.primariaEscura,
    marginBottom: 2,
  },
  email: {
    fontSize: 14,
    color: cores.textoSuave,
    marginBottom: 20,
  },
  secao: {
    fontSize: 20,
    fontFamily: fontes.tituloNegrito,
    color: cores.primariaEscura,
    marginTop: 28,
    marginBottom: 8,
  },
  vazio: {
    color: cores.textoSuave,
    fontSize: 15,
  },
  triagem: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  triagemTitulo: {
    fontSize: 16,
    fontWeight: "700",
    color: cores.primariaEscura,
  },
  triagemData: {
    fontSize: 13,
    color: cores.textoSuave,
  },
  rodape: {
    marginTop: 24,
  },
});
