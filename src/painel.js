import { stdout } from 'node:process'
import { catalogo } from './catalogo.js'

const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const reais = valor => formato.format(valor / 100)
const cores = stdout.isTTY && !('NO_COLOR' in process.env) && process.env.TERM !== 'dumb'
const pintar = (codigo, texto) => cores ? `\x1b[${codigo}m${texto}\x1b[0m` : texto
const destaque = texto => pintar(stdout.getColorDepth?.() >= 8 ? '1;38;5;208' : '1;93', texto)
const titulo = texto => pintar('1', texto)
const sucesso = texto => pintar('92', texto)
const tecla = n => destaque('[' + n + ']')
const linha = texto => console.log('  ' + texto)
const opcoes = ['Sair', 'Catálogo', 'Adicionar', 'Meu carrinho', 'Alterar quantidade',
  'Remover produto', 'Esvaziar', 'Finalizar compra']

export function painel(tela, resumo, mensagem = '', erro = false) {
  if (stdout.isTTY && process.env.TERM !== 'dumb') console.clear()
  const largura = Math.max(28, Math.min(66, (stdout.columns || 80) - 4))
  const compacto = largura < 54
  const divisor = () => linha(pintar('36', '─'.repeat(largura)))
  function par(esquerda, direita, estilo = titulo) {
    const espacos = largura - esquerda.length - direita.length
    linha(esquerda + (espacos > 0 ? ' '.repeat(espacos) : '\n  ') + estilo(direita))
  }

  console.log()
  linha(destaque('  S H O P  /  CLI') + (compacto ? '' : '     Simulação inspirada na Shopee'))
  divisor()
  const { itens, distintos, unidades, total } = resumo
  if (tela === 'catalogo') {
    par('CATÁLOGO', catalogo.length + ' produtos', destaque)
    console.log()
    if (!compacto) par('Cód.  Produto', 'Preço    Disponível')
    for (const p of catalogo) {
      const noCarrinho = itens.find(item => item.id === p.id)?.quantidade ?? 0
      const saldo = p.estoque - noCarrinho
      const valor = reais(p.preco)
      const estoque = saldo ? String(saldo) : 'Esgotado'
      const nome = tecla(p.id) + '   ' + p.nome
      if (compacto) {
        linha(nome)
        par('    ' + valor, saldo ? saldo + ' disp.' : estoque)
      } else {
        linha(nome + ' '.repeat(Math.max(1, largura - 18 - p.nome.length - valor.length))
          + titulo(valor) + (saldo ? sucesso : destaque)(estoque.padStart(12)))
      }
    }
    console.log()
    par('No carrinho  ·  ' + unidades + (unidades === 1 ? ' unidade' : ' unidades'), reais(total), sucesso)
  } else {
    par(tela === 'recibo' ? 'PEDIDO SIMULADO' : 'MEU CARRINHO', unidades + (unidades === 1 ? ' unidade' : ' unidades'), destaque)
    if (!distintos) linha('Seu carrinho está vazio. Use 2 para adicionar.')
    for (const item of itens) {
      linha(tecla(item.id) + ' ' + titulo(item.nome))
      par('    ' + item.quantidade + ' × ' + reais(item.preco), reais(item.subtotal))
    }
    divisor()
    par('TOTAL  ·  ' + distintos + (distintos === 1 ? ' produto' : ' produtos'), reais(total), sucesso)
    if (tela === 'recibo') linha('Carrinho vazio para a próxima compra.')
  }
  if (mensagem) linha(erro ? pintar('91', '! ' + mensagem) : sucesso('✓ ' + mensagem))
  divisor()
  for (const n of [1, 3, 5, 7]) {
    const m = (n + 1) % 8
    const segunda = tecla(m) + ' ' + opcoes[m]
    if (compacto) {
      linha(tecla(n) + ' ' + opcoes[n])
      linha(segunda)
    } else {
      linha(tecla(n) + ' ' + opcoes[n].padEnd(Math.floor(largura / 2) - 4) + segunda)
    }
  }
  console.log()
}

export const pergunta = texto => destaque('  › ') + texto + ' '
