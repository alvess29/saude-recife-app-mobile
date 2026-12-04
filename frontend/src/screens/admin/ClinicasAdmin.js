import { useEffect, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import CampoTexto from "../../components/CampoTexto";
import Botao from "../../components/Botao";
import Selo from "../../components/Selo";
import ItemLista from "../../components/ItemLista";
import SeletorMultiplo from "../../components/SeletorMultiplo";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { confirmar } from "../../utils/confirmar";
import { cores } from "../../theme";

const CAMPOS_INICIAIS = { nome: "", cnpj: "", telefone: "", email: "", endereco: "", horario: "" };

export default function ClinicasAdmin() {
  const [clinicas, setClinicas] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [campos, setCampos] = useState(CAMPOS_INICIAIS);
  const [especialidadeIds, setEspecialidadeIds] = useState([]);
  const [busca, setBusca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { erro, sucesso, executar } = useFeedback();

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    await executar(async () => {
      const [listaClinicas, listaEspecialidades] = await Promise.all([
        api.listarClinicas(),
        api.listarEspecialidades(),
      ]);
      setClinicas(listaClinicas);
      setEspecialidades(listaEspecialidades.filter((e) => e.ativo !== false));
    });
  }

  function alterar(nome, valor) {
    setCampos((atual) => ({ ...atual, [nome]: valor }));
  }

  async function criar() {
    setSalvando(true);
    const ok = await executar(async () => {
      await api.criarClinica({
        nome: campos.nome.trim(),
        cnpj: campos.cnpj.trim(),
        telefone: campos.telefone.trim(),
        email: campos.email.trim(),
        endereco: campos.endereco.trim(),
        horarioFuncionamento: campos.horario.trim(),
        especialidadeIds,
      });
      setClinicas(await api.listarClinicas());
    }, "Clínica cadastrada com sucesso.");
    if (ok) {
      setCampos(CAMPOS_INICIAIS);
      setEspecialidadeIds([]);
    }
    setSalvando(false);
  }

  function alternarStatus(clinica) {
    if (clinica.ativo === false) {
      executar(async () => {
        await api.ativarClinica(clinica.id);
        await carregar();
      });
      return;
    }
    confirmar(
      "Desativar clínica",
      "Ela deixa de aparecer nas buscas, mas o histórico é mantido.",
      "Desativar",
      () =>
        executar(async () => {
          await api.desativarClinica(clinica.id);
          await carregar();
        })
    );
  }

  function excluir(clinica) {
    confirmar("Excluir clínica", "Excluir PERMANENTEMENTE? Essa ação não pode ser desfeita.", "Excluir", () =>
      executar(async () => {
        await api.excluirClinica(clinica.id);
        await carregar();
      })
    );
  }

  const termo = busca.trim().toLowerCase();
  const exibidas = clinicas.filter((c) => c.nome.toLowerCase().includes(termo));

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Feedback erro={erro} sucesso={sucesso} />

      <Cartao titulo="Nova clínica">
        <CampoTexto rotulo="Nome" value={campos.nome} onChangeText={(v) => alterar("nome", v)} />
        <CampoTexto rotulo="CNPJ" value={campos.cnpj} onChangeText={(v) => alterar("cnpj", v)} keyboardType="number-pad" />
        <CampoTexto rotulo="Telefone" value={campos.telefone} onChangeText={(v) => alterar("telefone", v)} keyboardType="phone-pad" />
        <CampoTexto rotulo="E-mail" value={campos.email} onChangeText={(v) => alterar("email", v)} autoCapitalize="none" keyboardType="email-address" />
        <CampoTexto rotulo="Endereço" value={campos.endereco} onChangeText={(v) => alterar("endereco", v)} />
        <CampoTexto
          rotulo="Horário de funcionamento"
          placeholder="Seg a Sex, 7h às 19h"
          value={campos.horario}
          onChangeText={(v) => alterar("horario", v)}
        />
        <SeletorMultiplo
          rotulo="Especialidades atendidas"
          opcoes={especialidades}
          valores={especialidadeIds}
          aoMudar={setEspecialidadeIds}
        />
        <Botao titulo="Cadastrar clínica" onPress={criar} carregando={salvando} />
      </Cartao>

      <Cartao titulo="Clínicas cadastradas">
        <CampoTexto placeholder="Pesquisar clínica por nome..." value={busca} onChangeText={setBusca} />
        {exibidas.length === 0 ? <Texto style={estilos.vazio}>Nenhuma clínica encontrada.</Texto> : null}
        {exibidas.map((clinica) => {
          const nomes = (clinica.especialidadeIds || [])
            .map((id) => especialidades.find((e) => e.id === id)?.nome)
            .filter(Boolean)
            .join(", ");
          const inativa = clinica.ativo === false;
          return (
            <ItemLista
              key={clinica.id}
              titulo={clinica.nome}
              meta={[clinica.endereco, clinica.telefone, nomes].filter(Boolean).join(" · ")}
              selo={<Selo texto={inativa ? "Inativa" : "Ativa"} variante={inativa ? "cancelado" : "disponivel"} />}
              acoes={[
                { titulo: inativa ? "Ativar" : "Desativar", aoPressionar: () => alternarStatus(clinica) },
                { titulo: "Excluir", variante: "perigo", aoPressionar: () => excluir(clinica) },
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
