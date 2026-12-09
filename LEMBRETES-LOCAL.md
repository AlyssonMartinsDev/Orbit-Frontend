# Lembretes v1 — validação local

Nenhum commit, push, deploy ou acesso ao Supabase foi feito nesta implementação.

## Abrir para testar

Frontend: http://127.0.0.1:5175/reminders
API demonstrativa: http://127.0.0.1:8030/docs

Contas fictícias exclusivamente locais:

- `admin@orbit.example`: administra os próprios lembretes e os da equipe.
- `usuario@orbit.example`: acessa somente os lembretes atribuídos a si.
- Senha de ambas: `OrbitLocal!2026`.

O banco SQLite e os arquivos ficam em `.local-reminders` no backend, ignorados pelo Git. O lançador fixa a conexão local, não usa o banco de produção e não executa migrations no Supabase. As contas de demonstração não são contas reais. O frontend usa a API local apenas no processo de desenvolvimento; nenhuma variável da Vercel foi alterada.

## Reiniciar o ambiente

PowerShell, primeira janela:

```powershell
cd "$env:USERPROFILE\Desktop\ORBIT\BACKEND\Orbit-Backend"
& .\.venv-deploy-check\Scripts\python.exe scripts/run_reminders_local.py
```

PowerShell, segunda janela:

```powershell
cd "$env:USERPROFILE\Desktop\ORBIT\FRONTEND\Orbit-Frontend"
$env:VITE_API_BASE_URL="http://127.0.0.1:8030"
npm.cmd run dev -- --host 127.0.0.1 --port 5175 --strictPort
```

Encerre cada processo com Ctrl+C quando terminar. Dados de demonstração persistem entre reinícios. Não rode o lançador na VPS. SQLite serve para a demonstração funcional, não para validar comportamento concorrente do PostgreSQL.

## Roteiro de validação

1. Abra Lembretes, clique Novo lembrete, informe título, descrição, data/horário e contato. O horário é o do dispositivo e é enviado com fuso para a API.
2. Teste também Vincular cliente cadastrado: nome/telefone vazios são preenchidos do cadastro. Contato avulso não exige criação de cliente.
3. Cadastre um lembrete com horário já vencido: o aviso amarelo aparece no topo. Ler a lista não o conclui.
4. Use Adiar e escolha um horário futuro; depois use Concluir. Consulte Concluídos ou Cancelados para ver registros encerrados.
5. Como administrador, atribua ao Usuário Demo. Em outra sessão, entre com essa conta e confira que o lembrete aparece. Usuários comuns não podem consultar nem atribuir a outros usuários.
6. Abrir WhatsApp só abre o contato; não envia mensagem automaticamente. Números brasileiros válidos habilitam o botão; outros meios de contato são mostrados como texto.
7. O aviso consulta a API ao entrar, a cada minuto com a aba visível e quando a janela volta ao foco. Não há e-mail, push do navegador nem aviso com o aplicativo fechado. Ao retornar, vencidos reaparecem.

Gestores/admins podem selecionar Toda a equipe. O contador superior sempre corresponde aos lembretes atribuídos à própria conta. Não há prioridade, recorrência ou exclusão definitiva nesta versão.

## Integração e branches

Trabalho local na develop de ambos os repositórios. A develop do frontend divergia da main: a mudança já existente de seleção de tamanho das fotos foi reaplicada localmente preservando a correção de numeração da develop. Não foi criado merge/commit nem feito push.

A migration de lembretes é aditiva. A develop já tinha duas pontas (PDFs e numeração de documentos); uma migration de merge reconcilia ambas antes da tabela reminders. Nenhuma migration histórica foi reescrita. Uma futura publicação exige conferir a revisão real, backup e validar a cadeia em PostgreSQL isolado; não use agora os comandos antigos de implantação para publicar esta v1.

## Testes

Backend: `python -m unittest discover -s tests -q` no ambiente de testes.
Frontend: `npm run build`, `npm run lint`, `npm test`.
Com o ambiente demonstrativo ligado:

```powershell
$env:PLAYWRIGHT_BROWSER_CHANNEL="msedge"
npx.cmd playwright test --config playwright.reminders.config.mjs
```

Testes simulados independentes da demonstração:

```powershell
npx.cmd playwright test tests/e2e/reminders.spec.mjs tests/e2e/pdf-download.spec.mjs
```

Os testes de integração criam registros fictícios na demonstração. Para testar visualmente comece com um novo título; testes antigos podem continuar no histórico.

## Resultado da validação desta versão

- Backend: 383 testes executados, 217 aprovados e 166 ignorados por dependências/condições do ambiente (incluindo PostgreSQL). Sem falhas.
- Frontend: build, lint e 32 testes unitários aprovados.
- Navegador: 2 testes contra API local real (ciclo completo e permissões), 2 simulados de avisos/repetição e 4 de regressão dos PDFs aprovados.
- Visualização móvel conferida sem transbordamento horizontal.
- PostgreSQL de homologação, migrations na cópia do banco real e publicação permanecem para etapa posterior. Nenhum dado real foi alterado.

## Prioridades e avisos flutuantes
- Simples: azul, 15 segundos. Atenção: amarelo, 30 segundos. Extrema importância: vermelho, permanece até fechar no X.
- Um card no canto superior direito, com setas anterior/próximo e contador. Com foco no card, as setas do teclado também navegam.
- A barra mostra o tempo restante. O tempo pausa nos avisos ocultos, ao passar o mouse ou manter foco no card, com a aba oculta ou um diálogo aberto.
- Fechar/expirar um aviso não conclui o lembrete. Ele continua na lista. Avisos fechados não reaparecem nas consultas periódicas da mesma montagem; recarregar a página ou alterar o lembrete permite nova exibição.
- Prioridade persistida no backend. Nova revisão Alembic: a1e48b9d20c7, após e7a912bc640f. Lembretes existentes recebem nível simples.
- Ambiente de demonstração local atualizado; nenhuma migration aplicada ao Supabase ou à VPS. Validar PostgreSQL antes de implantação.
