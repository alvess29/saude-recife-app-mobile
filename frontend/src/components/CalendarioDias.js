import { View, Pressable, StyleSheet } from "react-native";
import Texto from "./Texto";
import { cores, fontes } from "../theme";

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export function chaveIso(ano, mes, dia) {
  return `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export function inicioDoMesAtual() {
  const hoje = new Date();
  return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
}

export function diasDoMesAPartirDeHoje(mes) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const dias = [];
  for (let dia = 1; dia <= total; dia += 1) {
    if (new Date(mes.getFullYear(), mes.getMonth(), dia) >= hoje) dias.push(chaveIso(mes.getFullYear(), mes.getMonth(), dia));
  }
  return dias;
}

function tituloDoMes(mes) {
  const texto = mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export default function CalendarioDias({ mes, desmarcados, aoAlternarDia, aoMudarMes }) {
  const ano = mes.getFullYear();
  const numeroMes = mes.getMonth();
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const total = new Date(ano, numeroMes + 1, 0).getDate();
  const primeiroDiaSemana = new Date(ano, numeroMes, 1).getDay();
  const ehMesAtual = mes.getTime() <= inicioDoMesAtual().getTime();

  const celulas = [...Array(primeiroDiaSemana).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];

  return (
    <View>
      <View style={estilos.navegacao}>
        <Pressable disabled={ehMesAtual} onPress={() => aoMudarMes(-1)} style={[estilos.seta, ehMesAtual && estilos.setaDesabilitada]}>
          <Texto style={estilos.textoSeta}>‹</Texto>
        </Pressable>
        <Texto style={estilos.titulo}>{tituloDoMes(mes)}</Texto>
        <Pressable onPress={() => aoMudarMes(1)} style={estilos.seta}>
          <Texto style={estilos.textoSeta}>›</Texto>
        </Pressable>
      </View>

      <View style={estilos.linha}>
        {SEMANA.map((letra, indice) => (
          <Texto key={indice} style={estilos.cabecalhoDia}>
            {letra}
          </Texto>
        ))}
      </View>

      <View style={estilos.grade}>
        {celulas.map((dia, indice) => {
          if (!dia) return <View key={`vazio-${indice}`} style={estilos.celula} />;
          const iso = chaveIso(ano, numeroMes, dia);
          const passado = new Date(ano, numeroMes, dia) < hoje;
          const desmarcado = desmarcados.has(iso);
          return (
            <View key={iso} style={estilos.celula}>
              <Pressable
                disabled={passado}
                onPress={() => aoAlternarDia(iso)}
                style={[estilos.dia, passado && estilos.diaPassado, !passado && !desmarcado && estilos.diaMarcado]}
              >
                <Texto style={[estilos.textoDia, !passado && !desmarcado && estilos.textoDiaMarcado, passado && estilos.textoPassado]}>
                  {dia}
                </Texto>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  navegacao: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  titulo: { fontFamily: fontes.titulo, fontSize: 18, color: cores.primariaEscura },
  seta: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: cores.borda, alignItems: "center", justifyContent: "center" },
  setaDesabilitada: { opacity: 0.4 },
  textoSeta: { fontSize: 22, color: cores.primariaEscura },
  linha: { flexDirection: "row" },
  cabecalhoDia: { flex: 1, textAlign: "center", fontSize: 12, color: cores.textoSuave, fontWeight: "600", marginBottom: 4 },
  grade: { flexDirection: "row", flexWrap: "wrap" },
  celula: { width: `${100 / 7}%`, padding: 2 },
  dia: {
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: cores.fundo,
    borderWidth: 1.5,
    borderColor: cores.borda,
  },
  diaMarcado: { backgroundColor: cores.sucessoFundo, borderColor: cores.sucesso },
  diaPassado: { backgroundColor: "transparent", borderColor: "transparent" },
  textoDia: { fontSize: 14, color: cores.texto },
  textoDiaMarcado: { color: cores.sucesso, fontWeight: "700" },
  textoPassado: { color: cores.borda },
});
