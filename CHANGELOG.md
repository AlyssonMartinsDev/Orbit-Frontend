# Changelog

O produto segue a [política de versionamento](VERSIONAMENTO.md). Este arquivo registra lançamentos; os documentos ESTADO-* preservam notas históricas de implementação.

## Não lançado

- Lembretes v1 local: cadastro, cliente opcional, responsável, busca, filtros, edição, adiamento, conclusão/cancelamento e aviso periódico. Controles por usuário/empresa. Não publicado; veja LEMBRETES-LOCAL.md.

- Exportação de OS com escolha entre fotos pequenas (até quatro por página) e uma foto por página, nos detalhes e no menu rápido. Requer backend com suporte a photo_layout; veja EXPORTACAO-PDFS.md.

## 1.2.0-rc.1 — 2026-10-28

Candidata compatível com a API 1.2.0-rc.1. Publicação em develop; homologação externa e liberação para produção pendentes.

- Recuperação de senha por e-mail e apresentação dos bloqueios temporários de login.
- Paginação, busca de clientes no servidor e seletor compartilhado que preserva clientes fora da página atual.
- Configuração de três modelos de PDF e padrão do nome do arquivo; envio de foto de perfil e logo corrigido.
- Novos documentos sempre detalhados por itens, preservando descrições e valores únicos históricos.
- Correções de validação, concorrência de requisições, isolamento de sessões e responsividade.
- Suíte de homologação com frontend compilado, API e PostgreSQL reais, fluxos em 320/1440 px e bloqueio na quinta falha.

Publicar com a cadeia de migrations do backend aplicada. Os testes locais não substituem o aceite na hospedagem.

## 1.1.0 — 2026-10-22

Evolução compatível do marco 1.0.0; não há quebra de contrato que justifique 2.0.0.

### Funcionalidades

- Módulo de estoque com produtos, categorias, indicadores, pesquisa, filtros, paginação e histórico de movimentações.
- Integração de produtos cadastrados com orçamentos e OS, incluindo preços históricos, disponibilidade e referência às movimentações.
- Card compartilhado Produtos e Serviços com produtos cadastrados, produtos avulsos e serviços, edição na lista e totais exatos.
- Formulários e detalhes responsivos; preservação do modo de valor único e dos documentos anteriores.

### Validação e entrega

- Testes de criação, edição, persistência, conversão e estoque, incluindo telas em 320 e 1440 px.
- Publicar após a API 1.1.0 com as migrações aplicadas. O registro em develop não representa implantação em produção.

## 1.0.0 — 2026-10-19

Primeiro marco formal integrado com o backend 1.0.0. Fecha a etapa de atendimento, propostas, execução e acompanhamento de serviços.

### Funcionalidades consolidadas

- Clientes, organizações, perfil com foto, senha e gestão de usuários por permissão; painel restrito ao superadministrador para criar organizações e seus administradores.
- Orçamentos com validade, aprovação, histórico, PDF e conversão em OS sem duplicidade.
- OS com descrição livre ou itens, pagamentos totais/parciais, revisão de registros legados, prazos e acompanhamentos.
- Campos personalizados exclusivos de orçamento, exclusivos de OS ou compartilhados; obrigatoriedade independente e preenchimento na conversão.
- Endereço principal de clientes e organizações com seleção de UF/cidade, busca por CEP e edição manual.
- Fotos e anexos nas OS: seleção múltipla, câmera, colagem de capturas, fila, miniaturas, visualização e download autenticado.
- Exportação de PDF com seleção de fotos reduzidas; apresentação dos endereços e campos personalizados conforme o documento.

### Correções e consistência

- Isolamento de sessões, cancelamento de operações e descarte de respostas de contas anteriores.
- Edição da OS e de seus campos personalizados em uma única transação.
- Layouts responsivos, estados de carregamento, recuperação de falhas e validações dos formulários.
- Versão 1.0.0 alinhada no manifesto e lockfile, com changelog e política para próximos lançamentos.

### Entrega e continuidade

- Validar lint, testes unitários, build e as duas suítes de navegador antes de publicar a tag.
- A API deve ser atualizada e as migrações aplicadas antes deste frontend. Veja [implantação](VERSIONAMENTO.md).
- Este marco registra o código em `develop`; a promoção para produção é uma etapa própria.
- Evoluções possíveis: endereço histórico por documento, múltiplos endereços, categorias/legendas de fotos e armazenamento em nuvem. Não fazem parte deste fechamento.
