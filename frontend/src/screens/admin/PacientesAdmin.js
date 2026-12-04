import { useEffect, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { api } from "../../api/client";
import Cartao from "../../components/Cartao";
import CampoTexto from "../../components/CampoTexto";
import Botao from "../../components/Botao";
import ItemLista from "../../components/ItemLista";
import SeletorChips from "../../components/SeletorChips";
import Feedback from "../../components/Feedback";
import Texto from "../../components/Texto";
import { useFeedback } from "../../hooks/useFeedback";
import { confirmar } from "../../utils/confirmar";
import { formatarCpf, somenteDigitos } from "../../utils/formatar";
import { cores } from "../../theme";

const SEXOS = [
  { id: "feminino", nome: "Feminino" },
  { id: "masculino", nome: "Masculino" },
  { id: "outro", nome: "Outro" },
];

const CAMPOS_INICIAIS = {
  nome: "",
  cpf: "",
  email: "",
  telefone: "",
  senha: "",
  dataNascimento: "",
  sexo: "",
  observacoes: "",
};

export default function PacientesAdmin() {
  const [pacientes, setPacientes] = useState([]);
  const [campos, setCampos] = useState(CAMPOS_INICIAIS);
  const [emEdicao, setEmEdicao] = useState(null);
  const [busca, setBusca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { erro, sucesso, executar } = useFeedback();

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    await executar(async () => setPacientes(await api.listarPacientes()));
  }

  function alterar(nome, valor) {
    setCampos((atual) => ({ ...atual, [nome]: valor }));
  }

  function limparFormulario() {
    setEmEdicao(null);
    setCampos(CAMPOS_INICIAIS);
  }

  function editar(paciente) {
    setEmEdicao(paciente);
    setCampos({
      nome: paciente.nome || "",
      cpf: formatarCpf(paciente.cpf || ""),
      email: paciente.email || "",
      telefone: paciente.telefone || "",
      senha: "",
      dataNascimento: paciente.dataNascimento || "",
      sexo: paciente.sexo || "",
      observacoes: paciente.observacoes || "",
    });
  }

  async function salvar() {
    setSalvando(true);
    const dadosComuns = {
      nome: campos.nome.trim(),
      telefone: campos.telefone.trim(),
      dataNascimento: campos.dataNascimento.trim(),
      sexo: campos.sexo,
      observacoes: campos.observacoes.trim(),
    };

    const ok = await executar(async () => {
      if (emEdicao) {
        await api.atualizarPaciente(emEdicao.uid, dadosComuns);
      } else {
        if (!campos.senha) throw new Error("Informe uma senha provisória para o paciente.");
        await api.registrarPaciente({
          ...dadosComuns,
          cpf: somenteDigitos(campos.cpf),
          email: campos.email.trim(),
          senha: campos.senha,
        });
      }
      setPacientes(await api.listarPacientes());
    }, emEdicao ? "Paciente atualizado com sucesso." : "Paciente cadastrado com sucesso.");

    if (ok) limparFormulario();
    setSalvando(false);
  }

  function excluir(paciente) {
    confirmar(
      "Excluir paciente",
      `Excluir ${paciente.nome}? A conta de acesso e o cadastro serão removidos, e as consultas confirmadas futuras serão canceladas. Esta ação não pode ser desfeita.`,
      "Excluir",
      () =>
        executar(async () => {
          await api.excluirPaciente(paciente.uid);
          if (emEdicao?.uid === paciente.uid) limparFormulario();
          await carregar();
        }, "Paciente excluído com sucesso.")
    );
  }

  const termo = busca.trim().toLowerCase();
  const exibidos = pacientes.filter((p) => `${p.nome} ${p.email} ${p.cpf}`.toLowerCase().includes(termo));

  return (
    <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Feedback erro={erro} sucesso={sucesso} />

      <Cartao titulo={emEdicao ? `Editando: ${emEdicao.nome}` : "Novo paciente"}>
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
          rotulo="E-mail"
          value={campos.email}
          onChangeText={(v) => alterar("email", v)}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!emEdicao}
        />
        <CampoTexto rotulo="Telefone" value={campos.telefone} onChangeText={(v) => alterar("telefone", v)} keyboardType="phone-pad" />
        {!emEdicao ? (
          <CampoTexto rotulo="Senha provisória" value={campos.senha} onChangeText={(v) => alterar("senha", v)} secureTextEntry />
        ) : null}
        <CampoTexto
          rotulo="Data de nascimento"
          placeholder="AAAA-MM-DD"
          value={campos.dataNascimento}
          onChangeText={(v) => alterar("dataNascimento", v)}
          maxLength={10}
        />
        <Texto style={estilos.rotulo}>Gênero</Texto>
        <SeletorChips
          opcoes={SEXOS}
          valorSelecionado={campos.sexo}
          aoSelecionar={(id) => alterar("sexo", id)}
          rotuloTodos="Prefiro não informar"
        />
        <CampoTexto
          style={estilos.campoObservacoes}
          rotulo="Observações de saúde"
          value={campos.observacoes}
          onChangeText={(v) => alterar("observacoes", v)}
        />
        <Botao titulo={emEdicao ? "Salvar alterações" : "Cadastrar paciente"} onPress={salvar} carregando={salvando} />
        {emEdicao ? <Botao titulo="Cancelar edição" variante="secundario" onPress={limparFormulario} style={estilos.cancelar} /> : null}
      </Cartao>

      <Cartao titulo="Pacientes cadastrados">
        <CampoTexto placeholder="Pesquisar por nome, e-mail ou CPF..." value={busca} onChangeText={setBusca} />
        {exibidos.length === 0 ? <Texto style={estilos.vazio}>Nenhum paciente encontrado.</Texto> : null}
        {exibidos.map((paciente) => (
          <ItemLista
            key={paciente.uid}
            titulo={paciente.nome}
            meta={`${paciente.email} · ${paciente.telefone || "sem telefone"} · CPF ${formatarCpf(paciente.cpf)}`}
            acoes={[
              { titulo: "Editar", aoPressionar: () => editar(paciente) },
              { titulo: "Excluir", variante: "perigo", aoPressionar: () => excluir(paciente) },
            ]}
          />
        ))}
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 32 },
  rotulo: { fontSize: 15, fontWeight: "600", color: cores.texto, marginBottom: 6 },
  campoObservacoes: { marginTop: 16 },
  cancelar: { marginTop: 8 },
  vazio: { color: cores.textoSuave, textAlign: "center", paddingVertical: 24 },
});
