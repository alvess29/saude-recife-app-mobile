export function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataHora(dataHoraISO) {
  const [data, hora] = dataHoraISO.split("T");
  return `${formatarData(data)} às ${hora}`;
}

export function somenteDigitos(texto) {
  return String(texto || "").replace(/\D/g, "");
}

export function formatarCpf(texto) {
  const digitos = somenteDigitos(texto).slice(0, 11);
  return digitos
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function traduzirErroFirebase(erro) {
  const codigo = erro.code || "";
  if (
    codigo.includes("invalid-credential") ||
    codigo.includes("wrong-password") ||
    codigo.includes("user-not-found")
  ) {
    return "E-mail/CPF ou senha incorretos.";
  }
  if (codigo.includes("too-many-requests")) {
    return "Muitas tentativas. Aguarde um momento e tente novamente.";
  }
  return erro.message || "Não foi possível concluir a operação.";
}
