// FRISKY LIFE — camada de armazenamento local (IndexedDB)
const DB_NAME = "frisky-life-db",
  DB_VERSION = 4;
let db;
let currentTxType = "expense";
const storeNames = [
  "transactions",
  "accounts",
  "goals",
  "habits",
  "projects",
  "deliveries",
  "printingOrders",
  "computerMaintenance",
  "withdrawals",
];
function openDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Este navegador não oferece IndexedDB."));
      return;
    }
    let r;
    try {
      r = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (e) {
      reject(e);
      return;
    }
    r.onupgradeneeded = () => {
      let d = r.result;
      storeNames.forEach((s) => {
        if (!d.objectStoreNames.contains(s)) {
          let st = d.createObjectStore(s, {
            keyPath: "id",
            autoIncrement: true,
          });
          st.createIndex("created", "created", { unique: false });
        }
      });
    };
    r.onsuccess = () => {
      db = r.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    r.onerror = () =>
      reject(r.error || new Error("Falha ao abrir banco local"));
    r.onblocked = () =>
      reject(
        new Error(
          "Banco bloqueado por outra aba. Feche outras abas do FRISKY LIFE e tente novamente.",
        ),
      );
  });
}
function all(store) {
  return new Promise((res, rej) => {
    let r = db.transaction(store, "readonly").objectStore(store).getAll();
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function add(store, obj) {
  return new Promise((res, rej) => {
    let r = db
      .transaction(store, "readwrite")
      .objectStore(store)
      .add({ ...obj, created: obj.created || new Date().toISOString() });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function put(store, obj) {
  return new Promise((res, rej) => {
    let r = db.transaction(store, "readwrite").objectStore(store).put(obj);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function del(store, id) {
  return new Promise((res, rej) => {
    let r = db
      .transaction(store, "readwrite")
      .objectStore(store)
      .delete(Number(id));
    r.onsuccess = () => res();
    r.onerror = () => rej(r.error);
  });
}
function saveAccountAndPayment(account) {
  return new Promise((resolve, reject) => {
    let t = db.transaction(["accounts", "transactions"], "readwrite"),
      accounts = t.objectStore("accounts"),
      transactions = t.objectStore("transactions"),
      finished = false;
    const fail = (e) => {
      if (!finished) {
        finished = true;
        reject(
          e instanceof Error
            ? e
            : new Error("Falha ao salvar conta e pagamento."),
        );
      }
    };
    t.onerror = () => fail(t.error);
    t.onabort = () => fail(t.error || new Error("Operação cancelada."));
    t.oncomplete = () => {
      if (!finished) {
        finished = true;
        resolve(account);
      }
    };
    const putAccount = () => {
      let r = accounts.put(account);
      r.onerror = () => fail(r.error);
    };
    const syncPayment = () => {
      if (!account.paid) {
        if (account.paidTransactionId) {
          let r = transactions.delete(Number(account.paidTransactionId));
          r.onerror = () => fail(r.error);
        }
        account.paidTransactionId = null;
        putAccount();
        return;
      }
      let payment = {
        type: "expense",
        amount: Number(account.amount),
        description: "Pagamento: " + account.name,
        category: account.category || "Contas",
        date: todayISO(),
        note: "Conta marcada como paga",
      };
      if (account.paidTransactionId) {
        let r = transactions.get(Number(account.paidTransactionId));
        r.onerror = () => fail(r.error);
        r.onsuccess = () => {
          let existing = r.result;
          if (existing) {
            account.paidTransactionId = existing.id;
            let u = transactions.put({
              ...existing,
              ...payment,
              id: existing.id,
              created: existing.created,
            });
            u.onerror = () => fail(u.error);
            putAccount();
          } else {
            let addRequest = transactions.add({
              ...payment,
              created: new Date().toISOString(),
            });
            addRequest.onerror = () => fail(addRequest.error);
            addRequest.onsuccess = () => {
              account.paidTransactionId = addRequest.result;
              putAccount();
            };
          }
        };
      } else {
        let r = transactions.add({
          ...payment,
          created: new Date().toISOString(),
        });
        r.onerror = () => fail(r.error);
        r.onsuccess = () => {
          account.paidTransactionId = r.result;
          putAccount();
        };
      }
    };
    if (account.id) {
      let r = accounts.get(Number(account.id));
      r.onerror = () => fail(r.error);
      r.onsuccess = () => {
        if (!r.result) fail(new Error("Conta não encontrada."));
        else syncPayment();
      };
    } else {
      account.paid = false;
      account.paidTransactionId = null;
      let r = accounts.add({
        ...account,
        created: account.created || new Date().toISOString(),
      });
      r.onerror = () => fail(r.error);
      r.onsuccess = () => {
        account.id = r.result;
      };
    }
  });
}
const money = (n) =>
  Number(n || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
const dateFmt = (d) => {
  if (!d) return "";
  let [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("pt-BR");
};
const todayISO = () => {
  let d = new Date(),
    pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const monthISO = () => todayISO().slice(0, 7);
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
async function initDefaults() {
  let a = await all("accounts");
  if (!a.length) {
    await add("accounts", {
      name: "MEI",
      amount: 88,
      dueDay: 20,
      category: "Obrigação",
      paid: false,
      recurring: true,
      notes: "Pagamento mensal",
    });
    await add("accounts", {
      name: "Celular das entregas",
      amount: 94,
      dueDay: 10,
      category: "Trabalho",
      paid: false,
      recurring: true,
      notes: "",
    });
    await add("accounts", {
      name: "iCloud",
      amount: 20,
      dueDay: 5,
      category: "Assinatura",
      paid: false,
      recurring: true,
      notes: "",
    });
    await add("accounts", {
      name: "Última parcela",
      amount: 222,
      dueDate: "2026-12-31",
      category: "Parcela",
      paid: false,
      recurring: false,
      notes: "Última parcela; encerra em dezembro de 2026",
    });
  }
  let g = await all("goals");
  if (!g.length)
    await add("goals", {
      name: "Primeira reserva de segurança",
      target: 500,
      current: 0,
      category: "Financeiro",
      active: true,
    });
  let h = await all("habits");
  if (!h.length) {
    await add("habits", {
      name: "Registrar meus gastos",
      emoji: "💸",
      active: true,
    });
    await add("habits", { name: "Revisar meu dia", emoji: "🧠", active: true });
  }
}
