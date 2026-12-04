import { useCallback, useMemo, useState } from "react";
import { View, StyleSheet, SectionList, RefreshControl } from "react-native";
import Text from "../components/Texto";
import { useFocusEffect } from "@react-navigation/native";
import { cores, fontes } from "../theme";
import { api } from "../api/client";
import CartaoAgendamento from "../components/CartaoAgendamento";
import Alerta from "../components/Alerta";
import { cancelarLembreteDoAgendamento } from "../utils/notificacoes";
import { confirmar } from "../utils/confirmar";

function ehFuturo(agendamento) {
  return agendamento.status === "confirmado" && new Date(agendamento.dataHora) >= new Date();
}

export default function AgendamentosScreen({ navigation }) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [profissionais, setProfissionais] = useState([]);
  const [clinicas, setClinicas] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [cancelandoId, setCancelandoId] = useState(null);
  const [erro, setErro] = useState("");

  useFocusEffect(
    useCallback(() => {
      carregarTudo();
    }, [])
  );

  const secoes = useMemo(() => {
    const proximos = agendamentos
      .filter(ehFuturo)
      .sort((a, b) => a.dataHora.localeCompare(b.dataHora));
    const historico = agendamentos
      .filter((a) => !ehFuturo(a))
      .sort((a, b) => b.dataHora.localeCompare(a.dataHora));

    return [
      { titulo: "Próximas consultas", data: proximos, vazio: "Nenhuma consulta marcada." },
      { titulo: "Histórico", data: historico, vazio: "Seu histórico aparecerá aqui." },
    ];
  }, [agendamentos]);

  async function carregarTudo() {
    setCarregando(true);
    setErro("");
    try {
      const [agendamentosResposta, profissionaisResposta, clinicasResposta, especialidadesResposta] =
        await Promise.all([
          api.listarAgendamentos(),
          api.listarProfissionais(),
          api.listarClinicas(),
          api.listarEspecialidades(),
        ]);
      setAgendamentos(agendamentosResposta);
      setProfissionais(profissionaisResposta);
      setClinicas(clinicasResposta);
      setEspecialidades(especialidadesResposta);
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setCarregando(false);
    }
  }

  function confirmarCancelamento(id) {
    confirmar("Cancelar consulta", "Deseja realmente cancelar este agendamento?", "Cancelar consulta", () =>
      cancelar(id)
    );
  }

  async function cancelar(id) {
    setCancelandoId(id);
    setErro("");
    try {
      await api.cancelarAgendamento(id);
      await cancelarLembreteDoAgendamento(id);
      await carregarTudo();
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setCancelandoId(null);
    }
  }

  function reagendar(agendamento) {
    navigation.navigate("Buscar", {
      reagendar: { id: agendamento.id, especialidadeId: agendamento.especialidadeId },
      marca: Date.now(),
    });
  }

  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>Minhas consultas</Text>
      <Alerta mensagem={erro} />

      <SectionList
        sections={secoes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={estilos.lista}
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={carregarTudo} />}
        renderSectionHeader={({ section }) => <Text style={estilos.secao}>{section.titulo}</Text>}
        renderSectionFooter={({ section }) =>
          !carregando && section.data.length === 0 ? (
            <Text style={estilos.vazio}>{section.vazio}</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <CartaoAgendamento
            agendamento={item}
            futuro={ehFuturo(item)}
            profissional={profissionais.find((p) => p.id === item.profissionalId)}
            clinica={clinicas.find((c) => c.id === item.clinicaId)}
            especialidade={especialidades.find((e) => e.id === item.especialidadeId)}
            aoCancelar={() => confirmarCancelamento(item.id)}
            aoReagendar={() => reagendar(item)}
            cancelando={cancelandoId === item.id}
          />
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  titulo: {
    fontSize: 24,
    fontFamily: fontes.tituloNegrito,
    color: cores.primariaEscura,
    marginBottom: 8,
  },
  lista: {
    paddingBottom: 24,
  },
  secao: {
    fontSize: 20,
    fontFamily: fontes.tituloNegrito,
    color: cores.primariaEscura,
    backgroundColor: cores.fundo,
    paddingVertical: 10,
  },
  vazio: {
    color: cores.textoSuave,
    fontSize: 15,
    marginBottom: 12,
  },
});
