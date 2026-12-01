/* ========================================================================== *
 * Dashboard e navegação
 * ========================================================================== */
function reportError(context, error) {
  console.error(context, error);
  toast(`${context}: ${error?.message || "erro inesperado"}`);
}
function nav(page) {
  document
    .querySelectorAll(".nav button")
    .forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.toggle("active", p.id === page));
  const names = {
    dashboard: "Visão geral",
    finance: "Financeiro",
    accounts: "Contas",
    habits: "Rotina & Hábitos",
    goals: "Metas",
    projects: "Projetos",
    deliveries: "Shopee Entregas",
    printing: "Impressão 3D",
    maintenance: "Manutenção de Computadores",
    settings: "Backup & Dados",
  };
  document.getElementById("pageTitle").textContent = names[page] || page;
  document.getElementById("eyebrow").textContent =
    page === "dashboard"
      ? "CENTRAL DE CONTROLE"
      : "FRISKY LIFE · " + names[page].toUpperCase();
  render().catch((e) => reportError("Não foi possível atualizar a tela", e));
}
document
  .querySelectorAll(".nav button")
  .forEach((b) => (b.onclick = () => nav(b.dataset.page)));
function toast(s) {
  let t = document.getElementById("toast");
  t.textContent = s;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2400);
}
function openModal(title, body, save) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = body;
  document.getElementById("modalSave").onclick = async () => {
    try {
      await save();
    } catch (e) {
      reportError("Não foi possível salvar", e);
    }
  };
  document.getElementById("modalBack").classList.add("open");
}
function closeModal() {
  document.getElementById("modalBack").classList.remove("open");
}
/* ========================================================================== *
 * Financeiro
 * ========================================================================== */
function openTransaction(type) {
  currentTxType = type || "expense";
  openModal(
    type === "income"
      ? "Registrar entrada"
      : type === "expense"
        ? "Registrar gasto"
        : "Nova movimentação",
    `<div class="field"><label>Tipo</label><select id="txType"><option value="income" ${currentTxType === "income" ? "selected" : ""}>Entrada</option><option value="expense" ${currentTxType === "expense" ? "selected" : ""}>Despesa</option></select></div><div class="field"><label>Valor (R$)</label><input id="txAmount" type="number" min="0.01" step="0.01" placeholder="0,00" autofocus></div><div class="field"><label>Descrição</label><input id="txDesc" placeholder="Ex.: entrega Shopee, almoço, impressão 3D"></div><div class="form-row"><div class="field"><label>Categoria</label><select id="txCategory"><option>Trabalho</option><option>Alimentação</option><option>Gastos pessoais</option><option>Combustível - trabalho</option><option>Combustível - pessoal</option><option>Contas</option><option>Reserva</option><option>Reinvestimento</option><option>Outros</option></select></div><div class="field"><label>Data</label><input id="txDate" type="date" value="${todayISO()}"></div></div><div class="field"><label>Observação (opcional)</label><input id="txNote" placeholder="Detalhes"></div>`,
    async () => {
      let amount = parseFloat(document.getElementById("txAmount").value),
        desc = document.getElementById("txDesc").value.trim();
      if (!amount || amount <= 0 || !desc) {
        toast("Informe um valor e descrição.");
        return;
      }
      await add("transactions", {
        type: document.getElementById("txType").value,
        amount,
        description: desc,
        category: document.getElementById("txCategory").value,
        date: document.getElementById("txDate").value,
        note: document.getElementById("txNote").value,
      });
      closeModal();
      render();
      toast("Movimentação registrada!");
    },
  );
}
function openAccount(account) {
  let a = account || {};
  openModal(
    a.id ? "Editar conta" : "Nova conta",
    `<div class="field"><label>Nome</label><input id="accName" value="${esc(a.name || "")}" placeholder="Ex.: Internet"></div><div class="form-row"><div class="field"><label>Valor (R$)</label><input id="accAmount" type="number" step="0.01" value="${a.amount || ""}"></div><div class="field"><label>Vencimento (dia)</label><input id="accDay" type="number" min="1" max="31" value="${a.dueDay || ""}"></div></div><div class="field"><label>Categoria</label><select id="accCat"><option ${a.category === "Obrigação" ? "selected" : ""}>Obrigação</option><option ${a.category === "Trabalho" ? "selected" : ""}>Trabalho</option><option ${a.category === "Assinatura" ? "selected" : ""}>Assinatura</option><option ${a.category === "Parcela" ? "selected" : ""}>Parcela</option><option>Outro</option></select></div><div class="field"><label>Data específica (opcional)</label><input id="accDate" type="date" value="${a.dueDate || ""}"></div><div class="field"><label>Observação</label><input id="accNote" value="${esc(a.notes || "")}"></div>`,
    async () => {
      let name = document.getElementById("accName").value.trim(),
        amount = Number(document.getElementById("accAmount").value);
      if (!name || amount <= 0) {
        toast("Informe nome e valor.");
        return;
      }
      let obj = {
        ...a,
        name,
        amount,
        dueDay: Number(document.getElementById("accDay").value) || null,
        dueDate: document.getElementById("accDate").value || null,
        category: document.getElementById("accCat").value,
        notes: document.getElementById("accNote").value,
        paid: a.paid || false,
        recurring: a.recurring ?? true,
      };
      if (a.id) await put("accounts", obj);
      else await add("accounts", obj);
      closeModal();
      render();
      toast("Conta salva!");
    },
  );
}
/* ========================================================================== *
 * Metas
 * ========================================================================== */
function openGoal(goal) {
  let g = goal || {};
  openModal(
    g.id ? "Editar meta" : "Nova meta",
    `<div class="field"><label>Nome da meta</label><input id="goalName" value="${esc(g.name || "")}" placeholder="Ex.: Reserva de emergência"></div><div class="form-row"><div class="field"><label>Valor alvo (R$)</label><input id="goalTarget" type="number" step="0.01" value="${g.target || ""}"></div><div class="field"><label>Já acumulado (R$)</label><input id="goalCurrent" type="number" step="0.01" value="${g.current || 0}"></div></div><div class="field"><label>Categoria</label><select id="goalCat"><option>Financeiro</option><option>Saúde</option><option>Projeto</option><option>Pessoal</option></select></div>`,
    async () => {
      let name = document.getElementById("goalName").value.trim(),
        target = Number(document.getElementById("goalTarget").value);
      if (!name || target <= 0) {
        toast("Informe nome e valor alvo.");
        return;
      }
      let obj = {
        ...g,
        name,
        target,
        current: Number(document.getElementById("goalCurrent").value) || 0,
        category: document.getElementById("goalCat").value,
        active: true,
      };
      if (g.id) await put("goals", obj);
      else await add("goals", obj);
      closeModal();
      render();
      toast("Meta salva!");
    },
  );
}
function openHabit(h) {
  let x = h || {};
  openModal(
    x.id ? "Editar hábito" : "Novo hábito",
    `<div class="field"><label>Nome do hábito</label><input id="habitName" value="${esc(x.name || "")}" placeholder="Ex.: registrar gastos"></div><div class="field"><label>Emoji</label><input id="habitEmoji" value="${esc(x.emoji || "✨")}" maxlength="4"></div>`,
    async () => {
      let name = document.getElementById("habitName").value.trim();
      if (!name) {
        toast("Digite o nome do hábito.");
        return;
      }
      let obj = {
        ...x,
        name,
        emoji: document.getElementById("habitEmoji").value || "✨",
        active: true,
        doneDates: x.doneDates || [],
      };
      if (x.id) await put("habits", obj);
      else await add("habits", obj);
      closeModal();
      render();
      toast("Hábito salvo!");
    },
  );
}
/* ========================================================================== *
 * Projetos
 * ========================================================================== */
