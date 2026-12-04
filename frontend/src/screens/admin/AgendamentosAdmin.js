import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Pressable, View } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import CampoTexto from "../../components/CampoTexto";
import Selo from "../../components/Selo";
import ItemLista from "../../components/ItemLista";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { confirmar } from "../../utils/confirmar";
import { formatarDataHora } from "../../utils/formatar";
import { cores } from "../../theme";

const DIAS_VISIVEIS_APOS_CONSULTA = 7;

export default function AgendamentosAdmin() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [profissionais, setProfissionais] = useState([]);
  const [clinicas, setClinicas] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [busca, setBusca] = useState("");
  const [mostrarAntigos, setMostrarAntigos] = useState(false);
  const { erro, sucesso, executar } = useFeedback();

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    await executar(async () => {
      const [listaAgendamentos, listaProfissionais, listaClinicas, listaEspecialidades] = await Promise.all([
        api.listarAgendamentos(),
        api.listarProfissionais(),
        api.listarClinicas(),
        api.listarEspecialidades(),
      ]);
      setAgendamentos(listaAgendamentos);
      setProfissionais(listaProfissionais);
      setClinicas(listaClinicas);
      setEspecialidades(listaEspecialidades);
    });
  }

  function descrever(agendamento) {
    return [
      profissionais.find((p) => p.id === agendamento.profissionalId)?.nome || "Profissional",
      especialidades.find((e) => e.id === agendamento.especialidadeId)?.nome,
      clinicas.find((c) => c.id === agendamento.clinicaId)?.nome || "Clínica",
      formatarDataHora(agendamento.dataHora),
    ]
      .filter(Boolean)
      .join(" · ");
  }

  function cancelar(agendamento) {
    confirmar("Cancelar agendamento", "O horário volta a ficar disponível.", "Cancelar agendamento", () =>
      executar(async () => {
        await api.cancelarAgendamento(agendamento.id);
        await carregar();
      }, "Agendamento cancelado.")
    );
  }

  const limite = Date.now() - DIAS_VISIVEIS_APOS_CONSULTA * 24 * 60 * 60 * 1000;
  const recentes = mostrarAntigos ? agendamentos : agendamentos.filter((a) => new Date(a.dataHora).getTime() >= limite);
  const ocultos = agendamentos.length - recentes.length;
  const termo = busca.trim().toLowerCase();
  const exibidos = recentes
    .filter((a) => `${a.pacienteNome || ""} ${descrever(a)}`.toLowerCase().includes(termo))
    .sort((a, b) => b.dataHora.localeCompare(a.dataHora));

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Feedback erro={erro} sucesso={sucesso} />

      <Cartao titulo="Todos os agendamentos">
        <CampoTexto placeholder="Pesquisar por paciente, profissional ou clínica..." value={busca} onChangeText={setBusca} />
        <Pressable
          onPress={() => setMostrarAntigos((atual) => !atual)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: mostrarAntigos }}
          style={estilos.opcao}
        >
          <View style={[estilos.caixa, mostrarAntigos && estilos.caixaMarcada]} />
          <Texto style={estilos.textoOpcao}>Mostrar agendamentos antigos</Texto>
        </Pressable>
        {ocultos > 0 ? (
          <Texto style={estilos.aviso}>
            {ocultos} agendamento(s) com mais de {DIAS_VISIVEIS_APOS_CONSULTA} dias desde a consulta estão ocultos.
          </Texto>
        ) : null}

        {exibidos.length === 0 ? <Texto style={estilos.vazio}>Nenhum agendamento encontrado.</Texto> : null}
        {exibidos.map((agendamento) => {
          const confirmado = agendamento.status === "confirmado";
          return (
            <ItemLista
              key={agendamento.id}
              titulo={agendamento.pacienteNome || "Paciente"}
              meta={descrever(agendamento)}
              selo={<Selo texto={confirmado ? "Confirmado" : "Cancelado"} variante={confirmado ? "confirmado" : "cancelado"} />}
              acoes={
                agendamento.podeCancelar
                  ? [{ titulo: "Cancelar", variante: "perigo", aoPressionar: () => cancelar(agendamento) }]
                  : []
              }
            />
          );
        })}
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 32 },
  opcao: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  caixa: { width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: cores.borda, backgroundColor: cores.superficie },
  caixaMarcada: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  textoOpcao: { fontSize: 14.5, color: cores.textoSuave },
  aviso: { fontSize: 13.5, color: cores.textoSuave, marginBottom: 8 },
  vazio: { color: cores.textoSuave, textAlign: "center", paddingVertical: 24 },
});
