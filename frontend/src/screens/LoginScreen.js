import { useRef, useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Text from "../components/Texto";
import { useAuth } from "../contexts/AuthContext";
import CampoTexto from "../components/CampoTexto";
import Botao from "../components/Botao";
import Alerta from "../components/Alerta";
import Marca from "../components/Marca";
import { cores, fontes, raio, sombra } from "../theme";
import { traduzirErroFirebase } from "../utils/formatar";

export default function LoginScreen({ navigation }) {
  const { entrar, erroAcesso } = useAuth();
  const [identificador, setIdentificador] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const rolagemRef = useRef(null);
  const posicaoFormulario = useRef(0);

  async function lidarComLogin() {
    if (!identificador.trim() || !senha) {
      setErro("Informe seu e-mail ou CPF e a senha.");
      return;
    }

    setErro("");
    setCarregando(true);
    try {
      await entrar(identificador, senha);
    } catch (erroCapturado) {
      setErro(traduzirErroFirebase(erroCapturado));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={estilos.tela} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Marca />
      <ScrollView ref={rolagemRef} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
        <View style={estilos.coluna}>
          <LinearGradient
            colors={[cores.primaria, cores.primariaEscura]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.6, y: 1 }}
            style={estilos.hero}
          >
            <View style={estilos.circulo} />
            <Text style={estilos.heroTitulo}>Marque sua consulta sem sair de casa</Text>
            <Text style={estilos.heroTexto}>
              Encontre clínicas parceiras em Recife, escolha o profissional e o horário que combinam com você, com
              uma experiência pensada para ser simples e acessível.
            </Text>
            <View style={estilos.heroAcoes}>
              <Botao
                titulo="Já tenho conta"
                variante="acento"
                onPress={() => rolagemRef.current?.scrollTo({ y: posicaoFormulario.current, animated: true })}
              />
              <Botao
                titulo="Criar conta de paciente"
                variante="contorno"
                onPress={() => navigation.navigate("Cadastro")}
              />
            </View>
          </LinearGradient>

          <View style={estilos.cartao} onLayout={(e) => (posicaoFormulario.current = e.nativeEvent.layout.y)}>
            <Text style={estilos.cartaoTitulo}>Entrar</Text>
            <Text style={estilos.cartaoTexto}>
              Pacientes, profissionais de saúde e administradores usam o mesmo acesso.
            </Text>

            <Alerta mensagem={erro || erroAcesso} />
            <CampoTexto
              rotulo="E-mail ou CPF"
              value={identificador}
              onChangeText={setIdentificador}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <CampoTexto rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
            <Botao titulo="Entrar" onPress={lidarComLogin} carregando={carregando} />

            <Text style={estilos.alternar}>
              Ainda não tem conta?{" "}
              <Text style={estilos.link} onPress={() => navigation.navigate("Cadastro")}>
                Cadastre-se como paciente
              </Text>
            </Text>
          </View>

          <Text style={estilos.rodape}>Projeto Integrador · Saúde na Palma da Mão · Senac PE</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { flexGrow: 1, padding: 20, alignItems: "center" },
  coluna: { width: "100%", maxWidth: 1040 },
  hero: {
    borderRadius: raio.grande,
    padding: 28,
    marginBottom: 24,
    overflow: "hidden",
  },
  circulo: {
    position: "absolute",
    right: -60,
    top: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(232,115,74,0.35)",
  },
  heroTitulo: {
    fontFamily: fontes.titulo,
    fontSize: 32,
    lineHeight: 38,
    color: "#fff",
    maxWidth: 360,
    marginBottom: 12,
  },
  heroTexto: { color: "rgba(255,255,255,0.88)", fontSize: 15.5, lineHeight: 23, maxWidth: 460 },
  heroAcoes: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 24 },
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 24,
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    ...sombra,
  },
  cartaoTitulo: { fontFamily: fontes.titulo, fontSize: 26, color: cores.primariaEscura, marginBottom: 6 },
  cartaoTexto: { color: cores.textoSuave, fontSize: 15, lineHeight: 22, marginBottom: 20 },
  alternar: { textAlign: "center", marginTop: 16, fontSize: 14.5, color: cores.textoSuave },
  link: { color: cores.primaria, textDecorationLine: "underline" },
  rodape: { textAlign: "center", color: cores.textoSuave, fontSize: 13, marginTop: 28, marginBottom: 8 },
});
