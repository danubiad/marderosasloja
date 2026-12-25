import { buscarProduto, precoDoTamanho, valorDaGrade, type Produto } from "@/data/produtos";
import { acrescimoJT, buscarCupom, formasEntrega, formasEntregaRevendedora, freteJTPorUF } from "@/lib/config";
import { aplicarPreco, type Disponibilidade } from "@/lib/disponibilidade";
import { formatarPreco } from "@/lib/format";
import { precoComMargem } from "@/lib/margem";

/** Quantidades de um produto, indexadas por chave "cor|tamanho". */
export type Grade = Record<string, number>;

/** Carrinho: produtoId -> grade de quantidades. */
export type Itens = Record<string, Grade>;

export function chaveGrade(cor: string, tamanho: string) {
  return `${cor}|${tamanho}`;
}

/** Legendas da grade; com preço diferente por tamanho, o preço vai embaixo de cada tamanho. */
export function legendasDaGrade(p: Pick<Produto, "tamanhos" | "legendaTamanhos" | "preco" | "precosTamanho">) {
  if (!p.precosTamanho) return p.legendaTamanhos;
  return Object.fromEntries(
    p.tamanhos.map((t) => [t, [p.legendaTamanhos?.[t], formatarPreco(precoDoTamanho(p, t))].filter(Boolean).join(" · ")]),
  );
}

export function totalPecas(grade: Grade) {
  return Object.values(grade).reduce((acc, q) => acc + q, 0);
}

export type LinhaResumo = {
  produto: Produto;
  grade: Grade;
  pecas: number;
  /** Preço cobrado da cliente (com margem no catálogo da revendedora) */
  preco: number;
  precoAtacado: number;
  /** Preço cobrado em cada tamanho, quando o produto tem preço diferente por tamanho */
  precosTamanho?: Record<string, number>;
  precosAtacadoTamanho?: Record<string, number>;
  subtotal: number;
  subtotalAtacado: number;
};

export type OpcoesResumo = {
  codigoCupom?: string;
  entregaId?: string;
  /** Estado (UF) do endereço: dá o valor da JT Express */
  uf?: string;
  /** Catálogo de revendedora: aplica a margem, sem cupom e com entrega combinada */
  revendedora?: { margem: number };
  /** Aba Produtos do painel: usa o preço editado lá */
  disponibilidade?: Disponibilidade;
};

/** Formas de entrega com o valor certo. A JT Express só aparece com um estado válido no endereço. */
export function entregasDisponiveis(revendedora?: boolean, uf?: string) {
  if (revendedora) return formasEntregaRevendedora;
  const custo = freteJTPorUF[(uf || "").trim().toUpperCase()];
  return formasEntrega.flatMap((f) => {
    if (!f.porEstado) return [f];
    if (custo === undefined) return [];
    return [{ ...f, valor: Math.round((custo + acrescimoJT) * 100) / 100, descricao: [`Frete para ${(uf || "").toUpperCase()}.`, ...f.descricao.slice(1)] }];
  });
}

export function calcularResumo(itens: Itens, opcoes: OpcoesResumo = {}) {
  const margem = opcoes.revendedora?.margem ?? 0;
  const linhas: LinhaResumo[] = [];
  for (const [id, grade] of Object.entries(itens)) {
    const cadastro = buscarProduto(id);
    const produto = cadastro && aplicarPreco(cadastro, opcoes.disponibilidade?.[id]);
    // Produtos sem preço definido ainda não podem ser pedidos
    if (!produto || produto.preco <= 0) continue;
    // Ignora combinações que não existem mais no cadastro
    const gradeValida: Grade = {};
    for (const cor of produto.cores) {
      for (const tam of produto.tamanhos) {
        const q = Math.floor(grade[chaveGrade(cor.nome, tam)] ?? 0);
        if (q > 0) gradeValida[chaveGrade(cor.nome, tam)] = q;
      }
    }
    const pecas = totalPecas(gradeValida);
    const preco = precoComMargem(produto.preco, margem);
    const precosAtacadoTamanho = produto.precosTamanho
      ? Object.fromEntries(produto.tamanhos.map((t) => [t, precoDoTamanho(produto, t)]))
      : undefined;
    const precosTamanho = precosAtacadoTamanho
      ? Object.fromEntries(Object.entries(precosAtacadoTamanho).map(([t, v]) => [t, precoComMargem(v, margem)]))
      : undefined;
    if (pecas > 0)
      linhas.push({
        produto,
        grade: gradeValida,
        pecas,
        preco,
        precoAtacado: produto.preco,
        precosTamanho,
        precosAtacadoTamanho,
        subtotal: valorDaGrade({ preco, precosTamanho }, gradeValida),
        subtotalAtacado: valorDaGrade(produto, gradeValida),
      });
  }

  const pecas = linhas.reduce((acc, l) => acc + l.pecas, 0);
  const subtotal = linhas.reduce((acc, l) => acc + l.subtotal, 0);
  const totalAtacado = linhas.reduce((acc, l) => acc + l.subtotalAtacado, 0);
  const cupom = opcoes.codigoCupom && !opcoes.revendedora ? buscarCupom(opcoes.codigoCupom) : undefined;
  const desconto = cupom ? Math.round(subtotal * cupom.percentual) / 100 : 0;
  const entrega = entregasDisponiveis(Boolean(opcoes.revendedora), opcoes.uf).find((f) => f.id === opcoes.entregaId);
  const frete = entrega?.valor ?? 0;

  return {
    linhas,
    pecas,
    subtotal,
    totalAtacado,
    cupom,
    desconto,
    entrega,
    frete,
    total: subtotal - desconto + frete,
  };
}

/** Junta dois carrinhos sem perder nada: em cada produto/cor/tamanho fica a maior quantidade. */
export function juntarItens(a: Itens, b: Itens): Itens {
  const junto: Itens = {};
  for (const fonte of [a, b]) {
    for (const [produtoId, grade] of Object.entries(fonte ?? {})) {
      if (!grade || typeof grade !== "object") continue;
      const destino = (junto[produtoId] ??= {});
      for (const [variacao, q] of Object.entries(grade)) {
        const n = Number(q);
        if (Number.isFinite(n) && n > 0) destino[variacao] = Math.max(destino[variacao] ?? 0, n);
      }
      if (Object.keys(destino).length === 0) delete junto[produtoId];
    }
  }
  return junto;
}
