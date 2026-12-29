// Configurações da loja. Edite aqui para mudar contato, pedido mínimo, entregas e cupons.

export const loja = {
  nome: "Mar de Rosas Lingerie",
  slogan: "Moda íntima com elegância e qualidade. Catálogo exclusivo para revendedoras.",
  // Somente números, com DDI 55 + DDD
  whatsapp: "5562995249197",
  whatsappExibicao: "(62) 99524-9197",
  vendedora: "Mar de Rosas",
  /** Endereço do site, usado nos links que as revendedoras divulgam */
  dominio: "lojamarderosas.com.br",
  // Rodapé do catálogo da loja
  cnpj: "12.529.165/0001-34",
  endereco: "Avenida Goiás, nº 73, Centro — Itaguari-GO, CEP 76650-000",
  pagamento: "Pix ou parcelamento em até 12x no cartão",
  postagem: "imediato, pois todos os produtos são pronta entrega",
};

/** Valor mínimo do pedido em reais (0 = sem mínimo). */
export const pedidoMinimo = 350;

/** Alternativa ao valor mínimo: quantidade mínima de peças (0 = não vale). */
export const pecasMinimas = 10;

/** O pedido pode ser fechado se atingir o valor mínimo OU a quantidade mínima de peças. */
export function atingiuMinimo(subtotal: number, pecas: number) {
  return subtotal >= pedidoMinimo || (pecasMinimas > 0 && pecas >= pecasMinimas);
}

export const textoPedidoMinimo = `Pedido mínimo R$ ${pedidoMinimo.toFixed(2).replace(".", ",")}${
  pecasMinimas > 0 ? ` ou ${pecasMinimas} peças variadas` : ""
}`;

/** Perfil da loja mostrado no topo do catálogo, no estilo de uma bio do Instagram. */
export const perfil = {
  usuario: "marderosasloja",
  nome: "Mar de Rosas Lingerie | Moda Íntima",
  foto: "/logo/perfil-rosa.webp",
  categoria: "Loja de roupas femininas",
  bio: ["Somos de Itaguari Goiás", "Lingerie no atacado desde 2010", "Enviamos pra todo Brasil e exterior"],
  instagram: "https://www.instagram.com/marderosasloja/",
  seguidores: "54,2 mil",
  desde: "2010",
  /** Números mostrados nos selos do cartão da loja */
  pedidos: 2404,
  visitas: 1170493,
};

/**
 * Banners do topo: foto (`capa`, 4:5) + produto para onde o banner leva. Com `video`, toca o vídeo (sem som) e a foto vira a capa.
 * Desde 01/12/2026 só fotos (pedido da dona; os vídeos de 13/11 saíram).
 */
export const banners: { capa: string; produto: string; alt: string; video?: string }[] = [
  { capa: "/banners/cropet-luna-vermelho.webp", produto: "cropet-luna", alt: "Cropet Luna vermelho" },
  { capa: "/banners/cropet-luna-verde-agua.webp", produto: "cropet-luna", alt: "Cropet Luna verde água" },
  { capa: "/banners/cropet-luna-branco.webp", produto: "cropet-luna", alt: "Cropet Luna branco" },
  { capa: "/banners/conjunto-ysla-rosa.webp", produto: "conjunto-ysla", alt: "Conjunto Ysla rosa" },
  { capa: "/banners/cropet-luna-preto.webp", produto: "cropet-luna", alt: "Cropet Luna preto" },
  { capa: "/banners/cropet-luna-marrom.webp", produto: "cropet-luna", alt: "Cropet Luna marrom" },
  { capa: "/banners/conjunto-ysla-preto.webp", produto: "conjunto-ysla", alt: "Conjunto Ysla preto" },
];

/** Grupo de clientes no WhatsApp: convite embaixo dos banners (só no catálogo da loja). */
export const grupoClientes = "https://chat.whatsapp.com/HjhpqOjSEZR8GWoYonFSea";

export type FormaEntrega = {
  id: string;
  titulo: string;
  descricao: string[];
  valor: number;
  /** O valor sai da tabela freteJTPorUF pelo estado do endereço (+ acréscimo) */
  porEstado?: boolean;
};

/** Custo médio do frete por estado (tabela da loja, 25/12/2026). A JT Express cobra este valor + acrescimoJT. */
export const freteJTPorUF: Record<string, number> = {
  AC: 55.34, AL: 34.13, AP: 54.4, AM: 54.71, BA: 28.11, CE: 28.33, DF: 19.84, ES: 31.13, GO: 21.91,
  MA: 22.76, MT: 28.85, MS: 28.34, MG: 26.0, PA: 49.88, PB: 48.62, PR: 30.95, PE: 34.17, PI: 22.89,
  RJ: 31.12, RN: 107.0, RS: 43.72, RO: 55.67, RR: 54.1, SC: 14.15, SP: 23.21, SE: 33.76, TO: 43.53,
};
export const acrescimoJT = 10;

export const formasEntrega: FormaEntrega[] = [
  {
    id: "excursao",
    titulo: "Excursão / Ônibus",
    descricao: [
      "Envie as informações da excursão para a vendedora: dia, data e horário.",
      "Caso a entrega não seja possível, uma nova taxa de motoboy será cobrada.",
    ],
    valor: 30,
  },
  {
    id: "correios",
    titulo: "A combinar pelos Correios ou Transportadora",
    descricao: ["Após separar o pedido, fazemos a cotação real do frete."],
    valor: 0,
  },
  {
    id: "jt",
    titulo: "Transportadora JT Express",
    descricao: ["Valor do frete para o estado do seu endereço."],
    valor: 0,
    porEstado: true,
  },
];

/** No catálogo da revendedora, a entrega é combinada direto com ela. */
export const formasEntregaRevendedora: FormaEntrega[] = [
  {
    id: "combinar",
    titulo: "Combinar entrega com a vendedora",
    descricao: ["A vendedora entra em contato para combinar a entrega e o pagamento."],
    valor: 0,
  },
];

export type Cupom ={ codigo: string; percentual: number };

export const cupons: Cupom[] = [{ codigo: "BEMVINDA10", percentual: 10 }];

export function buscarCupom(codigo: string): Cupom | undefined {
  const c = codigo.trim().toUpperCase();
  return cupons.find((cupom) => cupom.codigo === c);
}
