import { useState } from "react";
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import Text from "../components/Texto";
import { useAuth } from "../contexts/AuthContext";
import CampoTexto from "../components/CampoTexto";
import Botao from "../components/Botao";
import Alerta from "../components/Alerta";
import Marca from "../components/Marca";
import { cores, fontes, raio, sombra } from "../theme";
import { formatarCpf, somenteDigitos, traduzirErroFirebase } from "../utils/formatar";

const CAMPOS_INICIAIS = { nome: "", cpf: "", telefone: "", email: "", senha: "" };

export default function CadastroScreen({ navigation }) {
  const { cadastrar } = useAuth();
  const [campos, setCampos] = useState(CAMPOS_INICIAIS);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  function alterarCampo(nome, valor) {
    setCampos((atual) => ({ ...atual, [nome]: valor }));
  }

  function validar() {
    if (!campos.nome.trim()) return "Informe seu nome completo.";
    if (somenteDigitos(campos.cpf).length !== 11) return "Informe um CPF válido com 11 dígitos.";
    if (!campos.email.includes("@")) return "Informe um e-mail válido.";
    if (campos.senha.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
    return null;
  }

  async function lidarComCadastro() {
    const mensagemValidacao = validar();
    if (mensagemValidacao) {
      setErro(mensagemValidacao);
      return;
    }

    setErro("");
    setCarregando(true);
    try {
      await cadastrar({
        nome: campos.nome.trim(),
        cpf: somenteDigitos(campos.cpf),
        telefone: campos.telefone.trim(),
        email: campos.email.trim(),
        senha: campos.senha,
      });
    } catch (erroCapturado) {
      setErro(traduzirErroFirebase(erroCapturado));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={estilos.tela} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Marca />
      <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
        <View style={estilos.cartao}>
        <Text style={estilos.titulo}>Criar conta de paciente</Text>
        <Text style={estilos.subtitulo}>Preencha seus dados para agendar consultas em clínicas parceiras.</Text>

        <Alerta mensagem={erro} />

        <CampoTexto
          rotulo="Nome completo"
          value={campos.nome}
          onChangeText={(valor) => alterarCampo("nome", valor)}
        />
        <CampoTexto
          rotulo="CPF"
          value={campos.cpf}
          onChangeText={(valor) => alterarCampo("cpf", formatarCpf(valor))}
          keyboardType="number-pad"
          maxLength={14}
        />
        <CampoTexto
          rotulo="Telefone"
          value={campos.telefone}
          onChangeText={(valor) => alterarCampo("telefone", valor)}
          keyboardType="phone-pad"
        />
        <CampoTexto
          rotulo="E-mail"
          value={campos.email}
          onChangeText={(valor) => alterarCampo("email", valor)}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <CampoTexto
          rotulo="Senha"
          value={campos.senha}
          onChangeText={(valor) => alterarCampo("senha", valor)}
          secureTextEntry
        />

        <Botao titulo="Criar minha conta" onPress={lidarComCadastro} carregando={carregando} />

        <View style={estilos.rodape}>
          <Botao titulo="Já tenho conta" variante="secundario" onPress={() => navigation.goBack()} />
        </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    padding: 20,
    alignItems: "center",
  },
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 24,
    width: "100%",
    maxWidth: 460,
    ...sombra,
  },
  subtitulo: {
    color: cores.textoSuave,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  titulo: {
    fontSize: 24,
    fontFamily: fontes.titulo,
    color: cores.primariaEscura,
    marginBottom: 6,
  },
  rodape: {
    marginTop: 8,
  },
});
