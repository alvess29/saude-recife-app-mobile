import { useCallback, useEffect, useMemo, useState } from "react";
import { View, StyleSheet, FlatList, RefreshControl } from "react-native";
import Text from "../components/Texto";
import { useFocusEffect } from "@react-navigation/native";
import { cores, fontes } from "../theme";
import { api } from "../api/client";
import SeletorChips from "../components/SeletorChips";
import CartaoHorario from "../components/CartaoHorario";
import CampoTexto from "../components/CampoTexto";
import Alerta from "../components/Alerta";
import Botao from "../components/Botao";
import {
  agendarLembreteConsulta,
  cancelarLembreteDoAgendamento,
  pedirPermissaoNotificacoes,
} from "../utils/notificacoes";

function contem(texto, termo) {
  return (texto || "").toLowerCase().includes(termo.toLowerCase());
}

export default function BuscarScreen({ route, navigation }) {
  const [clinicas, setClinicas] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [profissionais, setProfissionais] = useState([]);
  const [horarios, setHorarios] = useState([]);

  const [filtroEspecialidade, setFiltroEspecialidade] = useState("");
  const [filtroClinica, setFiltroClinica] = useState("");
  const [termoBusca, setTermoBusca] = useState("");
  const [resumoTriagem, setResumoTriagem] = useState("");
  const [reagendando, setReagendando] = useState(null);

  const [carregandoReferencia, setCarregandoReferencia] = useState(true);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [agendandoId, setAgendandoId] = useState(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    pedirPermissaoNotificacoes();
    carregarReferencia();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const { especialidadeIdRecomendada, resumoTriagem: resumo, reagendar } = route.params || {};

      if (especialidadeIdRecomendada) {
        setFiltroEspecialidade(especialidadeIdRecomendada);
        setResumoTriagem(resumo || "");
      }
      if (reagendar) {
        setReagendando(reagendar);
        setFiltroEspecialidade(reagendar.especialidadeId || "");
        setSucesso("");
      }
      if (especialidadeIdRecomendada || reagendar) {
        navigation.setParams({
          especialidadeIdRecomendada: undefined,
          resumoTriagem: undefined,
          reagendar: undefined,
          marca: undefined,
        });
      }
    }, [route.params?.marca])
  );

  useEffect(() => {
    carregarHorarios();
  }, [filtroEspecialidade, filtroClinica]);

  const horariosFiltrados = useMemo(() => {
    const termo = termoBusca.trim();
    if (!termo) return horarios;

    return horarios.filter((horario) => {
      const profissional = profissionais.find((p) => p.id === horario.profissionalId);
      const clinica = clinicas.find((c) => c.id === horario.clinicaId);
      return contem(profissional?.nome, termo) || contem(clinica?.nome, termo);
    });
  }, [horarios, termoBusca, profissionais, clinicas]);

  async function carregarReferencia() {
    try {
      const [clinicasResposta, especialidadesResposta, profissionaisResposta] = await Promise.all([
        api.listarClinicas(),
        api.listarEspecialidades(),
        api.listarProfissionais(),
      ]);
      setClinicas(clinicasResposta.filter((c) => c.ativo !== false));
      setEspecialidades(especialidadesResposta.filter((e) => e.ativo !== false));
      setProfissionais(profissionaisResposta.filter((p) => p.ativo !== false));
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setCarregandoReferencia(false);
    }
  }

  async function carregarHorarios() {
    setCarregandoHorarios(true);
    setErro("");
    try {
      const resultado = await api.listarDisponibilidades({
        especialidadeId: filtroEspecialidade,
        clinicaId: filtroClinica,
      });
      setHorarios(resultado);
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setCarregandoHorarios(false);
    }
  }

  async function agendar(horario) {
    setAgendandoId(horario.id);
    setErro("");
    setSucesso("");
    try {
      const agendamento = await api.criarAgendamento({
        disponibilidadeId: horario.id,
        especialidadeId: filtroEspecialidade || null,
        observacao: resumoTriagem,
      });

      const profissional = profissionais.find((p) => p.id === horario.profissionalId);
      const clinica = clinicas.find((c) => c.id === horario.clinicaId);
      await agendarLembreteConsulta(
        agendamento,
        `${profissional?.nome || "Consulta"} • ${clinica?.nome || ""}`
      );

      // Cancela o horário antigo só depois de garantir o novo, para não deixar o paciente sem consulta.
      if (reagendando) {
        await api.cancelarAgendamento(reagendando.id);
        await cancelarLembreteDoAgendamento(reagendando.id);
        setReagendando(null);
      }

      setResumoTriagem("");
      setSucesso('Consulta agendada! Confira em "Consultas".');
      carregarHorarios();
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setAgendandoId(null);
    }
  }

  return (
    <View style={estilos.tela}>
      <FlatList
        data={horariosFiltrados}
        keyExtractor={(item) => item.id}
        contentContainerStyle={estilos.lista}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={carregandoHorarios} onRefresh={carregarHorarios} />
        }
        ListHeaderComponent={
          <View>
            <Text style={estilos.titulo}>Agendar consulta</Text>

            {reagendando ? (
              <View style={estilos.bannerReagendar}>
                <Text style={estilos.textoBanner}>
                  Reagendando: escolha o novo horário. A consulta atual só é cancelada depois que o novo
                  horário for confirmado.
                </Text>
                <Botao titulo="Desistir de reagendar" variante="secundario" onPress={() => setReagendando(null)} />
              </View>
            ) : null}

            {resumoTriagem ? (
              <View style={estilos.bannerTriagem}>
                <Text style={estilos.textoBanner}>
                  Horários filtrados pela especialidade indicada na sua pré-triagem.
                </Text>
              </View>
            ) : null}

            <Botao
              titulo="Pré-triagem por IA"
              variante="secundario"
              onPress={() => navigation.navigate("Triagem")}
            />

            <CampoTexto
              style={estilos.campoBusca}
              placeholder="Buscar por profissional ou clínica"
              value={termoBusca}
              onChangeText={setTermoBusca}
              autoCapitalize="none"
              returnKeyType="search"
            />

            <Text style={estilos.rotuloFiltro}>Especialidade</Text>
            <SeletorChips
              opcoes={especialidades}
              valorSelecionado={filtroEspecialidade}
              aoSelecionar={(id) => {
                setFiltroEspecialidade(id);
                setResumoTriagem("");
              }}
            />
            <Text style={estilos.rotuloFiltro}>Clínica</Text>
            <SeletorChips
              opcoes={clinicas}
              valorSelecionado={filtroClinica}
              aoSelecionar={setFiltroClinica}
            />

            <View style={estilos.alertas}>
              <Alerta mensagem={erro} tipo="erro" />
              <Alerta mensagem={sucesso} tipo="sucesso" />
            </View>
          </View>
        }
        ListEmptyComponent={
          !carregandoReferencia && !carregandoHorarios ? (
            <Text style={estilos.vazio}>Nenhum horário encontrado para essa busca.</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <CartaoHorario
            horario={item}
            profissional={profissionais.find((p) => p.id === item.profissionalId)}
            clinica={clinicas.find((c) => c.id === item.clinicaId)}
            aoAgendar={() => agendar(item)}
            agendando={agendandoId === item.id}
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
  },
  lista: {
    padding: 16,
    paddingBottom: 32,
  },
  titulo: {
    fontSize: 24,
    fontFamily: fontes.tituloNegrito,
    color: cores.primariaEscura,
    marginBottom: 12,
  },
  campoBusca: {
    marginTop: 12,
    marginBottom: 4,
  },
  rotuloFiltro: {
    fontSize: 14,
    fontWeight: "600",
    color: cores.textoSuave,
    marginTop: 8,
    marginBottom: 4,
  },
  alertas: {
    marginTop: 12,
  },
  bannerReagendar: {
    backgroundColor: cores.avisoFundo,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    gap: 10,
  },
  bannerTriagem: {
    backgroundColor: cores.primariaClara,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  textoBanner: {
    fontSize: 14,
    color: cores.texto,
  },
  vazio: {
    textAlign: "center",
    color: cores.textoSuave,
    marginTop: 32,
    fontSize: 15,
  },
});