function openProject(p) {
  let x = p || {};
  openModal(
    x.id ? "Editar projeto" : "Novo projeto",
    `<div class="field"><label>Nome</label><input id="projectName" value="${esc(x.name || "")}" placeholder="Nome do projeto"></div><div class="field"><label>Próxima ação</label><input id="projectNext" value="${esc(x.next || "")}" placeholder="Qual é o próximo passo?"></div><div class="field"><label>Prioridade</label><select id="projectPriority"><option>Alta</option><option ${x.priority === "Média" ? "selected" : ""}>Média</option><option ${x.priority === "Baixa" ? "selected" : ""}>Baixa</option></select></div><div class="field"><label>Status</label><select id="projectStatus"><option>Ideia</option><option ${x.status === "Em andamento" ? "selected" : ""}>Em andamento</option><option ${x.status === "Pausado" ? "selected" : ""}>Pausado</option><option ${x.status === "Concluído" ? "selected" : ""}>Concluído</option></select></div>`,
    async () => {
      let name = document.getElementById("projectName").value.trim();
      if (!name) {
        toast("Digite o nome do projeto.");
        return;
      }
      let obj = {
        ...x,
        name,
        next: document.getElementById("projectNext").value,
        priority: document.getElementById("projectPriority").value,
        status: document.getElementById("projectStatus").value,
      };
      if (x.id) await put("projects", obj);
      else await add("projects", obj);
      closeModal();
      render();
      toast("Projeto salvo!");
    },
  );
}
async function togglePaidById(id) {
  let a = (await all("accounts")).find((x) => x.id === id);
  if (!a) return;
  a.paid = !a.paid;
  if (a.paid) {
    a.paidTransactionId = await add("transactions", {
      type: "expense",
      amount: a.amount,
      description: "Pagamento: " + a.name,
      category: a.category || "Contas",
      date: todayISO(),
      note: "Conta marcada como paga",
    });
  } else if (a.paidTransactionId) {
    await del("transactions", a.paidTransactionId);
    a.paidTransactionId = null;
  }
  await put("accounts", a);
  render();
  toast(
    a.paid
      ? "Conta paga e lançada no financeiro!"
      : "Conta reaberta; lançamento removido",
  );
}
async function habitDone(h) {
  h.doneDates = h.doneDates || [];
  let d = todayISO();
  if (h.doneDates.includes(d)) h.doneDates = h.doneDates.filter((x) => x !== d);
  else h.doneDates.push(d);
  await put("habits", h);
  render();
}
async function deleteItem(store, id) {
  if (confirm("Excluir este registro?")) {
    await del(store, id);
    render();
    toast("Registro excluído");
  }
}
async function deleteAccount(id) {
  let account = (await all("accounts")).find((x) => x.id === id);
  if (!account) return;
  let linkedTransaction = account.paidTransactionId
    ? (await all("transactions")).find(
        (transaction) => transaction.id === account.paidTransactionId,
      )
    : null;
  let historyNotice = linkedTransaction
    ? "\n\nA movimentação financeira associada será preservada no histórico."
    : "\n\nO histórico financeiro não será alterado.";
  if (
    !confirm(
      `Excluir a conta "${account.name}"?\n\nEsta ação não poderá ser desfeita.${historyNotice}`,
    )
  )
    return;
  await del("accounts", account.id);
  await render();
  toast(
    linkedTransaction
      ? "Conta excluída; histórico financeiro preservado."
      : "Conta excluída.",
  );
}
async function render() {
  let tx = await all("transactions"),
    accounts = await all("accounts"),
    goals = await all("goals"),
    habits = await all("habits"),
    projects = await all("projects");
  tx.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  let inc = tx
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0),
    exp = tx
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0),
    bal = inc - exp;
  let m = monthISO(),
    mi = tx
      .filter((t) => t.date?.startsWith(m) && t.type === "income")
      .reduce((s, t) => s + t.amount, 0),
    me = tx
      .filter((t) => t.date?.startsWith(m) && t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
  let pending = accounts
    .filter((a) => !a.paid)
    .reduce((s, a) => s + a.amount, 0);
  document.getElementById("balance").textContent = money(bal);
  document.getElementById("incomeMonth").textContent = money(mi);
  document.getElementById("expenseMonth").textContent = money(me);
  document.getElementById("pendingTotal").textContent = money(pending);
  document.getElementById("pendingCount").textContent =
    accounts.filter((a) => !a.paid).length + " contas pendentes";
  document.getElementById("finBalance").textContent = money(bal);
  document.getElementById("finIncome").textContent = money(inc);
  document.getElementById("finExpense").textContent = money(exp);
  document.getElementById("finMonthNet").textContent = money(mi - me);
  let mode = pending > 0 ? "RECUPERAÇÃO" : "ESTABILIZAÇÃO";
  document.getElementById("modeText").textContent = "MODO " + mode;
  let recent = tx.slice(0, 6);
  document.getElementById("recentTx").innerHTML = recent.length
    ? recent.map((t) => txHTML(t)).join("")
    : '<div class="empty">Nenhuma movimentação registrada ainda.<br>Use os botões acima para começar.</div>';
  document.getElementById("txTable").innerHTML = tx.length
    ? tx
        .map(
          (t) =>
            `<tr><td>${esc(t.description)}</td><td><span class="pill">${esc(t.category)}</span></td><td>${dateFmt(t.date)}</td><td>${t.type === "income" ? "Entrada" : "Despesa"}</td><td style="text-align:right" class="${t.type === "income" ? "green" : "red"}">${t.type === "income" ? "+" : "−"} ${money(t.amount)}</td><td><button class="btn btn-secondary" style="padding:5px 8px" onclick="deleteItem('transactions',${t.id})">×</button></td></tr>`,
        )
        .join("")
    : '<tr><td colspan="6" class="empty">Nenhum registro</td></tr>';
  document.getElementById("accountsList").innerHTML = accounts.length
    ? accounts
        .map(
          (a) =>
            `<div class="account-item"><div class="account-row"><div><div class="account-title">${esc(a.name)} ${a.paid ? '<span class="pill" style="color:var(--green)">Paga</span>' : '<span class="pill" style="color:var(--yellow)">Pendente</span>'}</div><div class="account-details">${esc(a.category || "")} · ${a.dueDate ? dateFmt(a.dueDate) : a.dueDay ? "Vencimento dia " + a.dueDay : "Sem vencimento"} ${a.notes ? "· " + esc(a.notes) : ""}</div></div><div style="display:flex;align-items:center;gap:10px"><b>${money(a.amount)}</b><button class="btn ${a.paid ? "btn-secondary" : "btn-primary"}" onclick="togglePaid(${JSON.stringify(a).replace(/"/g, "&quot;")})">${a.paid ? "Reabrir" : "Pagar"}</button><button class="btn btn-secondary" onclick="editAccount(${a.id})">✎</button><button class="btn btn-danger" title="Excluir conta" onclick="deleteAccount(${a.id})">×</button></div></div></div>`,
        )
        .join("")
    : '<div class="empty">Nenhuma conta cadastrada.</div>';
  let active = goals.filter((g) => g.active);
  document.getElementById("activeGoal").innerHTML = active.length
    ? goalHTML(active[0])
    : '<div class="empty">Crie sua primeira meta.</div>';
  document.getElementById("goalsList").innerHTML = goals.length
    ? goals.map((g) => goalHTML(g, true)).join("")
    : '<div class="empty">Nenhuma meta ainda.</div>';
  document.getElementById("habitsList").innerHTML = habits.length
    ? habits
        .map(
          (h) =>
            `<div class="habit-item account-row"><div class="tx-left"><span style="font-size:23px">${esc(h.emoji || "✨")}</span><div><div class="account-title">${esc(h.name)}</div><div class="account-details">${(h.doneDates || []).filter((d) => d.startsWith(monthISO())).length} dias concluídos neste mês</div></div></div><input type="checkbox" class="habit-check" ${h.doneDates?.includes(todayISO()) ? "checked" : ""} onchange="habitDoneById(${h.id})"><button class="btn btn-secondary" onclick="editHabit(${h.id})">✎</button></div>`,
        )
        .join("")
    : '<div class="empty">Cadastre hábitos que deseja acompanhar.</div>';
  document.getElementById("projectsList").innerHTML = projects.length
    ? projects
        .map(
          (p) =>
            `<div class="project-item"><div class="account-row"><div><div class="account-title">${esc(p.name)} <span class="pill">${esc(p.status)}</span> <span class="pill">${esc(p.priority)}</span></div><div class="account-details">Próxima ação: ${esc(p.next || "Definir próximo passo")}</div></div><div><button class="btn btn-secondary" onclick="editProject(${p.id})">✎</button><button class="btn btn-secondary" onclick="deleteItem('projects',${p.id})">×</button></div></div></div>`,
        )
        .join("")
    : '<div class="empty">Nenhum projeto cadastrado. Adicione seus projetos e ideias.</div>';
  renderChart(tx);
  document.getElementById("storageInfo").textContent =
    `Banco local IndexedDB · ${tx.length} movimentações · ${accounts.length} contas · ${goals.length} metas · ${habits.length} hábitos · ${projects.length} projetos`;
}
function txHTML(t) {
  return `<div class="tx"><div class="tx-left"><div class="tx-icon">${t.type === "income" ? "↗" : "↘"}</div><div><div class="tx-name">${esc(t.description)}</div><div class="tx-meta">${esc(t.category)} · ${dateFmt(t.date)}</div></div></div><div class="tx-amount ${t.type === "income" ? "green" : "red"}">${t.type === "income" ? "+" : "−"} ${money(t.amount)}</div></div>`;
}
function goalHTML(g, full = false) {
  let pct = Math.min(100, g.target ? (g.current / g.target) * 100 : 0);
  return `<div class="goal-item"><div class="account-row"><div><div class="account-title">${esc(g.name)}</div><div class="account-details">${money(g.current)} de ${money(g.target)}</div></div>${full ? `<div><button class="btn btn-secondary" onclick="addToGoal(${g.id})">＋ Adicionar</button><button class="btn btn-secondary" onclick="editGoal(${g.id})">✎</button><button class="btn btn-secondary" onclick="deleteItem('goals',${g.id})">×</button></div>` : ""}</div><div class="progress"><div style="width:${pct}%"></div></div><div class="sub">${pct.toFixed(0)}% concluído · faltam ${money(Math.max(0, g.target - g.current))}</div></div>`;
}
function renderChart(tx) {
  let months = [];
  let now = new Date();
  for (let i = 5; i >= 0; i--) {
    let d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: d.toISOString().slice(0, 7),
      label: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
    });
  }
  let values = months.map((m) =>
    tx
      .filter((t) => t.date?.startsWith(m.key) && t.type === "income")
      .reduce((s, t) => s + t.amount, 0),
  );
  let max = Math.max(...values, 1);
  document.getElementById("chart").innerHTML = months
    .map(
      (m, i) =>
        `<div class="bar-wrap"><div class="bar" style="height:${Math.max(4, (values[i] / max) * 100)}%"></div><div class="bar-label">${m.label}</div></div>`,
    )
    .join("");
}
async function editAccount(id) {
  let a = (await all("accounts")).find((x) => x.id === id);
  openAccount(a);
}
async function editGoal(id) {
  let g = (await all("goals")).find((x) => x.id === id);
  openGoal(g);
}
async function editHabit(id) {
  let h = (await all("habits")).find((x) => x.id === id);
  openHabit(h);
}
async function editProject(id) {
  let p = (await all("projects")).find((x) => x.id === id);
  openProject(p);
}
async function habitDoneById(id) {
  let h = (await all("habits")).find((x) => x.id === id);
  if (h) habitDone(h);
}
async function addToGoal(id) {
  let g = (await all("goals")).find((x) => x.id === id);
  if (!g) return;
  openModal(
    "Adicionar à meta",
    `<div class="field"><label>Valor a adicionar (R$)</label><input id="goalAdd" type="number" min="0.01" step="0.01"></div><div class="field"><label>Origem (opcional)</label><input id="goalSource" placeholder="Ex.: dinheiro separado"></div>`,
    async () => {
      let v = Number(document.getElementById("goalAdd").value);
      if (v <= 0) {
        toast("Digite um valor.");
        return;
      }
      g.current += v;
      await put("goals", g);
      closeModal();
      render();
      toast("Meta atualizada!");
    },
  );
}
/* ========================================================================== *
 * Backup e dados
 * ========================================================================== */
