(() => {
  const $ = (selector) => document.querySelector(selector);
  const bank = window.ESSAY_TOPICS || { historical: [], created: [] };
  const storageKey = "fatec-essay-v1";
  const readStore = () => { try { return JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch { return {}; } };
  let data = readStore();
  let draft = data.draft || { type: "historical", topicId: bank.historical[0]?.id || "", genre: "dissertativo", title: "", text: "", step: "theme" };
  const escapeSelector = (value) => window.CSS?.escape ? CSS.escape(value) : value.replace(/[^a-zA-Z0-9_-]/g, "");
  const topicsFor = (type) => type === "created" ? bank.created : bank.historical;
  const currentTopic = () => topicsFor(draft.type).find((topic) => topic.id === draft.topicId) || topicsFor(draft.type)[0];

  function saveDraft() {
    draft.type = $("#essayTopicType").value;
    draft.genre = $("#essayGenre").value;
    draft.title = $("#essayTitleInput").value;
    draft.text = $("#essayText").value;
    data = { ...data, draft, history: data.history || [] };
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      $("#essayDraftStatus").textContent = "Rascunho salvo neste navegador";
    } catch {
      $("#essayDraftStatus").textContent = "Não foi possível salvar o rascunho neste navegador";
    }
    updateCounter();
  }

  function updateCounter() {
    const text = $("#essayText").value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    $("#essayCounter").textContent = `${words} ${words === 1 ? "palavra" : "palavras"} · ${$("#essayText").value.length} caracteres`;
  }

  function makeSourceLink(label, url) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    return link;
  }

  function sourceContent(topic) {
    const content = document.createElement("div");
    content.className = "essay-source-content";
    const note = document.createElement("p");
    note.className = "essay-source-disclaimer";
    note.textContent = topic.examUrl
      ? "Abaixo estão resumos didáticos dos textos de apoio da prova. Abra o caderno original para ler a coletânea completa."
      : "Estes textos de apoio foram escritos para o simulador. Não são trechos de provas Fatec.";
    content.append(note);
    (topic.supports || []).forEach((support) => {
      const card = document.createElement("article");
      card.className = "essay-source-card";
      const heading = document.createElement("h4");
      heading.textContent = support.label;
      const summary = document.createElement("p");
      summary.textContent = support.summary;
      const source = document.createElement("small");
      source.textContent = support.source;
      card.append(heading, summary, source);
      content.append(card);
    });
    const links = document.createElement("div");
    links.className = "essay-source-links";
    if (topic.examUrl) links.append(makeSourceLink("Abrir a prova original e a coletânea completa (PDF)", topic.examUrl));
    (topic.referenceLinks || []).forEach((reference) => links.append(makeSourceLink(reference.label, reference.url)));
    if (links.childElementCount) content.append(links);
    return content;
  }

  function topicSupportDetails(topic) {
    const details = document.createElement("details");
    details.className = "essay-topic-support";
    const summary = document.createElement("summary");
    summary.textContent = "Ver textos motivadores e referências";
    details.append(summary, sourceContent(topic));
    return details;
  }

  function updateGenreForTopic() {
    const topic = currentTopic();
    if (!topic) return;
    const select = $("#essayGenre");
    const allowed = topic.allowedGenres || ["dissertativo", "narrativo"];
    Array.from(select.options).forEach((option) => { option.disabled = !allowed.includes(option.value); });
    if (!allowed.includes(draft.genre)) draft.genre = allowed[0];
    select.value = draft.genre;
    const notice = $("#essayGenreNotice");
    if (draft.type === "created") {
      notice.textContent = "Tema criado para treino: você pode praticar os dois gêneros.";
    } else if (allowed.length === 1) {
      notice.textContent = `${topic.period}: a proposta pediu somente texto dissertativo-argumentativo. A opção narrativa fica indisponível.`;
    } else {
      notice.textContent = `${topic.period}: o comando da prova permitiu escolher entre texto dissertativo-argumentativo e narrativo.`;
    }
    if (topic.specialCommand) notice.textContent += ` ${topic.specialCommand}`;
    const writingSources = $("#essayWritingSources");
    if (writingSources) writingSources.replaceChildren(sourceContent(topic));
  }

  function renderTopics() {
    const type = $("#essayTopicType").value;
    const list = $("#essayTopicList");
    const topics = topicsFor(type);
    if (!topics.some((topic) => topic.id === draft.topicId)) draft.topicId = topics[0]?.id || "";
    list.replaceChildren();
    topics.forEach((topic, index) => {
      const entry = document.createElement("div");
      entry.className = "essay-topic-entry";
      const label = document.createElement("label");
      label.className = "essay-topic-option" + (topic.id === draft.topicId ? " selected" : "");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "essayTopic";
      radio.value = topic.id;
      radio.checked = topic.id === draft.topicId;
      radio.id = `essay-topic-${index}`;
      const content = document.createElement("span");
      content.className = "essay-topic-content";
      const meta = document.createElement("span");
      meta.className = "essay-topic-meta";
      const badge = document.createElement("span");
      badge.className = type === "created" ? "essay-origin created" : "essay-origin historic";
      badge.textContent = type === "created" ? "CRIADO PARA TREINO · NÃO CAIU NA PROVA" : `FATEC · ${topic.period}`;
      const title = document.createElement("strong");
      title.textContent = topic.title;
      const relation = document.createElement("small");
      relation.textContent = type === "created" ? topic.relation : `Tema real · fonte do arquivo: ${topic.source}`;
      const genreHint = document.createElement("small");
      genreHint.className = "essay-topic-genre-hint";
      const allowedGenres = topic.allowedGenres || ["dissertativo", "narrativo"];
      genreHint.textContent = type === "created"
        ? "Treino autoral: escolha entre os dois gêneros."
        : allowedGenres.length === 1
          ? "Esta prova pediu somente dissertação argumentativa."
          : "Nesta prova, a pessoa podia escolher entre dissertação e narrativa.";
      meta.append(badge);
      content.append(meta, title, relation, genreHint);
      label.append(radio, content);
      radio.addEventListener("change", () => {
        draft.topicId = topic.id;
        list.querySelectorAll(".essay-topic-option").forEach((card) => card.classList.toggle("selected", card.contains(radio)));
        updateGenreForTopic();
        $("#essaySelectedTopic").textContent = `Tema: ${topic.title}`;
        saveDraft();
      });
      entry.append(label, topicSupportDetails(topic));
      list.append(entry);
    });
    $("#essaySourceNote").classList.toggle("hidden", type === "created");
    updateGenreForTopic();
    saveDraft();
  }

  function openSection() {
    document.querySelectorAll(".view").forEach((view) => view.classList.add("hidden"));
    $("#essay").classList.remove("hidden");
    showStep(draft.step || "theme");
    window.scrollTo({ top: 0, behavior: "smooth" });
    $(draft.step === "writing" ? "#essayWritingTab" : "#essayThemeTab").focus({ preventScroll: true });
  }

  function showStep(step) {
    draft.step = step === "writing" ? "writing" : "theme";
    $("#essayThemeStep").classList.toggle("hidden", draft.step !== "theme");
    $("#essayWritingStep").classList.toggle("hidden", draft.step !== "writing");
    $("#essayThemeTab").setAttribute("aria-selected", String(draft.step === "theme"));
    $("#essayWritingTab").setAttribute("aria-selected", String(draft.step === "writing"));
    const topic = currentTopic();
    $("#essaySelectedTopic").textContent = topic ? `Tema: ${topic.title}` : "Escolha um tema para começar.";
    updateGenreForTopic();
    saveDraft();
    $(draft.step === "writing" ? "#essayWritingTab" : "#essayThemeTab").focus({ preventScroll: true });
  }

  function showHome() {
    document.querySelectorAll(".view").forEach((view) => view.classList.add("hidden"));
    $("#home").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function appendList(parent, title, values, className) {
    if (!values?.length) return;
    const section = document.createElement("section");
    section.className = className;
    const heading = document.createElement("h3");
    heading.textContent = title;
    const list = document.createElement("ul");
    values.forEach((value) => { const item = document.createElement("li"); item.textContent = value; list.append(item); });
    section.append(heading, list);
    parent.append(section);
  }

  function renderAnalysis(result, theme, title) {
    const root = $("#essayAnalysis");
    root.replaceChildren();
    root.classList.remove("hidden");
    const head = document.createElement("div");
    head.className = "essay-result-head";
    const scoreBlock = document.createElement("div");
    scoreBlock.className = "essay-result-score";
    const score = Number(result.score);
    const scoreValue = document.createElement("strong");
    scoreValue.textContent = `${Number.isFinite(score) ? Math.round(Math.max(0, Math.min(100, score))) : "—"}`;
    const scoreCaption = document.createElement("span");
    scoreCaption.textContent = "ESTIMATIVA / 100";
    scoreBlock.append(scoreValue, scoreCaption);
    const resultIntro = document.createElement("div");
    const label = document.createElement("span");
    label.className = "step-label";
    label.textContent = "SUA DEVOLUTIVA";
    const resultTitle = document.createElement("h2");
    resultTitle.textContent = "Veja onde avançar";
    const summary = document.createElement("p");
    summary.textContent = result.summary || "Use os comentários abaixo para revisar sua redação.";
    resultIntro.append(label, resultTitle, summary);
    head.append(resultIntro, scoreBlock);
    root.append(head);

    const bars = document.createElement("div");
    bars.className = "essay-score-bars";
    [["Conteúdo e organização", result.contentScore], ["Escrita e norma-padrão", result.languageScore]].forEach(([name, value]) => {
      const row = document.createElement("div"); row.className = "essay-score-row";
      const top = document.createElement("div"); top.className = "essay-score-row-label";
      const n = document.createElement("span"); n.textContent = name;
      const val = document.createElement("strong"); val.textContent = `${Number.isFinite(Number(value)) ? Math.round(Math.max(0, Math.min(50, Number(value)))) : "—"} / 50`;
      const track = document.createElement("div"); track.className = "essay-score-track";
      const fill = document.createElement("span"); fill.style.width = `${Number.isFinite(Number(value)) ? Math.max(0, Math.min(100, Number(value) * 2)) : 0}%`;
      track.append(fill); top.append(n, val); row.append(top, track); bars.append(row);
    });
    root.append(bars);

    const observations = document.createElement("div");
    observations.className = "essay-observations";
    [["Aderência ao tema e ao gênero", result.themeFit], ["Organização das ideias", result.organization], [draft.genre === "narrativo" ? "Construção da narrativa" : "Tese e argumentos", result.development], ["Escrita", result.languageFeedback]].forEach(([heading, text]) => {
      if (!text) return;
      const card = document.createElement("article"); card.className = "essay-observation";
      const h = document.createElement("h3"); h.textContent = heading;
      const p = document.createElement("p"); p.textContent = text;
      card.append(h, p); observations.append(card);
    });
    root.append(observations);
    appendList(root, "O que você já fez bem", result.strengths, "essay-feedback-list positive");
    appendList(root, "O que vale revisar", result.revisionPriorities, "essay-feedback-list revise");
    appendList(root, "Sinais que pedem atenção", result.zeroRisk, "essay-feedback-list attention");

    if (result.revisions?.length) {
      const details = document.createElement("details"); details.className = "essay-revision-details";
      const summaryEl = document.createElement("summary"); summaryEl.textContent = "Ver sugestões em trechos específicos";
      const list = document.createElement("div"); list.className = "essay-revision-list";
      result.revisions.forEach((entry) => {
        const card = document.createElement("article"); card.className = "essay-revision-item";
        const quote = document.createElement("blockquote"); quote.textContent = entry.quote || "Trecho a revisar";
        const why = document.createElement("p"); why.textContent = entry.why || "";
        const suggestion = document.createElement("p"); suggestion.className = "essay-revision-suggestion"; suggestion.textContent = entry.suggestion ? `Uma opção: ${entry.suggestion}` : "";
        card.append(quote, why, suggestion); list.append(card);
      });
      details.append(summaryEl, list); root.append(details);
    }
    if (result.nextStep) { const next = document.createElement("p"); next.className = "essay-next-step"; next.textContent = `Próximo passo: ${result.nextStep}`; root.append(next); }
    const footnote = document.createElement("p"); footnote.className = "essay-result-footnote"; footnote.textContent = `Tema: ${theme.title}${title ? ` · Título: ${title}` : ""}. Estimativa automática para estudo; a nota oficial depende da banca.`; root.append(footnote);
    root.focus({ preventScroll: true });
  }

  function renderHistory() {
    const list = $("#essayHistory");
    list.replaceChildren();
    const entries = (data.history || []).slice(0, 5);
    if (!entries.length) { const empty = document.createElement("p"); empty.textContent = "Suas análises recentes aparecerão aqui e ficarão salvas neste navegador."; list.append(empty); return; }
    entries.forEach((entry) => {
      const row = document.createElement("article"); row.className = "essay-history-item";
      const text = document.createElement("div");
      const title = document.createElement("strong"); title.textContent = entry.topic;
      const date = document.createElement("small"); date.textContent = new Date(entry.date).toLocaleString("pt-BR");
      text.append(title, date);
      const score = document.createElement("span"); score.className = "essay-history-score"; score.textContent = `${entry.score}/100`;
      row.append(text, score); list.append(row);
    });
  }

  async function analyze() {
    const status = $("#essayConnectionStatus");
    const button = $("#essayAnalyzeBtn");
    const endpoint = String(window.FATEC_ESSAY_API_URL || "").trim();
    const topic = currentTopic();
    if (!topic) { status.textContent = "Escolha um tema antes de pedir a análise."; return; }
    if (!$("#essayText").value.trim()) { status.textContent = "Escreva sua redação antes de pedir a análise."; $("#essayText").focus(); return; }
    if (!endpoint) { status.textContent = "A IA ainda não está conectada. Configure o Worker seguindo LEIA-ME-REDACAO.md; sua redação continua salva localmente."; return; }
    button.disabled = true; button.setAttribute("aria-busy", "true"); status.textContent = "Analisando tema, organização e escrita…";
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: topic.title, topicType: draft.type, genre: draft.genre, title: $("#essayTitleInput").value.trim(), essay: $("#essayText").value.trim() }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || `O serviço retornou o erro ${response.status}.`);
      const result = payload.result || payload;
      if (!Number.isFinite(Number(result.score))) throw new Error("A análise voltou em um formato inesperado. Tente novamente.");
      renderAnalysis(result, topic, $("#essayTitleInput").value.trim());
      const entry = { date: new Date().toISOString(), topic: topic.title, score: Math.round(Math.max(0, Math.min(100, Number(result.score)))), result };
      data.history = [entry, ...(data.history || [])].slice(0, 10); data.draft = draft;
      localStorage.setItem(storageKey, JSON.stringify(data));
      renderHistory(); status.textContent = "Análise concluída. Ela foi salva somente neste navegador.";
    } catch (error) {
      status.textContent = error.message || "Não consegui analisar agora. Confira a conexão e tente outra vez.";
    } finally {
      button.disabled = false; button.removeAttribute("aria-busy");
    }
  }

  $("#essayBtn").addEventListener("click", openSection);
  $("#essayBack").addEventListener("click", showHome);
  $("#essayTopicType").value = draft.type;
  $("#essayGenre").value = draft.genre;
  $("#essayTitleInput").value = draft.title || "";
  $("#essayText").value = draft.text || "";
  $("#essayTopicType").addEventListener("change", () => { draft.type = $("#essayTopicType").value; draft.topicId = ""; renderTopics(); });
  $("#essayGenre").addEventListener("change", saveDraft);
  $("#essayWritingSourcesToggle").addEventListener("click", () => {
    const panel = $("#essayWritingSources");
    const opening = panel.classList.contains("hidden");
    panel.classList.toggle("hidden", !opening);
    $("#essayWritingSourcesToggle").setAttribute("aria-expanded", String(opening));
  });
  $("#essayTitleInput").addEventListener("input", saveDraft);
  $("#essayText").addEventListener("input", saveDraft);
  $("#essayAnalyzeBtn").addEventListener("click", analyze);
  $("#essayToWriting").addEventListener("click", () => { if (!currentTopic()) { $("#essayConnectionStatus").textContent = "Escolha um tema para continuar."; return; } showStep("writing"); });
  $("#essayChangeTopic").addEventListener("click", () => showStep("theme"));
  $("#essayThemeTab").addEventListener("click", () => showStep("theme"));
  $("#essayWritingTab").addEventListener("click", () => { if (currentTopic()) showStep("writing"); });
  const rulesButton = $("#essayRulesToggle");
  const rulesPopover = $("#essayRulesPopover");
  const closeRules = () => { rulesPopover.classList.add("hidden"); rulesButton.setAttribute("aria-expanded", "false"); rulesButton.focus(); };
  rulesButton.addEventListener("click", () => { const opening = rulesPopover.classList.contains("hidden"); rulesPopover.classList.toggle("hidden", !opening); rulesButton.setAttribute("aria-expanded", String(opening)); if (opening) $("#essayRulesClose").focus(); });
  $("#essayRulesClose").addEventListener("click", closeRules);
  const ruleTabs = Array.from(document.querySelectorAll(".essay-rule-tab"));
  function selectRuleTab(tab) {
    ruleTabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute("aria-controls"));
      panel.classList.toggle("hidden", !selected);
    });
  }
  if (ruleTabs.length) selectRuleTab(ruleTabs[0]);
  ruleTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectRuleTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? ruleTabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + ruleTabs.length) % ruleTabs.length;
      selectRuleTab(ruleTabs[next]);
      ruleTabs[next].focus();
    });
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !rulesPopover.classList.contains("hidden")) closeRules(); });
  renderTopics(); renderHistory(); updateCounter();
})();
