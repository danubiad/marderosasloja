export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function somenteDigitos(valor: string) {
  return valor.replace(/\D/g, "");
}

export function formatarDocumento(valor: string) {
  const d = somenteDigitos(valor).slice(0, 14);
  if (d.length <= 11) {
    return d
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return d
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

// DDDs que existem no Brasil
const DDDS = new Set(
  "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" "),
);

/** Só os números do celular, sem o 55 do Brasil (o preenchimento automático do celular põe "+55" na frente). */
export function normalizarCelular(valor: string) {
  let d = somenteDigitos(valor);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  if (d.length > 11 && d.startsWith("0")) d = d.replace(/^0+/, "");
  return d.slice(0, 11);
}

/** Celular com WhatsApp: DDD que existe + 9 + 8 números (11 no total). */
export function celularValido(valor: string) {
  const d = normalizarCelular(valor);
  return d.length === 11 && DDDS.has(d.slice(0, 2)) && d[2] === "9";
}

export const AVISO_CELULAR = "Confira seu WhatsApp: DDD + número com o 9 na frente. Ex.: (62) 99999-9999";

export function formatarTelefone(valor: string) {
  const d = normalizarCelular(valor);

  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
  return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}

export function formatarCep(valor: string) {
  return somenteDigitos(valor).slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
}

function cpfValido(cpf: string) {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  for (const t of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(cpf[i]) * (t + 1 - i);
    const dv = ((soma * 10) % 11) % 10;
    if (dv !== Number(cpf[t])) return false;
  }
  return true;
}

function cnpjValido(cnpj: string) {
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;
  const calc = (base: string) => {
    const pesos = base.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const soma = base.split("").reduce((acc, n, i) => acc + Number(n) * pesos[i], 0);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const dv1 = calc(cnpj.slice(0, 12));
  const dv2 = calc(cnpj.slice(0, 12) + dv1);
  return cnpj.endsWith(`${dv1}${dv2}`);
}

export function documentoValido(valor: string) {
  const d = somenteDigitos(valor);
  return d.length === 11 ? cpfValido(d) : cnpjValido(d);
}

export function mascararDocumento(valor: string) {
  const d = somenteDigitos(valor);
  if (d.length === 11) return `${d.slice(0, 3)}.***.***-${d.slice(9)}`;
  return `${d.slice(0, 2)}.***.***/****-${d.slice(12)}`;
}
