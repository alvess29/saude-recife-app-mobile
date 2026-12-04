import { useEffect, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import CampoTexto from "../../components/CampoTexto";
import Botao from "../../components/Botao";
import Selo from "../../components/Selo";
import ItemLista from "../../components/ItemLista";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { confirmar } from "../../utils/confirmar";
import { cores } from "../../theme";

export default function EspecialidadesAdmin() {
  const [especialidades, setEspecialidades] = useState([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [busca, setBusca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { erro, sucesso, executar } = useFeedback();

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    await executar(async () => setEspecialidades(await api.listarEspecialidades()));
  }

  async function criar() {
    setSalvando(true);
    const ok = await executar(async () => {
      await api.criarEspecialidade({ nome: nome.trim(), descricao: descricao.trim() });
      setEspecialidades(await api.listarEspecialidades());
    }, "Especialidade cadastrada com sucesso.");
    if (ok) {
      setNome("");
      setDescricao("");
    }
    setSalvando(false);
  }

  function alternarStatus(especialidade) {
    if (especialidade.ativo === false) {
      executar(async () => {
        await api.ativarEspecialidade(especialidade.id);
        await carregar();
      });
      return;
    }
    confirmar(
      "Desativar especialidade",
      "Ela deixa de aparecer nas buscas, mas o histórico é mantido.",
      "Desativar",
      () =>
        executar(async () => {
          await api.desativarEspecialidade(especialidade.id);
          await carregar();
        })
    );
  }

  function excluir(especialidade) {
    confirmar("Excluir especialidade", "Excluir PERMANENTEMENTE? Essa ação não pode ser desfeita.", "Excluir", () =>
      executar(async () => {
        await api.excluirEspecialidade(especialidade.id);
        await carregar();
      })
    );
  }

  const termo = busca.trim().toLowerCase();
  const exibidas = especialidades.filter((e) => e.nome.toLowerCase().includes(termo));

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Feedback erro={erro} sucesso={sucesso} />

      <Cartao titulo="Nova especialidade">
        <CampoTexto rotulo="Nome" value={nome} onChangeText={setNome} />
        <CampoTexto rotulo="Descrição" value={descricao} onChangeText={setDescricao} />
        <Botao titulo="Cadastrar especialidade" onPress={criar} carregando={salvando} />
      </Cartao>

      <Cartao titulo="Especialidades cadastradas">
        <CampoTexto placeholder="Pesquisar especialidade por nome..." value={busca} onChangeText={setBusca} />
        {exibidas.length === 0 ? <Texto style={estilos.vazio}>Nenhuma especialidade encontrada.</Texto> : null}
        {exibidas.map((especialidade) => {
          const inativa = especialidade.ativo === false;
          return (
            <ItemLista
              key={especialidade.id}
              titulo={especialidade.nome}
              meta={especialidade.descricao}
              selo={<Selo texto={inativa ? "Inativa" : "Ativa"} variante={inativa ? "cancelado" : "disponivel"} />}
              acoes={[
                { titulo: inativa ? "Ativar" : "Desativar", aoPressionar: () => alternarStatus(especialidade) },
                { titulo: "Excluir", variante: "perigo", aoPressionar: () => excluir(especialidade) },
              ]}
            />
          );
        })}
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 32 },
  vazio: { color: cores.textoSuave, textAlign: "center", paddingVertical: 24 },
});
