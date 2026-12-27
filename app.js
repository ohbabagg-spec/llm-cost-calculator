(() => {
  // Reference presets (editable in the UI; verify against provider pricing pages before budgeting)
  const models = [
    { name: "Flagship Small / Fast", provider: "Tier A (Fast)", inputPerM: 0.15, outputPerM: 0.60, cacheFactor: 0.5 },
    { name: "Economy Reasoning", provider: "Tier B (Value)", inputPerM: 0.27, outputPerM: 1.10, cacheFactor: 0.25 },
    { name: "Balanced Generalist", provider: "Tier C (Mid)", inputPerM: 1.25, outputPerM: 5.00, cacheFactor: 0.25 },
    { name: "Pro Coding / Agent", provider: "Tier D (Pro)", inputPerM: 3.00, outputPerM: 15.00, cacheFactor: 0.10 },
    { name: "Frontier Heavy", provider: "Tier E (Max)", inputPerM: 10.00, outputPerM: 30.00, cacheFactor: 0.25 },
    { name: "Self-Hosted GPU (Est.)", provider: "Local / vLLM", inputPerM: 0.10, outputPerM: 0.10, cacheFactor: 1.0 }
  ];

  const ids = ["requestsPerDay", "inputTokens", "outputTokens", "agentSteps", "cachePct", "batchPct"];
  const el = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
  const summaryStrip = document.getElementById("summaryStrip");
  const bars = document.getElementById("bars");
  const tableBody = document.getElementById("tableBody");
  const cacheVal = document.getElementById("cacheVal");
  const batchVal = document.getElementById("batchVal");

  const money = (n) => n < 0.01 ? "$0.00" : n < 100 ? `$${n.toFixed(2)}` : `$${Math.round(n).toLocaleString()}`;
  const fmtM = (n) => `${(n / 1e6).toFixed(2)}M`;

  function getParams() {
    return {
      reqPerDay: Math.max(1, Number(el.requestsPerDay.value) || 0),
      inTok: Math.max(0, Number(el.inputTokens.value) || 0),
      outTok: Math.max(0, Number(el.outputTokens.value) || 0),
      steps: Math.max(1, Number(el.agentSteps.value) || 1),
      cacheShare: Math.min(0.9, Math.max(0, Number(el.cachePct.value) / 100)),
      batchDiscount: Math.min(0.5, Math.max(0, Number(el.batchPct.value) / 100))
    };
  }

  function compute(model, p) {
    const monthlyCalls = p.reqPerDay * 30 * p.steps;
    const totalIn = monthlyCalls * p.inTok;
    const totalOut = monthlyCalls * p.outTok;
    const cachedIn = totalIn * p.cacheShare;
    const freshIn = totalIn - cachedIn;
    const rawCost =
      (freshIn / 1e6) * model.inputPerM +
      (cachedIn / 1e6) * model.inputPerM * model.cacheFactor +
      (totalOut / 1e6) * model.outputPerM;
    const monthly = rawCost * (1 - p.batchDiscount);
    const per1k = monthly / ((p.reqPerDay * 30) / 1000);
    return { model, monthly, annual: monthly * 12, per1k, totalIn, totalOut, monthlyCalls };
  }

  function render() {
    const p = getParams();
    cacheVal.textContent = `${Math.round(p.cacheShare * 100)}%`;
    batchVal.textContent = `${Math.round(p.batchDiscount * 100)}%`;

    const rows = models.map((m, idx) => ({ idx, ...compute(m, p) })).sort((a, b) => a.monthly - b.monthly);
    const maxMonthly = Math.max(...rows.map((r) => r.monthly), 0.01);
    const sample = rows[0];

    summaryStrip.innerHTML = [
      ["Monthly Calls", sample.monthlyCalls.toLocaleString()],
      ["Input Tokens / Mo", fmtM(sample.totalIn)],
      ["Output Tokens / Mo", fmtM(sample.totalOut)],
      ["Lowest Estimate", `${money(sample.monthly)}/mo`]
    ].map(([k, v]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");

    bars.innerHTML = rows.map((r, i) => {
      const pct = Math.max(2, (r.monthly / maxMonthly) * 100);
      return `<div class="bar-row">
        <span>${r.model.name}</span>
        <div class="bar-track"><div class="bar-fill ${i === 0 ? "best" : ""}" style="width:${pct}%"></div></div>
        <span class="bar-cost">${money(r.monthly)}</span>
      </div>`;
    }).join("");

    tableBody.innerHTML = rows.map((r) => `<tr>
      <td><strong>${r.model.name}</strong></td>
      <td>${r.model.provider}</td>
      <td><input class="price-edit" type="number" step="0.01" min="0" data-idx="${r.idx}" data-field="inputPerM" value="${r.model.inputPerM}" /></td>
      <td><input class="price-edit" type="number" step="0.01" min="0" data-idx="${r.idx}" data-field="outputPerM" value="${r.model.outputPerM}" /></td>
      <td class="num">${money(r.monthly)}</td>
      <td class="num">${money(r.annual)}</td>
      <td class="num">${money(r.per1k)}</td>
    </tr>`).join("");

    tableBody.querySelectorAll(".price-edit").forEach((inp) => {
      inp.addEventListener("change", () => {
        const idx = Number(inp.dataset.idx);
        models[idx][inp.dataset.field] = Math.max(0, Number(inp.value) || 0);
        render();
      });
    });
  }

  ids.forEach((id) => el[id].addEventListener("input", render));

  document.getElementById("customForm").addEventListener("submit", (e) => {
    e.preventDefault();
    models.push({
      name: document.getElementById("cName").value.trim(),
      provider: document.getElementById("cProvider").value.trim(),
      inputPerM: Math.max(0, Number(document.getElementById("cIn").value) || 0),
      outputPerM: Math.max(0, Number(document.getElementById("cOut").value) || 0),
      cacheFactor: 0.5
    });
    e.target.reset();
    render();
  });

  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    const p = getParams();
    const header = "Model,Provider,Input_$/1M,Output_$/1M,Monthly_USD,Annual_USD,Per_1k_Requests_USD";
    const lines = models.map((m) => {
      const r = compute(m, p);
      return `"${m.name}","${m.provider}",${m.inputPerM},${m.outputPerM},${r.monthly.toFixed(2)},${r.annual.toFixed(2)},${r.per1k.toFixed(4)}`;
    });
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "llm-cost-estimate.csv";
    a.click();
    URL.revokeObjectURL(url);
  });

  render();
})();
