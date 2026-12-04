import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import LoginScreen from "../screens/LoginScreen";
import CadastroScreen from "../screens/CadastroScreen";
import TriagemScreen from "../screens/TriagemScreen";
import AppTabs from "./AppTabs";
import AdminScreen from "../screens/AdminScreen";
import ProfissionalScreen from "../screens/ProfissionalScreen";
import { cores, fontes } from "../theme";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { autenticado, carregando, tipoUsuario } = useAuth();

  if (carregando) {
    return (
      <View style={estilos.carregando}>
        <ActivityIndicator size="large" color={cores.primaria} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {autenticado && tipoUsuario === "administrador" ? (
          <Stack.Screen name="Admin" component={AdminScreen} />
        ) : autenticado && tipoUsuario === "profissional" ? (
          <Stack.Screen name="Profissional" component={ProfissionalScreen} />
        ) : autenticado ? (
          <>
            <Stack.Screen name="App" component={AppTabs} />
            <Stack.Screen
              name="Triagem"
              component={TriagemScreen}
              options={{
                presentation: "modal",
                headerShown: true,
                title: "Pré-triagem por IA",
                headerTintColor: cores.primariaEscura,
                headerTitleStyle: { fontFamily: fontes.tituloNegrito, fontSize: 20 },
                headerStyle: { backgroundColor: cores.superficie },
              }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Cadastro" component={CadastroScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const estilos = StyleSheet.create({
  carregando: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: cores.fundo,
  },
});
