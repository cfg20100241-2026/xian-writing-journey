(function () {
  const CHAPTERS = [...(window.XIAN_CHAPTERS_PART1 || []), ...(window.XIAN_CHAPTERS_PART2 || [])];
  const ARCS = window.XIAN_ARCS || [];
  const COUNTRIES = window.XIAN_COUNTRIES || [
    { id: "kz", name: "哈萨克斯坦", city: "阿拉木图", food: "马肉纳仁和奶茶", landmark: "天山雪峰" }
  ];
  const VISUALS = window.XIAN_VISUALS || { CHARACTERS: {}, SCENES: {}, getCharacterKey: () => "zhang" };
  const ITEMS = window.XIAN_CULTURAL_ITEMS || {};
  const CHAPTER_ITEMS = window.XIAN_CHAPTER_ITEMS || {};
  const AUTH = window.XIAN_AUTH;

  const state = {
    view: "overview", // overview | chapter | patterns | portfolio | teacher
    currentChapterId: CHAPTERS[0]?.id || "ch1",
    currentStep: "scene", // scene | patterns | practice | model | write
    sortMode: "story",
    modelHighlight: true,
    patternSearch: "",
    dialogueIdx: 0,
    showFullTranscript: false,
    selectedTeacherStudentId: null
  };

  function getStudent() {
    return AUTH ? AUTH.getCurrentStudent() : null;
  }

  function getCountry() {
    const stu = getStudent();
    const cid = stu?.countryId || "kz";
    return COUNTRIES.find((c) => c.id === cid) || COUNTRIES[0];
  }

  function tpl(str) {
    const c = getCountry();
    return String(str || "")
      .replace(/\{country\}/g, c.name)
      .replace(/\{city\}/g, c.city)
      .replace(/\{food\}/g, c.food)
      .replace(/\{landmark\}/g, c.landmark);
  }

  function getChapter(id) {
    return CHAPTERS.find((c) => c.id === id) || CHAPTERS[0];
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 智能优选自然中文神经人声
  let currentTtsBtn = null;
  let cachedVoices = [];
  function refreshVoices() {
    if ("speechSynthesis" in window) {
      cachedVoices = window.speechSynthesis.getVoices() || [];
    }
  }
  if ("speechSynthesis" in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  function pickBestChineseVoice() {
    if (!cachedVoices.length) refreshVoices();
    const zhVoices = cachedVoices.filter((v) => /zh|cmn|chinese/i.test(v.lang || "") || /Chinese|中文|普通话/i.test(v.name || ""));
    if (!zhVoices.length) return null;
    const score = (v) => {
      const n = (v.name || "").toLowerCase();
      let s = 0;
      if (/zh[-_]?cn/i.test(v.lang)) s += 10;
      if (/natural|online|neural/i.test(n)) s += 60;
      if (/xiaoxiao/i.test(n)) s += 40;
      else if (/xiaoyi|yunxi|yunjian|yunyang/i.test(n)) s += 35;
      else if (/google/i.test(n)) s += 25;
      else if (/tingting|ting-ting/i.test(n)) s += 20;
      if (/huihui|kangkang|yaoyao/i.test(n) && !/online|natural/i.test(n)) s -= 20;
      return s;
    };
    return [...zhVoices].sort((a, b) => score(b) - score(a))[0];
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (currentTtsBtn) {
      currentTtsBtn.classList.remove("speaking");
      currentTtsBtn.textContent = currentTtsBtn.dataset.label || "🔊 听读";
      currentTtsBtn = null;
    }
  }

  function speakChinese(rawText, btn) {
    if (!("speechSynthesis" in window)) {
      alert("当前浏览器暂不支持语音朗读，建议使用 Microsoft Edge 浏览器以获得自然人声。");
      return;
    }
    if (currentTtsBtn === btn) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const clean = tpl(rawText).replace(/\[\/?p\d+\]/g, "");
    const utter = new SpeechSynthesisUtterance(clean);
    const best = pickBestChineseVoice();
    if (best) {
      utter.voice = best;
      utter.lang = best.lang || "zh-CN";
      utter.rate = /natural|online/i.test(best.name) ? 1.0 : 0.94;
    } else {
      utter.lang = "zh-CN";
      utter.rate = 0.94;
    }
    utter.pitch = 1.02;
    currentTtsBtn = btn;
    btn.classList.add("speaking");
    btn.textContent = "⏹ 停止";
    utter.onend = () => stopSpeech();
    utter.onerror = () => stopSpeech();
    window.speechSynthesis.speak(utter);
  }

  function formatPatternText(text, chapter) {
    const safe = escapeHtml(tpl(text));
    return safe.replace(/\[p(\d+)\](.*?)\[\/p\1\]/g, (_, idx, inner) => {
      const pIdx = Number(idx);
      const pat = chapter.patterns[pIdx];
      const title = pat ? `点击查看句型：${pat.name}` : "核心句型";
      return `<span class="hl-pattern" data-chapter="${chapter.id}" data-pidx="${pIdx}" title="${escapeHtml(title)}">${inner}</span>`;
    });
  }

  function renderFormulaBlocks(pattern) {
    const keywords = pattern.name
      .replace(/[（(][^）)]*[）)]/g, "")
      .split(/[…\.，,、\/\+]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !/^[A-Za-z]+$/.test(s));

    const parts = pattern.formula.split(/\s*\+\s*/);
    return parts
      .map((part, idx) => {
        const trimmed = part.trim();
        const isKey = keywords.some((k) => trimmed === k || (k.length >= 2 && trimmed.includes(k) && trimmed.length <= k.length + 4));
        return `${idx > 0 ? `<span class="f-plus">+</span>` : ""}<span class="f-block ${isKey ? "key" : "slot"}">${escapeHtml(trimmed)}</span>`;
      })
      .join("");
  }

  function highlightExample(exText, pattern) {
    const safe = escapeHtml(exText);
    try {
      const re = new RegExp(pattern.detectRegex);
      const m = safe.match(re);
      if (m && m[0]) return safe.replace(m[0], `<span class="ex-hl">${m[0]}</span>`);
    } catch (e) {}
    return safe;
  }

  // ==================== 独立账号门户控制 ====================
  function showAuthGate() {
    const gate = document.getElementById("authGate");
    gate.classList.remove("hidden");

    const users = Object.values(AUTH.loadAllUsers());
    const quickBox = document.getElementById("quickAccountsBox");
    if (users.length > 0) {
      quickBox.classList.remove("hidden");
      quickBox.innerHTML = `
        <div style="font-size:12px;color:var(--ink-secondary);font-weight:600;">⚡ 本机已有学生账号（点击快速登录）：</div>
        <div class="quick-acc-list">
          ${users
            .map((u) => {
              const st = AUTH.computeStudentStats(u);
              return `<button class="quick-acc-btn" data-quick-sid="${escapeHtml(u.studentId)}">
                ${u.gender === "f" ? "👧" : "👦"} ${escapeHtml(u.name)}（${escapeHtml(u.studentId)} · ${st.doneCount}/14幕）
              </button>`;
            })
            .join("")}
        </div>
      `;
      quickBox.querySelectorAll("[data-quick-sid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const res = AUTH.quickLoginStudent(btn.dataset.quickSid);
          if (res.ok) enterAppAfterAuth();
        });
      });
    } else {
      quickBox.classList.add("hidden");
    }
  }

  function hideAuthGate() {
    document.getElementById("authGate").classList.add("hidden");
  }

  function enterAppAfterAuth() {
    hideAuthGate();
    const session = AUTH.getSession();
    if (!session) {
      showAuthGate();
      return;
    }
    if (session.role === "teacher") {
      state.view = "teacher";
    } else {
      state.view = "overview";
      syncStudentControls();
    }
    renderMain();
  }

  function syncStudentControls() {
    const stu = getStudent();
    const countrySelect = document.getElementById("countrySelect");
    if (countrySelect && stu) countrySelect.value = stu.countryId || "kz";
    const genderBtns = document.querySelectorAll("[data-gender]");
    const g = stu?.gender || "m";
    genderBtns.forEach((b) => b.classList.toggle("active", b.dataset.gender === g));
  }

  function updateHeaderUI() {
    const session = AUTH.getSession();
    const badgeText = document.getElementById("userBadgeText");
    const isTeacher = session?.role === "teacher";

    document.getElementById("countryPickerBox").classList.toggle("hidden", isTeacher);
    document.getElementById("genderToggle").classList.toggle("hidden", isTeacher);
    document.getElementById("progressPill").classList.toggle("hidden", isTeacher);
    document.getElementById("btnOverview").classList.toggle("hidden", isTeacher);
    document.getElementById("btnPatterns").classList.toggle("hidden", isTeacher);
    document.getElementById("btnPortfolio").classList.toggle("hidden", isTeacher);
    document.getElementById("sidebar").classList.toggle("hidden", isTeacher);
    document.getElementById("appShell").style.gridTemplateColumns = isTeacher ? "1fr" : "";

    if (isTeacher) {
      badgeText.textContent = "👩‍🏫 教师管理模式";
    } else {
      const stu = getStudent();
      if (stu) {
        badgeText.textContent = `${stu.name} (${stu.studentId})`;
        const doneCount = Object.values(stu.completed || {}).filter(Boolean).length;
        document.getElementById("progressText").textContent = `已完成 ${doneCount} / ${CHAPTERS.length} 幕`;
      } else {
        badgeText.textContent = "未登录";
      }
    }
  }

  function renderSidebar() {
    const stu = getStudent();
    const completed = stu?.completed || {};
    const nav = document.getElementById("chapterNav");
    const sortBtn = document.getElementById("btnSortToggle");
    sortBtn.textContent = state.sortMode === "story" ? "按故事线 ⇄" : "按原课号 ⇄";

    let html = "";
    if (state.sortMode === "story") {
      ARCS.forEach((arc) => {
        const items = CHAPTERS.filter((c) => c.arcId === arc.id);
        html += `<div class="arc-group-label">${escapeHtml(arc.title)}</div>`;
        items.forEach((ch) => {
          const isActive = state.view === "chapter" && state.currentChapterId === ch.id;
          const isDone = !!completed[ch.id];
          html += `
            <button class="nav-item ${isActive ? "active" : ""} ${isDone ? "done" : ""}" data-open-chapter="${ch.id}">
              <span class="nav-num">${isDone ? "✓" : ch.order}</span>
              <span class="nav-info">
                <div class="nav-title">${escapeHtml(ch.title)}</div>
                <div class="nav-meta">
                  <span>第${ch.order}幕</span><span>·</span><span>原第${ch.origLesson}课</span>
                </div>
              </span>
            </button>
          `;
        });
      });
    } else {
      const sorted = [...CHAPTERS].sort((a, b) => a.origLesson - b.origLesson);
      html += `<div class="arc-group-label">《发展汉语·中级写作Ⅰ》原教材顺序</div>`;
      sorted.forEach((ch) => {
        const isActive = state.view === "chapter" && state.currentChapterId === ch.id;
        const isDone = !!completed[ch.id];
        html += `
          <button class="nav-item ${isActive ? "active" : ""} ${isDone ? "done" : ""}" data-open-chapter="${ch.id}">
            <span class="nav-num">${isDone ? "✓" : ch.origLesson}</span>
            <span class="nav-info">
              <div class="nav-title">原第${ch.origLesson}课 · ${escapeHtml(ch.title)}</div>
              <div class="nav-meta">
                <span>故事第${ch.order}幕</span><span>·</span><span>${escapeHtml(ch.taskType)}</span>
              </div>
            </span>
          </button>
        `;
      });
    }
    nav.innerHTML = html;
  }

  function setTopNavActive() {
    document.getElementById("btnOverview").classList.toggle("active", state.view === "overview");
    document.getElementById("btnPatterns").classList.toggle("active", state.view === "patterns");
    document.getElementById("btnPortfolio").classList.toggle("active", state.view === "portfolio");
  }

  function renderMain() {
    const session = AUTH.getSession();
    if (!session) {
      showAuthGate();
      return;
    }
    updateHeaderUI();
    if (session.role !== "teacher") {
      renderSidebar();
      setTopNavActive();
      syncStudentControls();
    }

    const stage = document.getElementById("mainStage");
    if (session.role === "teacher" || state.view === "teacher") {
      renderTeacherDashboard(stage);
    } else if (state.view === "overview") {
      renderOverview(stage);
    } else if (state.view === "chapter") {
      renderChapter(stage, getChapter(state.currentChapterId));
    } else if (state.view === "patterns") {
      renderPatternsPage(stage);
    } else if (state.view === "portfolio") {
      renderPortfolioPage(stage);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== 1. 路线总览页 ====================
  function renderOverview(stage) {
    const stu = getStudent();
    const st = stu ? AUTH.computeStudentStats(stu) : { doneCount: 0, accuracy: 0, essayCount: 0 };
    const completed = stu?.completed || {};
    const nextChapter = CHAPTERS.find((c) => !completed[c.id]) || CHAPTERS[0];
    const totalPatterns = CHAPTERS.reduce((sum, c) => sum + c.patterns.length, 0);

    let arcsHtml = "";
    ARCS.forEach((arc) => {
      const list = CHAPTERS.filter((c) => c.arcId === arc.id);
      arcsHtml += `
        <section class="arc-section">
          <div class="arc-header">
            <h3>${escapeHtml(arc.title)}</h3>
            <span>${escapeHtml(arc.subtitle)}</span>
          </div>
          <div class="chapter-grid">
            ${list
              .map((ch) => {
                const isDone = !!completed[ch.id];
                const scene = VISUALS.SCENES[ch.id];
                return `
                  <article class="chapter-card" data-open-chapter="${ch.id}">
                    <div class="card-scene-strip" style="background:${scene ? scene.sky : "#333"};">
                      <img src="assets/scenes/${ch.id}.jpg" alt="${escapeHtml(ch.title)}" onerror="this.style.display='none';" />
                    </div>
                    ${isDone ? `<span class="stamp-done">✓ ${escapeHtml(ch.stamp)}</span>` : ""}
                    <div class="card-top">
                      <span class="card-order">第 ${ch.order} 幕</span>
                      <span class="card-orig">原第 ${ch.origLesson} 课 · ${escapeHtml(ch.taskType)}</span>
                    </div>
                    <h4 class="card-title">${escapeHtml(ch.title)}</h4>
                    <div class="card-loc">📍 ${escapeHtml(ch.location)}</div>
                    <div class="card-patterns">
                      ${ch.patterns.map((p) => `<span class="pattern-chip">${escapeHtml(p.name)}</span>`).join("")}
                    </div>
                  </article>
                `;
              })
              .join("")}
          </div>
        </section>
      `;
    });

    stage.innerHTML = `
      <section class="hero-banner" style="background:linear-gradient(125deg, rgba(35,20,16,0.82), rgba(126,32,33,0.72)), url('assets/scenes/ch14.jpg') center/cover no-repeat;">
        <span class="hero-tag">欢迎回来，${escapeHtml(stu?.name || "同学")}（${escapeHtml(getCountry().name)}）· 个人学习记录自动留痕</span>
        <h2>丝路长安 · 开启你的西安实景写作之旅</h2>
        <p>
          漫步曲江校园、永宁门城墙、碑林古碑、钟楼盘道与洒金桥烟火面馆——在 14 个西安实景与中亚丝路交际场景中，边品尝陕西油泼面与中亚手抓饭，边掌握全册核心句型与方格稿纸写作！
        </p>
        <div class="hero-cta-row">
          <button class="btn-gold" data-open-chapter="${nextChapter.id}">
            ${st.doneCount > 0 ? `继续旅程：第 ${nextChapter.order} 幕` : "从第 1 幕开始旅程 →"}
          </button>
          <button class="btn-ghost" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.34)" id="heroGoPortfolio">
            查看我的学习留痕与档案
          </button>
        </div>
        <div class="hero-stats">
          <div class="hero-stat"><strong>${st.doneCount} / 14</strong> 已获长安印章</div>
          <div class="hero-stat"><strong>${st.essayCount}</strong> 篇已保存作文</div>
          <div class="hero-stat"><strong>${st.accuracy}%</strong> 闯关练习正确率</div>
          <div class="hero-stat"><strong>${totalPatterns}</strong> 个核心句型</div>
        </div>
      </section>
      ${arcsHtml}
    `;

    document.getElementById("heroGoPortfolio").addEventListener("click", () => {
      state.view = "portfolio";
      renderMain();
    });
  }

  // ==================== 2. 单幕学习页 ====================
  function renderChapter(stage, ch) {
    const stu = getStudent();
    const isDone = !!stu?.completed?.[ch.id];
    const idx = CHAPTERS.findIndex((c) => c.id === ch.id);
    const prevCh = idx > 0 ? CHAPTERS[idx - 1] : null;
    const nextCh = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

    const tabs = [
      { key: "scene", label: "① 实景剧场" },
      { key: "patterns", label: "② 句型工坊" },
      { key: "practice", label: "③ 趣味闯关" },
      { key: "model", label: "④ 思路与范文" },
      { key: "write", label: "⑤ 方格稿纸写作" }
    ];

    stage.innerHTML = `
      <section class="chapter-hero">
        <div class="chapter-meta-row">
          <div class="chapter-badges">
            <span class="badge-red">第 ${ch.order} 幕</span>
            <span class="badge-outline">对应教材：${escapeHtml(ch.origTitle)}</span>
            <span class="badge-jade">写作任务：${escapeHtml(ch.taskType)}</span>
          </div>
          <span class="badge-outline">${isDone ? `✅ 已获印章【${escapeHtml(ch.stamp)}】` : `📍 ${escapeHtml(ch.timeTag)}`}</span>
        </div>
        <h2>${escapeHtml(ch.title)}</h2>
        <p class="chapter-hero-desc"><strong>地点：</strong>${escapeHtml(ch.location)} — ${escapeHtml(tpl(ch.summary))}</p>
      </section>

      <div class="step-tabs" role="tablist">
        ${tabs.map((t) => `<button class="step-tab ${state.currentStep === t.key ? "active" : ""}" data-step="${t.key}">${t.label}</button>`).join("")}
      </div>

      <div id="stepContent"></div>

      <div class="chapter-footer">
        <div>
          ${prevCh ? `<button class="btn-secondary" data-open-chapter="${prevCh.id}">← 上一幕：${escapeHtml(prevCh.title)}</button>` : `<span></span>`}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-secondary" id="btnToggleDone">
            ${isDone ? "✓ 已盖章完成（点击取消）" : `盖章完成本幕【${escapeHtml(ch.stamp)}】`}
          </button>
          ${nextCh ? `<button class="btn-primary" data-open-chapter="${nextCh.id}">下一幕：${escapeHtml(nextCh.title)} →</button>` : `<button class="btn-primary" id="btnFinishJourney">查看我的学习留痕与作文本 →</button>`}
        </div>
      </div>
    `;

    stage.querySelectorAll(".step-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentStep = btn.dataset.step;
        renderChapter(stage, ch);
      });
    });

    document.getElementById("btnToggleDone").addEventListener("click", () => {
      AUTH.updateCurrentStudent((u) => {
        u.completed = u.completed || {};
        u.completed[ch.id] = !u.completed[ch.id];
        AUTH.appendLog(u, u.completed[ch.id] ? `完成第${ch.order}幕《${ch.title}》，获得印章【${ch.stamp}】` : `取消第${ch.order}幕完成标记`);
      });
      renderChapter(stage, ch);
      updateHeaderUI();
      renderSidebar();
    });

    const finishBtn = document.getElementById("btnFinishJourney");
    if (finishBtn) {
      finishBtn.addEventListener("click", () => {
        state.view = "portfolio";
        renderMain();
      });
    }

    const contentEl = document.getElementById("stepContent");
    if (state.currentStep === "scene") renderStepScene(contentEl, ch);
    if (state.currentStep === "patterns") renderStepPatterns(contentEl, ch);
    if (state.currentStep === "practice") renderStepPractice(contentEl, ch);
    if (state.currentStep === "model") renderStepModel(contentEl, ch);
    if (state.currentStep === "write") renderStepWrite(contentEl, ch);
  }

  // ① 实景剧场 + 丝路实物图鉴卡
  function renderStepScene(container, ch) {
    const stu = getStudent();
    const lines = ch.dialogue || [];
    if (state.dialogueIdx >= lines.length) state.dialogueIdx = 0;
    const curLine = lines[state.dialogueIdx] || lines[0];
    const isLast = state.dialogueIdx === lines.length - 1;

    const scene = VISUALS.SCENES[ch.id] || { sky: "linear-gradient(180deg, #5da9e9, #f8e5c8)", label: ch.location, svg: "" };
    const gender = stu?.gender || "m";
    const curSpeakerKey = VISUALS.getCharacterKey(curLine.speaker, curLine.side, gender);
    let npcKey = "zhang";
    if (curLine.side === "npc") {
      npcKey = curSpeakerKey;
    } else {
      for (let i = state.dialogueIdx; i >= 0; i--) {
        if (lines[i].side === "npc") {
          npcKey = VISUALS.getCharacterKey(lines[i].speaker, "npc", gender);
          break;
        }
      }
      if (npcKey === "zhang") {
        const firstNpc = lines.find((l) => l.side === "npc");
        if (firstNpc) npcKey = VISUALS.getCharacterKey(firstNpc.speaker, "npc", gender);
      }
    }

    const leftChar = VISUALS.CHARACTERS[gender === "f" ? "me_f" : "me_m"] || { svg: "", color: "#9e2a2b" };
    const rightChar = VISUALS.CHARACTERS[npcKey] || VISUALS.CHARACTERS.zhang || { svg: "", color: "#2b6756" };
    const speakerColor = curLine.side === "me" ? leftChar.color : rightChar.color;

    // 关联的实物图鉴
    const itemIds = CHAPTER_ITEMS[ch.id] || [];
    const itemCardsHtml = itemIds.length
      ? `
        <div class="item-showcase">
          <div class="item-showcase-title">🍜 本幕丝路风物实景图鉴（点击图片放大欣赏）</div>
          <div class="item-card-grid">
            ${itemIds
              .map((id) => {
                const it = ITEMS[id];
                if (!it) return "";
                return `
                  <div class="item-photo-card" data-lightbox-item="${it.id}">
                    <img src="${it.img}" alt="${escapeHtml(it.name)}" />
                    <div class="item-photo-info">
                      <span class="badge-outline" style="font-size:11px;padding:1px 7px;">${escapeHtml(it.tag)}</span>
                      <h5 style="margin-top:4px;">${escapeHtml(it.name)}</h5>
                      <p>${escapeHtml(it.desc)}</p>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `
      : "";

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">🎭 西安实景交际剧场（点击“下一句”推进对话）</h3>
        <p class="panel-sub">背景：${escapeHtml(tpl(ch.sceneContext))} 点击台词中<span style="background:#fde6b8;padding:1px 5px;border-radius:4px;font-weight:600;">高亮的核心句型</span>可弹出语法微卡片。</p>

        <div class="vn-stage" style="background:${scene.sky};">
          <div class="vn-backdrop">
            <img class="vn-backdrop-img" src="assets/scenes/${ch.id}.jpg" alt="${escapeHtml(scene.label)}" onerror="this.style.display='none';" />
          </div>

          <div class="vn-topbar">
            <span class="vn-loc-pill">📍 ${escapeHtml(scene.label)} · ${escapeHtml(ch.timeTag)}</span>
            <div class="vn-stage-tools">
              <button class="vn-mini-btn" id="btnReplayVN">↺ 重播对话</button>
              <button class="vn-mini-btn" id="btnToggleTranscript">
                ${state.showFullTranscript ? "收起完整剧本" : "📜 查看完整剧本"}
              </button>
            </div>
          </div>

          <div class="vn-actors">
            <div class="vn-actor ${curLine.side === "me" ? "speaking" : "dimmed"}">${leftChar.svg}</div>
            <div class="vn-actor ${curLine.side === "npc" ? "speaking" : "dimmed"}">${rightChar.svg}</div>
          </div>

          <div class="vn-dialogue-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div class="vn-speaker-tag" style="background:${speakerColor};">${escapeHtml(tpl(curLine.speaker))}</div>
              <button class="tts-btn" data-tts-text="${escapeHtml(curLine.text)}" data-label="🔊 听这句" style="margin-top:-18px;">🔊 听这句</button>
            </div>
            <div class="vn-line-text">${formatPatternText(curLine.text, ch)}</div>
            <div class="vn-controls">
              <div class="vn-dots">
                ${lines.map((_, i) => `<span class="vn-dot ${i === state.dialogueIdx ? "active" : ""}" data-vn-jump="${i}"></span>`).join("")}
                <span style="font-size:12px;color:var(--ink-muted);margin-left:6px;">${state.dialogueIdx + 1} / ${lines.length}</span>
              </div>
              <div class="vn-btn-group">
                ${state.dialogueIdx > 0 ? `<button class="btn-secondary" style="padding:6px 12px;font-size:13px;" id="btnPrevLine">← 上一句</button>` : ""}
                ${
                  !isLast
                    ? `<button class="btn-primary" style="padding:7px 16px;font-size:13.5px;" id="btnNextLine">下一句 ▶</button>`
                    : `<span style="font-size:13px;color:var(--jade);font-weight:700;">✓ 对话结束，请完成下方互动选择 ↓</span>`
                }
              </div>
            </div>
          </div>
        </div>

        ${itemCardsHtml}

        ${
          state.showFullTranscript
            ? `
          <div class="dialogue-stream" style="margin-top:16px;">
            ${lines
              .map(
                (d) => `
              <div class="msg-row ${d.side}">
                <div class="avatar">${escapeHtml(d.avatar)}</div>
                <div class="msg-bubble">
                  <div class="msg-speaker">${escapeHtml(tpl(d.speaker))}</div>
                  <div class="msg-text">${formatPatternText(d.text, ch)}</div>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        `
            : ""
        }

        <div class="choice-box ${isLast || state.showFullTranscript ? "" : "hidden"}" id="sceneChoiceBox">
          <div class="choice-prompt">💬 轮到你回应了：${escapeHtml(tpl(ch.sceneChoice.prompt))}</div>
          <div class="choice-list">
            ${ch.sceneChoice.options.map((opt, i) => `<button class="choice-btn" data-cidx="${i}">${escapeHtml(tpl(opt.text))}</button>`).join("")}
          </div>
          <div class="choice-feedback hidden" id="sceneChoiceFeedback"></div>
        </div>

        <div style="margin-top:18px;text-align:right;">
          <button class="btn-primary" id="btnNextToPatterns">下一步：学习本课核心句型 →</button>
        </div>
      </div>
    `;

    const prevBtn = document.getElementById("btnPrevLine");
    if (prevBtn) prevBtn.addEventListener("click", () => { state.dialogueIdx = Math.max(0, state.dialogueIdx - 1); renderStepScene(container, ch); });
    const nextBtn = document.getElementById("btnNextLine");
    if (nextBtn) nextBtn.addEventListener("click", () => { state.dialogueIdx = Math.min(lines.length - 1, state.dialogueIdx + 1); renderStepScene(container, ch); });
    document.getElementById("btnReplayVN").addEventListener("click", () => { state.dialogueIdx = 0; renderStepScene(container, ch); });
    document.getElementById("btnToggleTranscript").addEventListener("click", () => { state.showFullTranscript = !state.showFullTranscript; renderStepScene(container, ch); });
    container.querySelectorAll("[data-vn-jump]").forEach((dot) => {
      dot.addEventListener("click", () => { state.dialogueIdx = Number(dot.dataset.vnJump); renderStepScene(container, ch); });
    });

    const choiceBtns = container.querySelectorAll(".choice-btn");
    const fbEl = document.getElementById("sceneChoiceFeedback");
    choiceBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cIdx = Number(btn.dataset.cidx);
        choiceBtns.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        const opt = ch.sceneChoice.options[cIdx];
        fbEl.textContent = "💡 老师点评：" + tpl(opt.feedback);
        fbEl.classList.remove("hidden");

        AUTH.updateCurrentStudent((u) => {
          u.sceneChoices = u.sceneChoices || {};
          u.sceneChoices[ch.id] = cIdx;
          AUTH.appendLog(u, `完成第${ch.order}幕剧场情境应对选择`);
        });
      });
    });

    document.getElementById("btnNextToPatterns").addEventListener("click", () => {
      state.currentStep = "patterns";
      renderMain();
    });
  }

  // ② 句型工坊（留痕记录造句热身）
  function renderStepPatterns(container, ch) {
    const stu = getStudent();
    const savedTries = stu?.patternTries?.[ch.id] || {};

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">🧱 核心句型工坊（共 ${ch.patterns.length} 个）</h3>
        <p class="panel-sub">先看<strong>红色核心积木</strong>掌握句型骨架，再对照<strong>高亮例句</strong>模仿造句（所有热身造句都会自动留痕记录）。</p>
        <div class="pattern-grid">
          ${ch.patterns
            .map((p, i) => {
              const prevTry = savedTries[i] || { text: "", passed: false };
              return `
                <div class="pattern-card">
                  <div class="pattern-head">
                    <div class="pattern-name">
                      <span class="pattern-num-badge">${i + 1}</span>
                      <span>${escapeHtml(p.name)}</span>
                    </div>
                    <span style="font-size:12.5px;color:var(--ink-muted);">${escapeHtml(p.meaning)}</span>
                  </div>
                  <div class="formula-blocks">${renderFormulaBlocks(p)}</div>
                  <div class="pattern-ex-showcase">
                    <div class="ex-showcase-label">✨ 西安 / 丝路示范例句（黄色高亮为本句型核心结构）</div>
                    ${p.examples
                      .map(
                        (ex) => `
                      <div class="pattern-ex-row">
                        <div class="pattern-ex-text">${highlightExample(ex, p)}</div>
                        <button class="tts-btn" data-tts-text="${escapeHtml(ex)}" data-label="🔊 听读">🔊 听读</button>
                      </div>
                    `
                      )
                      .join("")}
                  </div>
                  ${p.warn ? `<div class="pattern-warn">⚠️ <strong>易错提醒：</strong>${escapeHtml(p.warn)}</div>` : ""}
                  <div class="quick-try-row">
                    <input type="text" class="quick-try-input" data-try-idx="${i}" value="${escapeHtml(prevTry.text)}" placeholder="⚡ 试着用“${escapeHtml(p.name)}”造一句热身（如：${escapeHtml(p.insertText)}）" />
                    <span class="quick-try-badge ${prevTry.passed ? "ok" : ""}" id="try-badge-${i}">${prevTry.passed ? "✓ 句型用对了！" : "待练习"}</span>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
        <div style="margin-top:20px;text-align:right;">
          <button class="btn-primary" id="btnNextToPractice">下一步：开始趣味闯关练习 →</button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-try-idx]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.dataset.tryIdx);
        const p = ch.patterns[idx];
        const badge = document.getElementById(`try-badge-${idx}`);
        const val = inp.value.trim();
        let hit = false;
        try { hit = new RegExp(p.detectRegex).test(val); } catch (e) {}
        const passed = hit && val.length >= 6;
        if (!val) {
          badge.className = "quick-try-badge";
          badge.textContent = "待练习";
        } else if (passed) {
          badge.className = "quick-try-badge ok";
          badge.textContent = "✓ 句型用对了！";
        } else {
          badge.className = "quick-try-badge";
          badge.textContent = "再完善一下…";
        }
        AUTH.updateCurrentStudent((u) => {
          u.patternTries = u.patternTries || {};
          u.patternTries[ch.id] = u.patternTries[ch.id] || {};
          u.patternTries[ch.id][idx] = { text: val, passed };
        });
      });
    });

    document.getElementById("btnNextToPractice").addEventListener("click", () => {
      state.currentStep = "practice";
      renderMain();
    });
  }

  // ③ 趣味闯关（每道题自动留痕正确率与作答次数）
  function renderStepPractice(container, ch) {
    let specialHtml = "";
    if (ch.specialLab && ch.specialLab.type === "punctuation") {
      specialHtml = `
        <div class="special-lab">
          <h4 style="font-family:var(--font-serif);font-size:17px;margin-bottom:6px;">${escapeHtml(ch.specialLab.title)}</h4>
          <p style="font-size:13.5px;color:var(--ink-secondary);">无标点原句：<strong>${escapeHtml(ch.specialLab.raw)}</strong>（点击下方按钮切换不同断句方式！）</p>
          <div class="punct-toggle-row">
            ${ch.specialLab.modes.map((m, idx) => `<button class="btn-secondary punct-mode-btn" data-midx="${idx}">${escapeHtml(m.label)}</button>`).join("")}
          </div>
          <div class="punct-result" id="punctResult">
            <div><strong>${escapeHtml(ch.specialLab.modes[0].punctuated)}</strong></div>
            <div style="font-size:14px;font-family:var(--font-sans);color:var(--ink-secondary);margin-top:6px;">含义：${escapeHtml(ch.specialLab.modes[0].meaning)}</div>
          </div>
        </div>
      `;
    } else if (ch.specialLab && ch.specialLab.type === "chart") {
      specialHtml = `
        <div class="special-lab">
          <h4 style="font-family:var(--font-serif);font-size:17px;margin-bottom:6px;">${escapeHtml(ch.specialLab.title)}</h4>
          <p style="font-size:13.5px;color:var(--ink-secondary);">观察下方数据图表，用“分别占”“占”“前者……，后者……”进行描述：</p>
          <div class="chart-bars">
            ${ch.specialLab.items
              .map(
                (it) => `
              <div class="chart-row">
                <strong>${escapeHtml(it.label)}</strong>
                <div class="chart-track"><div class="chart-fill" style="width:${it.pct * 2}%;"></div></div>
                <strong style="color:var(--cinnabar);text-align:right;">${it.pct}%</strong>
              </div>
              <div style="font-size:12px;color:var(--ink-muted);margin-top:-6px;margin-bottom:4px;padding-left:120px;">${escapeHtml(it.note)}</div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }

    const stu = getStudent();
    const chPrac = stu?.practiceRecords?.[ch.id] || {};

    const exHtml = ch.exercises
      .map((ex, idx) => {
        const rec = chPrac[idx];
        const statusPill = rec
          ? `<span style="font-size:12px;font-weight:700;color:${rec.correct ? "var(--jade)" : "var(--cinnabar)"};">${rec.correct ? "✓ 已答对" : "○ 曾答错"}（作答 ${rec.attempts || 1} 次）</span>`
          : "";
        if (ex.type === "choice") {
          const qHtml = escapeHtml(ex.question).replace(/_____/g, `<span class="blank-slot" id="blank-${idx}">&nbsp;&nbsp;&nbsp;&nbsp;</span>`);
          return `
            <div class="exercise-item">
              <div class="ex-header">
                <span class="ex-tag">第 ${idx + 1} 题 · ${escapeHtml(ex.tag)}</span>
                ${statusPill}
              </div>
              <div class="ex-question">${qHtml}</div>
              <div class="option-grid">
                ${ex.options.map((opt, oIdx) => `<button class="opt-btn" data-choice-ex="${idx}" data-choice-opt="${oIdx}">${String.fromCharCode(65 + oIdx)}. ${escapeHtml(opt)}</button>`).join("")}
              </div>
              <div class="ex-feedback" id="ex-fb-${idx}"></div>
            </div>
          `;
        } else if (ex.type === "reorder") {
          return `
            <div class="exercise-item">
              <div class="ex-header">
                <span class="ex-tag">第 ${idx + 1} 题 · ${escapeHtml(ex.tag)}</span>
                ${statusPill}
              </div>
              <div class="ex-question">${escapeHtml(ex.prompt)}</div>
              <div class="reorder-answer-zone" id="reorder-ans-${idx}">
                <span style="color:var(--ink-muted);font-size:13.5px;">点击下方词块拼出句子（点击已选词块可取消）……</span>
              </div>
              <div class="reorder-bank">
                ${ex.words.map((w, wIdx) => `<button class="word-chip" data-r-ex="${idx}" data-r-widx="${wIdx}">${escapeHtml(w)}</button>`).join("")}
              </div>
              <div class="ex-actions">
                <button class="btn-primary" data-check-reorder="${idx}">检查语序</button>
                <button class="btn-secondary" data-reset-reorder="${idx}">重新排列</button>
                <button class="btn-ghost" data-hint-reorder="${idx}">查看参考答案</button>
              </div>
              <div class="ex-feedback" id="ex-fb-${idx}"></div>
            </div>
          `;
        }
        return "";
      })
      .join("");

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">🎯 趣味闯关练习（答题结果自动记入学习档案）</h3>
        <p class="panel-sub">结合西安与丝路生活情境，巩固本课核心句型与汉语语序。</p>
        ${specialHtml}
        ${exHtml}
        <div style="margin-top:16px;text-align:right;">
          <button class="btn-primary" id="btnNextToModel">下一步：看写作思路与西安范文 →</button>
        </div>
      </div>
    `;

    function savePracticeTrace(exIdx, correct, tag) {
      AUTH.updateCurrentStudent((u) => {
        u.practiceRecords = u.practiceRecords || {};
        u.practiceRecords[ch.id] = u.practiceRecords[ch.id] || {};
        const prev = u.practiceRecords[ch.id][exIdx] || { attempts: 0, correct: false };
        u.practiceRecords[ch.id][exIdx] = {
          attempts: prev.attempts + 1,
          correct: prev.correct || correct
        };
        AUTH.appendLog(u, `在第${ch.order}幕完成“${tag}”练习（${correct ? "答对" : "待巩固"}）`);
      });
    }

    if (ch.specialLab && ch.specialLab.type === "punctuation") {
      container.querySelectorAll(".punct-mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = ch.specialLab.modes[Number(btn.dataset.midx)];
          document.getElementById("punctResult").innerHTML = `
            <div><strong>${escapeHtml(m.punctuated)}</strong></div>
            <div style="font-size:14px;font-family:var(--font-sans);color:var(--ink-secondary);margin-top:6px;">含义：${escapeHtml(m.meaning)}</div>
          `;
        });
      });
    }

    container.querySelectorAll("[data-choice-ex]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const exIdx = Number(btn.dataset.choiceEx);
        const optIdx = Number(btn.dataset.choiceOpt);
        const ex = ch.exercises[exIdx];
        container.querySelectorAll(`[data-choice-ex="${exIdx}"]`).forEach((b) => b.classList.remove("correct", "wrong"));
        const fb = document.getElementById(`ex-fb-${exIdx}`);
        const blank = document.getElementById(`blank-${exIdx}`);
        if (blank) blank.textContent = ex.options[optIdx];
        const ok = optIdx === ex.answer;
        btn.classList.add(ok ? "correct" : "wrong");
        fb.className = `ex-feedback show ${ok ? "ok" : "err"}`;
        fb.innerHTML = `${ok ? "✅ 回答正确！" : "❌ 再想想哦！"}${escapeHtml(ex.explanation)}`;
        savePracticeTrace(exIdx, ok, ex.tag);
      });
    });

    const reorderState = {};
    ch.exercises.forEach((ex, exIdx) => {
      if (ex.type !== "reorder") return;
      reorderState[exIdx] = [];
      const renderZone = () => {
        const zone = document.getElementById(`reorder-ans-${exIdx}`);
        container.querySelectorAll(`[data-r-ex="${exIdx}"]`).forEach((b) => {
          b.classList.toggle("used", reorderState[exIdx].includes(Number(b.dataset.rWidx)));
        });
        if (reorderState[exIdx].length === 0) {
          zone.innerHTML = `<span style="color:var(--ink-muted);font-size:13.5px;">点击下方词块拼出句子（点击已选词块可取消）……</span>`;
        } else {
          zone.innerHTML = reorderState[exIdx].map((wIdx, pos) => `<button class="word-chip in-answer" data-remove-pos="${pos}">${escapeHtml(ex.words[wIdx])}</button>`).join("");
          zone.querySelectorAll("[data-remove-pos]").forEach((chip) => {
            chip.addEventListener("click", () => { reorderState[exIdx].splice(Number(chip.dataset.removePos), 1); renderZone(); });
          });
        }
      };

      container.querySelectorAll(`[data-r-ex="${exIdx}"]`).forEach((btn) => {
        btn.addEventListener("click", () => {
          const wIdx = Number(btn.dataset.rWidx);
          if (!reorderState[exIdx].includes(wIdx)) { reorderState[exIdx].push(wIdx); renderZone(); }
        });
      });
      container.querySelector(`[data-reset-reorder="${exIdx}"]`).addEventListener("click", () => {
        reorderState[exIdx] = [];
        document.getElementById(`ex-fb-${exIdx}`).className = "ex-feedback";
        renderZone();
      });
      container.querySelector(`[data-hint-reorder="${exIdx}"]`).addEventListener("click", () => {
        const fb = document.getElementById(`ex-fb-${exIdx}`);
        fb.className = "ex-feedback show ok";
        fb.innerHTML = `💡 参考语序：<strong>${escapeHtml(ex.answer)}</strong><br/>解析：${escapeHtml(ex.explanation)}`;
      });
      container.querySelector(`[data-check-reorder="${exIdx}"]`).addEventListener("click", () => {
        const userSentence = reorderState[exIdx].map((wIdx) => ex.words[wIdx]).join("");
        const ok = userSentence === ex.answer;
        const fb = document.getElementById(`ex-fb-${exIdx}`);
        fb.className = `ex-feedback show ${ok ? "ok" : "err"}`;
        fb.innerHTML = ok
          ? `🎉 太棒了，语序完全正确！${escapeHtml(ex.explanation)}`
          : `❌ 语序还差一点点，当前拼出：“${escapeHtml(userSentence || "（空）")}”。`;
        savePracticeTrace(exIdx, ok, ex.tag);
      });
    });

    document.getElementById("btnNextToModel").addEventListener("click", () => {
      state.currentStep = "model";
      renderMain();
    });
  }

  // ④ 写作思路与范文
  function renderStepModel(container, ch) {
    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">🧭 写作思路流程图</h3>
        <p class="panel-sub">遵循原教材的谋篇布局思路，让你的文章层次分明、自然流畅：</p>
        <div class="flow-steps">
          ${ch.structureFlow.map((step, i) => `${i > 0 ? `<span class="flow-arrow">→</span>` : ""}<div class="flow-node">${i + 1}. ${escapeHtml(step)}</div>`).join("")}
        </div>
        <div class="model-toolbar">
          <h3 class="panel-title" style="margin:0;">📖 西安情境示范短文</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="tts-btn" data-tts-text="${escapeHtml(ch.modelEssay.title + "。" + ch.modelEssay.paragraphs.join(" "))}" data-label="🔊 朗读范文" style="padding:7px 14px;font-size:13px;">🔊 朗读范文</button>
            <button class="btn-secondary" id="btnToggleModelHL">${state.modelHighlight ? "隐藏句型高亮" : "高亮本课核心句型"}</button>
          </div>
        </div>
        <article class="model-paper ${state.modelHighlight ? "" : "model-hl-off"}">
          <h4>${escapeHtml(ch.modelEssay.title)}</h4>
          ${ch.modelEssay.paragraphs.map((p) => `<p>${formatPatternText(p, ch)}</p>`).join("")}
        </article>
        <div style="margin-top:20px;text-align:right;">
          <button class="btn-primary" id="btnNextToWrite">下一步：进入方格稿纸实战写作 →</button>
        </div>
      </div>
    `;
    document.getElementById("btnToggleModelHL").addEventListener("click", () => { state.modelHighlight = !state.modelHighlight; renderStepModel(container, ch); });
    document.getElementById("btnNextToWrite").addEventListener("click", () => { state.currentStep = "write"; renderMain(); });
  }

  // ⑤ 方格稿纸写作台（按学号独立留痕）
  function renderStepWrite(container, ch) {
    const stu = getStudent();
    const savedEssay = stu?.essays?.[ch.id] || { title: ch.writingTask.defaultTitle, body: "" };

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">✍️ 方格稿纸写作台</h3>
        <div class="writing-prompt-box">
          <strong>本幕写作任务：</strong>${escapeHtml(ch.writingTask.prompt)}
          <div style="font-size:12.5px;color:var(--ink-secondary);margin-top:6px;">
            📏 稿纸规范提醒：① 题目写在第一行中间；② 姓名写在题目右下角；③ 每段开头空两格。
          </div>
        </div>

        <div class="studio-grid">
          <div>
            <div class="writing-meta-inputs">
              <input type="text" class="text-input" id="essayTitleInput" placeholder="输入你的作文题目" value="${escapeHtml(savedEssay.title)}" />
              <input type="text" class="text-input" id="essayAuthorInput" placeholder="作者姓名" value="${escapeHtml(stu?.name || "")}" />
            </div>
            <textarea class="essay-textarea" id="essayBodyInput" placeholder="在这里开始你的长安写作吧……（换行即新段落，预览方格稿纸时自动段首空两格）">${escapeHtml(savedEssay.body)}</textarea>

            <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;align-items:center;">
              <button class="btn-primary" id="btnToggleGaozhi">📄 切换方格稿纸预览</button>
              <button class="btn-secondary" id="btnCopyEssay">📋 复制全文</button>
              <button class="btn-secondary" id="btnExportStudentNow">📤 导出我的学习档案 (.json)</button>
              <span id="saveStatus" style="font-size:12.5px;color:var(--jade);margin-left:auto;">✓ 已自动留痕保存</span>
            </div>
            <div id="gaozhiContainer" class="hidden"></div>
          </div>

          <aside class="studio-sidebar">
            <div class="word-count-box">
              <span>当前字数</span>
              <div>
                <span class="word-count-num" id="charCount">0</span>
                <span style="font-size:12.5px;color:var(--ink-muted);"> / 建议 ${ch.writingTask.minChars}+ 字</span>
              </div>
            </div>
            <div style="font-size:13px;font-weight:700;margin-bottom:10px;">核心句型实时检测器</div>
            <div id="patternChecklist"></div>
          </aside>
        </div>
      </div>
    `;

    const titleInput = document.getElementById("essayTitleInput");
    const authorInput = document.getElementById("essayAuthorInput");
    const bodyInput = document.getElementById("essayBodyInput");
    const charCountEl = document.getElementById("charCount");
    const checklistEl = document.getElementById("patternChecklist");
    const gaozhiContainer = document.getElementById("gaozhiContainer");

    function updateWritingStats(shouldPersist) {
      const text = bodyInput.value;
      const cleanLen = text.replace(/\s+/g, "").length;
      charCountEl.textContent = cleanLen;

      const hitNames = [];
      checklistEl.innerHTML = ch.patterns
        .map((p, idx) => {
          let hit = false;
          try { hit = new RegExp(p.detectRegex).test(text); } catch (e) {}
          if (hit) hitNames.push(p.name);
          return `
            <div class="checklist-item ${hit ? "hit" : ""}">
              <span>${hit ? "✅" : "○"} ${escapeHtml(p.name)}</span>
              <button class="insert-btn" data-insert-idx="${idx}">+ 模板</button>
            </div>
          `;
        })
        .join("");

      checklistEl.querySelectorAll("[data-insert-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = ch.patterns[Number(btn.dataset.insertIdx)];
          const start = bodyInput.selectionStart || bodyInput.value.length;
          const end = bodyInput.selectionEnd || bodyInput.value.length;
          bodyInput.value = bodyInput.value.slice(0, start) + p.insertText + bodyInput.value.slice(end);
          bodyInput.focus();
          updateWritingStats(true);
        });
      });

      if (shouldPersist) {
        AUTH.updateCurrentStudent((u) => {
          u.essays = u.essays || {};
          u.essays[ch.id] = {
            title: titleInput.value.trim() || ch.writingTask.defaultTitle,
            body: text,
            wordCount: cleanLen,
            hitPatterns: hitNames,
            updatedAt: new Date().toLocaleString()
          };
        });
      }

      if (!gaozhiContainer.classList.contains("hidden")) renderGaozhiPreview();
    }

    function renderGaozhiPreview() {
      const COLS = 20;
      const cells = [];
      const title = (titleInput.value.trim() || ch.writingTask.defaultTitle).slice(0, COLS);
      const padLeft = Math.max(0, Math.floor((COLS - title.length) / 2));
      for (let i = 0; i < COLS; i++) {
        cells.push({ char: i >= padLeft && i < padLeft + title.length ? title[i - padLeft] : "", isTitle: true });
      }
      const author = authorInput.value.trim();
      if (author) {
        const authorChars = author.slice(0, 8);
        const startCol = Math.max(0, COLS - authorChars.length - 1);
        for (let i = 0; i < COLS; i++) {
          cells.push({ char: i >= startCol && i < startCol + authorChars.length ? authorChars[i - startCol] : "", isTitle: false });
        }
      }
      bodyInput.value.split(/\n+/).filter((p) => p.trim().length > 0).forEach((para) => {
        const chars = ["", "", ...Array.from(para.trim())];
        const rows = Math.ceil(chars.length / COLS);
        for (let i = 0; i < rows * COLS; i++) cells.push({ char: chars[i] || "", isTitle: false });
      });
      while (cells.length < 200) cells.push({ char: "", isTitle: false });

      gaozhiContainer.innerHTML = `
        <div class="gaozhi-sheet">
          <div class="gaozhi-header">长安留学手记 · 标准 20×N 方格作文稿纸预览</div>
          <div class="gaozhi-grid">
            ${cells.map((c) => `<div class="gaozhi-cell ${c.isTitle ? "title-cell" : ""}">${escapeHtml(c.char)}</div>`).join("")}
          </div>
        </div>
      `;
    }

    titleInput.addEventListener("input", () => updateWritingStats(true));
    authorInput.addEventListener("input", () => updateWritingStats(false));
    bodyInput.addEventListener("input", () => updateWritingStats(true));
    document.getElementById("btnToggleGaozhi").addEventListener("click", () => {
      gaozhiContainer.classList.toggle("hidden");
      if (!gaozhiContainer.classList.contains("hidden")) renderGaozhiPreview();
    });
    document.getElementById("btnExportStudentNow").addEventListener("click", () => AUTH.exportCurrentStudentJson());
    document.getElementById("btnCopyEssay").addEventListener("click", () => {
      const full = `《${titleInput.value.trim() || ch.writingTask.defaultTitle}》\n作者：${authorInput.value.trim()}（学号：${stu?.studentId || ""}）\n（对应：第${ch.order}幕 · ${ch.origTitle}）\n\n${bodyInput.value}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(full).then(() => {
          document.getElementById("saveStatus").textContent = "✅ 已复制到剪贴板！";
        });
      }
    });
    updateWritingStats(false);
  }

  // ==================== 3. 全书句型速查页 ====================
  function renderPatternsPage(stage) {
    const q = state.patternSearch.trim().toLowerCase();
    const filtered = CHAPTERS.map((ch) => ({
      ch,
      matched: ch.patterns.filter((p) => !q || p.name.toLowerCase().includes(q) || p.meaning.toLowerCase().includes(q) || ch.title.toLowerCase().includes(q) || `第${ch.origLesson}课`.includes(q))
    })).filter((item) => item.matched.length > 0);

    stage.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">📚 全册 14 课核心句型速查表</h3>
        <p class="panel-sub">输入关键词（如“把”“甚至”“反而”“第6课”）快速检索。</p>
        <input type="text" class="text-input search-bar" id="patternSearchInput" placeholder="搜索句型、含义或原课号……" value="${escapeHtml(state.patternSearch)}" />
        ${filtered
          .map(
            ({ ch, matched }) => `
          <div class="pattern-table-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <div>
                <span class="badge-red">第 ${ch.order} 幕</span>
                <strong style="margin-left:8px;font-family:var(--font-serif);font-size:17px;">${escapeHtml(ch.title)}</strong>
                <span style="margin-left:8px;font-size:12.5px;color:var(--ink-muted);">${escapeHtml(ch.origTitle)}</span>
              </div>
              <button class="btn-ghost" data-open-chapter="${ch.id}">进入本幕 →</button>
            </div>
            <div class="formula-blocks" style="background:transparent;border:none;padding:0;gap:10px;">
              ${matched.map((p) => `<span class="pattern-chip" style="padding:5px 10px;font-size:13px;"><strong>${escapeHtml(p.name)}</strong>：${escapeHtml(p.meaning)}</span>`).join("")}
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
    const input = document.getElementById("patternSearchInput");
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    input.addEventListener("input", () => { state.patternSearch = input.value; renderPatternsPage(stage); });
  }

  // ==================== 4. 学生个人学习档案与留痕页 ====================
  function renderPortfolioPage(stage) {
    const stu = getStudent();
    if (!stu) return;
    const st = AUTH.computeStudentStats(stu);
    const writtenChapters = CHAPTERS.filter((ch) => stu.essays?.[ch.id]?.body?.trim());

    stage.innerHTML = `
      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <div>
            <h3 class="panel-title">📝 ${escapeHtml(stu.name)} 的学习留痕档案（学号：${escapeHtml(stu.studentId)}）</h3>
            <p class="panel-sub" style="margin-bottom:0;">最近学习：${escapeHtml(stu.lastActiveAt)} · 累计登录 ${stu.loginCount || 1} 次。点击右侧按钮可把学习档案发给老师汇总。</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" id="btnExportStudentJson">📤 导出学习档案发给老师 (.json)</button>
            <button class="btn-secondary" id="btnExportAllTxt">⬇️ 导出全部作文 (.txt)</button>
          </div>
        </div>

        <div class="stat-card-row">
          <div class="stat-card"><div class="stat-card-num">${st.doneCount} / 14</div><div class="stat-card-label">已获长安印章</div></div>
          <div class="stat-card"><div class="stat-card-num">${st.accuracy}%</div><div class="stat-card-label">练习正确率（${st.pracCorrect}/${st.pracTotal}题）</div></div>
          <div class="stat-card"><div class="stat-card-num">${st.patternTryPassed}</div><div class="stat-card-label">句型热身造句通过</div></div>
          <div class="stat-card"><div class="stat-card-num">${st.totalWords}</div><div class="stat-card-label">累计写作字数（${st.essayCount}篇）</div></div>
        </div>

        <h4 style="font-family:var(--font-serif);margin-bottom:10px;">🏅 长安通关印章</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px;">
          ${CHAPTERS.map((ch) => {
            const done = !!stu.completed?.[ch.id];
            return `<button class="btn-ghost" data-open-chapter="${ch.id}" style="${done ? "background:var(--cinnabar);color:#fff;border-color:var(--cinnabar);" : "opacity:0.65;"}">${done ? "🏮" : "○"} ${escapeHtml(ch.stamp)}（第${ch.order}幕）</button>`;
          }).join("")}
        </div>

        <h4 style="font-family:var(--font-serif);margin-bottom:10px;">🕒 学习行为留痕足迹（最近记录）</h4>
        <div class="trace-log-list" style="margin-bottom:22px;">
          ${(stu.activityLog || [])
            .slice(0, 20)
            .map((log) => `<div class="trace-log-item"><span class="trace-time">${escapeHtml(log.time)}</span><span>${escapeHtml(log.action)}</span></div>`)
            .join("")}
        </div>

        <h4 style="font-family:var(--font-serif);margin-bottom:12px;">✍️ 已保存的习作（${writtenChapters.length} 篇）</h4>
        ${
          writtenChapters.length === 0
            ? `<div style="padding:24px;text-align:center;background:var(--bg-paper);border-radius:12px;color:var(--ink-muted);">还没有保存作文，快去任意一幕开始写作吧！</div>`
            : writtenChapters
                .map((ch) => {
                  const e = stu.essays[ch.id];
                  const len = e.body.replace(/\s+/g, "").length;
                  return `
                    <div class="pattern-table-card">
                      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                        <div>
                          <strong style="font-family:var(--font-serif);font-size:18px;">《${escapeHtml(e.title)}》</strong>
                          <span style="font-size:12.5px;color:var(--ink-muted);margin-left:8px;">第${ch.order}幕 · ${len} 字 · 命中句型 ${(e.hitPatterns || []).length}/${ch.patterns.length}</span>
                        </div>
                        <button class="btn-secondary" data-edit-essay="${ch.id}">继续修改</button>
                      </div>
                      <div style="white-space:pre-wrap;font-size:14.5px;color:var(--ink-secondary);background:var(--bg-paper);padding:12px 14px;border-radius:8px;">${escapeHtml(e.body)}</div>
                    </div>
                  `;
                })
                .join("")
        }
      </div>
    `;

    stage.querySelectorAll("[data-edit-essay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentChapterId = btn.dataset.editEssay;
        state.view = "chapter";
        state.currentStep = "write";
        renderMain();
      });
    });

    document.getElementById("btnExportStudentJson").addEventListener("click", () => AUTH.exportCurrentStudentJson());
    document.getElementById("btnExportAllTxt").addEventListener("click", () => {
      if (!writtenChapters.length) return alert("还没有可导出的作文哦！");
      const lines = [`《长安留学手记》习作集`, `姓名：${stu.name}  学号：${stu.studentId}`, "========================================", ""];
      writtenChapters.forEach((ch) => {
        const e = stu.essays[ch.id];
        lines.push(`【第${ch.order}幕 · ${ch.origTitle}】\n题目：${e.title}\n${e.body}\n\n----------------------------------------\n`);
      });
      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `长安留学手记_作文集_${stu.studentId}_${stu.name}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // ==================== 5. 教师管理与全班留痕看板 ====================
  function renderTeacherDashboard(stage) {
    const users = Object.values(AUTH.loadAllUsers());
    const countryMap = {};
    COUNTRIES.forEach((c) => (countryMap[c.id] = c.name));

    const totalEssays = users.reduce((s, u) => s + AUTH.computeStudentStats(u).essayCount, 0);
    const totalDone = users.reduce((s, u) => s + AUTH.computeStudentStats(u).doneCount, 0);
    const selectedUser = users.find((u) => u.studentId === state.selectedTeacherStudentId) || users[0] || null;

    stage.innerHTML = `
      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <div>
            <h3 class="panel-title">👩‍🏫 教师教学管理与学生留痕看板</h3>
            <p class="panel-sub" style="margin-bottom:0;">支持查看本机学习记录、批量导入学生提交的 <code>.json</code> 学习档案，并一键导出 Excel/CSV 全班成绩表。</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn-primary" style="cursor:pointer;">
              📥 导入学生学习档案 (.json)
              <input type="file" id="teacherImportInput" accept=".json" multiple style="display:none;" />
            </label>
            <button class="btn-secondary" id="btnExportClassCsv">📊 导出全班汇总表 (.csv)</button>
          </div>
        </div>

        <div class="stat-card-row">
          <div class="stat-card"><div class="stat-card-num">${users.length}</div><div class="stat-card-label">已建档学生数</div></div>
          <div class="stat-card"><div class="stat-card-num">${totalDone}</div><div class="stat-card-label">全班累计通关幕数</div></div>
          <div class="stat-card"><div class="stat-card-num">${totalEssays}</div><div class="stat-card-label">全班累计提交作文</div></div>
        </div>

        ${
          users.length === 0
            ? `<div style="padding:36px;text-align:center;background:var(--bg-paper);border-radius:12px;color:var(--ink-muted);">
                目前还没有学生档案。可以切换至“学生账号入口”体验学生登录，或点击右上角“📥 导入学生学习档案 (.json)”汇总学生提交的记录！
               </div>`
            : `
          <div class="teacher-table-wrap" style="margin-bottom:22px;">
            <table class="teacher-table">
              <thead>
                <tr>
                  <th>学号</th><th>姓名</th><th>国家</th><th>已完成幕数</th><th>练习正确率</th><th>已写作文</th><th>总字数</th><th>最近活跃</th><th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${users
                  .map((u) => {
                    const st = AUTH.computeStudentStats(u);
                    return `
                      <tr style="${selectedUser && selectedUser.studentId === u.studentId ? "background:var(--cinnabar-soft);" : ""}">
                        <td><strong>${escapeHtml(u.studentId)}</strong></td>
                        <td>${escapeHtml(u.name)}</td>
                        <td>${escapeHtml(countryMap[u.countryId] || u.countryId)}</td>
                        <td>${st.doneCount} / 14</td>
                        <td>${st.accuracy}% (${st.pracCorrect}/${st.pracTotal})</td>
                        <td>${st.essayCount} 篇</td>
                        <td>${st.totalWords} 字</td>
                        <td>${escapeHtml(u.lastActiveAt || "-")}</td>
                        <td><button class="btn-ghost" data-view-stu="${escapeHtml(u.studentId)}" style="padding:4px 10px;font-size:12px;">查看详情</button></td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>

          ${
            selectedUser
              ? `
            <div style="border-top:2px dashed var(--border);padding-top:18px;">
              <h4 style="font-family:var(--font-serif);font-size:18px;margin-bottom:10px;">
                🔍 学生详情：${escapeHtml(selectedUser.name)}（${escapeHtml(selectedUser.studentId)} · ${escapeHtml(countryMap[selectedUser.countryId] || "")}）
              </h4>
              <h5 style="margin-bottom:8px;">🕒 学习行为留痕日志</h5>
              <div class="trace-log-list" style="margin-bottom:16px;">
                ${(selectedUser.activityLog || [])
                  .slice(0, 25)
                  .map((l) => `<div class="trace-log-item"><span class="trace-time">${escapeHtml(l.time)}</span><span>${escapeHtml(l.action)}</span></div>`)
                  .join("")}
              </div>
              <h5 style="margin-bottom:8px;">✍️ 该生全部作文</h5>
              ${
                CHAPTERS.filter((ch) => selectedUser.essays?.[ch.id]?.body?.trim()).length === 0
                  ? `<p style="color:var(--ink-muted);font-size:13.5px;">该生暂未提交作文。</p>`
                  : CHAPTERS.filter((ch) => selectedUser.essays?.[ch.id]?.body?.trim())
                      .map((ch) => {
                        const e = selectedUser.essays[ch.id];
                        return `
                          <div class="pattern-table-card">
                            <div style="margin-bottom:6px;"><strong>《${escapeHtml(e.title)}》</strong> <span style="font-size:12px;color:var(--ink-muted);">第${ch.order}幕 · 命中句型：${escapeHtml((e.hitPatterns || []).join("、") || "无")}</span></div>
                            <div style="white-space:pre-wrap;font-size:14px;background:var(--bg-paper);padding:10px 12px;border-radius:8px;">${escapeHtml(e.body)}</div>
                          </div>
                        `;
                      })
                      .join("")
              }
            </div>
          `
              : ""
          }
        `
        }
      </div>
    `;

    stage.querySelectorAll("[data-view-stu]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedTeacherStudentId = btn.dataset.viewStu;
        renderTeacherDashboard(stage);
      });
    });

    const importInp = document.getElementById("teacherImportInput");
    importInp.addEventListener("change", async () => {
      const files = Array.from(importInp.files || []);
      let okCount = 0;
      for (const f of files) {
        try {
          const text = await f.text();
          AUTH.importStudentJsonText(text);
          okCount++;
        } catch (err) {
          alert(`导入 ${f.name} 失败：${err.message}`);
        }
      }
      if (okCount > 0) {
        alert(`成功导入 ${okCount} 份学生学习留痕档案！`);
        renderTeacherDashboard(stage);
      }
    });

    document.getElementById("btnExportClassCsv").addEventListener("click", () => {
      if (users.length === 0) return alert("暂无学生数据可导出！");
      AUTH.exportClassCsv(COUNTRIES);
    });
  }

  // ==================== 弹窗与灯箱 ====================
  function openPatternModal(chapterId, pIdx) {
    const ch = getChapter(chapterId);
    const p = ch.patterns[pIdx];
    if (!p) return;
    document.getElementById("modalBadge").textContent = `第 ${ch.order} 幕核心句型 · ${ch.origTitle}`;
    document.getElementById("modalTitle").textContent = p.name;
    document.getElementById("modalFormula").textContent = "结构：" + p.formula;
    document.getElementById("modalDesc").textContent = p.meaning;
    const tipEl = document.getElementById("modalTip");
    if (p.warn) { tipEl.textContent = "⚠️ 易错提醒：" + p.warn; tipEl.classList.remove("hidden"); }
    else { tipEl.classList.add("hidden"); }
    document.getElementById("modalExamples").innerHTML = p.examples.map((ex) => `<div class="pattern-ex">${escapeHtml(ex)}</div>`).join("");
    document.getElementById("patternModal").classList.remove("hidden");
  }

  function openItemLightbox(itemId) {
    const it = ITEMS[itemId];
    if (!it) return;
    document.getElementById("lightboxImg").src = it.img;
    document.getElementById("lightboxTag").textContent = `${it.tag} · ${it.origin}`;
    document.getElementById("lightboxTitle").textContent = it.name;
    document.getElementById("lightboxDesc").textContent = it.desc;
    document.getElementById("lightboxModal").classList.remove("hidden");
  }

  // ==================== 全局事件绑定 ====================
  document.addEventListener("click", (e) => {
    const ttsBtn = e.target.closest("[data-tts-text]");
    if (ttsBtn) { speakChinese(ttsBtn.dataset.ttsText, ttsBtn); return; }

    const lbCard = e.target.closest("[data-lightbox-item]");
    if (lbCard) { openItemLightbox(lbCard.dataset.lightboxItem); return; }

    const openBtn = e.target.closest("[data-open-chapter]");
    if (openBtn) {
      stopSpeech();
      state.currentChapterId = openBtn.dataset.openChapter;
      state.view = "chapter";
      state.currentStep = "scene";
      state.dialogueIdx = 0;
      renderMain();
      return;
    }

    const hl = e.target.closest(".hl-pattern");
    if (hl && hl.dataset.chapter && hl.dataset.pidx !== undefined) {
      openPatternModal(hl.dataset.chapter, Number(hl.dataset.pidx));
    }
  });

  // 登录页事件
  document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-auth-tab]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const isStu = tab.dataset.authTab === "student";
      document.getElementById("authStudentPanel").classList.toggle("hidden", !isStu);
      document.getElementById("authTeacherPanel").classList.toggle("hidden", isStu);
    });
  });

  document.getElementById("btnStudentLogin").addEventListener("click", () => {
    const genderRadio = document.querySelector('input[name="loginGender"]:checked');
    const res = AUTH.loginOrRegisterStudent({
      studentId: document.getElementById("loginStudentId").value,
      name: document.getElementById("loginStudentName").value,
      pin: document.getElementById("loginPin").value,
      countryId: document.getElementById("loginCountry").value,
      gender: genderRadio ? genderRadio.value : "m"
    });
    const errEl = document.getElementById("studentAuthError");
    if (!res.ok) {
      errEl.textContent = res.msg;
      errEl.classList.remove("hidden");
    } else {
      errEl.classList.add("hidden");
      enterAppAfterAuth();
    }
  });

  document.getElementById("btnTeacherLogin").addEventListener("click", () => {
    const res = AUTH.loginTeacher(document.getElementById("teacherPassInput").value);
    const errEl = document.getElementById("teacherAuthError");
    if (!res.ok) {
      errEl.textContent = res.msg;
      errEl.classList.remove("hidden");
    } else {
      errEl.classList.add("hidden");
      enterAppAfterAuth();
    }
  });

  // 顶部导航事件
  document.getElementById("btnLogout").addEventListener("click", () => {
    stopSpeech();
    AUTH.logout();
    showAuthGate();
  });
  document.getElementById("btnHome").addEventListener("click", () => {
    if (AUTH.getSession()?.role === "teacher") return;
    state.view = "overview";
    renderMain();
  });
  document.getElementById("btnOverview").addEventListener("click", () => { state.view = "overview"; renderMain(); });
  document.getElementById("btnPatterns").addEventListener("click", () => { state.view = "patterns"; renderMain(); });
  document.getElementById("btnPortfolio").addEventListener("click", () => { state.view = "portfolio"; renderMain(); });
  document.getElementById("btnSortToggle").addEventListener("click", () => {
    state.sortMode = state.sortMode === "story" ? "textbook" : "story";
    renderSidebar();
  });

  const countrySelect = document.getElementById("countrySelect");
  if (countrySelect) {
    countrySelect.addEventListener("change", () => {
      AUTH.updateCurrentStudent((u) => { u.countryId = countrySelect.value; });
      renderMain();
    });
  }
  document.querySelectorAll("[data-gender]").forEach((btn) => {
    btn.addEventListener("click", () => {
      AUTH.updateCurrentStudent((u) => { u.gender = btn.dataset.gender; });
      syncStudentControls();
      renderMain();
    });
  });

  // 关闭弹窗
  const modalBackdrop = document.getElementById("patternModal");
  document.getElementById("modalClose").addEventListener("click", () => modalBackdrop.classList.add("hidden"));
  modalBackdrop.addEventListener("click", (e) => { if (e.target === modalBackdrop) modalBackdrop.classList.add("hidden"); });

  const lbBackdrop = document.getElementById("lightboxModal");
  document.getElementById("lightboxClose").addEventListener("click", () => lbBackdrop.classList.add("hidden"));
  lbBackdrop.addEventListener("click", (e) => { if (e.target === lbBackdrop) lbBackdrop.classList.add("hidden"); });

  // 启动检查会话
  if (AUTH && AUTH.getSession()) {
    enterAppAfterAuth();
  } else {
    showAuthGate();
  }
})();
