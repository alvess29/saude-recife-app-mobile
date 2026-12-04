import { useRef, useState } from "react";
import { View, StyleSheet, FlatList, KeyboardAvoidingView, Platform, Linking } from "react-native";
import Text from "../components/Texto";
import { cores, fontes } from "../theme";
import { api } from "../api/client";
import { useAuth } from "../contexts/AuthContext";
import { montarResumoTriagem, salvarTriagem } from "../utils/triagens";
import CampoTexto from "../components/CampoTexto";
import Botao from "../components/Botao";

const MENSAGEM_INICIAL = {
  papel: "assistente",
  texto: "Oi! Pra te ajudar a escolher a especialidade certa, me conta: o que você está sentindo?",
};

export default function TriagemScreen({ navigation }) {
  const [mensagens, setMensagens] = useState([MENSAGEM_INICIAL]);
  const [entrada, setEntrada] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [encerrada, setEncerrada] = useState(false);
  const [recomendacao, setRecomendacao] = useState(null);
  const [emergencia, setEmergencia] = useState(false);
  const listaRef = useRef(null);
  const { usuarioFirebase } = useAuth();

  async function enviarMensagem() {
    const texto = entrada.trim();
    if (!texto || encerrada) return;

    const historico = [...mensagens, { papel: "usuario", texto }];
    setMensagens(historico);
    setEntrada("");
    setEnviando(true);

    try {
      const resultado = await api.conversarTriagem(historico);
      setMensagens((atual) => [...atual, { papel: "assistente", texto: resultado.resposta }]);

      if (resultado.emergencia) {
        setEncerrada(true);
        setEmergencia(true);
      } else if (resultado.concluido && resultado.especialidadeId) {
        const resumo = montarResumoTriagem(historico, resultado.especialidadeRecomendada);
        setEncerrada(true);
        setRecomendacao({
          id: resultado.especialidadeId,
          nome: resultado.especialidadeRecomendada,
          resumo,
        });
        salvarTriagem(usuarioFirebase.uid, {
          especialidadeId: resultado.especialidadeId,
          especialidadeNome: resultado.especialidadeRecomendada,
          resumo,
        });
      }
    } catch (erro) {
      setMensagens((atual) => [...atual, { papel: "assistente", texto: erro.message }]);
    } finally {
      setEnviando(false);
      setTimeout(() => listaRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  function verHorariosRecomendados() {
    navigation.navigate("App", {
      screen: "Buscar",
      params: {
        especialidadeIdRecomendada: recomendacao.id,
        resumoTriagem: recomendacao.resumo,
        marca: Date.now(),
      },
    });
  }

  return (
    <KeyboardAvoidingView style={estilos.tela} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={estilos.aviso} accessibilityRole="alert">
        <Text style={estilos.textoAviso}>
          Esta conversa é uma orientação inicial e não substitui a avaliação de um profissional de saúde.
        </Text>
      </View>
      <FlatList
        ref={listaRef}
        data={mensagens}
        keyExtractor={(_, indice) => String(indice)}
        contentContainerStyle={estilos.lista}
        renderItem={({ item }) => (
          <View
            style={[
              estilos.bolha,
              item.papel === "usuario" ? estilos.bolhaUsuario : estilos.bolhaAssistente,
            ]}
          >
            <Text style={item.papel === "usuario" ? estilos.textoUsuario : estilos.textoAssistente}>
              {item.texto}
            </Text>
          </View>
        )}
        onContentSizeChange={() => listaRef.current?.scrollToEnd({ animated: true })}
      />

      {emergencia ? (
        <View style={estilos.rodapeRecomendacao}>
          <Botao titulo="Ligar para o SAMU (192)" variante="perigo" onPress={() => Linking.openURL("tel:192")} />
        </View>
      ) : recomendacao ? (
        <View style={estilos.rodapeRecomendacao}>
          <Botao
            titulo={`Ver horários de ${recomendacao.nome}`}
            onPress={verHorariosRecomendados}
          />
        </View>
      ) : (
        <View style={estilos.entrada}>
          <View style={estilos.campoEntrada}>
            <CampoTexto
              placeholder="Descreva o que você está sentindo..."
              value={entrada}
              onChangeText={setEntrada}
              editable={!encerrada}
              style={estilos.semMargem}
            />
          </View>
          <Botao titulo="Enviar" onPress={enviarMensagem} carregando={enviando} desabilitado={encerrada} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  aviso: {
    backgroundColor: cores.avisoFundo,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F5D7B0",
  },
  textoAviso: {
    fontSize: 13,
    color: cores.texto,
  },
  lista: {
    padding: 16,
    gap: 10,
  },
  bolha: {
    maxWidth: "85%",
    padding: 12,
    borderRadius: 16,
  },
  bolhaAssistente: {
    backgroundColor: cores.fundo,
    borderWidth: 1,
    borderColor: cores.borda,
    alignSelf: "flex-start",
    borderBottomLeftRadius: 2,
  },
  bolhaUsuario: {
    backgroundColor: cores.primaria,
    alignSelf: "flex-end",
    borderBottomRightRadius: 2,
  },
  textoAssistente: {
    color: cores.texto,
    fontSize: 16,
  },
  textoUsuario: {
    color: cores.superficie,
    fontSize: 16,
  },
  entrada: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  campoEntrada: {
    flex: 1,
  },
  semMargem: {
    marginBottom: 0,
  },
  rodapeRecomendacao: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    backgroundColor: cores.superficie,
  },
});
