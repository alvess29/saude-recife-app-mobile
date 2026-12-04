import Alerta from "./Alerta";

export default function Feedback({ erro, sucesso }) {
  return (
    <>
      <Alerta mensagem={erro} tipo="erro" />
      <Alerta mensagem={sucesso} tipo="sucesso" />
    </>
  );
}
