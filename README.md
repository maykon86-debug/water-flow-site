# Waterflow — site oficial

Landing page da Waterflow, feita em React, Vite e GSAP. O site apresenta a ducha portátil por pressão manual, os cenários de uso e as capacidades de 6, 8 e 11 litros. O contato comercial abre uma conversa pré-preenchida no WhatsApp; nenhuma mensagem é enviada automaticamente.

## Desenvolvimento local

Requisitos: Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
```

O Vite exibe o endereço local no terminal. Para gerar a versão de produção localmente, execute `npm run build`; o resultado fica em `dist/`.

## Publicação

Cada push para `main` executa `.github/workflows/pages.yml`, gera o site e publica o artefato no GitHub Pages. O Vite configura o caminho `/water-flow-site/` na publicação e `/` no desenvolvimento local.

Endereço esperado: https://maykon86-debug.github.io/water-flow-site/

Em **Settings → Pages**, a origem precisa estar definida como **GitHub Actions**. O repositório permanece privado; o site publicado pelo Pages é público, conforme as regras do plano GitHub da conta.

## Estrutura

- `src/`: componentes React, conteúdo, estilos e animações.
- `public/`: logo, imagens de produção e favicon.
- `.github/workflows/pages.yml`: build e deploy automáticos para GitHub Pages.
