import PainelScreen from "./PainelScreen";
import ClinicasAdmin from "./admin/ClinicasAdmin";
import ProfissionaisAdmin from "./admin/ProfissionaisAdmin";
import EspecialidadesAdmin from "./admin/EspecialidadesAdmin";
import PacientesAdmin from "./admin/PacientesAdmin";
import AdministradoresAdmin from "./admin/AdministradoresAdmin";
import AgendamentosAdmin from "./admin/AgendamentosAdmin";
import HorariosAdmin from "./admin/HorariosAdmin";

const ABAS = [
  { id: "clinicas", titulo: "Clínicas", componente: ClinicasAdmin },
  { id: "profissionais", titulo: "Profissionais", componente: ProfissionaisAdmin },
  { id: "especialidades", titulo: "Especialidades", componente: EspecialidadesAdmin },
  { id: "pacientes", titulo: "Pacientes", componente: PacientesAdmin },
  { id: "administradores", titulo: "Administradores", componente: AdministradoresAdmin },
  { id: "agendamentos", titulo: "Agendamentos", componente: AgendamentosAdmin },
  { id: "horarios", titulo: "Horários", componente: HorariosAdmin },
];

export default function AdminScreen() {
  return (
    <PainelScreen
      titulo="Painel administrativo"
      subtitulo="Gerencie clínicas, profissionais, pacientes e agendamentos."
      abas={ABAS}
    />
  );
}
