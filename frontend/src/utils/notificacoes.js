import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const CHAVE_LEMBRETES = "lembretes_agendamentos";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function lerLembretes() {
  const bruto = await AsyncStorage.getItem(CHAVE_LEMBRETES);
  return bruto ? JSON.parse(bruto) : {};
}

export async function pedirPermissaoNotificacoes() {
  if (Platform.OS === "web") return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// Sem servidor de push, o lembrete é local. O id da notificação fica salvo por agendamento
// para que possa ser cancelado junto com a consulta.
export async function agendarLembreteConsulta(agendamento, descricao) {
  if (Platform.OS === "web") return;

  const dataLembrete = new Date(new Date(agendamento.dataHora).getTime() - 60 * 60 * 1000);
  if (dataLembrete.getTime() <= Date.now()) return;

  const tipos = Notifications.SchedulableTriggerInputTypes;
  const gatilho = tipos ? { type: tipos.DATE, date: dataLembrete } : { date: dataLembrete };

  const identificador = await Notifications.scheduleNotificationAsync({
    content: { title: "Sua consulta é daqui a 1 hora", body: descricao },
    trigger: gatilho,
  });

  const lembretes = await lerLembretes();
  lembretes[agendamento.id] = identificador;
  await AsyncStorage.setItem(CHAVE_LEMBRETES, JSON.stringify(lembretes));
}

export async function cancelarLembreteDoAgendamento(agendamentoId) {
  if (Platform.OS === "web") return;

  const lembretes = await lerLembretes();
  const identificador = lembretes[agendamentoId];
  if (!identificador) return;

  await Notifications.cancelScheduledNotificationAsync(identificador);
  delete lembretes[agendamentoId];
  await AsyncStorage.setItem(CHAVE_LEMBRETES, JSON.stringify(lembretes));
}
