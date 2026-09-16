---
paths: "**/*.spec.ts"
---

# Testes

- Toda tela nova: spec que renderiza o título/estado vazio.
- Pipe `dinheiro`: string `"10.50"` → real pt-BR.
- Nomes em pt-BR: `it('mostra lista vazia quando a API devolve []')`.
- Não mockar a API para esconder cálculo local — o cálculo não deve existir.
- Não apagar teste para a suíte ficar verde.
- Não alterar teste só para esconder comportamento errado da implementação.
