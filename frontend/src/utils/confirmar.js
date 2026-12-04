import { Alert, Platform } from "react-native";

// Alert.alert com botões não funciona no navegador, então a web usa window.confirm.
export function confirmar(titulo, mensagem, textoConfirmar, aoConfirmar) {
  if (Platform.OS === "web") {
    if (window.confirm(`${titulo}\n\n${mensagem}`)) aoConfirmar();
    return;
  }

  Alert.alert(titulo, mensagem, [
    { text: "Voltar", style: "cancel" },
    { text: textoConfirmar, style: "destructive", onPress: aoConfirmar },
  ]);
}
