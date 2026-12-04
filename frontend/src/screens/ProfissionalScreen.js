import PainelScreen from "./PainelScreen";
import AgendaProfissional from "./profissional/AgendaProfissional";
import HorariosProfissional from "./profissional/HorariosProfissional";

const ABAS = [
  { id: "agenda", titulo: "Minha agenda", componente: AgendaProfissional },
  { id: "horarios", titulo: "Horários", componente: HorariosProfissional },
];

export default function ProfissionalScreen() {
  return (
    <PainelScreen
      titulo="Área do profissional"
      subtitulo="Abra horários e acompanhe seus atendimentos confirmados."
      abas={ABAS}
    />
  );
}
