import { catalogo } from './catalogo.js'

export class Carrinho {
  #quantidades = new Map()

  #produto(id) {
    const produto = catalogo.find(p => p.id === id)
    if (!produto) throw new Error('Código de produto inválido.')
    return produto
  }

  #exigirItem(id) {
    if (!this.#quantidades.has(id)) throw new Error('Produto fora do carrinho.')
  }

  #definir(id, quantidade, somar) {
    const produto = this.#produto(id)
    if (!Number.isSafeInteger(quantidade) || quantidade < 1) {
      throw new Error('Informe uma quantidade inteira positiva.')
    }
    const atual = this.#quantidades.get(id) ?? 0
    const nova = somar ? atual + quantidade : quantidade
    if (nova > produto.estoque) {
      throw new Error(`Estoque total de ${produto.nome}: ${produto.estoque}. No carrinho: ${atual}.`)
    }
    this.#quantidades.set(id, nova)
  }

  adicionar(id, quantidade = 1) {
    this.#definir(id, quantidade, true)
  }

  alterar(id, quantidade) {
    this.#exigirItem(id)
    this.#definir(id, quantidade, false)
  }

  remover(id) {
    this.#exigirItem(id)
    this.#quantidades.delete(id)
  }

  limpar() {
    this.#quantidades.clear()
  }

  resumo() {
    const itens = []
    let unidades = 0
    let total = 0
    for (const [id, quantidade] of this.#quantidades) {
      const produto = this.#produto(id)
      const subtotal = quantidade * produto.preco
      itens.push({ ...produto, quantidade, subtotal })
      unidades += quantidade
      total += subtotal
    }
    return { itens, distintos: itens.length, unidades, total }
  }
}
