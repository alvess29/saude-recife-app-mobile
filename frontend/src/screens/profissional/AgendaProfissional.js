import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, RefreshControl } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import Selo from "../../components/Selo";
import ItemLista from "../../components/ItemLista";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { formatarDataHora } from "../../utils/formatar";
import { cores } from "../../theme";

export default function AgendaProfissional() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [clinicas, setClinicas] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const { erro, executar } = useFeedback();

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    setCarregando(true);
    await executar(async () => {
      const [listaAgendamentos, listaClinicas, listaEspecialidades] = await Promise.all([
        api.listarAgendamentos(),
        api.listarClinicas(),
        api.listarEspecialidades(),
      ]);
      setAgendamentos(listaAgendamentos.filter((a) => a.status === "confirmado").sort((a, b) => a.dataHora.localeCompare(b.dataHora)));
      setClinicas(listaClinicas);
      setEspecialidades(listaEspecialidades);
    });
    setCarregando(false);
  }

  return (
    <ScrollView
      contentContainerStyle={estilos.conteudo}
      refreshControl={<RefreshControl refreshing={carregando} onRefresh={carregar} />}
    >
      <Feedback erro={erro} />
      <Cartao titulo="Minha agenda">
        {agendamentos.length === 0 && !carregando ? (
          <Texto style={estilos.vazio}>
            Nenhum atendimento confirmado. Cadastre horários disponíveis para começar a receber agendamentos.
          </Texto>
        ) : null}
        {agendamentos.map((agendamento) => (
          <ItemLista
            key={agendamento.id}
            titulo={agendamento.pacienteNome || "Paciente"}
            meta={[
              especialidades.find((e) => e.id === agendamento.especialidadeId)?.nome,
              clinicas.find((c) => c.id === agendamento.clinicaId)?.nome || "Clínica",
              formatarDataHora(agendamento.dataHora),
            ]
              .filter(Boolean)
              .join(" · ")}
            selo={<Selo texto="Confirmado" variante="confirmado" />}
          />
        ))}
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 32 },
  vazio: { color: cores.textoSuave, textAlign: "center", paddingVertical: 24, lineHeight: 22 },
});
