import { useEffect, useMemo, useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import Texto from "./Texto";
import Botao from "./Botao";
import Selo from "./Selo";
import { cores, fontes } from "../theme";
import { confirmar } from "../utils/confirmar";
import { formatarData } from "../utils/formatar";

function agruparPorData(horarios) {
  const grupos = new Map();
  horarios.forEach((horario) => {
    if (!grupos.has(horario.data)) grupos.set(horario.data, []);
    grupos.get(horario.data).push(horario);
  });
  return [...grupos.entries()];
}

function Caixa({ marcada, parcial }) {
  return (
    <View style={[estilos.caixa, (marcada || parcial) && estilos.caixaMarcada]}>
      {marcada ? <Texto style={estilos.marca}>✓</Texto> : parcial ? <View style={estilos.parcial} /> : null}
    </View>
  );
}

export default function ListaHorariosSelecionaveis({ horarios, descrever, aoExcluir, excluindo }) {
  const [selecionados, setSelecionados] = useState(new Set());

  const idsLivres = useMemo(() => horarios.filter((h) => h.status !== "reservado").map((h) => h.id), [horarios]);
  const grupos = useMemo(() => agruparPorData(horarios), [horarios]);

  useEffect(() => {
    setSelecionados((atual) => {
      const permitidos = new Set(idsLivres);
      const filtrados = new Set([...atual].filter((id) => permitidos.has(id)));
      return filtrados.size === atual.size ? atual : filtrados;
    });
  }, [idsLivres]);

  function alternar(ids, marcar) {
    setSelecionados((atual) => {
      const proximo = new Set(atual);
      ids.forEach((id) => (marcar ? proximo.add(id) : proximo.delete(id)));
      return proximo;
    });
  }

  function excluirSelecionados() {
    const ids = [...selecionados];
    confirmar(
      "Excluir horários",
      `Excluir ${ids.length} horário(s) selecionado(s)? Esta ação não pode ser desfeita. Horários já reservados nunca são apagados.`,
      "Excluir",
      async () => {
        await aoExcluir(ids);
        setSelecionados(new Set());
      }
    );
  }

  if (horarios.length === 0) {
    return <Texto style={estilos.vazio}>Nenhum horário encontrado.</Texto>;
  }

  const todosMarcados = idsLivres.length > 0 && selecionados.size === idsLivres.length;

  return (
    <View>
      {idsLivres.length > 0 ? (
        <View style={estilos.barra}>
          <Pressable
            style={estilos.selecionarTodos}
            onPress={() => alternar(idsLivres, !todosMarcados)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: todosMarcados }}
          >
            <Caixa marcada={todosMarcados} parcial={selecionados.size > 0 && !todosMarcados} />
            <Texto style={estilos.textoBarra}>Selecionar todos os livres</Texto>
          </Pressable>
          <Texto style={estilos.contador}>
            {selecionados.size ? `${selecionados.size} de ${idsLivres.length}` : `${idsLivres.length} livre(s)`}
          </Texto>
          <Botao
            titulo="Excluir selecionados"
            variante="perigo"
            pequeno
            desabilitado={selecionados.size === 0}
            carregando={excluindo}
            onPress={excluirSelecionados}
          />
        </View>
      ) : null}

      {grupos.map(([data, itens]) => {
        const idsDoDia = itens.filter((h) => h.status !== "reservado").map((h) => h.id);
        const marcadosDoDia = idsDoDia.filter((id) => selecionados.has(id)).length;
        return (
          <View key={data} style={estilos.grupo}>
            <Pressable
              disabled={idsDoDia.length === 0}
              onPress={() => alternar(idsDoDia, marcadosDoDia !== idsDoDia.length)}
              style={estilos.cabecalhoDia}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: idsDoDia.length > 0 && marcadosDoDia === idsDoDia.length }}
            >
              {idsDoDia.length > 0 ? (
                <Caixa marcada={marcadosDoDia === idsDoDia.length} parcial={marcadosDoDia > 0 && marcadosDoDia < idsDoDia.length} />
              ) : null}
              <Texto style={estilos.tituloDia}>{formatarData(data)}</Texto>
              <Texto style={estilos.contagemDia}>{itens.length} horário(s)</Texto>
            </Pressable>

            {itens.map((horario) => {
              const reservado = horario.status === "reservado";
              return (
                <Pressable
                  key={horario.id}
                  disabled={reservado}
                  onPress={() => alternar([horario.id], !selecionados.has(horario.id))}
                  style={estilos.linha}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selecionados.has(horario.id), disabled: reservado }}
                >
                  {reservado ? <View style={estilos.espaco} /> : <Caixa marcada={selecionados.has(horario.id)} />}
                  <View style={estilos.textos}>
                    <Texto style={estilos.hora}>
                      {horario.horaInicio} - {horario.horaFim}
                    </Texto>
                    {descrever(horario) ? <Texto style={estilos.descricao}>{descrever(horario)}</Texto> : null}
                  </View>
                  <Selo texto={reservado ? "Reservado" : "Disponível"} variante={reservado ? "neutro" : "disponivel"} />
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  vazio: { color: cores.textoSuave, textAlign: "center", paddingVertical: 24 },
  barra: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    padding: 12,
    marginBottom: 12,
    borderRadius: 10,
    backgroundColor: cores.primariaClara,
  },
  selecionarTodos: { flexDirection: "row", alignItems: "center", gap: 10 },
  textoBarra: { fontWeight: "600", color: cores.primariaEscura, fontSize: 14.5 },
  contador: { flex: 1, color: cores.textoSuave, fontSize: 13, minWidth: 70 },
  grupo: { marginBottom: 14 },
  cabecalhoDia: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  tituloDia: { fontFamily: fontes.tituloNegrito, fontSize: 17, color: cores.primariaEscura, flex: 1 },
  contagemDia: { fontSize: 13, color: cores.textoSuave },
  linha: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 },
  espaco: { width: 22 },
  textos: { flex: 1 },
  hora: { fontWeight: "600", color: cores.texto, fontSize: 15 },
  descricao: { fontSize: 13, color: cores.textoSuave, marginTop: 1 },
  caixa: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    alignItems: "center",
    justifyContent: "center",
  },
  caixaMarcada: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  marca: { color: "#fff", fontSize: 14, fontWeight: "700", lineHeight: 16 },
  parcial: { width: 10, height: 2, backgroundColor: "#fff" },
});
