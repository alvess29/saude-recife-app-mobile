import { useEffect, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import SeletorChips from "../../components/SeletorChips";
import ListaHorariosSelecionaveis from "../../components/ListaHorariosSelecionaveis";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { cores } from "../../theme";

const FILTRO_REMOVIDOS = "__removidos__";

export default function HorariosAdmin() {
  const [horarios, setHorarios] = useState([]);
  const [profissionais, setProfissionais] = useState([]);
  const [clinicas, setClinicas] = useState([]);
  const [filtro, setFiltro] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const { erro, sucesso, executar } = useFeedback();

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    await executar(async () => {
      const [disponiveis, reservados, listaProfissionais, listaClinicas] = await Promise.all([
        api.listarDisponibilidades({ status: "disponivel" }),
        api.listarDisponibilidades({ status: "reservado" }),
        api.listarProfissionais(),
        api.listarClinicas(),
      ]);
      setHorarios(
        [...disponiveis, ...reservados].sort((a, b) => `${a.data}${a.horaInicio}`.localeCompare(`${b.data}${b.horaInicio}`))
      );
      setProfissionais(listaProfissionais);
      setClinicas(listaClinicas);
    });
  }

  const idsExistentes = new Set(profissionais.map((p) => p.id));
  const idsComHorario = new Set(horarios.map((h) => h.profissionalId));
  const opcoesFiltro = [
    { id: FILTRO_REMOVIDOS, nome: "Profissionais removidos" },
    ...profissionais.filter((p) => idsComHorario.has(p.id)),
  ];

  const exibidos = horarios.filter((h) => {
    if (!filtro) return true;
    if (filtro === FILTRO_REMOVIDOS) return !idsExistentes.has(h.profissionalId);
    return h.profissionalId === filtro;
  });

  function descrever(horario) {
    const nome = profissionais.find((p) => p.id === horario.profissionalId)?.nome || "Profissional removido";
    const clinica = clinicas.find((c) => c.id === horario.clinicaId)?.nome;
    return [nome, clinica].filter(Boolean).join(" · ");
  }

  async function excluir(ids) {
    setExcluindo(true);
    await executar(async () => {
      const resposta = await api.removerDisponibilidadesEmLote({ ids });
      await carregar();
      return resposta;
    }, (resposta) => resposta.mensagem);
    setExcluindo(false);
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
      <Feedback erro={erro} sucesso={sucesso} />
      <Cartao titulo="Horários cadastrados">
        <Texto style={estilos.ajuda}>
          Marque os horários livres e exclua de uma vez. Horários já reservados nunca são apagados.
        </Texto>
        <Texto style={estilos.rotulo}>Profissional</Texto>
        <SeletorChips opcoes={opcoesFiltro} valorSelecionado={filtro} aoSelecionar={setFiltro} rotuloTodos="Todos" />
        <ListaHorariosSelecionaveis horarios={exibidos} descrever={descrever} aoExcluir={excluir} excluindo={excluindo} />
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 32 },
  ajuda: { color: cores.textoSuave, fontSize: 14.5, lineHeight: 21, marginBottom: 14 },
  rotulo: { fontSize: 15, fontWeight: "600", color: cores.texto, marginBottom: 6 },
});
