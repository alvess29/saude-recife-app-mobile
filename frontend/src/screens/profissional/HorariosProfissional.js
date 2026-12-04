import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { api } from "../../api/client";
import { useAuth } from "../../contexts/AuthContext";
import Cartao from "../../components/Cartao";
import CampoTexto from "../../components/CampoTexto";
import Botao from "../../components/Botao";
import ListaHorariosSelecionaveis from "../../components/ListaHorariosSelecionaveis";
import SeletorChips from "../../components/SeletorChips";
import CalendarioDias, { inicioDoMesAtual, diasDoMesAPartirDeHoje } from "../../components/CalendarioDias";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { cores } from "../../theme";

function horarioJaPassou(horario) {
  return new Date(`${horario.data}T${horario.horaInicio}`) <= new Date();
}

export default function HorariosProfissional() {
  const { perfil } = useAuth();
  const [clinicas, setClinicas] = useState([]);
  const [clinicaId, setClinicaId] = useState("");
  const [mes, setMes] = useState(inicioDoMesAtual());
  const [desmarcados, setDesmarcados] = useState(new Set());
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFim, setHoraFim] = useState("");
  const [duracao, setDuracao] = useState("30");
  const [horarios, setHorarios] = useState([]);
  const [gerando, setGerando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [mensagemLote, setSucessoLote] = useState("");
  const { erro, sucesso, executar } = useFeedback();

  const profissionalId = perfil?.profissionalId;

  useEffect(() => {
    if (!profissionalId) return;
    executar(async () => {
      const lista = await api.listarClinicas();
      setClinicas(lista.filter((c) => c.ativo !== false));
    });
    carregarHorarios();
  }, [profissionalId]);

  async function carregarHorarios() {
    await executar(async () => {
      const [disponiveis, reservados] = await Promise.all([
        api.listarDisponibilidades({ profissionalId, status: "disponivel" }),
        api.listarDisponibilidades({ profissionalId, status: "reservado" }),
      ]);
      setHorarios(
        [...disponiveis, ...reservados].sort((a, b) => `${a.data}${a.horaInicio}`.localeCompare(`${b.data}${b.horaInicio}`))
      );
    });
  }

  function mudarMes(delta) {
    const proximo = new Date(mes.getFullYear(), mes.getMonth() + delta, 1);
    if (proximo < inicioDoMesAtual()) return;
    setMes(proximo);
  }

  function alternarDia(iso) {
    setDesmarcados((atual) => {
      const proximo = new Set(atual);
      if (proximo.has(iso)) proximo.delete(iso);
      else proximo.add(iso);
      return proximo;
    });
  }

  function marcarTodos(marcar) {
    setDesmarcados((atual) => {
      const proximo = new Set(atual);
      diasDoMesAPartirDeHoje(mes).forEach((iso) => (marcar ? proximo.delete(iso) : proximo.add(iso)));
      return proximo;
    });
  }

  async function gerar() {
    const dias = diasDoMesAPartirDeHoje(mes).filter((iso) => !desmarcados.has(iso));
    setGerando(true);
    setSucessoLote("");
    await executar(async () => {
      if (!clinicaId) throw new Error("Escolha a clínica do atendimento.");
      if (!dias.length) throw new Error("Nenhum dia marcado neste mês. Marque algum dia ou avance para o próximo mês.");
      if (!horaInicio || !horaFim) throw new Error("Informe a hora de início e a hora de fim (ex.: 08:00).");

      const resultado = await api.criarDisponibilidadesEmLote({
        profissionalId,
        clinicaId,
        dias,
        horaInicio,
        horaFim,
        duracaoMinutos: Number(duracao) || 30,
      });
      await carregarHorarios();
      setSucessoLote(`${resultado.total} horários criados em ${dias.length} dia(s).`);
    });
    setGerando(false);
  }

  async function excluir(ids) {
    setExcluindo(true);
    await executar(async () => {
      const resposta = await api.removerDisponibilidadesEmLote({ ids });
      await carregarHorarios();
      return resposta;
    }, (resposta) => resposta.mensagem);
    setExcluindo(false);
  }

  if (!profissionalId) {
    return (
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Feedback erro="Sua conta ainda não está vinculada a um cadastro de profissional. Fale com a administração." />
      </ScrollView>
    );
  }

  const visiveis = horarios.filter((h) => h.status === "reservado" || !horarioJaPassou(h));

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Feedback erro={erro} sucesso={sucesso || mensagemLote} />

      <Cartao titulo="Abrir horários">
        <Texto style={estilos.rotulo}>Clínica</Texto>
        <SeletorChips opcoes={clinicas} valorSelecionado={clinicaId} aoSelecionar={setClinicaId} rotuloTodos="Selecione" />

        <Texto style={[estilos.rotulo, estilos.espaco]}>Dias de atendimento</Texto>
        <CalendarioDias mes={mes} desmarcados={desmarcados} aoAlternarDia={alternarDia} aoMudarMes={mudarMes} />
        <View style={estilos.linhaBotoes}>
          <Botao titulo="Marcar todos" variante="secundario" pequeno onPress={() => marcarTodos(true)} />
          <Botao titulo="Desmarcar todos" variante="secundario" pequeno onPress={() => marcarTodos(false)} />
        </View>

        <View style={estilos.linhaCampos}>
          <CampoTexto style={estilos.campo} rotulo="Hora início" placeholder="08:00" value={horaInicio} onChangeText={setHoraInicio} maxLength={5} />
          <CampoTexto style={estilos.campo} rotulo="Hora fim" placeholder="12:00" value={horaFim} onChangeText={setHoraFim} maxLength={5} />
          <CampoTexto style={estilos.campo} rotulo="Duração (min)" value={duracao} onChangeText={setDuracao} keyboardType="number-pad" maxLength={3} />
        </View>
        <Botao titulo="Gerar horários" onPress={gerar} carregando={gerando} />
      </Cartao>

      <Cartao titulo="Meus horários">
        <ListaHorariosSelecionaveis
          horarios={visiveis}
          descrever={(horario) => clinicas.find((c) => c.id === horario.clinicaId)?.nome}
          aoExcluir={excluir}
          excluindo={excluindo}
        />
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 32 },
  rotulo: { fontSize: 15, fontWeight: "600", color: cores.texto, marginBottom: 6 },
  espaco: { marginTop: 16 },
  linhaBotoes: { flexDirection: "row", gap: 8, marginVertical: 12 },
  linhaCampos: { flexDirection: "row", gap: 10, marginTop: 4 },
  campo: { flex: 1 },
});
