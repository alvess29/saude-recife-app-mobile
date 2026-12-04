import { Text, StyleSheet } from "react-native";
import { fontes } from "../theme";

const familiaPorPeso = {
  normal: fontes.corpo,
  400: fontes.corpo,
  500: fontes.corpoMedio,
  600: fontes.corpoSemiNegrito,
  700: fontes.corpoNegrito,
  800: fontes.corpoNegrito,
  bold: fontes.corpoNegrito,
};

export default function Texto({ style, ...props }) {
  const { fontWeight, fontFamily, ...resto } = StyleSheet.flatten(style) || {};
  const familia = fontFamily || familiaPorPeso[fontWeight || "normal"] || fontes.corpo;
  return <Text {...props} style={[resto, { fontFamily: familia }]} />;
}
