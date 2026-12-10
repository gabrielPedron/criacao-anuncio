# Kit do anúncio — [produto]

Usado no **modo sem API** ([manual/03](../manual/03-MODO-SEM-API.md)). O agente copia este modelo
para `produtos/<slug>/kit-anuncio.md` e preenche **na ordem em que o formulário do Mercado Livre
pede**, para o operador copiar e colar. Campo sem dado fica `PENDENTE`, nunca estimado. O operador
só aprova depois de ler tudo.

## 1. Categoria
- **Nome (como aparece no ML):** [categoria]
- **Caminho no formulário:** [Vender → Criar anúncio → ...]
- **Tipo de anúncio:** [Clássico / Premium — escolha do operador]

## 2. Título
- **Escolhido:** [título, até 60 caracteres] ([N] caracteres)
- **Outras opções consideradas:** [opção 2 — ângulo de busca] · [opção 3 — ângulo de busca]
- **Busca que ele cobre:** [as 3 semânticas confirmadas]

## 3. Fotos (nesta ordem)
| # | Arquivo | O que mostra | Aprovada |
|---|---|---|---|
| 1 | imagens/01.png | capa, sem texto, selo ou logo | [sim/não] |
| 2 | imagens/02.png | diferencial | [sim/não] |
| 3 | imagens/03.png | principais dúvidas | [sim/não] |
| 4 | imagens/04.png | benefícios | [sim/não] |
| 5 | imagens/05.png | prova social (só se houver prova real) | [sim/não/não se aplica] |

## 4. Ficha técnica (campo do formulário → valor)
| Campo | Valor | Origem |
|---|---|---|
| Marca | [valor] | [operador / etiqueta / fabricante] |
| Modelo | [valor; só no anúncio orgânico pode levar palavra-chave] | |
| [campo] | [valor] | |
| Código de barras (GTIN) | [número, ou motivo de não ter] | operador |

## 5. Descrição (texto corrido, sem emoji, sem lista, sem método de envio)
```
[descrição para colar]
```

**Dúvidas dos compradores que ela responde:**
- [dúvida] → [trecho da descrição que responde]

## 6. Venda (sempre do operador)
| Dado | Valor |
|---|---|
| Preço | PENDENTE |
| Estoque | PENDENTE |
| Garantia (tipo e prazo) | PENDENTE |
| Embalagem: altura × largura × comprimento (cm) | PENDENTE |
| Peso bruto da embalagem (kg) | PENDENTE |

## 7. Conferência antes de publicar
- [ ] Título, preço, estoque e tipo conferidos contra a tela final do formulário
- [ ] Fotos na ordem certa e iguais ao produto real
- [ ] Nenhum PENDENTE restante
- [ ] Descrição sem promessa que o produto não comprova
- [ ] Operador disse "aprovado" na conversa