async function exportBackup() {
  let data = {
    app: "FRISKY LIFE",
    version: 1,
    exportedAt: new Date().toISOString(),
    stores: {},
  };
  for (let s of storeNames) data.stores[s] = await all(s);
  let blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "frisky-life-backup-" + todayISO() + ".json";
  a.click();
  URL.revokeObjectURL(url);
  toast("Backup exportado!");
}
async function importBackup(e) {
  let f = e.target.files[0];
  if (!f) return;
  try {
    let data = JSON.parse(await f.text());
    if (!data.stores) throw Error("Formato inválido");
    if (!confirm("Importar backup? Isso substituirá os dados atuais.")) return;
    for (let s of storeNames) {
      await new Promise((res, rej) => {
        let tx = db.transaction(s, "readwrite");
        tx.objectStore(s).clear();
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      for (let obj of data.stores[s] || []) await put(s, obj);
    }
    render();
    toast("Backup restaurado!");
  } catch (err) {
    alert("Não foi possível restaurar: " + err.message);
  }
  e.target.value = "";
}
async function clearAll() {
  if (
    !confirm(
      "ATENÇÃO: apagar todos os dados deste navegador? Exporte um backup antes.",
    )
  )
    return;
  if (!confirm("Tem certeza? Esta ação não pode ser desfeita.")) return;
  for (let s of storeNames)
    await new Promise((res) => {
      let t = db.transaction(s, "readwrite");
      t.objectStore(s).clear();
      t.oncomplete = res;
    });
  render();
  toast("Dados apagados");
}
document.getElementById("today").textContent = new Date().toLocaleDateString(
  "pt-BR",
  { weekday: "long", day: "numeric", month: "long", year: "numeric" },
);
(async () => {
  try {
    await openDB();
    await render();
    toast("Dados locais carregados ✓");
  } catch (e) {
    console.error(e);
    alert(
      "FRISKY LIFE não conseguiu abrir o armazenamento local.\n\n" +
        e.message +
        "\n\nAbra o projeto pelo GitHub Pages ou por um servidor local (não diretamente pelo arquivo) e tente novamente.",
    );
  }
})();
function openAccountSafe(account) {
  let a = account || {};
  openModal(
    a.id ? "Editar conta" : "Nova conta",
    `<div class="field"><label>Nome</label><input id="accName" value="${esc(a.name || "")}" placeholder="Ex.: Internet"></div><div class="form-row"><div class="field"><label>Valor (R$)</label><input id="accAmount" type="number" step="0.01" value="${a.amount || ""}"></div><div class="field"><label>Vencimento (dia)</label><input id="accDay" type="number" min="1" max="31" value="${a.dueDay || ""}"></div></div><div class="field"><label>Categoria</label><select id="accCat"><option>Obrigação</option><option>Trabalho</option><option>Assinatura</option><option>Parcela</option><option>Outro</option></select></div><div class="field"><label>Data específica (opcional)</label><input id="accDate" type="date" value="${a.dueDate || ""}"></div><div class="field"><label>Observação</label><input id="accNote" value="${esc(a.notes || "")}"></div>`,
    async () => {
      let name = document.getElementById("accName").value.trim(),
        amount = Number(document.getElementById("accAmount").value);
      if (!name || amount <= 0) {
        toast("Informe nome e valor.");
        return;
      }
      let obj = {
        ...a,
        name,
        amount,
        dueDay: Number(document.getElementById("accDay").value) || null,
        dueDate: document.getElementById("accDate").value || null,
        category: document.getElementById("accCat").value,
        notes: document.getElementById("accNote").value,
        paid: a.paid || false,
        recurring: a.recurring ?? true,
      };
      await saveAccountAndPayment(obj);
      closeModal();
      await render();
      toast("Conta salva!");
    },
  );
}
async function togglePaidSafe(account) {
  let id = account?.id ?? account;
  try {
    let a = (await all("accounts")).find((x) => x.id === Number(id));
    if (!a) throw new Error("Conta não encontrada.");
    a.paid = !a.paid;
    await saveAccountAndPayment(a);
    await render();
    toast(
      a.paid
        ? "Conta paga e lançada no financeiro!"
        : "Conta reaberta; lançamento removido",
    );
  } catch (e) {
    reportError("Não foi possível atualizar a conta", e);
  }
}
function togglePaid(account) {
  return togglePaidSafe(account);
}
setTimeout(() => {
  window.openAccount = openAccountSafe;
  window.editAccount = async (id) => {
    let a = (await all("accounts")).find((x) => x.id === id);
    if (a) openAccountSafe(a);
  };
  let exportOriginal = window.exportBackup,
    clearOriginal = window.clearAll;
  window.exportBackup = async () => {
    try {
      await exportOriginal();
    } catch (e) {
      reportError("Não foi possível exportar o backup", e);
    }
  };
  window.clearAll = async () => {
    try {
      await clearOriginal();
    } catch (e) {
      reportError("Não foi possível apagar os dados", e);
    }
  };
}, 0);
/* ========================================================================== *
 * Financeiro: layout e filtros
 * ========================================================================== */
let financeCurrentTab = "overview";
function ensureFinanceLayout() {
  let f = document.getElementById("finance");
  if (!f || f.dataset.tabsReady) return;
  f.dataset.tabsReady = "true";
  f.innerHTML =
    '<div class="panel finance-shell"><div class="finance-tabs" role="tablist"><button class="finance-tab active" data-finance-tab="overview" onclick="setFinanceTab(\'overview\')">Visão geral</button><button class="finance-tab" data-finance-tab="income" onclick="setFinanceTab(\'income\')">Entradas</button><button class="finance-tab" data-finance-tab="expense" onclick="setFinanceTab(\'expense\')">Despesas</button><button class="finance-tab" data-finance-tab="accounts" onclick="setFinanceTab(\'accounts\')">Contas</button><button class="finance-tab" data-finance-tab="history" onclick="setFinanceTab(\'history\')">Histórico</button></div><div id="financeOverviewPanel" class="finance-tab-panel"><div class="cards" style="margin-bottom:15px"><div class="card"><div class="card-head">Saldo geral</div><div class="value" id="finBalance">R$ 0,00</div></div><div class="card"><div class="card-head">Entradas</div><div class="value green" id="finIncome">R$ 0,00</div></div><div class="card"><div class="card-head">Despesas</div><div class="value red" id="finExpense">R$ 0,00</div></div><div class="card"><div class="card-head">Resultado mensal</div><div class="value" id="finMonthNet">R$ 0,00</div></div></div><div class="panel finance-category-panel"><div class="panel-title"><h2>Resumo por categoria</h2><span class="pill">Total registrado</span></div><div id="financeCategorySummary"></div></div></div><div id="financeListPanel" class="finance-tab-panel" style="display:none"><div class="panel-title"><h2 id="financeListTitle">Histórico</h2><button class="btn btn-primary" id="financeAddButton" onclick="openTransaction()">＋ Registrar</button></div><div class="finance-filters"><input id="financeSearch" placeholder="Buscar descrição ou observação" oninput="refreshFinanceTable()"><input id="financeFrom" type="date" title="Data inicial" onchange="refreshFinanceTable()"><input id="financeTo" type="date" title="Data final" onchange="refreshFinanceTable()"><select id="financeTypeFilter" onchange="refreshFinanceTable()"><option value="">Todos os tipos</option><option value="income">Entradas</option><option value="expense">Despesas</option></select><select id="financeCategoryFilter" onchange="refreshFinanceTable()"><option value="">Todas as categorias</option></select></div><div style="overflow:auto"><table class="table"><thead><tr><th>Descrição</th><th>Categoria</th><th>Data</th><th>Tipo</th><th style="text-align:right">Valor</th><th></th></tr></thead><tbody id="txTable"></tbody></table></div></div><div id="financeAccountsPanel" class="finance-tab-panel" style="display:none"><div class="panel-title"><h2>Contas e compromissos</h2><button class="btn btn-primary" onclick="openAccount()">＋ Nova conta</button></div><div id="financeAccountsList"></div></div></div>';
  setFinanceTab(financeCurrentTab);
}
function setFinanceTab(tab) {
  financeCurrentTab = tab;
  document
    .querySelectorAll("[data-finance-tab]")
    .forEach((b) => b.classList.toggle("active", b.dataset.financeTab === tab));
  let overview = document.getElementById("financeOverviewPanel"),
    list = document.getElementById("financeListPanel"),
    accounts = document.getElementById("financeAccountsPanel");
  if (!overview || !list || !accounts) return;
  overview.style.display = tab === "overview" ? "block" : "none";
  list.style.display = ["income", "expense", "history"].includes(tab)
    ? "block"
    : "none";
  accounts.style.display = tab === "accounts" ? "block" : "none";
  let title = { income: "Entradas", expense: "Despesas", history: "Histórico" }[
    tab
  ];
  if (title) document.getElementById("financeListTitle").textContent = title;
  let button = document.getElementById("financeAddButton");
  if (button) {
    button.textContent =
      tab === "income"
        ? "＋ Registrar entrada"
        : tab === "expense"
          ? "＋ Registrar despesa"
          : "＋ Registrar";
    button.onclick = () =>
      openTransaction(
        tab === "income" ? "income" : tab === "expense" ? "expense" : undefined,
      );
  }
  let type = document.getElementById("financeTypeFilter");
  if (type)
    type.value =
      tab === "income" ? "income" : tab === "expense" ? "expense" : "";
  refreshFinanceTable();
}
function financeRow(t) {
  return (
    "<tr><td>" +
    esc(t.description) +
    '</td><td><span class="pill">' +
    esc(t.category || "Sem categoria") +
    "</span></td><td>" +
    dateFmt(t.date) +
    "</td><td>" +
    (t.type === "income" ? "Entrada" : "Despesa") +
    '</td><td style="text-align:right" class="' +
    (t.type === "income" ? "green" : "red") +
    '">' +
    (t.type === "income" ? "+" : "−") +
    " " +
    money(t.amount) +
    '</td><td><button class="btn btn-secondary" style="padding:5px 8px" onclick="deleteItem(\'transactions\',' +
    t.id +
    ')">×</button></td></tr>'
  );
}
let financeTransactionsCache = [];
function refreshFinanceTable() {
  let body = document.getElementById("txTable");
  if (!body) return;
  let search = (document.getElementById("financeSearch")?.value || "")
      .trim()
      .toLowerCase(),
    from = document.getElementById("financeFrom")?.value || "",
    to = document.getElementById("financeTo")?.value || "",
    type = document.getElementById("financeTypeFilter")?.value || "",
    category = document.getElementById("financeCategoryFilter")?.value || "";
  let rows = financeTransactionsCache.filter(
    (t) =>
      (!search ||
        [t.description, t.note, t.category].some((v) =>
          String(v || "")
            .toLowerCase()
            .includes(search),
        )) &&
      (!from || t.date >= from) &&
      (!to || t.date <= to) &&
      (!type || t.type === type) &&
      (!category || t.category === category),
  );
  body.innerHTML = rows.length
    ? rows.map(financeRow).join("")
    : '<tr><td colspan="6" class="empty">Nenhuma movimentação encontrada.</td></tr>';
}
function renderFinanceCategorySummary(tx) {
  let summary = {};
  tx.forEach((t) => {
    let c = t.category || "Sem categoria";
    summary[c] ??= { income: 0, expense: 0 };
    summary[c][t.type] += Number(t.amount) || 0;
  });
  let rows = Object.entries(summary).sort(
    (a, b) => b[1].income + b[1].expense - (a[1].income + a[1].expense),
  );
  document.getElementById("financeCategorySummary").innerHTML = rows.length
    ? rows
        .map(
          ([name, v]) =>
            '<div class="finance-category-row"><span>' +
            esc(name) +
            '</span><span class="green">+' +
            money(v.income) +
            '</span><span class="red">−' +
            money(v.expense) +
            "</span></div>",
        )
        .join("")
    : '<div class="empty">Nenhuma categoria registrada.</div>';
}
async function syncFinanceModule(tx) {
  financeTransactionsCache = tx.slice();
  let category = document.getElementById("financeCategoryFilter");
  if (category) {
    let selected = category.value,
      categories = [
        ...new Set(tx.map((t) => t.category).filter(Boolean)),
      ].sort();
    category.innerHTML =
      '<option value="">Todas as categorias</option>' +
      categories
        .map((c) => '<option value="' + esc(c) + '">' + esc(c) + "</option>")
        .join("");
    category.value = categories.includes(selected) ? selected : "";
  }
  let summary = document.getElementById("financeCategorySummary");
  if (summary) renderFinanceCategorySummary(tx);
  let accountTarget = document.getElementById("financeAccountsList");
  if (accountTarget) {
    let accounts = await all("accounts"),
      today = todayISO();
    accountTarget.innerHTML = accounts.length
      ? accounts
          .map((a) => {
            let overdue =
              !a.paid &&
              ((a.dueDate && a.dueDate < today) ||
                (a.dueDay && Number(a.dueDay) < new Date().getDate()));
            let status = a.paid
              ? '<span class="pill" style="color:var(--green)">Paga</span>'
              : overdue
                ? '<span class="pill" style="color:var(--red)">Vencida</span>'
                : '<span class="pill" style="color:var(--yellow)">Pendente</span>';
            return (
              '<div class="account-item"><div class="account-row"><div><div class="account-title">' +
              esc(a.name) +
              " " +
              status +
              '</div><div class="account-details">' +
              esc(a.category || "") +
              " · " +
              (a.dueDate
                ? dateFmt(a.dueDate)
                : a.dueDay
                  ? "Vencimento dia " + a.dueDay
                  : "Sem vencimento") +
              (a.notes ? " · " + esc(a.notes) : "") +
              '</div></div><div style="display:flex;align-items:center;gap:10px"><b>' +
              money(a.amount) +
              '</b><button class="btn ' +
              (a.paid ? "btn-secondary" : "btn-primary") +
              '" onclick="togglePaid(' +
              JSON.stringify(a).replace(/"/g, "&quot;") +
              ')">' +
              (a.paid ? "Reabrir" : "Pagar") +
              '</button><button class="btn btn-secondary" onclick="editAccount(' +
              a.id +
              ')">✎</button><button class="btn btn-danger" title="Excluir conta" onclick="deleteAccount(' +
              a.id +
              ')">×</button></div></div></div>'
            );
          })
          .join("")
      : '<div class="empty">Nenhuma conta cadastrada.</div>';
  }
  refreshFinanceTable();
}
setTimeout(() => {
  ensureFinanceLayout();
  let renderChartOriginal = window.renderChart;
  if (renderChartOriginal && !window.renderChart.__financeWrapped) {
    let wrapped = (tx) => {
      renderChartOriginal(tx);
      syncFinanceModule(tx).catch((e) =>
        reportError("Não foi possível atualizar o Financeiro", e),
      );
    };
    wrapped.__financeWrapped = true;
    window.renderChart = wrapped;
  }
}, 0);
/* ========================================================================== *
 * Entregas e Impressão 3D
 * ========================================================================== */
function durationHours(start, end) {
  if (!start || !end) return 0;
  let [sh, sm] = start.split(":").map(Number),
    [eh, em] = end.split(":").map(Number),
    minutes = eh * 60 + em - (sh * 60 + sm);
  if (minutes < 0) minutes += 1440;
  return minutes / 60;
}
function operationDateRange(id) {
  let from = document.getElementById(id + "From")?.value || "",
    to = document.getElementById(id + "To")?.value || "";
  return { from, to };
}
/* -------------------------------------------------------------------------- *
 * Entregas
 * -------------------------------------------------------------------------- */
function openDelivery(item) {
  let d = item || {};
  openModal(
    d.id ? "Editar jornada" : "Nova jornada",
    '<div class="field"><label>Data</label><input id="deliveryDate" type="date" value="' +
      (d.date || todayISO()) +
      '"></div><div class="form-row"><div class="field"><label>Horário inicial</label><input id="deliveryStart" type="time" value="' +
      (d.start || "") +
      '"></div><div class="field"><label>Horário final</label><input id="deliveryEnd" type="time" value="' +
      (d.end || "") +
      '"></div></div><div class="form-row"><div class="field"><label>KM inicial</label><input id="deliveryKmStart" type="number" min="0" step="0.1" value="' +
      (d.kmStart ?? "") +
      '"></div><div class="field"><label>KM final</label><input id="deliveryKmEnd" type="number" min="0" step="0.1" value="' +
      (d.kmEnd ?? "") +
      '"></div></div><div class="field"><label>Quantidade de pacotes</label><input id="deliveryPackagesInput" type="number" min="0" step="1" value="' +
      (d.packages ?? "") +
      '"></div><div class="form-row"><div class="field"><label>Litros abastecidos</label><input id="deliveryFuelLiters" type="number" min="0" step="0.01" value="' +
      (d.fuelLiters ?? "") +
      '"></div><div class="field"><label>Valor do abastecimento (R$)</label><input id="deliveryFuelValue" type="number" min="0" step="0.01" value="' +
      (d.fuelValue ?? "") +
      '"></div></div><div class="field"><label>Observações</label><textarea id="deliveryNotes" rows="3">' +
      esc(d.notes || "") +
      "</textarea></div>",
    async () => {
      let kmStart = Number(document.getElementById("deliveryKmStart").value),
        kmEnd = Number(document.getElementById("deliveryKmEnd").value),
        packages =
          Number(document.getElementById("deliveryPackagesInput").value) || 0;
      if (kmEnd < kmStart) {
        toast("O KM final não pode ser menor que o inicial.");
        return;
      }
      if (!document.getElementById("deliveryDate").value) {
        toast("Informe a data da jornada.");
        return;
      }
      let obj = {
        ...d,
        date: document.getElementById("deliveryDate").value,
        start: document.getElementById("deliveryStart").value,
        end: document.getElementById("deliveryEnd").value,
        kmStart,
        kmEnd,
        packages,
        fuelLiters:
          Number(document.getElementById("deliveryFuelLiters").value) || 0,
        fuelValue:
          Number(document.getElementById("deliveryFuelValue").value) || 0,
        notes: document.getElementById("deliveryNotes").value,
      };
      if (d.id) await put("deliveries", obj);
      else await add("deliveries", obj);
      closeModal();
      await refreshOperations();
      toast("Jornada salva!");
    },
  );
}
/* -------------------------------------------------------------------------- *
 * Impressão 3D
 * -------------------------------------------------------------------------- */
function openPrintingOrder(item) {
  let p = item || {};
  openModal(
    p.id ? "Editar pedido" : "Novo pedido",
    '<div class="field"><label>Cliente</label><input id="printingClient" value="' +
      esc(p.client || "") +
      '"></div><div class="field"><label>Nome do projeto</label><input id="printingProject" value="' +
      esc(p.project || "") +
      '"></div><div class="field"><label>Link do projeto/arquivo</label><input id="printingLink" type="url" value="' +
      esc(p.link || "") +
      '"></div><div class="form-row"><div class="field"><label>Data do pedido</label><input id="printingDate" type="date" value="' +
      (p.date || todayISO()) +
      '"></div><div class="field"><label>Quantidade</label><input id="printingQuantity" type="number" min="1" step="1" value="' +
      (p.quantity || 1) +
      '"></div></div><div class="field"><label>Status</label><select id="printingStatus"><option ' +
      (p.status === "Orçamento" ? "selected" : "") +
      ">Orçamento</option><option " +
      (p.status === "Em produção" ? "selected" : "") +
      ">Em produção</option><option " +
      (p.status === "Pronto" ? "selected" : "") +
      ">Pronto</option><option " +
      (p.status === "Entregue" ? "selected" : "") +
      ">Entregue</option><option " +
      (p.status === "Cancelado" ? "selected" : "") +
      '>Cancelado</option></select></div><div class="form-row"><div class="field"><label>Custo do material (R$)</label><input id="printingMaterial" type="number" min="0" step="0.01" value="' +
      (p.materialCost ?? "") +
      '"></div><div class="field"><label>Outros custos (R$)</label><input id="printingOther" type="number" min="0" step="0.01" value="' +
      (p.otherCost ?? "") +
      '"></div></div><div class="form-row"><div class="field"><label>Valor cobrado (R$)</label><input id="printingCharged" type="number" min="0" step="0.01" value="' +
      (p.charged ?? "") +
      '"></div><div class="field"><label>Valor recebido (R$)</label><input id="printingReceivedInput" type="number" min="0" step="0.01" value="' +
      (p.received ?? "") +
      '"></div></div><div class="field"><label>Observações</label><textarea id="printingNotes" rows="3">' +
      esc(p.notes || "") +
      "</textarea></div>",
    async () => {
      let client = document.getElementById("printingClient").value.trim(),
        project = document.getElementById("printingProject").value.trim();
      if (!client || !project) {
        toast("Informe cliente e projeto.");
        return;
      }
      let obj = {
        ...p,
        client,
        project,
        link: document.getElementById("printingLink").value.trim(),
        date: document.getElementById("printingDate").value,
        quantity:
          Number(document.getElementById("printingQuantity").value) || 1,
        status: document.getElementById("printingStatus").value,
        materialCost:
          Number(document.getElementById("printingMaterial").value) || 0,
        otherCost: Number(document.getElementById("printingOther").value) || 0,
        charged: Number(document.getElementById("printingCharged").value) || 0,
        received:
          Number(document.getElementById("printingReceivedInput").value) || 0,
        notes: document.getElementById("printingNotes").value,
      };
      if (p.id) await put("printingOrders", obj);
      else await add("printingOrders", obj);
      closeModal();
      await refreshOperations();
      toast("Pedido salvo!");
    },
  );
}
function filterByRange(items, id) {
  let { from, to } = operationDateRange(id);
  return items.filter(
    (x) => (!from || x.date >= from) && (!to || x.date <= to),
  );
}
async function renderDeliveries() {
  let target = document.getElementById("deliveriesList");
  if (!target) return;
  let items = filterByRange(await all("deliveries"), "delivery"),
    distance = items.reduce(
      (s, x) => s + Math.max(0, Number(x.kmEnd) - Number(x.kmStart)),
      0,
    ),
    packages = items.reduce((s, x) => s + Number(x.packages || 0), 0),
    hours = items.reduce((s, x) => s + durationHours(x.start, x.end), 0),
    fuel = items.reduce((s, x) => s + Number(x.fuelValue || 0), 0);
  document.getElementById("deliveryDistance").textContent =
    distance.toFixed(1) + " km";
  document.getElementById("deliveryPackages").textContent = packages;
  document.getElementById("deliveryHours").textContent = hours.toFixed(1) + "h";
  document.getElementById("deliveryFuelCost").textContent = money(fuel);
  target.innerHTML = items.length
    ? items
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .map((x) => {
          let km = Math.max(0, Number(x.kmEnd) - Number(x.kmStart)),
            h = durationHours(x.start, x.end),
            productivity = h ? Number(x.packages || 0) / h : 0;
          return (
            "<tr><td>" +
            dateFmt(x.date) +
            "</td><td>" +
            (x.start || "—") +
            "–" +
            (x.end || "—") +
            "</td><td>" +
            km.toFixed(1) +
            " km</td><td>" +
            Number(x.packages || 0) +
            "</td><td>" +
            productivity.toFixed(1) +
            " pacotes/h</td><td>" +
            money(x.fuelValue || 0) +
            '</td><td><button class="btn btn-secondary" onclick="editDelivery(' +
            x.id +
            ')">✎</button><button class="btn btn-secondary" onclick="deleteItem(\'deliveries\',' +
            x.id +
            ')">×</button></td></tr>'
          );
        })
        .join("")
    : '<tr><td colspan="7" class="empty">Nenhuma jornada encontrada.</td></tr>';
}
async function renderPrintingOrders() {
  let target = document.getElementById("printingOrdersList");
  if (!target) return;
  let items = filterByRange(await all("printingOrders"), "printing"),
    status = document.getElementById("printingStatusFilter")?.value || "";
  items = items.filter((x) => !status || x.status === status);
  let revenue = items.reduce((s, x) => s + Number(x.charged || 0), 0),
    received = items.reduce((s, x) => s + Number(x.received || 0), 0),
    profit = items.reduce(
      (s, x) =>
        s +
        Number(x.charged || 0) -
        Number(x.materialCost || 0) -
        Number(x.otherCost || 0),
      0,
    );
  document.getElementById("printingOrdersCount").textContent = items.length;
  document.getElementById("printingRevenue").textContent = money(revenue);
  document.getElementById("printingReceived").textContent = money(received);
  document.getElementById("printingProfit").textContent = money(profit);
  target.innerHTML = items.length
    ? items
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .map((x) => {
          let cost = Number(x.materialCost || 0) + Number(x.otherCost || 0),
            profitValue = Number(x.charged || 0) - cost;
          return (
            "<tr><td>" +
            esc(x.client) +
            "</td><td>" +
            esc(x.project) +
            "</td><td>" +
            dateFmt(x.date) +
            '</td><td><span class="pill">' +
            esc(x.status) +
            "</span></td><td>" +
            Number(x.quantity || 0) +
            "</td><td>" +
            money(cost) +
            '</td><td class="green">' +
            money(x.charged || 0) +
            '</td><td class="' +
            (profitValue >= 0 ? "green" : "red") +
            '">' +
            money(profitValue) +
            '</td><td><button class="btn btn-secondary" onclick="editPrintingOrder(' +
            x.id +
            ')">✎</button><button class="btn btn-secondary" onclick="deleteItem(\'printingOrders\',' +
            x.id +
            ')">×</button></td></tr>'
          );
        })
        .join("")
    : '<tr><td colspan="9" class="empty">Nenhum pedido encontrado.</td></tr>';
}
function clearDeliveryFilters() {
  ["deliveryFrom", "deliveryTo"].forEach((id) => {
    let e = document.getElementById(id);
    if (e) e.value = "";
  });
  renderDeliveries();
}
function clearPrintingFilters() {
  ["printingFrom", "printingTo"].forEach((id) => {
    let e = document.getElementById(id);
    if (e) e.value = "";
  });
  let s = document.getElementById("printingStatusFilter");
  if (s) s.value = "";
  renderPrintingOrders();
}
async function editDelivery(id) {
  let x = (await all("deliveries")).find((v) => v.id === id);
  if (x) openDelivery(x);
}
async function editPrintingOrder(id) {
  let x = (await all("printingOrders")).find((v) => v.id === id);
  if (x) openPrintingOrder(x);
}
function ensureOperationsDashboard() {
  let d = document.getElementById("dashboard");
  if (!d || document.getElementById("operationsDashboard")) return;
  d.insertAdjacentHTML(
    "beforeend",
    '<div class="panel" id="operationsDashboard"><div class="panel-title"><h2>Operações · Shopee e Impressão 3D</h2><span class="pill">Resumo registrado</span></div><div class="cards operation-cards"><div class="card"><div class="card-head">Entregas no mês</div><div class="value" id="dashboardDeliveryPackages">0 pacotes</div><div class="sub" id="dashboardDeliveryDistance">0 km</div></div><div class="card"><div class="card-head">Custo combustível</div><div class="value red" id="dashboardDeliveryFuel">R$ 0,00</div></div><div class="card"><div class="card-head">Pedidos 3D no mês</div><div class="value" id="dashboardPrintingOrders">0</div></div><div class="card"><div class="card-head">Lucro 3D</div><div class="value green" id="dashboardPrintingProfit">R$ 0,00</div></div></div></div>',
  );
}
async function updateOperationsDashboard() {
  ensureOperationsDashboard();
  let month = monthISO(),
    deliveries = (await all("deliveries")).filter((x) =>
      x.date?.startsWith(month),
    ),
    orders = (await all("printingOrders")).filter((x) =>
      x.date?.startsWith(month),
    ),
    distance = deliveries.reduce(
      (s, x) => s + Math.max(0, Number(x.kmEnd) - Number(x.kmStart)),
      0,
    ),
    packages = deliveries.reduce((s, x) => s + Number(x.packages || 0), 0),
    fuel = deliveries.reduce((s, x) => s + Number(x.fuelValue || 0), 0),
    profit = orders.reduce(
      (s, x) =>
        s +
        Number(x.charged || 0) -
        Number(x.materialCost || 0) -
        Number(x.otherCost || 0),
      0,
    );
  document.getElementById("dashboardDeliveryPackages").textContent =
    packages + " pacotes";
  document.getElementById("dashboardDeliveryDistance").textContent =
    distance.toFixed(1) + " km";
  document.getElementById("dashboardDeliveryFuel").textContent = money(fuel);
  document.getElementById("dashboardPrintingOrders").textContent =
    orders.length;
  document.getElementById("dashboardPrintingProfit").textContent =
    money(profit);
}
async function refreshOperations() {
  await Promise.all([renderDeliveries(), renderPrintingOrders()]);
  await updateOperationsDashboard();
}
/* ========================================================================== *
 * Entregas, Impressão 3D e Manutenção: camada operacional
 * ========================================================================== */
function deliveryNumber(id) {
  let value = Number(document.getElementById(id)?.value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}
function openDelivery(item) {
  let d = item || {};
  openModal(
    d.id ? "Editar jornada" : "Nova jornada",
    '<div class="field"><label>Data</label><input id="deliveryDate" type="date" value="' +
      (d.date || todayISO()) +
      '"></div><div class="form-row"><div class="field"><label>Hor&aacute;rio inicial</label><input id="deliveryStart" type="time" value="' +
      (d.start || "") +
      '"></div><div class="field"><label>Hor&aacute;rio final</label><input id="deliveryEnd" type="time" value="' +
      (d.end || "") +
      '"></div></div><div class="form-row"><div class="field"><label>KM inicial</label><input id="deliveryKmStart" type="number" min="0" step="0.1" value="' +
      (d.kmStart ?? "") +
      '"></div><div class="field"><label>KM final</label><input id="deliveryKmEnd" type="number" min="0" step="0.1" value="' +
      (d.kmEnd ?? "") +
      '"></div></div><div class="field"><label>Quantidade de pacotes</label><input id="deliveryPackagesInput" type="number" min="0" step="1" value="' +
      (d.packages ?? "") +
      '"></div><div class="form-row"><div class="field"><label>Litros abastecidos</label><input id="deliveryFuelLiters" type="number" min="0" step="0.01" value="' +
      (d.fuelLiters ?? "") +
      '"></div><div class="field"><label>Valor do abastecimento (R$)</label><input id="deliveryFuelValue" type="number" min="0" step="0.01" value="' +
      (d.fuelValue ?? "") +
      '"></div></div><div class="form-row"><div class="field"><label>Faturamento da di&aacute;ria (R$)</label><input id="deliveryRevenueInput" type="number" min="0" step="0.01" value="' +
      (d.revenue ?? "") +
      '"></div><div class="field"><label>Alimenta&ccedil;&atilde;o (R$)</label><input id="deliveryFoodInput" type="number" min="0" step="0.01" value="' +
      (d.foodCost ?? "") +
      '"></div></div><div class="field"><label>Observa&ccedil;&otilde;es</label><textarea id="deliveryNotes" rows="3">' +
      esc(d.notes || "") +
      "</textarea></div>",
    async () => {
      let date = document.getElementById("deliveryDate").value,
        kmStart = deliveryNumber("deliveryKmStart"),
        kmEnd = deliveryNumber("deliveryKmEnd");
      if (!date) {
        toast("Informe a data da jornada.");
        return;
      }
      if (kmEnd < kmStart) {
        toast("O KM final n&atilde;o pode ser menor que o inicial.");
        return;
      }
      let obj = {
        ...d,
        date,
        start: document.getElementById("deliveryStart").value,
        end: document.getElementById("deliveryEnd").value,
        kmStart,
        kmEnd,
        packages: deliveryNumber("deliveryPackagesInput"),
        fuelLiters: deliveryNumber("deliveryFuelLiters"),
        fuelValue: deliveryNumber("deliveryFuelValue"),
        revenue: deliveryNumber("deliveryRevenueInput"),
        foodCost: deliveryNumber("deliveryFoodInput"),
        notes: document.getElementById("deliveryNotes").value,
      };
      if (d.id) await put("deliveries", obj);
      else await add("deliveries", obj);
      closeModal();
      await refreshOperations();
      toast("Jornada salva!");
    },
  );
}
async function renderDeliveries() {
  let target = document.getElementById("deliveriesList");
  if (!target) return;
  let items = filterByRange(await all("deliveries"), "delivery"),
    distance = items.reduce(
      (s, x) => s + Math.max(0, Number(x.kmEnd) - Number(x.kmStart)),
      0,
    ),
    packages = items.reduce((s, x) => s + Number(x.packages || 0), 0),
    hours = items.reduce((s, x) => s + durationHours(x.start, x.end), 0),
    revenue = items.reduce((s, x) => s + Number(x.revenue || 0), 0),
    fuel = items.reduce((s, x) => s + Number(x.fuelValue || 0), 0),
    food = items.reduce((s, x) => s + Number(x.foodCost || 0), 0),
    totalCosts = fuel + food,
    netProfit = revenue - totalCosts,
    profitPerHour = hours ? netProfit / hours : 0,
    profitPerKm = distance ? netProfit / distance : 0;
  document.getElementById("deliveryDistance").textContent =
    distance.toFixed(1) + " km";
  document.getElementById("deliveryPackages").textContent = packages;
  document.getElementById("deliveryHours").textContent = hours.toFixed(1) + "h";
  document.getElementById("deliveryRevenue").textContent = money(revenue);
  document.getElementById("deliveryFuelCost").textContent = money(fuel);
  document.getElementById("deliveryFoodCost").textContent = money(food);
  document.getElementById("deliveryTotalCosts").textContent = money(totalCosts);
  document.getElementById("deliveryNetProfit").textContent = money(netProfit);
  document.getElementById("deliveryProfitPerHour").textContent =
    money(profitPerHour);
  document.getElementById("deliveryProfitPerKm").textContent =
    money(profitPerKm);
  target.innerHTML = items.length
    ? items
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .map((x) => {
          let km = Math.max(0, Number(x.kmEnd) - Number(x.kmStart)),
            h = durationHours(x.start, x.end),
            productivity = h ? Number(x.packages || 0) / h : 0,
            journeyRevenue = Number(x.revenue || 0),
            journeyFuel = Number(x.fuelValue || 0),
            journeyFood = Number(x.foodCost || 0),
            journeyCosts = journeyFuel + journeyFood,
            journeyProfit = journeyRevenue - journeyCosts;
          return (
            "<tr><td>" +
            dateFmt(x.date) +
            "</td><td>" +
            (x.start || "—") +
            "–" +
            (x.end || "—") +
            "</td><td>" +
            km.toFixed(1) +
            " km</td><td>" +
            Number(x.packages || 0) +
            "</td><td>" +
            productivity.toFixed(1) +
            " pacotes/h</td><td>" +
            money(journeyRevenue) +
            "</td><td>" +
            money(journeyFuel) +
            "</td><td>" +
            money(journeyFood) +
            "</td><td>" +
            money(journeyCosts) +
            '</td><td class="' +
            (journeyProfit >= 0 ? "green" : "red") +
            '">' +
            money(journeyProfit) +
            "</td><td>" +
            money(h ? journeyProfit / h : 0) +
            "</td><td>" +
            money(km ? journeyProfit / km : 0) +
            '</td><td><button class="btn btn-secondary" onclick="editDelivery(' +
            x.id +
            ')">✎</button><button class="btn btn-secondary" onclick="deleteItem(\'deliveries\',' +
            x.id +
            ')">×</button></td></tr>'
          );
        })
        .join("")
    : '<tr><td colspan="13" class="empty">Nenhuma jornada encontrada.</td></tr>';
}
/* -------------------------------------------------------------------------- *
 * Manutenção
 * -------------------------------------------------------------------------- */
function maintenanceNumber(id) {
  let value = Number(document.getElementById(id)?.value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}
function openMaintenanceService(item) {
  let s = item || {};
  openModal(
    s.id ? "Editar servi&ccedil;o" : "Novo servi&ccedil;o",
    '<div class="field"><label>Data</label><input id="maintenanceDate" type="date" value="' +
      (s.date || todayISO()) +
      '"></div><div class="field"><label>Cliente (opcional)</label><input id="maintenanceClient" value="' +
      esc(s.client || "") +
      '"></div><div class="form-row"><div class="field"><label>Equipamento</label><input id="maintenanceEquipment" value="' +
      esc(s.equipment || "") +
      '"></div><div class="field"><label>Servi&ccedil;o realizado</label><input id="maintenanceService" value="' +
      esc(s.service || "") +
      '"></div></div><div class="form-row"><div class="field"><label>Valor cobrado (R$)</label><input id="maintenanceCharged" type="number" min="0" step="0.01" value="' +
      (s.charged ?? "") +
      '"></div><div class="field"><label>Custo de pe&ccedil;as (R$)</label><input id="maintenanceParts" type="number" min="0" step="0.01" value="' +
      (s.partsCost ?? "") +
      '"></div></div><div class="form-row"><div class="field"><label>Outros custos (R$)</label><input id="maintenanceOther" type="number" min="0" step="0.01" value="' +
      (s.otherCost ?? "") +
      '"></div><div class="field"><label>Status</label><select id="maintenanceStatus"><option value="paid" ' +
      (s.status === "paid" ? "selected" : "") +
      '>Pago</option><option value="pending" ' +
      (s.status === "pending" ? "selected" : "") +
      '>Pendente</option></select></div></div><div class="field"><label>Forma de pagamento</label><select id="maintenancePayment"><option value="" ' +
      (!s.paymentMethod ? "selected" : "") +
      ">N&atilde;o informado</option><option " +
      (s.paymentMethod === "Pix" ? "selected" : "") +
      ">Pix</option><option " +
      (s.paymentMethod === "Dinheiro" ? "selected" : "") +
      ">Dinheiro</option><option " +
      (s.paymentMethod === "Cartão" ? "selected" : "") +
      ">Cart&atilde;o</option><option " +
      (s.paymentMethod === "Transferência" ? "selected" : "") +
      ">Transfer&ecirc;ncia</option><option " +
      (s.paymentMethod === "Outro" ? "selected" : "") +
      '>Outro</option></select></div><div class="field"><label>Observa&ccedil;&otilde;es</label><textarea id="maintenanceNotes" rows="3">' +
      esc(s.notes || "") +
      "</textarea></div>",
    async () => {
      let date = document.getElementById("maintenanceDate").value,
        equipment = document
          .getElementById("maintenanceEquipment")
          .value.trim(),
        service = document.getElementById("maintenanceService").value.trim();
      if (!date || !equipment || !service) {
        toast("Informe data, equipamento e servi&ccedil;o.");
        return;
      }
      let obj = {
        ...s,
        date,
        client: document.getElementById("maintenanceClient").value.trim(),
        equipment,
        service,
        charged: maintenanceNumber("maintenanceCharged"),
        partsCost: maintenanceNumber("maintenanceParts"),
        otherCost: maintenanceNumber("maintenanceOther"),
        status: document.getElementById("maintenanceStatus").value,
        paymentMethod: document.getElementById("maintenancePayment").value,
        notes: document.getElementById("maintenanceNotes").value,
      };
      if (s.id) await put("computerMaintenance", obj);
      else await add("computerMaintenance", obj);
      closeModal();
      await refreshOperations();
      toast("Servi&ccedil;o salvo!");
    },
  );
}
async function renderMaintenance() {
  let target = document.getElementById("maintenanceList");
  if (!target) return;
  let items = filterByRange(await all("computerMaintenance"), "maintenance"),
    status = document.getElementById("maintenanceStatusFilter")?.value || "";
  items = items.filter((x) => !status || x.status === status);
  let revenue = items.reduce((sum, x) => sum + Number(x.charged || 0), 0),
    pending = items
      .filter((x) => x.status === "pending")
      .reduce((sum, x) => sum + Number(x.charged || 0), 0),
    costs = items.reduce(
      (sum, x) => sum + Number(x.partsCost || 0) + Number(x.otherCost || 0),
      0,
    ),
    profit = revenue - costs;
  document.getElementById("maintenanceRevenue").textContent = money(revenue);
  document.getElementById("maintenanceCount").textContent = items.length;
  document.getElementById("maintenancePending").textContent = money(pending);
  document.getElementById("maintenanceCosts").textContent = money(costs);
  document.getElementById("maintenanceProfit").textContent = money(profit);
  document.getElementById("maintenanceAverage").textContent = money(
    items.length ? revenue / items.length : 0,
  );
  target.innerHTML = items.length
    ? items
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .map((x) => {
          let itemCosts = Number(x.partsCost || 0) + Number(x.otherCost || 0),
            itemProfit = Number(x.charged || 0) - itemCosts;
          return (
            "<tr><td>" +
            dateFmt(x.date) +
            "</td><td>" +
            esc(x.client || "—") +
            "</td><td>" +
            esc(x.equipment) +
            "</td><td>" +
            esc(x.service) +
            '</td><td><span class="pill">' +
            (x.status === "paid" ? "Pago" : "Pendente") +
            "</span></td><td>" +
            esc(x.paymentMethod || "—") +
            "</td><td>" +
            money(x.charged || 0) +
            "</td><td>" +
            money(itemCosts) +
            '</td><td class="' +
            (itemProfit >= 0 ? "green" : "red") +
            '">' +
            money(itemProfit) +
            '</td><td><button class="btn btn-secondary" onclick="editMaintenance(' +
            x.id +
            ')">✎</button><button class="btn btn-secondary" onclick="deleteItem(\'computerMaintenance\',' +
            x.id +
            ')">×</button></td></tr>'
          );
        })
        .join("")
    : '<tr><td colspan="10" class="empty">Nenhum servi&ccedil;o encontrado.</td></tr>';
}
function clearMaintenanceFilters() {
  ["maintenanceFrom", "maintenanceTo"].forEach((id) => {
    let e = document.getElementById(id);
    if (e) e.value = "";
  });
  let s = document.getElementById("maintenanceStatusFilter");
  if (s) s.value = "";
  renderMaintenance();
}
async function editMaintenance(id) {
  let item = (await all("computerMaintenance")).find((x) => x.id === id);
  if (item) openMaintenanceService(item);
}
/* -------------------------------------------------------------------------- *
 * Dashboard: consolidação das atividades
 * -------------------------------------------------------------------------- */
function ensureDashboardBusinessPanels() {
  let d = document.getElementById("dashboard");
  if (!d || document.getElementById("dashboardBusinessPanels")) return;
  d.insertAdjacentHTML(
    "beforeend",
    '<div id="dashboardBusinessPanels"><div class="panel"><div class="panel-title"><h2>Lucro por atividade</h2><span class="pill">Per&iacute;odo selecionado</span></div><div class="operation-filters"><input id="dashboardFrom" type="date" onchange="renderDashboardBusiness()"><input id="dashboardTo" type="date" onchange="renderDashboardBusiness()"><button class="btn btn-secondary" onclick="clearDashboardBusinessFilters()">Limpar per&iacute;odo</button></div><div class="cards operation-cards"><div class="card"><div class="card-head">Shopee Entregas</div><div class="value green" id="dashboardShopeeProfit">R$ 0,00</div></div><div class="card"><div class="card-head">Impress&atilde;o 3D</div><div class="value green" id="dashboardPrintingBusinessProfit">R$ 0,00</div></div><div class="card"><div class="card-head">Manuten&ccedil;&atilde;o de Computadores</div><div class="value green" id="dashboardMaintenanceProfit">R$ 0,00</div></div><div class="card"><div class="card-head">Lucro total consolidado</div><div class="value green" id="dashboardTotalProfit">R$ 0,00</div></div></div></div><div class="panel"><div class="panel-title"><h2>Retiradas pessoais</h2><button class="btn btn-primary" onclick="openWithdrawal()">＋ Registrar retirada</button></div><div class="cards operation-cards"><div class="card"><div class="card-head">Lucro total gerado</div><div class="value green" id="dashboardGeneratedProfit">R$ 0,00</div></div><div class="card"><div class="card-head">Total retirado</div><div class="value red" id="dashboardWithdrawnTotal">R$ 0,00</div></div><div class="card"><div class="card-head">Saldo retido nos neg&oacute;cios</div><div class="value" id="dashboardRetainedBalance">R$ 0,00</div></div></div><div style="overflow:auto"><table class="table"><thead><tr><th>Data</th><th>Descri&ccedil;&atilde;o</th><th>Valor</th><th></th></tr></thead><tbody id="withdrawalsList"></tbody></table></div></div></div>',
  );
}
function openWithdrawal(item) {
  let w = item || {};
  openModal(
    w.id ? "Editar retirada" : "Nova retirada",
    '<div class="form-row"><div class="field"><label>Valor (R$)</label><input id="withdrawalAmount" type="number" min="0.01" step="0.01" value="' +
      (w.amount ?? "") +
      '"></div><div class="field"><label>Data</label><input id="withdrawalDate" type="date" value="' +
      (w.date || todayISO()) +
      '"></div></div><div class="field"><label>Descri&ccedil;&atilde;o</label><input id="withdrawalDescription" value="' +
      esc(w.description || "") +
      '" placeholder="Ex.: uso pessoal"></div>',
    async () => {
      let amount = Number(document.getElementById("withdrawalAmount").value),
        date = document.getElementById("withdrawalDate").value,
        description = document
          .getElementById("withdrawalDescription")
          .value.trim();
      if (!Number.isFinite(amount) || amount <= 0 || !date || !description) {
        toast("Informe valor, data e descri&ccedil;&atilde;o.");
        return;
      }
      let obj = { ...w, amount, date, description };
      if (w.id) await put("withdrawals", obj);
      else await add("withdrawals", obj);
      closeModal();
      await renderDashboardBusiness();
      toast("Retirada salva!");
    },
  );
}
async function renderDashboardBusiness() {
  ensureDashboardBusinessPanels();
  let items = filterByRange(await all("deliveries"), "dashboard"),
    printing = filterByRange(await all("printingOrders"), "dashboard"),
    maintenance = filterByRange(await all("computerMaintenance"), "dashboard"),
    withdrawals = filterByRange(await all("withdrawals"), "dashboard");
  let shopeeProfit = items.reduce(
      (s, x) =>
        s +
        Number(x.revenue || 0) -
        Number(x.fuelValue || 0) -
        Number(x.foodCost || 0),
      0,
    ),
    printingProfit = printing.reduce(
      (s, x) =>
        s +
        Number(x.charged || 0) -
        Number(x.materialCost || 0) -
        Number(x.otherCost || 0),
      0,
    ),
    maintenanceProfit = maintenance.reduce(
      (s, x) =>
        s +
        Number(x.charged || 0) -
        Number(x.partsCost || 0) -
        Number(x.otherCost || 0),
      0,
    ),
    totalProfit = shopeeProfit + printingProfit + maintenanceProfit,
    withdrawn = withdrawals.reduce((s, x) => s + Number(x.amount || 0), 0);
  document.getElementById("dashboardShopeeProfit").textContent =
    money(shopeeProfit);
  document.getElementById("dashboardPrintingBusinessProfit").textContent =
    money(printingProfit);
  document.getElementById("dashboardMaintenanceProfit").textContent =
    money(maintenanceProfit);
  document.getElementById("dashboardTotalProfit").textContent =
    money(totalProfit);
  document.getElementById("dashboardGeneratedProfit").textContent =
    money(totalProfit);
  document.getElementById("dashboardWithdrawnTotal").textContent =
    money(withdrawn);
  document.getElementById("dashboardRetainedBalance").textContent = money(
    totalProfit - withdrawn,
  );
  let target = document.getElementById("withdrawalsList");
  target.innerHTML = withdrawals.length
    ? withdrawals
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .map(
          (x) =>
            "<tr><td>" +
            dateFmt(x.date) +
            "</td><td>" +
            esc(x.description) +
            '</td><td class="red">' +
            money(x.amount) +
            '</td><td><button class="btn btn-secondary" onclick="editWithdrawal(' +
            x.id +
            ')">✎</button><button class="btn btn-secondary" onclick="deleteItem(\'withdrawals\',' +
            x.id +
            ')">×</button></td></tr>',
        )
        .join("")
    : '<tr><td colspan="4" class="empty">Nenhuma retirada registrada no per&iacute;odo.</td></tr>';
}
function clearDashboardBusinessFilters() {
  ["dashboardFrom", "dashboardTo"].forEach((id) => {
    let e = document.getElementById(id);
    if (e) e.value = "";
  });
  renderDashboardBusiness();
}
async function editWithdrawal(id) {
  let item = (await all("withdrawals")).find((x) => x.id === id);
  if (item) openWithdrawal(item);
}
async function refreshOperations() {
  ensureDashboardBusinessPanels();
  await Promise.all([
    renderDeliveries(),
    renderPrintingOrders(),
    renderMaintenance(),
    renderDashboardBusiness(),
  ]);
  await updateOperationsDashboard();
}
setTimeout(() => {
  ensureOperationsDashboard();
  let baseRender = window.render;
  if (baseRender && !window.render.__operationsWrapped) {
    let wrapped = async () => {
      await baseRender();
      await refreshOperations();
    };
    wrapped.__operationsWrapped = true;
    window.render = wrapped;
  }
}, 0);

/* ========================================================================== *
 * Hábitos
 * Rotina recorrente compatível com os hábitos legados.
 * ========================================================================== */
let habitView = "today";
const habitWeekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
function habitDate(d) {
  let x = new Date(d + "T12:00:00");
  return x;
}
function habitISO(d) {
  let x = d instanceof Date ? d : new Date(d),
    p = (n) => String(n).padStart(2, "0");
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
}
function habitScheduled(h, date) {
  let d = habitDate(date),
    days =
      h.frequency === "specific" ? h.weekdays || [] : [0, 1, 2, 3, 4, 5, 6];
  return (h.active !== false && !h.archived && !h.startDate) || false
    ? false
    : days.length
      ? days.includes(d.getDay())
      : true;
}
function habitIsScheduled(h, date) {
  if (h.archived || h.active === false) return false;
  let d = habitDate(date),
    days =
      h.frequency === "specific" ? h.weekdays || [] : [0, 1, 2, 3, 4, 5, 6];
  return (
    (!h.startDate || date >= h.startDate) &&
    (!h.endDate || date <= h.endDate) &&
    days.includes(d.getDay())
  );
}
function habitDoneOn(h, date) {
  return (h.doneDates || []).includes(date);
}
function habitDatesBetween(from, to) {
  let out = [],
    d = habitDate(from),
    end = habitDate(to);
  while (d <= end) {
    out.push(habitISO(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}
function habitRange(view) {
  let now = habitDate(todayISO()),
    start = new Date(now),
    end = new Date(now);
  if (view === "week") {
    let day = now.getDay();
    start.setDate(now.getDate() - day);
    end = new Date(start);
    end.setDate(start.getDate() + 6);
  } else if (view === "month") {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else if (view === "history") {
    start.setDate(now.getDate() - 29);
  }
  return [habitISO(start), habitISO(end)];
}
function habitStreak(h) {
  let d = habitDate(todayISO()),
    count = 0,
    record = 0,
    run = 0;
  for (let i = 0; i < 3660; i++) {
    let iso = habitISO(d);
    if (habitIsScheduled(h, iso) && habitDoneOn(h, iso)) {
      count++;
      run++;
      record = Math.max(record, run);
    } else if (habitIsScheduled(h, iso)) break;
    d.setDate(d.getDate() - 1);
  }
  let all = Array.from(new Set(h.doneDates || [])).sort();
  for (let i = 1; i < all.length; i++) {
    let prev = habitDate(all[i - 1]),
      cur = habitDate(all[i]);
    if ((cur - prev) / 86400000 === 1) run++;
    else run = 1;
    record = Math.max(record, run);
  }
  return { current: count, record };
}
function habitPeriodStats(habits, from, to) {
  let dates = habitDatesBetween(from, to),
    scheduled = 0,
    done = 0;
  dates.forEach((d) =>
    habits.forEach((h) => {
      if (habitIsScheduled(h, d)) {
        scheduled++;
        if (habitDoneOn(h, d)) done++;
      }
    }),
  );
  return {
    scheduled,
    done,
    pct: scheduled ? Math.round((done / scheduled) * 100) : 0,
  };
}
function habitCard(h, date, today = false) {
  let done = habitDoneOn(h, date),
    st = habitStreak(h),
    numeric = h.type === "numeric",
    value = h.values?.[date] ?? "";
  return `<div class="habit-card ${h.archived ? "habit-archived" : ""}"><span class="habit-icon">${esc(h.emoji || "✨")}</span><div class="habit-card-main"><div class="habit-title-row"><span class="habit-card-title">${esc(h.name)}</span><span class="pill">${esc(h.category || "Geral")}</span>${h.archived ? '<span class="pill">Arquivado</span>' : ""}</div><div class="habit-card-meta">${numeric ? `Meta: ${Number(h.target || 0)} ${esc(h.unit || "vezes")} · ${value || 0} hoje` : "Conclusão simples"} · ${h.frequency === "specific" ? (h.weekdays || []).map((d) => habitWeekdays[d]).join(", ") : "Todos os dias"}</div><div class="habit-streak">🔥 ${st.current} dias · recorde ${st.record}</div></div>${today && !h.archived ? (numeric ? `<input data-habit-value="${h.id}" class="field habit-number" type="number" min="0" step="0.1" value="${esc(value)}" placeholder="${esc(h.target || 0)}" onchange="habitValue(${h.id},this.value)"><button class="habit-action ${done ? "done" : ""}" onclick="habitValue(${h.id},document.querySelector('[data-habit-value=\\"${h.id}\\"]')?.value||'')">${done ? "✓" : "○"}</button>` : `<button class="habit-action ${done ? "done" : ""}" onclick="habitToggle(${h.id})">${done ? "✓" : "○"}</button>`) : ""}<div class="habit-card-actions"><button class="btn btn-secondary" onclick="editHabit(${h.id})">✎</button><button class="btn btn-secondary" onclick="archiveHabit(${h.id})">${h.archived ? "↩" : "⌁"}</button><button class="btn btn-secondary" onclick="deleteHabit(${h.id})">×</button></div></div>`;
}
function renderHabits(habits) {
  habits = habits.map((h) => ({
    ...h,
    doneDates: h.doneDates || [],
    values: h.values || {},
    frequency: h.frequency || "daily",
    category: h.category || "Geral",
  }));
  let active = habits.filter((h) => !h.archived && h.active !== false),
    [from, to] = habitRange(habitView),
    stats = habitPeriodStats(active, from, to),
    todayStats = habitPeriodStats(active, todayISO(), todayISO()),
    overview = document.getElementById("habitsOverview");
  if (!overview) return;
  overview.innerHTML = `<div class="habit-summary"><div class="habit-stat"><div class="card-head">Progresso de hoje <span>✓</span></div><div class="value green">${todayStats.done}/${todayStats.scheduled}</div><div class="habit-progress"><div style="width:${todayStats.pct}%"></div></div><div class="sub">${todayStats.pct}% concluído</div></div><div class="habit-stat"><div class="card-head">Sequência atual</div><div class="value yellow">🔥 ${Math.max(0, ...active.map((h) => habitStreak(h).current))}</div><div class="sub">melhor sequência ativa</div></div><div class="habit-stat"><div class="card-head">Consistência</div><div class="value">${stats.pct}%</div><div class="sub">no período selecionado</div></div><div class="habit-stat"><div class="card-head">Hábitos ativos</div><div class="value">${active.length}</div><div class="sub">${habits.filter((h) => h.archived).length} arquivado(s)</div></div></div>`;
  let list = document.getElementById("habitsList"),
    history = document.getElementById("habitsHistory");
  if (habitView === "today") {
    list.innerHTML = `<div class="panel"><div class="habit-toolbar"><div><b>Hábitos de hoje</b><div class="sub">${dateFmt(todayISO())}</div></div><select class="habit-filter" onchange="filterHabitCategory(this.value)"><option value="">Todas as categorias</option>${[...new Set(active.map((h) => h.category))].map((c) => `<option>${esc(c)}</option>`).join("")}</select></div><div id="habitTodayCards">${
      active
        .filter((h) => habitIsScheduled(h, todayISO()))
        .map((h) => habitCard(h, todayISO(), true))
        .join("") ||
      '<div class="habit-empty">Nenhum hábito programado para hoje. Crie um hábito e escolha seus dias.</div>'
    }</div></div>`;
    history.innerHTML = "";
  } else {
    let dates = habitDatesBetween(from, to),
      title =
        habitView === "week"
          ? "Resumo da semana"
          : habitView === "month"
            ? "Calendário do mês"
            : "Últimos 30 dias";
    list.innerHTML = `<div class="panel"><div class="panel-title"><h2>${title}</h2><span class="pill">${stats.done}/${stats.scheduled} conclusões</span></div><div class="habit-calendar">${dates
      .map((d) => {
        let total = active.filter((h) => habitIsScheduled(h, d)).length,
          done = active.filter(
            (h) => habitIsScheduled(h, d) && habitDoneOn(h, d),
          ).length,
          state =
            total && done === total ? "complete" : done ? "partial" : "none";
        return `<div class="habit-day ${state} ${d === todayISO() ? "today" : ""}" title="${dateFmt(d)}"><span>${habitWeekdays[habitDate(d).getDay()]}</span><b>${habitDate(d).getDate()}</b><span>${done}/${total}</span></div>`;
      })
      .join(
        "",
      )}</div><div class="habit-legend"><span><i style="background:var(--green)"></i>Concluído</span><span><i style="background:var(--yellow)"></i>Parcial</span><span><i style="background:#555"></i>Não concluído</span></div></div>`;
    history.innerHTML =
      habitView === "history"
        ? `<div class="panel"><div class="panel-title"><h2>Todos os hábitos</h2><span class="pill">${habits.length} registros</span></div>${habits.map((h) => `<div class="habit-card">${habitCard(h, todayISO(), false)}</div>`).join("") || '<div class="habit-empty">Seu histórico aparecerá aqui.</div>'}</div>`
        : "";
  }
  document.getElementById("habitsMotivation").textContent =
    todayStats.pct === 100
      ? "Tudo concluído hoje. Excelente consistência!"
      : todayStats.done
        ? "Você já começou. Mais um passo para fechar o dia."
        : "Escolha um hábito pequeno para começar agora.";
}
function setHabitView(view) {
  habitView = view;
  document
    .querySelectorAll("[data-habit-view]")
    .forEach((b) => b.classList.toggle("active", b.dataset.habitView === view));
  render();
}
function filterHabitCategory(category) {
  document
    .querySelectorAll("#habitTodayCards .habit-card")
    .forEach(
      (c) =>
        (c.style.display =
          !category || c.querySelector(".pill")?.textContent === category
            ? "flex"
            : "none"),
    );
}
async function habitToggle(id) {
  let h = (await all("habits")).find((x) => x.id === id);
  if (!h) return;
  h.doneDates = h.doneDates || [];
  let d = todayISO();
  h.doneDates.includes(d)
    ? (h.doneDates = h.doneDates.filter((x) => x !== d))
    : h.doneDates.push(d);
  await put("habits", h);
  await render();
}
async function habitValue(id, value) {
  let h = (await all("habits")).find((x) => x.id === id),
    v = Number(value);
  if (!h || !Number.isFinite(v) || v < 0) {
    toast("Informe um valor válido.");
    return;
  }
  h.values = h.values || {};
  h.doneDates = h.doneDates || [];
  h.values[todayISO()] = v;
  let done = v >= Number(h.target || 1);
  h.doneDates = done
    ? [...new Set([...h.doneDates, todayISO()])]
    : h.doneDates.filter((x) => x !== todayISO());
  await put("habits", h);
  await render();
}
async function archiveHabit(id) {
  let h = (await all("habits")).find((x) => x.id === id);
  if (h) {
    h.archived = !h.archived;
    await put("habits", h);
    await render();
    toast(h.archived ? "Hábito arquivado." : "Hábito reativado.");
  }
}
async function deleteHabit(id) {
  if (
    confirm(
      "Excluir este hábito e seu histórico? Esta ação não pode ser desfeita.",
    )
  ) {
    await del("habits", id);
    await render();
    toast("Hábito excluído.");
  }
}
function openHabit(h) {
  let x = h || {},
    days = x.weekdays || [0, 1, 2, 3, 4, 5, 6];
  openModal(
    x.id ? "Editar hábito" : "Novo hábito",
    `<div class="form-row"><div class="field"><label>Nome do hábito</label><input id="habitName" value="${esc(x.name || "")}" placeholder="Ex.: caminhar 20 minutos"></div><div class="field"><label>Emoji</label><input id="habitEmoji" value="${esc(x.emoji || "✨")}" maxlength="4"></div></div><div class="form-row"><div class="field"><label>Categoria</label><input id="habitCategory" value="${esc(x.category || "Geral")}" placeholder="Saúde, foco..."></div><div class="field"><label>Tipo</label><select id="habitType"><option value="simple" ${x.type !== "numeric" ? "selected" : ""}>Conclusão simples</option><option value="numeric" ${x.type === "numeric" ? "selected" : ""}>Meta numérica</option></select></div></div><div class="form-row"><div class="field"><label>Frequência</label><select id="habitFrequency"><option value="daily" ${x.frequency !== "specific" ? "selected" : ""}>Todos os dias</option><option value="specific" ${x.frequency === "specific" ? "selected" : ""}>Dias específicos</option></select></div><div class="field"><label>Meta / unidade</label><div style="display:flex;gap:6px"><input id="habitTarget" type="number" min="0" step="0.1" value="${x.target || ""}" placeholder="Ex.: 8"><input id="habitUnit" value="${esc(x.unit || "vezes")}" placeholder="unidade"></div></div></div><div class="field"><label>Dias programados</label><div style="display:flex;gap:8px;flex-wrap:wrap">${habitWeekdays.map((d, i) => `<label style="display:flex;gap:4px;align-items:center"><input class="habit-weekday" type="checkbox" value="${i}" ${days.includes(i) ? "checked" : ""}>${d}</label>`).join("")}</div></div>`,
    async () => {
      let name = document.getElementById("habitName").value.trim(),
        frequency = document.getElementById("habitFrequency").value;
      if (!name) {
        toast("Digite o nome do hábito.");
        return;
      }
      let weekdays = [
        ...document.querySelectorAll(".habit-weekday:checked"),
      ].map((e) => Number(e.value));
      if (frequency === "specific" && !weekdays.length) {
        toast("Escolha ao menos um dia.");
        return;
      }
      let obj = {
        ...x,
        name,
        emoji: document.getElementById("habitEmoji").value || "✨",
        category:
          document.getElementById("habitCategory").value.trim() || "Geral",
        type: document.getElementById("habitType").value,
        frequency,
        weekdays: frequency === "specific" ? weekdays : [0, 1, 2, 3, 4, 5, 6],
        target: Number(document.getElementById("habitTarget").value) || 0,
        unit: document.getElementById("habitUnit").value.trim() || "vezes",
        active: true,
        archived: x.archived || false,
        doneDates: x.doneDates || [],
        values: x.values || {},
      };
      if (x.id) await put("habits", obj);
      else await add("habits", obj);
      closeModal();
      await render();
      toast("Hábito salvo!");
    },
  );
}
const originalHabitRender = window.render;
window.render = async function () {
  await originalHabitRender();
  let hs = await all("habits");
  renderHabits(hs);
};
