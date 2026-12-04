import { useEffect, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import CampoTexto from "../../components/CampoTexto";
import Botao from "../../components/Botao";
import Selo from "../../components/Selo";
import ItemLista from "../../components/ItemLista";
import SeletorChips from "../../components/SeletorChips";
import SeletorMultiplo from "../../components/SeletorMultiplo";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { confirmar } from "../../utils/confirmar";
import { formatarCpf, somenteDigitos } from "../../utils/formatar";
import { cores } from "../../theme";

const CONSELHOS = ["CRM", "COREN", "CRO", "CRF", "CRP", "CREFITO", "CRN", "CRFa", "CRBM", "CREF", "CRESS"].map(
  (sigla) => ({ id: sigla, nome: sigla })
);

const CAMPOS_INICIAIS = {
  nome: "",
  cpf: "",
  registro: "",
  conselho: "",
  uf: "PE",
  telefone: "",
  email: "",
  senha: "",
};

export default function ProfissionaisAdmin() {
  const [profissionais, setProfissionais] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [clinicas, setClinicas] = useState([]);
  const [campos, setCampos] = useState(CAMPOS_INICIAIS);
  const [especialidadeIds, setEspecialidadeIds] = useState([]);
  const [clinicaIds, setClinicaIds] = useState([]);
  const [emEdicao, setEmEdicao] = useState(null);
  const [busca, setBusca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { erro, sucesso, executar } = useFeedback();

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    await executar(async () => {
      const [listaProfissionais, listaEspecialidades, listaClinicas] = await Promise.all([
        api.listarProfissionais(),
        api.listarEspecialidades(),
        api.listarClinicas(),
      ]);
      setProfissionais(listaProfissionais);
      setEspecialidades(listaEspecialidades);
      setClinicas(listaClinicas);
    });
  }

  function alterar(nome, valor) {
    setCampos((atual) => ({ ...atual, [nome]: valor }));
  }

  function limparFormulario() {
    setEmEdicao(null);
    setCampos(CAMPOS_INICIAIS);
    setEspecialidadeIds([]);
    setClinicaIds([]);
  }

  function editar(profissional) {
    setEmEdicao(profissional);
    setCampos({
      nome: profissional.nome || "",
      cpf: formatarCpf(profissional.cpf || ""),
      registro: profissional.registroProfissional || "",
      conselho: profissional.conselho || "",
      uf: profissional.ufRegistro || "PE",
      telefone: profissional.telefone || "",
      email: profissional.email || "",
      senha: "",
    });
    setEspecialidadeIds(profissional.especialidadeIds || []);
    setClinicaIds(profissional.clinicaIds || []);
  }

  async function criarLogin(nome, email, profissionalId) {
    await api.registrarEquipe({
      nome,
      email,
      senha: campos.senha,
      tipoUsuario: "profissional",
      profissionalId,
    });
  }

  async function salvar() {
    const email = campos.email.trim();
    if (campos.senha && !email) {
      executar(async () => {
        throw new Error("Informe o e-mail do profissional para criar o login.");
      });
      return;
    }

    setSalvando(true);
    const dadosBase = {
      nome: campos.nome.trim(),
      registroProfissional: campos.registro.trim(),
      conselho: campos.conselho,
      ufRegistro: campos.uf.trim().toUpperCase(),
      telefone: campos.telefone.trim(),
      especialidadeIds,
      clinicaIds,
    };

    const ok = await executar(async () => {
      if (emEdicao) {
        const dados = emEdicao.uid ? dadosBase : { ...dadosBase, email };
        await api.atualizarProfissional(emEdicao.id, dados);
        if (!emEdicao.uid && campos.senha) await criarLogin(dadosBase.nome, email, emEdicao.id);
      } else {
        const criado = await api.criarProfissional({ ...dadosBase, cpf: somenteDigitos(campos.cpf), email });
        if (campos.senha) await criarLogin(dadosBase.nome, email, criado.id);
      }
      setProfissionais(await api.listarProfissionais());
    }, emEdicao ? "Profissional atualizado com sucesso." : "Profissional cadastrado com sucesso.");

    if (ok) limparFormulario();
    setSalvando(false);
  }

  function alternarStatus(profissional) {
    if (profissional.ativo === false) {
      executar(async () => {
        await api.ativarProfissional(profissional.id);
        await carregar();
      });
      return;
    }
    confirmar(
      "Desativar profissional",
      "Ele deixa de aparecer nas buscas, mas o histórico é mantido.",
      "Desativar",
      () =>
        executar(async () => {
          await api.desativarProfissional(profissional.id);
          await carregar();
        })
    );
  }

  function excluir(profissional) {
    confirmar("Excluir profissional", "Excluir PERMANENTEMENTE? Essa ação não pode ser desfeita.", "Excluir", () =>
      executar(async () => {
        await api.excluirProfissional(profissional.id);
        if (emEdicao?.id === profissional.id) limparFormulario();
        await carregar();
      })
    );
  }

  const termo = busca.trim().toLowerCase();
  const exibidos = profissionais.filter((p) => p.nome.toLowerCase().includes(termo));
  const temLogin = Boolean(emEdicao?.uid);

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Feedback erro={erro} sucesso={sucesso} />

      <Cartao titulo={emEdicao ? `Editando: ${emEdicao.nome}` : "Novo profissional de saúde"}>
        <CampoTexto rotulo="Nome" value={campos.nome} onChangeText={(v) => alterar("nome", v)} />
        <CampoTexto
          rotulo="CPF"
          value={campos.cpf}
          onChangeText={(v) => alterar("cpf", formatarCpf(v))}
          keyboardType="number-pad"
          maxLength={14}
          editable={!emEdicao}
        />
        <CampoTexto
          rotulo="Registro profissional"
          placeholder="Ex: CRM 12345"
          value={campos.registro}
          onChangeText={(v) => alterar("registro", v)}
        />
        <Texto style={estilos.rotulo}>Conselho</Texto>
        <SeletorChips
          opcoes={CONSELHOS}
          valorSelecionado={campos.conselho}
          aoSelecionar={(id) => alterar("conselho", id)}
          rotuloTodos="Nenhum"
        />
        <CampoTexto
          style={estilos.campoUf}
          rotulo="UF do registro"
          value={campos.uf}
          onChangeText={(v) => alterar("uf", v)}
          maxLength={2}
          autoCapitalize="characters"
        />
        <CampoTexto rotulo="Telefone" value={campos.telefone} onChangeText={(v) => alterar("telefone", v)} keyboardType="phone-pad" />
        <CampoTexto
          rotulo="E-mail"
          value={campos.email}
          onChangeText={(v) => alterar("email", v)}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!temLogin}
        />
        {!temLogin ? (
          <CampoTexto
            rotulo={emEdicao ? "Senha de acesso (cria o login)" : "Senha de acesso (opcional)"}
            value={campos.senha}
            onChangeText={(v) => alterar("senha", v)}
            secureTextEntry
          />
        ) : null}
        <SeletorMultiplo
          rotulo="Especialidades"
          opcoes={especialidades.filter((e) => e.ativo !== false)}
          valores={especialidadeIds}
          aoMudar={setEspecialidadeIds}
        />
        <SeletorMultiplo
          rotulo="Clínicas onde atende"
          opcoes={clinicas.filter((c) => c.ativo !== false)}
          valores={clinicaIds}
          aoMudar={setClinicaIds}
        />
        <Botao titulo={emEdicao ? "Salvar alterações" : "Cadastrar profissional"} onPress={salvar} carregando={salvando} />
        {emEdicao ? <Botao titulo="Cancelar edição" variante="secundario" onPress={limparFormulario} style={estilos.cancelar} /> : null}
      </Cartao>

      <Cartao titulo="Profissionais cadastrados">
        <CampoTexto placeholder="Pesquisar profissional por nome..." value={busca} onChangeText={setBusca} />
        {exibidos.length === 0 ? <Texto style={estilos.vazio}>Nenhum profissional encontrado.</Texto> : null}
        {exibidos.map((profissional) => {
          const nomes = (profissional.especialidadeIds || [])
            .map((id) => especialidades.find((e) => e.id === id)?.nome)
            .filter(Boolean)
            .join(", ");
          const inativo = profissional.ativo === false;
          return (
            <ItemLista
              key={profissional.id}
              titulo={profissional.nome}
              meta={`${profissional.conselho} ${profissional.registroProfissional} · ${nomes || "sem especialidade definida"}${
                profissional.uid ? "" : " · sem login de acesso"
              }`}
              selo={<Selo texto={inativo ? "Inativo" : "Ativo"} variante={inativo ? "cancelado" : "disponivel"} />}
              acoes={[
                { titulo: "Editar", aoPressionar: () => editar(profissional) },
                { titulo: inativo ? "Ativar" : "Desativar", aoPressionar: () => alternarStatus(profissional) },
                { titulo: "Excluir", variante: "perigo", aoPressionar: () => excluir(profissional) },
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
  rotulo: { fontSize: 15, fontWeight: "600", color: cores.texto, marginBottom: 6 },
  campoUf: { marginTop: 16 },
  cancelar: { marginTop: 8 },
  vazio: { color: cores.textoSuave, textAlign: "center", paddingVertical: 24 },
});
