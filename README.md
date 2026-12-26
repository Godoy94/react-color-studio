# Color Studio

Estúdio **gerador de paletas de cores e harmonias** desenvolvido em **React 19.3.1** e **TypeScript**, consumindo a **The Color API** pública — sem necessidade de chave de API ou credenciais.

![Captura de tela do Color Studio](docs/screenshot.png)

## Funcionalidades

- **Harmonias de cores**: análoga, complementar, tríade, monocromática, tétrade e análoga complementar, a partir de uma cor base.
- **Cor base** escolhida pelo seletor de cores ou digitando o código HEX (aceita formato curto, como `#F0A`), com validação e botão de **paleta aleatória**.
- **Quantidade de cores** ajustável de 3 a 10.
- **Cards de cores** com nome, HEX (copiável), RGB, HSL e **contraste WCAG** contra branco e preto, com nível AAA / AA / AA grande / Reprovado.
- **Verificador de contraste WCAG** entre quaisquer duas cores (da paleta, branco, preto ou personalizadas), com prévia do texto.
- **Exportação** em **CSS** (variáveis), **Tailwind** (configuração de tema) e **SCSS**, com cópia e download do arquivo.
- **Paletas salvas** no `localStorage`, com prévia em faixa de cores, carregamento e remoção.
- **Estados completos**: carregamento com skeletons, erro com botão de nova tentativa e estado vazio.

## API Pública Consumida

- **The Color API (sem chave)**:
  - Harmonias: `https://www.thecolorapi.com/scheme?hex={hex}&mode={harmonia}&count={n}`
  - Identificação da cor: `https://www.thecolorapi.com/id?hex={hex}`

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **ESLint 10** + **typescript-eslint**
- **Vitest 5** + **Testing Library** + **jsdom** (31 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # PaletteView, ContrastChecker, ExportPanel, SavedPalettes e estados
├── hooks/           # usePalette, useCopy e useLocalStorage
├── services/        # Cliente HTTP da The Color API
├── types/           # Tipagens de cores, paletas e formatos de exportação
├── utils/           # HEX/RGB, contraste WCAG, exportação e validação
├── test/            # Setup do Vitest e fixtures
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados fornecidos pela [The Color API](https://www.thecolorapi.com/docs).
