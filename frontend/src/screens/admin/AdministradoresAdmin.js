import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import CampoTexto from "../../components/CampoTexto";
import Botao from "../../components/Botao";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { cores } from "../../theme";

export default function AdministradoresAdmin() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { erro, sucesso, executar } = useFeedback();

  async function criar() {
    setSalvando(true);
    const ok = await executar(
      () => api.registrarEquipe({ nome: nome.trim(), email: email.trim(), senha, tipoUsuario: "administrador" }),
      "Conta de administrador criada com sucesso."
    );
    if (ok) {
      setNome("");
      setEmail("");
      setSenha("");
    }
    setSalvando(false);
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Feedback erro={erro} sucesso={sucesso} />
      <Cartao titulo="Criar conta de administrador">
        <Texto style={estilos.ajuda}>
          Contas de profissionais são criadas junto com o cadastro, na aba Profissionais.
        </Texto>
        <CampoTexto rotulo="Nome" value={nome} onChangeText={setNome} />
        <CampoTexto rotulo="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <CampoTexto rotulo="Senha provisória" value={senha} onChangeText={setSenha} secureTextEntry />
        <Botao titulo="Criar conta" onPress={criar} carregando={salvando} />
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 32 },
  ajuda: { color: cores.textoSuave, fontSize: 14.5, marginBottom: 16, lineHeight: 21 },
});
