# Bússola Literária

Aplicação web desenvolvida para uma atividade académica no âmbito da **animação socioeducativa**, preservando integralmente as **15 perguntas** do questionário original do Google Forms e oferecendo uma recomendação literária personalizada através da **Google Gemini API** (com motor de pontuação determinístico de apoio e fallback local automático).

## Funcionalidades principais

- **Fidelidade ao questionário original**:
  - 15 perguntas na ordem exata do formulário original (P1–P12 obrigatórias, P13–P15 opcionais).
  - Validação imediata de campos obrigatórios, navegação livre para avançar/recuar sem perder respostas e indicador visual de progresso.
- **Design editorial e responsivo**:
  - Estética literária em português europeu (PT-PT), adaptada a telemóveis, tablets e computadores.
  - Ilustrações vetoriais próprias, cartões de resposta táteis e opção de copiar ou imprimir/guardar o resultado em PDF.
- **Análise híbrida + Inteligência Artificial (Google Gemini)**:
  - Combina um sistema transparente de pontuação por género literário (8 géneros canónicos) com a interpretação personalizada da Google Gemini API no backend (`api/analyze.ts`).
  - **Privacidade e segurança**: a chave `GEMINI_API_KEY` nunca é exposta no frontend; o questionário é anónimo e não armazena respostas permanentemente.
  - **Resiliência**: caso a API esteja sem chave configurada ou atinja temporariamente o limite gratuito, o servidor devolve automaticamente uma análise detalhada calculada localmente — o participante nunca fica preso num ecrã de carregamento.

## Executar localmente (opcional)

1. Instala as dependências:
   ```bash
   npm install
   ```
2. Cria um ficheiro `.env` na raiz a partir do exemplo:
   ```bash
   cp .env.example .env
   ```
   E preenche `GEMINI_API_KEY` com a tua chave gratuita do Google AI Studio.
3. Inicia o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Executa os testes e verificações:
   ```bash
   npm test
   npm run typecheck
   npm run build
   ```

## Publicação gratuita online

Consulta o guia passo-a-passo pensado para quem tem pouca experiência técnica em [GUIA_PUBLICACAO.md](./GUIA_PUBLICACAO.md).
