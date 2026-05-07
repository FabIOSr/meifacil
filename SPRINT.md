# 🚀 Plano de Sprint - MEI Fácil

Este documento rastreia a evolução do projeto, alinhando o desenvolvimento do **Dashboard (React)** com a **Automação (n8n/WhatsApp)**.

---

## 🟢 SPRINT 1: Inteligência e Categorização (Em Andamento)
**Objetivo:** Automatizar a classificação de lançamentos e melhorar a experiência visual.

### **Dashboard (Frontend)**
- [x] Criar biblioteca de ícones dinâmica (`iconMapper.ts`).
- [x] Implementar sugestão automática de categoria ao digitar no Modal.
- [x] Estados Vazios (Empty States) de Alto Impacto (Dashboard, Histórico, Análises).
- [x] Substituir setas genéricas por ícones dinâmicos no Histórico.
- [x] Ajustar lógica de "Novas Categorias": Permitir que categorias vindas do banco (via n8n) sejam renderizadas mesmo que não estejam na lista fixa.
- [x] Criar indicador visual de "Registro via WhatsApp" no card de detalhes.

### **Automação (n8n / IA)**
- [ ] Configurar Workflow de Classificação com `gpt-4o-mini`.
- [ ] Definir JSON de saída padrão: `{ tipo, valor, descricao, categoria, icone }`.
- [ ] Testar gravação no Supabase via n8n garantindo que o nome do ícone bata com o `iconMapper.ts`.

---

## 🟡 SPRINT 2: Análises PRO e Filtros
**Objetivo:** Entregar valor real para o plano pago.

- [x] Card de "Peso das Despesas" (% sobre faturamento).
- [x] Filtro de data personalizado (Calendário Início/Fim).
- [x] Trava visual (Blur/Lock) para usuários Free nessas funções.
- [ ] Exportação de Relatórios (PDF/CSV) - *Futuro*.

---

## 🟠 SPRINT 3: Onboarding e Retenção
**Objetivo:** Garantir que o usuário configure o WhatsApp corretamente.

- [x] Obrigar preenchimento de WhatsApp no Passo 1.
- [x] Trava de redirecionamento para usuários já configurados.
- [ ] Link direto para "Abrir WhatsApp" com mensagem pré-definida de "Oi".
- [ ] Tutorial rápido de "Como lançar sua primeira venda".

---

## 🔴 BACKLOG (Futuro)
- [ ] Integração de Pagamentos (Pagar.me) via n8n.
- [ ] Lembretes automáticos de DAS via Cron no n8n.
- [ ] Modo Noturno no Dashboard.
- [ ] Multi-empresas (Gerenciar mais de um CNPJ).

---

## 🛠️ Notas Técnicas para Integração
- **Tabela `transacoes`**: Deve suportar a coluna `origem` (dashboard/whatsapp) e `categoria` (texto livre).
- **Mapeamento de Ícones**: Os nomes enviados pela IA para a coluna `icone` (se criada) ou baseados na `categoria` devem seguir os nomes do Lucide (lowercase).
