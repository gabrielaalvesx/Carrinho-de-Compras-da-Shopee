<div align="center">

# Shop CLI

**Carrinho de compras em Node.js inspirado na Shopee**

Do catálogo ao recibo, uma experiência de compra interativa no terminal.

![Node.js 20 ou superior](https://img.shields.io/badge/Node.js-20%2B-287D46?style=flat-square&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-24292f?style=flat-square&logo=javascript)
![Versão 1.1.0](https://img.shields.io/badge/versão-1.1.0-e64a19?style=flat-square)
[![11 testes](https://img.shields.io/badge/node%3Atest-11%20testes-2563eb?style=flat-square)](test/carrinho.test.js)

[Executar](#como-executar) · [Arquitetura](#arquitetura) · [Testes](#testes) · [Autora](#autora)

<a href="docs/shop-cli.mp4"><img src="docs/shop-cli.gif" width="820" alt="Compra no terminal com dois mouses, um teclado e três fones Bluetooth. O estoque diminui a cada adição e o recibo mostra R$ 469,40."></a>

**[Ver a demonstração em MP4](docs/shop-cli.mp4)** · 38 segundos · Velocidade original

</div>

## O que acontece na demonstração

O catálogo começa com 12 mouses disponíveis. Quando dois entram no carrinho, o saldo passa para 10. Após adicionar um teclado e três fones, o recibo mostra **3 produtos diferentes, 6 unidades e R$ 469,40**.

| Produto | Quantidade | Preço unitário | Subtotal |
| :--- | ---: | ---: | ---: |
| Mouse sem fio | 2 | R$ 39,90 | R$ 79,80 |
| Teclado mecânico | 1 | R$ 149,90 | R$ 149,90 |
| Fone Bluetooth | 3 | R$ 79,90 | R$ 239,70 |
| **Total** | **6** | | **R$ 469,40** |

## Como executar

Com **Node.js 20 ou superior** instalado, abra o terminal na pasta que contém `package.json` e execute o comando abaixo. O projeto usa apenas módulos nativos e funciona offline.

```sh
npm start
```

No Windows PowerShell, use `npm.cmd start`. Para executar diretamente com o Node.js, use `node src/index.js`.

<details>
<summary><strong>Reproduzir a compra do vídeo no teclado</strong></summary>

Pressione Enter após cada valor.

| Ação | Sequência | Total acumulado |
| --- | --- | ---: |
| Adicionar dois mouses | `2` → `1` → `2` | R$ 79,80 |
| Adicionar um teclado | `2` → `2` → `1` | R$ 229,70 |
| Adicionar três fones | `2` → `4` → `3` | R$ 469,40 |
| Conferir o carrinho | `3` | R$ 469,40 |
| Confirmar e gerar o recibo | `7` → `s` | R$ 469,40 |

A opção `1` volta ao catálogo. Use `4` para definir uma nova quantidade, `5` para remover um produto, `6` para esvaziar o carrinho e `0` para sair. Ao informar um código ou uma quantidade, pressione Enter em branco para cancelar.

</details>

## Arquitetura

A classe `Carrinho` concentra as regras de compra. O terminal coleta as entradas e exibe os resultados. Essa separação permite testar os cálculos e as validações sem abrir uma sessão interativa.

| Módulo | Responsabilidade |
| --- | --- |
| [Carrinho](src/carrinho.js) | Gerencia quantidades, valida o estoque e calcula subtotais e total. |
| [Catálogo](src/catalogo.js) | Define códigos, nomes, preços em centavos e estoque inicial. |
| [Terminal](src/index.js) | Lê comandos com `node:readline`, controla a navegação e confirma ações. |
| [Painel](src/painel.js) | Formata valores em reais, destaca mensagens e adapta o menu à largura da janela. |

### Decisões de implementação

- **Precisão monetária.** O backend soma centavos inteiros. O painel usa `Intl.NumberFormat` para exibir os valores em reais.
- **Uma linha por produto.** Um `Map` privado associa o código à quantidade. Adicionar o mesmo produto soma unidades, enquanto editar substitui a quantidade.
- **Estoque por sessão.** A validação considera as unidades que já estão no carrinho. Se o pedido ultrapassar o limite, o carrinho permanece intacto.
- **Recibo após a confirmação.** O sistema guarda o resumo da compra antes de limpar o carrinho. Assim, o total continua visível no recibo.

## Testes

A suíte inclui **11 testes** com `node:test` e `node:assert/strict`. Para executá-los, use o comando abaixo ou `npm.cmd test` no PowerShell.

```sh
npm test
```

Os sete testes unitários verificam as regras do carrinho. Os quatro testes de integração executam o programa em um processo separado e simulam entradas do teclado para verificar cancelamento, recuperação de estoque e emissão do recibo.

[Consultar os casos de teste](test/carrinho.test.js)

## Autora

**[Gabriela · @gabrielaalvesx](https://github.com/gabrielaalvesx)**  
Estudante de Análise e Desenvolvimento de Sistemas e Engenharia de Software.

---

Projeto educacional independente, sem vínculo com a Shopee. Os dados ficam em memória durante a sessão. A simulação não realiza cobranças nem envia pedidos reais.
