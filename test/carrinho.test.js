import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { Carrinho } from '../src/carrinho.js'

test('inicia vazio', () => {
  assert.deepEqual(new Carrinho().resumo(), { itens: [], distintos: 0, unidades: 0, total: 0 })
})

test('agrupa produtos e soma em centavos', () => {
  const c = new Carrinho()
  c.adicionar(1)
  c.adicionar(1)
  c.adicionar(3)
  const r = c.resumo()
  assert.equal(r.distintos, 2)
  assert.equal(r.unidades, 3)
  assert.equal(r.itens[0].subtotal, 7980)
  assert.equal(r.total, 9579)
})

test('altera a quantidade e remove a linha inteira', () => {
  const c = new Carrinho()
  c.adicionar(3, 5)
  c.alterar(3, 2)
  assert.equal(c.resumo().total, 3198)
  c.remover(3)
  assert.equal(c.resumo().unidades, 0)
})

test('rejeita códigos inexistentes e itens ausentes', () => {
  const c = new Carrinho()
  assert.throws(() => c.adicionar(99), /inválido/)
  assert.throws(() => c.alterar(1, 2), /fora/)
  assert.throws(() => c.remover(1), /fora/)
})

test('protege o carrinho contra quantidades inválidas', () => {
  const c = new Carrinho()
  c.adicionar(1)
  for (const n of [0, -1, 1.5, NaN, '3']) {
    assert.throws(() => c.alterar(1, n), /inteira/)
    assert.throws(() => c.adicionar(1, n), /inteira/)
  }
  assert.equal(c.resumo().unidades, 1)
})

test('respeita o limite acumulado do estoque', () => {
  const c = new Carrinho()
  c.adicionar(2, 5)
  assert.throws(() => c.adicionar(2), /Estoque/)
  assert.throws(() => c.alterar(2, 6), /Estoque/)
  assert.equal(c.resumo().unidades, 5)
})

test('limpa todos os itens', () => {
  const c = new Carrinho()
  c.adicionar(3)
  c.adicionar(2)
  c.limpar()
  assert.deepEqual(c.resumo(), new Carrinho().resumo())
})

test('terminal aceita correções, cancelamento e confirmação', () => {
  const input = ['x',2,1,3,4,1,2,6,'n',7,'s',3,0,''].join('\r\n')
  const r = spawnSync(process.execPath, ['src/index.js'], { input, encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /Opção inválida/)
  assert.match(r.stdout, /Esvaziar o carrinho\?[\s\S]*79,80[\s\S]*Pedido simulado[\s\S]*carrinho está vazio/)
})

function simular(...respostas) {
  const r = spawnSync(process.execPath, ['src/index.js'], {
    input: [...respostas, 0, ''].join('\n'), encoding: 'utf8'
  })
  assert.equal(r.status, 0, r.stderr)
  return r.stdout
}

test('Enter cancela a edição sem alterar o total', () => {
  const saida = simular(2, 1, 2, 4, 1, '', 3)
  assert.match(saida, /Operação cancelada[\s\S]*79,80/)
})

test('o catálogo recupera o saldo após a remoção', () => {
  const saida = simular(2, 2, 5, 1, 5, 2, 1)
  assert.match(saida, /Teclado mecânico.*Esgotado/)
  assert.match(saida.split('CATÁLOGO').at(-1), /Teclado mecânico.*149,90\s+5\n/)
})

test('o recibo mantém o valor da compra e o carrinho volta a zero', () => {
  const saida = simular(2, 1, 2, 7, 's', 3)
  assert.match(saida, /PEDIDO SIMULADO[\s\S]*79,80[\s\S]*carrinho está vazio[\s\S]*0,00/)
})
