# Exportação de PDFs com fotos

Atualização local de 07/12/2026.

Na OS, escolha **Incluir fotos no PDF**. Pelo menu rápido, use **Exportar PDF → Exportar PDF com fotos**.

- **Fotos pequenas**: padrão, até quatro fotos por página.
- **Uma foto por página**: foto grande e proporcional, sem cortes, dentro da área útil da folha. Imagens pequenas não ganham detalhes ao ampliar.
- Selecione as fotos e clique em **Gerar PDF com fotos**. A opção simples continua sem fotos.

A interface envia `photo_layout=compact` ou `photo_layout=full_page` e os `photo_ids` selecionados ao backend. PDFs anexados não entram na seleção de fotos. O formato pode ser alterado a cada exportação.

## Publicação

1. Atualize primeiro o backend com o pacote `Orbit-VPS-20261204-212004-76074d40`, seguindo `APLICAR-ATUALIZACAO-PDFS.md` da pasta `Orbit - Pronto para VPS`. Inclui migration aditiva, backup e instalação. Não basta publicar só o frontend: uma API antiga pode ignorar o parâmetro novo.
2. Revise e publique as alterações deste repositório no GitHub e faça o deploy na Vercel, mantendo `VITE_API_BASE_URL=https://api.orbitagv.com.br`.
3. Teste uma OS nos dois formatos e confira o PDF baixado.

Esta alteração local não executou deploy, commit ou push. A tela de histórico dos PDFs não foi adicionada; o backend disponibiliza o histórico por API autenticada.

## Verificação local

- `npm ci --no-audit --no-fund`
- `npm run build`
- `npm run lint`
- `npm test`: 32 testes aprovados.
- PowerShell: `$env:PLAYWRIGHT_BROWSER_CHANNEL='msedge'; npx playwright test tests/e2e/pdf-download.spec.mjs`: 4 testes aprovados, com API simulada.

Os testes de navegador cobrem ambos os formatos e caminhos de exportação em viewport móvel, seleção, ausência de seleção, exclusão de anexos PDF, falha e nova tentativa, resposta inválida e troca de sessão. Não substituem a conferência após publicar a API real.
