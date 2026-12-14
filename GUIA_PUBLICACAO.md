# Guia de Publicação Passo a Passo (100% Gratuito)

Este guia explica, de forma simples e sem pressupor conhecimentos técnicos, como colocar o website **Bússola Literária** online com um endereço público gratuito para partilhares com os participantes da atividade académica.

---

## Resumo dos serviços gratuitos utilizados

Não precisas de introduzir cartão de crédito nem pagar domínios ou servidores:

| Serviço | Para que serve | Plano gratuito e limites reais |
| :--- | :--- | :--- |
| **Google AI Studio (Gemini API)** | Gera a explicação literária personalizada com IA. | **Gratuito sem cartão de crédito.** Limites típicos de ~5 a 15 pedidos por minuto e algumas centenas por dia nos modelos Flash gratuitos. *(Nota: no plano gratuito, a Google pode rever textos enviados para melhorar os modelos — por isso este questionário não pede nomes, emails nem dados pessoais.)* |
| **GitHub** | Guarda o código do projeto de forma segura na nuvem. | **Gratuito (Free)** para repositórios públicos ou privados, sem cartão de crédito. |
| **Vercel** | Aloja o website e o backend seguro (`api/analyze.ts`) e cria o link público (`*.vercel.app`). | **Plano Hobby (Gratuito)** para projetos académicos/não comerciais, sem cartão de crédito. Inclui até **1 milhão de invocações de funções/mês** e **100 GB de tráfego/mês**. |

---

## Passo 1 — Obter a chave gratuita da Google Gemini API

1. Acede a [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) no navegador.
2. Inicia sessão com uma conta Google pessoal.
3. Clica em **Create API key** (Criar chave de API).
4. Se pedir para escolher ou criar um projeto, seleciona **Create API key in new project**.
5. Copia a chave gerada (começa normalmente por `AIza...`) e guarda-a num local seguro.
   - **Atenção:** nunca partilhes esta chave publicamente nem a envies para o GitHub.

---

## Passo 2 — Criar um repositório gratuito no GitHub

1. Cria uma conta gratuita em [https://github.com](https://github.com) (ou inicia sessão se já tiveres conta).
2. No canto superior direito, clica no ícone **`+`** e escolhe **New repository**.
3. Dá um nome simples ao repositório, por exemplo: `bussola-literaria`.
4. Podes deixá-lo como **Public** ou **Private** (ambos funcionam gratuitamente com a Vercel).
5. **Não** marques "Add a README file" nem ".gitignore", pois este projeto já os tem.
6. Clica em **Create repository**.
7. Na página que aparece, copia o endereço do repositório (ex.: `https://github.com/O-TEU-UTILIZADOR/bussola-literaria.git`).
8. Abre o terminal dentro da pasta deste projeto e executa apenas estes dois comandos (substituindo pelo teu endereço):
   ```bash
   git remote add origin https://github.com/O-TEU-UTILIZADOR/bussola-literaria.git
   git push -u origin main
   ```
   *(Se o GitHub pedir autenticação no terminal, podes usar o GitHub CLI ou um Personal Access Token; se preferires sem terminal, também podes enviar os ficheiros pela interface web do GitHub, exceto a pasta `node_modules` e ficheiros `.env`.)*

---

## Passo 3 — Publicar gratuitamente na Vercel e ligar a IA

1. Acede a [https://vercel.com/signup](https://vercel.com/signup) e escolhe **Hobby** (uso pessoal/académico gratuito — **não** escolhas Pro).
2. Inicia sessão clicando em **Continue with GitHub**.
3. No painel principal da Vercel, clica em **Add New...** → **Project**.
4. Seleciona o repositório `bussola-literaria` e clica em **Import**.
5. **Muito importante — Configurar a chave secreta antes de publicar:**
   - Expande a secção **Environment Variables**.
   - Em **Name** (Nome), escreve exatamente:
     ```text
     GEMINI_API_KEY
     ```
   - Em **Value** (Valor), cola a chave da Google AI Studio que copiaste no Passo 1.
   - Clica em **Add**.
6. Clica no botão **Deploy** e aguarda cerca de 1 minuto.
7. Quando terminar, a Vercel mostra o link público gratuito do teu website (algo como `https://bussola-literaria.vercel.app`).

---

## Passo 4 — Confirmar que tudo está a funcionar no link público

1. **Testar o servidor e a ligação à Gemini:**
   - Abre no navegador: `https://O-TEU-LINK.vercel.app/api/health`
   - Deve mostrar:
     ```json
     {"ok":true,"aiConfigured":true}
     ```
   - Se `aiConfigured` aparecer como `false`, volta à Vercel → **Settings** → **Environment Variables**, confirma que o nome é `GEMINI_API_KEY` e faz um **Redeploy** em **Deployments**.
2. **Testar um preenchimento completo no telemóvel:**
   - Abre o link público no telemóvel, responde às perguntas até ao fim e verifica que o resultado aparece rapidamente e sem aviso de modo local.

---

## Resolução de problemas comuns

- **Aparece um aviso amarelo "Modo de análise local ativo" no resultado:**
  - Causa 1: A variável `GEMINI_API_KEY` ainda não foi adicionada na Vercel (ou foi escrita com outro nome).
  - Causa 2: Muitos participantes responderam ao mesmo tempo e atingiram o limite momentâneo de pedidos por minuto do plano gratuito da Google — nesse caso, basta aguardar alguns segundos e clicar em **Tentar novamente com IA**, sabendo que ninguém fica bloqueado porque o sistema local garante sempre uma recomendação coerente.
- **Preciso de alterar algo no texto ou no design mais tarde:**
  - Sempre que fizeres alterações e as enviares para o GitHub (`git push`), a Vercel atualiza automaticamente o website público em cerca de 1 minuto.
