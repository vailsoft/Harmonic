# Harmonic

Ferramenta de teoria musical para explorar campos harmônicos de forma visual, em português.

## Como usar

Abra `index.html` em um navegador moderno. O projeto não precisa de instalação, dependências, servidor ou conexão com a internet. O endereço original `index.htm` continua funcionando e redireciona para a página principal.

1. Selecione a tonalidade (incluindo grafias enarmônicas com sustenidos e bemóis).
2. Escolha a escala maior, menor natural ou menor harmônica.
3. Escolha tríades (3 notas) ou tétrades (4 notas).
4. Selecione um dos sete graus para visualizar sua qualidade e notas no piano.
5. Use **Copiar campo** para copiar os acordes e suas notas.

## Estrutura

- `index.html` — interface e estrutura semântica.
- `style.css` — layout responsivo e teclado visual.
- `harmony.js` — motor de escalas e acordes, independente do DOM.
- `script.js` — interações da interface.
- `tests/harmony.test.js` — testes de teoria musical.

## Testes

Com Node.js 18 ou superior:

```sh
node --test tests/harmony.test.js
```

Os testes verificam grafia diatônica, intervalos, graus e qualidades dos acordes nas 108 combinações de tonalidade, escala e formação.

## Publicação no GitHub Pages

No repositório, acesse **Settings → Pages**, escolha o deploy a partir de uma branch e selecione `main` e a pasta raiz (`/`). A página de entrada é `index.html`.
