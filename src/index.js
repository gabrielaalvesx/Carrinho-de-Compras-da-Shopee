import { createInterface } from 'node:readline'
import { stdin, stdout } from 'node:process'
import { Carrinho } from './carrinho.js'
import { catalogo } from './catalogo.js'
import { painel, pergunta } from './painel.js'

const carrinho = new Carrinho()
const terminal = createInterface({ input: stdin, output: stdout, crlfDelay: Infinity })
const linhas = terminal[Symbol.asyncIterator]()
const fim = Symbol('fim')
const voltar = Symbol('voltar')
let tela = 'catalogo'
let recibo
let mensagem = ''
let erro = false

async function ler(texto) {
  stdout.write(pergunta(texto))
  const { value, done } = await linhas.next()
  if (done) throw fim
  return value.trim()
}

async function numero(texto) {
  const entrada = await ler(texto + ' (Enter volta):')
  if (!entrada) throw voltar
  if (!/^\d+$/.test(entrada)) throw new Error('Digite apenas números inteiros.')
  return Number(entrada)
}

async function executar(opcao) {
  if (!/^[1-7]$/.test(opcao)) throw new Error('Opção inválida. Escolha de 0 a 7.')
  const destino = ['1', '2'].includes(opcao) ? 'catalogo' : 'carrinho'
  const mudou = tela !== destino
  tela = destino
  if (['1', '3'].includes(opcao)) return
  const resumo = carrinho.resumo()
  if (tela === 'carrinho' && !resumo.distintos) return
  if (mudou) painel(tela, resumo)

  if (opcao === '6' || opcao === '7') {
    const compra = opcao === '7'
    const acao = compra ? 'Finalizar a compra simulada' : 'Esvaziar o carrinho'
    if ((await ler(acao + '? [s/N]')).toLowerCase() !== 's') throw voltar
    carrinho.limpar()
    if (compra) {
      recibo = resumo
      tela = 'recibo'
      mensagem = 'Pedido simulado com sucesso. Nenhuma cobrança realizada.'
    } else mensagem = 'Carrinho esvaziado.'
    return
  }

  const id = await numero('Código do produto')
  const produto = (opcao === '2' ? catalogo : resumo.itens).find(p => p.id === id)
  if (!produto) throw new Error('Escolha um código da lista exibida.')
  if (opcao === '2') {
    const quantidade = await numero(produto.nome + ' · Quantidade a adicionar')
    carrinho.adicionar(id, quantidade)
    mensagem = produto.nome + ' adicionado ao carrinho.'
  } else if (opcao === '4') {
    const quantidade = await numero(produto.nome + ' · Nova quantidade total')
    carrinho.alterar(id, quantidade)
    mensagem = 'Quantidade atualizada.'
  } else {
    carrinho.remover(id)
    mensagem = produto.nome + ' removido do carrinho.'
  }
  tela = 'carrinho'
}

try {
  while (true) {
    painel(tela, tela === 'recibo' ? recibo : carrinho.resumo(), mensagem, erro)
    const opcao = await ler('Escolha uma opção:')
    if (opcao === '0') break
    mensagem = ''
    erro = false
    try {
      await executar(opcao)
    } catch (e) {
      if (e === fim) break
      if (e !== voltar && !(e instanceof Error)) throw e
      erro = e !== voltar
      mensagem = erro ? e.message : 'Operação cancelada. Carrinho preservado.'
    }
  }
} catch (e) {
  if (e !== fim) throw e
} finally {
  terminal.close()
  console.log('\n  Sessão encerrada.')
}
