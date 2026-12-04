import { View, StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import BuscarScreen from "../screens/BuscarScreen";
import AgendamentosScreen from "../screens/AgendamentosScreen";
import PerfilScreen from "../screens/PerfilScreen";
import Marca from "../components/Marca";
import { cores, fontes } from "../theme";

const Tab = createBottomTabNavigator();

const ICONES = {
  Buscar: "search-outline",
  Agendamentos: "calendar-outline",
  Perfil: "person-outline",
};

export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        header: () => <Marca />,
        tabBarActiveTintColor: cores.primariaEscura,
        tabBarInactiveTintColor: cores.textoSuave,
        tabBarLabelStyle: { fontFamily: fontes.corpoSemiNegrito, fontSize: 12 },
        tabBarStyle: { backgroundColor: cores.superficie, borderTopColor: cores.borda, height: 64, paddingBottom: 8 },
        tabBarIcon: ({ color, focused }) => (
          <View style={estilos.icone}>
            {focused ? <View style={estilos.indicador} /> : null}
            <Ionicons name={ICONES[route.name]} size={22} color={color} />
          </View>
        ),
      })}
    >
      <Tab.Screen name="Buscar" component={BuscarScreen} options={{ title: "Agendar" }} />
      <Tab.Screen name="Agendamentos" component={AgendamentosScreen} options={{ title: "Consultas" }} />
      <Tab.Screen name="Perfil" component={PerfilScreen} options={{ title: "Perfil" }} />
    </Tab.Navigator>
  );
}

const estilos = StyleSheet.create({
  icone: { alignItems: "center", justifyContent: "center", width: 48 },
  indicador: {
    position: "absolute",
    top: -9,
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: cores.acento,
  },
});
