# FRISKY LIFE — MVP 0.2

Estrutura modular: HTML, CSS e JavaScript separados. Armazenamento local via IndexedDB.

## Arquivos
- `index.html`: estrutura da interface
- `css/styles.css`: estilos
- `js/db.js`: banco local e funções de armazenamento
- `js/app.js`: lógica e interface

## Abrir
Para melhor compatibilidade, publique no GitHub Pages ou rode um servidor local. Evite abrir o HTML diretamente por `file://`, pois o comportamento de armazenamento local pode variar entre navegadores.

**Os dados são guardados neste navegador e neste endereço (origem).** Faça backups em `Backup & Dados`.
## Migração do banco

Na versão 2 do IndexedDB foram adicionadas as stores deliveries e printingOrders. A migração é executada pelo onupgradeneeded, cria somente as novas stores e preserva as stores e os registros existentes.

Na versão 3 foi adicionada a store computerMaintenance para os serviços de manutenção de computadores. A migração cria somente essa store e preserva os dados existentes; os serviços permanecem independentes dos lançamentos financeiros.

Na versão 4 foi adicionada a store withdrawals para retiradas pessoais no Dashboard. A migração cria somente essa store e as retiradas afetam apenas o saldo retido, não os lucros das atividades nem os lançamentos financeiros.
