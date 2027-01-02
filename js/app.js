(function () {
  const CHAPTERS = [...(window.XIAN_CHAPTERS_PART1 || []), ...(window.XIAN_CHAPTERS_PART2 || [])];
  const ARCS = window.XIAN_ARCS || [];
  const COUNTRIES = window.XIAN_COUNTRIES || [
    { id: "kz", name: "哈萨克斯坦", city: "阿拉木图", food: "马肉纳仁和奶茶", landmark: "天山雪峰" }
  ];
  const VISUALS = window.XIAN_VISUALS || { CHARACTERS: {}, SCENES: {}, getCharacterKey: () => "zhang" };
  const ITEMS = window.XIAN_CULTURAL_ITEMS || {};
  const CHAPTER_ITEMS = window.XIAN_CHAPTER_ITEMS || {};
  const VOCAB_RU = window.XIAN_VOCAB_RU || {};
  const CULTURE_CARDS = window.XIAN_CULTURE_CARDS || {};
  const WORD_BANKS = window.XIAN_WORD_BANKS || {};
  const PARA_ORDERS = window.XIAN_PARAGRAPH_ORDERS || {};
  const GUIDED_CLOZES = window.XIAN_GUIDED_CLOZES || {};
  const FLOWING_DRILLS = window.XIAN_FLOWING_DRILLS || {};
  const PATTERN_HINTS = window.XIAN_PATTERN_HINTS || {};
  const WORDBANK_RU = window.XIAN_WORDBANK_RU || {};
  const AUTH = window.XIAN_AUTH;

  const state = {
    view: "overview", // overview | chapter | patterns | portfolio | teacher
    teacherPreviewing: false,
    previewCountryId: "kz",
    previewGender: "m",
    currentChapterId: CHAPTERS[0]?.id || "ch1",
    currentStep: "scene", // scene | patterns | practice | model | write
    sortMode: "story",
    sidebarOpen: false,
    modelHighlight: true,
    showVocabRu: true,
    patternSearch: "",
    dialogueIdx: 0,
    showFullTranscript: false,
    selectedTeacherStudentId: null,
    // 缓存打乱后的选项顺序，避免每次点按钮重绘时选项乱跳
    shuffleCache: {}
  };

  function getShuffledOrder(key, length) {
    if (!state.shuffleCache[key] || state.shuffleCache[key].length !== length) {
      const arr = Array.from({ length }, (_, i) => i);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      // 尽量避免 choice 题每次都恰好把第 0 项放在第一个
      if (length >= 2 && arr[0] === 0) {
        const swapIdx = 1 + Math.floor(Math.random() * (length - 1));
        [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
      }
      state.shuffleCache[key] = arr;
    }
    return state.shuffleCache[key];
  }

  function getStudent() {
    return AUTH ? AUTH.getCurrentStudent() : null;
  }

  function getCountry() {
    const stu = getStudent();
    const cid = stu?.countryId || state.previewCountryId || "kz";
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

  // 更严格的热身造句校验（防止学生输入“为了为了为了为了”通过）
  function validateQuickTrySentence(text, pattern) {
    const val = (text || "").trim();
    if (val.length < 7) return { passed: false, hint: "再写完整一点（至少 7 个字）…" };
    const cleanChars = val.replace(/[\s，。！？；：、“”‘’《》（）,.!?;:"'()\[\]_—-]/g, "");
    const uniqueCount = new Set(Array.from(cleanChars)).size;
    if (uniqueCount < 5) return { passed: false, hint: "别只重复同样的词哦，试着写一句完整的话！" };
    try {
      const re = new RegExp(pattern.detectRegex);
      if (!re.test(val)) return { passed: false, hint: `还没用到“${pattern.name}”哦…` };
    } catch (e) {
      return { passed: false, hint: "再完善一下…" };
    }
    return { passed: true, hint: "✓ 句型用对了！棒棒的！" };
  }

  // 优先播放微软神经自然人声 MP3（edge-tts 预生成），使用单调 playbackSeq 彻底避免连点/切歌错乱与 AbortError 误触机械音
  let currentTtsBtn = null;
  let currentAudioEl = null;
  let playbackSeq = 0;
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
    playbackSeq++;
    if (currentAudioEl) {
      const oldAudio = currentAudioEl;
      currentAudioEl = null;
      try {
        oldAudio.onplaying = null;
        oldAudio.onended = null;
        oldAudio.onerror = null;
        oldAudio.pause();
        oldAudio.removeAttribute("src");
        oldAudio.load();
      } catch (e) {}
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (currentTtsBtn) {
      currentTtsBtn.classList.remove("speaking");
      currentTtsBtn.textContent = currentTtsBtn.dataset.label || "🔊 听读";
      currentTtsBtn = null;
    }
  }

  function lookupNeuralAudio(rawText, ttsSide) {
    const manifest = window.XIAN_AUDIO_MANIFEST || {};
    const resolved = tpl(rawText).replace(/\[\/?p\d+\]/g, "").replace(/\s+/g, " ").trim();
    const stu = getStudent();
    const gender = stu?.gender || state.previewGender || "m";
    if (ttsSide === "me") {
      if (manifest[`${gender}|${resolved}`]) return manifest[`${gender}|${resolved}`];
      if (manifest[`m|${resolved}`]) return manifest[`m|${resolved}`];
      if (manifest[`f|${resolved}`]) return manifest[`f|${resolved}`];
    }
    if (manifest[resolved]) return manifest[resolved];
    if (manifest[`${gender}|${resolved}`]) return manifest[`${gender}|${resolved}`];
    if (manifest[`m|${resolved}`]) return manifest[`m|${resolved}`];
    if (manifest[`f|${resolved}`]) return manifest[`f|${resolved}`];
    return null;
  }

  function speakViaWebSpeechChunks(clean, btn, mySeq) {
    if (mySeq !== playbackSeq) return;
    if (!("speechSynthesis" in window)) {
      if (mySeq === playbackSeq) stopSpeech();
      return;
    }
    const chunks = clean.split(/(?<=[。！？；\n])/).map((s) => s.trim()).filter(Boolean);
    if (!chunks.length) {
      if (mySeq === playbackSeq) stopSpeech();
      return;
    }
    const best = pickBestChineseVoice();
    let idx = 0;
    const playNext = () => {
      if (mySeq !== playbackSeq) return;
      if (idx >= chunks.length) {
        stopSpeech();
        return;
      }
      const u = new SpeechSynthesisUtterance(chunks[idx++]);
      if (best) {
        u.voice = best;
        u.lang = best.lang || "zh-CN";
        u.rate = /natural|online/i.test(best.name) ? 0.98 : 0.93;
      } else {
        u.lang = "zh-CN";
        u.rate = 0.93;
      }
      u.pitch = 1.0;
      u.onend = () => {
        if (mySeq !== playbackSeq) return;
        setTimeout(playNext, 120);
      };
      u.onerror = () => {
        if (mySeq === playbackSeq) stopSpeech();
      };
      window.speechSynthesis.speak(u);
    };
    playNext();
  }

  function speakChinese(rawText, btn, ttsSide) {
    if (currentTtsBtn === btn) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const mySeq = ++playbackSeq;
    currentTtsBtn = btn;
    btn.classList.add("speaking");
    btn.textContent = "⏳ 加载中…";

    const audioPath = lookupNeuralAudio(rawText, ttsSide || btn?.dataset?.ttsSide || "");
    const clean = tpl(rawText).replace(/\[\/?p\d+\]/g, "").replace(/\s+/g, " ").trim();
    if (audioPath) {
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = audioPath;
      currentAudioEl = audio;
      audio.onplaying = () => {
        if (mySeq !== playbackSeq) return;
        btn.textContent = "⏹ 停止";
      };
      audio.onended = () => {
        if (mySeq === playbackSeq) stopSpeech();
      };
      audio.onerror = () => {
        if (mySeq !== playbackSeq) return;
        currentAudioEl = null;
        btn.textContent = "⏹ 停止";
        speakViaWebSpeechChunks(clean, btn, mySeq);
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          if (mySeq !== playbackSeq) return;
          if (err && err.name === "AbortError") return;
          currentAudioEl = null;
          btn.textContent = "⏹ 停止";
          speakViaWebSpeechChunks(clean, btn, mySeq);
        });
      }
      return;
    }
    btn.textContent = "⏹ 停止";
    speakViaWebSpeechChunks(clean, btn, mySeq);
  }

  function decorateInlineVocab(htmlStr, chId) {
    const list = VOCAB_RU[chId] || [];
    if (!list.length) return htmlStr;
    const entries = [];
    list.forEach((v) => {
      String(v.w || "")
        .split(/\s*\/\s*/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
        .forEach((word) => entries.push({ word, p: v.p, ru: v.ru, t: v.t || "" }));
    });
    if (!entries.length) return htmlStr;
    entries.sort((a, b) => b.word.length - a.word.length);
    const map = {};
    entries.forEach((e) => { if (!map[e.word]) map[e.word] = e; });
    const re = new RegExp(
      Object.keys(map)
        .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|"),
      "g"
    );
    // 仅替换 HTML 标签外部的纯文本，避免破坏 hl-pattern 标签属性
    return htmlStr
      .split(/(<[^>]+>)/g)
      .map((seg) => {
        if (!seg || seg.startsWith("<")) return seg;
        return seg.replace(re, (m) => {
          const info = map[m];
          if (!info) return m;
          return `<span class="vocab-inline" data-vw="${escapeHtml(m)}" data-vp="${escapeHtml(info.p)}" data-vru="${escapeHtml(info.ru)}" data-vt="${escapeHtml(info.t)}" title="点击查看拼音与俄语释义">${m}</span>`;
        });
      })
      .join("");
  }

  function formatPatternText(text, chapter) {
    const safe = escapeHtml(tpl(text));
    const withPatterns = safe.replace(/\[p(\d+)\](.*?)\[\/p\1\]/g, (_, idx, inner) => {
      const pIdx = Number(idx);
      const pat = chapter.patterns[pIdx];
      const title = pat ? `点击查看句型：${pat.name}` : "核心句型";
      return `<span class="hl-pattern" data-chapter="${chapter.id}" data-pidx="${pIdx}" title="${escapeHtml(title)}">${inner}</span>`;
    });
    return decorateInlineVocab(withPatterns, chapter.id);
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

  // 渲染本幕生词表（带拼音与俄语释义）
  function renderVocabBar(chId) {
    if (!state.showVocabRu) return "";
    const list = VOCAB_RU[chId] || [];
    if (!list.length) return "";
    return `
      <div class="vocab-bar">
        <div class="vocab-bar-title">🇷🇺 本幕生词小助手（拼音 + 俄语注释 · 新版 HSK 2025/2026 大纲标注）</div>
        <div class="vocab-chip-grid">
          ${list
            .map(
              (v) => `
            <div class="vocab-chip">
              <div class="vocab-chip-top">
                <span class="vocab-word">${escapeHtml(v.w)}</span>
                <span class="vocab-pinyin">${escapeHtml(v.p)}</span>
              </div>
              <div class="vocab-ru">${escapeHtml(v.ru)} <span style="opacity:0.65;font-size:11px;">· ${escapeHtml(v.t || "")}</span></div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // 渲染长安小锦囊 + 西安↔中亚五国双向文化卡
  function renderCultureDuo(chId) {
    const cc = CULTURE_CARDS[chId];
    if (!cc) return "";
    return `
      <div class="culture-duo">
        <div class="culture-card xian">
          <h5>${escapeHtml(cc.xianTipTitle)}</h5>
          <p>${escapeHtml(cc.xianTip)}</p>
          ${
            cc.dialect
              ? `<div class="dialect-pill">🗣️ 陕西话小彩蛋：<strong>${escapeHtml(cc.dialect.word)}</strong> = ${escapeHtml(cc.dialect.meaning)}</div>`
              : ""
          }
        </div>
        <div class="culture-card silkroad">
          <h5>${escapeHtml(cc.bridgeTitle)}</h5>
          <p>${escapeHtml(cc.bridgeText)}</p>
        </div>
      </div>
    `;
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
      state.teacherPreviewing = false;
      state.view = "teacher";
    } else {
      state.teacherPreviewing = false;
      state.view = "overview";
      syncStudentControls();
    }
    renderMain();
  }

  function syncStudentControls() {
    const stu = getStudent();
    const countrySelect = document.getElementById("countrySelect");
    if (countrySelect) countrySelect.value = stu?.countryId || state.previewCountryId || "kz";
    const genderBtns = document.querySelectorAll("[data-gender]");
    const g = stu?.gender || state.previewGender || "m";
    genderBtns.forEach((b) => b.classList.toggle("active", b.dataset.gender === g));
    const vBtn = document.getElementById("btnVocabToggle");
    if (vBtn) {
      vBtn.textContent = state.showVocabRu ? "🇷🇺 生词俄语: 开" : "🇷🇺 生词俄语: 关";
      vBtn.classList.toggle("active", state.showVocabRu);
    }
  }

  function updateHeaderUI() {
    const session = AUTH.getSession();
    const badgeText = document.getElementById("userBadgeText");
    const isTeacherRole = session?.role === "teacher";
    const showTeacherDash = isTeacherRole && !state.teacherPreviewing;

    const previewBtn = document.getElementById("btnTeacherPreview");
    if (previewBtn) {
      previewBtn.classList.toggle("hidden", !isTeacherRole);
      previewBtn.textContent = state.teacherPreviewing ? "👩‍🏫 返回教师看板" : "👁️ 预览互动课程";
    }

    document.getElementById("countryPickerBox").classList.toggle("hidden", showTeacherDash);
    document.getElementById("genderToggle").classList.toggle("hidden", showTeacherDash);
    document.getElementById("btnVocabToggle").classList.toggle("hidden", showTeacherDash);
    document.getElementById("progressPill").classList.toggle("hidden", showTeacherDash || isTeacherRole);
    document.getElementById("btnOverview").classList.toggle("hidden", showTeacherDash);
    document.getElementById("btnPatterns").classList.toggle("hidden", showTeacherDash);
    document.getElementById("btnPortfolio").classList.toggle("hidden", showTeacherDash || isTeacherRole);

    const toggleSidebarBtn = document.getElementById("btnToggleSidebar");
    const appShell = document.getElementById("appShell");
    const sidebarEl = document.getElementById("sidebar");
    if (toggleSidebarBtn) {
      toggleSidebarBtn.classList.toggle("hidden", showTeacherDash);
      toggleSidebarBtn.textContent = state.sidebarOpen ? "✕ 收起目录" : "☰ 课程目录";
      toggleSidebarBtn.classList.toggle("active", state.sidebarOpen);
    }
    if (showTeacherDash) {
      sidebarEl.classList.add("hidden");
      appShell.classList.add("sidebar-collapsed");
    } else {
      sidebarEl.classList.toggle("hidden", !state.sidebarOpen);
      appShell.classList.toggle("sidebar-collapsed", !state.sidebarOpen);
    }
    document.getElementById("appShell").style.gridTemplateColumns = showTeacherDash ? "1fr" : "";

    if (isTeacherRole) {
      badgeText.textContent = state.teacherPreviewing ? "👩‍🏫 教师预览模式" : "👩‍🏫 教师管理模式";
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
                <div class="nav-meta"><span>第${ch.order}幕</span><span>·</span><span>原第${ch.origLesson}课</span></div>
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
              <div class="nav-meta"><span>故事第${ch.order}幕</span><span>·</span><span>${escapeHtml(ch.taskType)}</span></div>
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
    const isTeacherRole = session.role === "teacher";
    const showTeacherDash = isTeacherRole && !state.teacherPreviewing;

    updateHeaderUI();
    if (!showTeacherDash) {
      renderSidebar();
      setTopNavActive();
      syncStudentControls();
    }

    const stage = document.getElementById("mainStage");
    if (showTeacherDash || (state.view === "teacher" && isTeacherRole)) {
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

    if (isTeacherRole && state.teacherPreviewing) {
      const banner = document.createElement("div");
      banner.className = "teacher-preview-banner";
      banner.innerHTML = `
        <span>👁️ 您当前处于<strong>教师预览互动课程模式</strong>（可完整体验全部 14 幕、朗读、练习与写作台，不会写入学生记录）</span>
        <button class="btn-primary" style="padding:6px 14px;font-size:13px;" id="bannerBackTeacher">👩‍🏫 返回教师看板</button>
      `;
      stage.prepend(banner);
      document.getElementById("bannerBackTeacher").addEventListener("click", () => {
        stopSpeech();
        state.teacherPreviewing = false;
        state.view = "teacher";
        renderMain();
      });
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
        <span class="hero-tag">欢迎回来，${escapeHtml(stu?.name || "同学")}（${escapeHtml(getCountry().name)}）· 🇷🇺 生词俄语注释已开启</span>
        <h2>丝路长安 · 开启你的西安实景写作之旅</h2>
        <p>
          和来自中亚五国的同学（哈萨克斯坦、乌兹别克斯坦、吉尔吉斯斯坦、塔吉克斯坦、土库曼斯坦）一起漫步曲江、永宁门、碑林、钟楼和明城墙——双向分享西安与家乡文化，轻松掌握核心句型、流水句和篇章写作！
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
      { key: "scene", label: "① 实景与文化", ru: "Диалог" },
      { key: "patterns", label: "② 句型工坊", ru: "Конструкции" },
      { key: "practice", label: "③ 闯关与流水句", ru: "Тест" },
      { key: "model", label: "④ 篇章与范文", ru: "Образец" },
      { key: "write", label: "⑤ 方格稿纸写作", ru: "Сочинение" }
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
        ${tabs
          .map(
            (t) =>
              `<button class="step-tab ${state.currentStep === t.key ? "active" : ""}" data-step="${t.key}">${t.label}${state.showVocabRu ? `<span class="step-ru">${t.ru}</span>` : ""}</button>`
          )
          .join("")}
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
        stopSpeech();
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

  // ① 实景剧场 + 俄语生词 + 双向文化卡 + 实物图鉴
  function renderStepScene(container, ch) {
    const stu = getStudent();
    const lines = ch.dialogue || [];
    if (state.dialogueIdx >= lines.length) state.dialogueIdx = 0;
    const curLine = lines[state.dialogueIdx] || lines[0];
    const isLast = state.dialogueIdx === lines.length - 1;

    const scene = VISUALS.SCENES[ch.id] || { sky: "linear-gradient(180deg, #5da9e9, #f8e5c8)", label: ch.location, svg: "" };
    const gender = stu?.gender || state.previewGender || "m";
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

    // 打乱剧场互动选择顺序
    const scOrder = getShuffledOrder(`sc_${ch.id}`, ch.sceneChoice.options.length);

    // 关联实物图鉴（含俄语说明）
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
                      ${state.showVocabRu && it.descRu ? `<p style="font-size:11.5px;color:#3f5872;margin-top:3px;">🇷🇺 ${escapeHtml(it.descRu)}</p>` : ""}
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
        <p class="panel-sub">背景：${escapeHtml(tpl(ch.sceneContext))} 点击台词中<span style="background:#fde6b8;padding:1px 5px;border-radius:4px;font-weight:600;">高亮的核心句型</span>可看解释，点击<span style="border-bottom:2px dotted var(--jade);font-weight:600;">虚线生词</span>可查拼音和俄语。</p>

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
              <button class="tts-btn" data-tts-text="${escapeHtml(curLine.text)}" data-tts-side="${escapeHtml(curLine.side)}" data-label="🔊 听这句" style="margin-top:-18px;">🔊 听这句</button>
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
                    : `<span style="font-size:13px;color:var(--jade);font-weight:700;">✓ 对话结束，请完成下方回应选择 ↓</span>`
                }
              </div>
            </div>
          </div>
        </div>

        ${renderVocabBar(ch.id)}
        ${renderCultureDuo(ch.id)}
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
          <div class="choice-prompt">💬 轮到你回答了（选项已随机排序）：${escapeHtml(tpl(ch.sceneChoice.prompt))}</div>
          <div class="choice-list">
            ${scOrder
              .map((origIdx) => {
                const opt = ch.sceneChoice.options[origIdx];
                return `<button class="choice-btn" data-cidx="${origIdx}">${escapeHtml(tpl(opt.text))}</button>`;
              })
              .join("")}
          </div>
          <div class="choice-feedback hidden" id="sceneChoiceFeedback"></div>
        </div>

        <div style="margin-top:18px;text-align:right;">
          <button class="btn-primary" id="btnNextToPatterns">下一步：学习本课核心句型 →</button>
        </div>
      </div>
    `;

    const prevBtn = document.getElementById("btnPrevLine");
    if (prevBtn) prevBtn.addEventListener("click", () => { stopSpeech(); state.dialogueIdx = Math.max(0, state.dialogueIdx - 1); renderStepScene(container, ch); });
    const nextBtn = document.getElementById("btnNextLine");
    if (nextBtn) nextBtn.addEventListener("click", () => { stopSpeech(); state.dialogueIdx = Math.min(lines.length - 1, state.dialogueIdx + 1); renderStepScene(container, ch); });
    document.getElementById("btnReplayVN").addEventListener("click", () => { stopSpeech(); state.dialogueIdx = 0; renderStepScene(container, ch); });
    document.getElementById("btnToggleTranscript").addEventListener("click", () => { state.showFullTranscript = !state.showFullTranscript; renderStepScene(container, ch); });
    container.querySelectorAll("[data-vn-jump]").forEach((dot) => {
      dot.addEventListener("click", () => { stopSpeech(); state.dialogueIdx = Number(dot.dataset.vnJump); renderStepScene(container, ch); });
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
          AUTH.appendLog(u, `完成第${ch.order}幕剧场回应选择`);
        });
      });
    });

    document.getElementById("btnNextToPatterns").addEventListener("click", () => {
      state.currentStep = "patterns";
      renderMain();
    });
  }

  // ② 句型工坊（更严格防刷校验）
  function renderStepPatterns(container, ch) {
    const stu = getStudent();
    const savedTries = stu?.patternTries?.[ch.id] || {};

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">🧱 核心句型工坊（共 ${ch.patterns.length} 个）</h3>
        <p class="panel-sub">先看<strong>红色核心积木</strong>记住骨架，再看<strong>高亮例句</strong>。每个句型试着自己写一句完整的话（不能只重复关键词哦）！</p>
        <div class="pattern-grid">
          ${ch.patterns
            .map((p, i) => {
              const prevTry = savedTries[i] || { text: "", passed: false };
              const check = prevTry.text ? validateQuickTrySentence(prevTry.text, p) : { passed: false, hint: "待练习" };
              const hint = PATTERN_HINTS[ch.id]?.[i] || null;
              return `
                <div class="pattern-card">
                  <div class="pattern-head">
                    <div class="pattern-name">
                      <span class="pattern-num-badge">${i + 1}</span>
                      <span>${escapeHtml(p.name)}</span>
                      ${state.showVocabRu && hint?.ru ? `<span class="pattern-ru-pill">🇷🇺 ${escapeHtml(hint.ru)}</span>` : ""}
                    </div>
                  </div>
                  <div class="pattern-plain-desc">💡 ${escapeHtml(hint?.plain || p.meaning)}</div>
                  <div class="formula-blocks">${renderFormulaBlocks(p)}</div>
                  ${
                    hint?.good && hint?.bad
                      ? `
                    <div class="pattern-compare-row">
                      <div class="compare-pill good">✅ <strong>这样说对：</strong>${escapeHtml(hint.good)}</div>
                      <div class="compare-pill bad">❌ <strong>不要这样说：</strong>${escapeHtml(hint.bad)}</div>
                    </div>
                  `
                      : ""
                  }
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
                  ${!hint?.bad && p.warn ? `<div class="pattern-warn">⚠️ <strong>易错提醒：</strong>${escapeHtml(p.warn)}</div>` : ""}
                  <div class="quick-try-row">
                    <input type="text" class="quick-try-input" data-try-idx="${i}" value="${escapeHtml(prevTry.text)}" placeholder="⚡ 试着用“${escapeHtml(p.name)}”造一句（如：${escapeHtml(p.insertText)}）" />
                    <span class="quick-try-badge ${check.passed ? "ok" : ""}" id="try-badge-${i}">${escapeHtml(check.hint)}</span>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
        <div style="margin-top:20px;text-align:right;">
          <button class="btn-primary" id="btnNextToPractice">下一步：开始闯关与流水句练习 →</button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-try-idx]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.dataset.tryIdx);
        const p = ch.patterns[idx];
        const badge = document.getElementById(`try-badge-${idx}`);
        const val = inp.value.trim();
        if (!val) {
          badge.className = "quick-try-badge";
          badge.textContent = "待练习";
        } else {
          const check = validateQuickTrySentence(val, p);
          badge.className = `quick-try-badge ${check.passed ? "ok" : ""}`;
          badge.textContent = check.hint;
          AUTH.updateCurrentStudent((u) => {
            u.patternTries = u.patternTries || {};
            u.patternTries[ch.id] = u.patternTries[ch.id] || {};
            u.patternTries[ch.id][idx] = { text: val, passed: check.passed };
          });
        }
      });
    });

    document.getElementById("btnNextToPractice").addEventListener("click", () => {
      state.currentStep = "practice";
      renderMain();
    });
  }

  // ③ 闯关练习（随机打乱选项 + 交互标点填空 + 原课件招牌流水句）
  function renderStepPractice(container, ch) {
    let specialHtml = "";
    if (ch.specialLab && ch.specialLab.type === "punctuation") {
      const ip = ch.specialLab.interactivePunct;
      specialHtml = `
        <div class="special-lab">
          <h4 style="font-family:var(--font-serif);font-size:17px;margin-bottom:6px;">${escapeHtml(ch.specialLab.title)}</h4>
          <p style="font-size:13.5px;color:var(--ink-secondary);">无标点原句：<strong>${escapeHtml(ch.specialLab.raw)}</strong>（点击按钮切换不同读法！）</p>
          <div class="punct-toggle-row">
            ${ch.specialLab.modes.map((m, idx) => `<button class="btn-secondary punct-mode-btn" data-midx="${idx}">${escapeHtml(m.label)}</button>`).join("")}
          </div>
          <div class="punct-result" id="punctResult">
            <div><strong>${escapeHtml(ch.specialLab.modes[0].punctuated)}</strong></div>
            <div style="font-size:14px;font-family:var(--font-sans);color:var(--ink-secondary);margin-top:6px;">意思：${escapeHtml(ch.specialLab.modes[0].meaning)}</div>
          </div>
          ${
            ip
              ? `
            <div class="punct-quiz-box">
              <strong style="font-size:14px;">${escapeHtml(ip.title)}</strong>
              <div class="punct-sentence-line">
                ${ip.tokens
                  .map((tk) =>
                    typeof tk === "string"
                      ? escapeHtml(tk)
                      : `<select class="punct-select" data-pq-id="${tk.id}"><option value="">?</option>${tk.options.map((o) => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join("")}</select>`
                  )
                  .join("")}
              </div>
              <button class="btn-primary" id="btnCheckPunctQuiz" style="padding:7px 14px;font-size:13px;">检查标点</button>
              <div class="ex-feedback" id="punctQuizFb"></div>
            </div>
          `
              : ""
          }
        </div>
      `;
    } else if (ch.specialLab && ch.specialLab.type === "chart") {
      specialHtml = `
        <div class="special-lab">
          <h4 style="font-family:var(--font-serif);font-size:17px;margin-bottom:6px;">${escapeHtml(ch.specialLab.title)}</h4>
          <p style="font-size:13.5px;color:var(--ink-secondary);">看看图上的比例，试着用“分别占”“占”“前者……，后者……”说一说：</p>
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
          ? `<span style="font-size:12px;font-weight:700;color:${rec.correct ? "var(--jade)" : "var(--cinnabar)"};">${rec.correct ? "✓ 已答对" : "○ 再试试"}（已练 ${rec.attempts || 1} 次）</span>`
          : "";
        if (ex.type === "choice") {
          const order = getShuffledOrder(`ex_${ch.id}_${idx}`, ex.options.length);
          const qHtml = escapeHtml(ex.question).replace(/_____/g, `<span class="blank-slot" id="blank-${idx}">&nbsp;&nbsp;&nbsp;&nbsp;</span>`);
          return `
            <div class="exercise-item">
              <div class="ex-header">
                <span class="ex-tag">第 ${idx + 1} 题 · ${escapeHtml(ex.tag)}</span>
                ${statusPill}
              </div>
              <div class="ex-question">${qHtml}</div>
              <div class="option-grid">
                ${order
                  .map(
                    (origIdx, displayPos) =>
                      `<button class="opt-btn" data-choice-ex="${idx}" data-choice-opt="${origIdx}">${String.fromCharCode(65 + displayPos)}. ${escapeHtml(ex.options[origIdx])}</button>`
                  )
                  .join("")}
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
                <button class="btn-ghost" data-hint-reorder="${idx}">看参考答案</button>
              </div>
              <div class="ex-feedback" id="ex-fb-${idx}"></div>
            </div>
          `;
        }
        return "";
      })
      .join("");

    // 原课件招牌：流水句练习
    const fd = FLOWING_DRILLS[ch.id];
    let flowingHtml = "";
    if (fd) {
      const fOrder = getShuffledOrder(`flow_${ch.id}`, fd.options.length);
      flowingHtml = `
        <div class="exercise-item" style="background:#f9f5ee;border-color:#d8c4a4;">
          <div class="ex-header">
            <span class="ex-tag" style="background:#f7e6c4;color:#7a4e0b;">🌊 写作特色 · 流水句小练习</span>
          </div>
          <div class="ex-question" style="font-weight:500;">
            下面几个小句子太碎了，读起来不够流畅：<br/>
            <strong style="color:var(--cinnabar);">“${escapeHtml(fd.choppy)}”</strong><br/>
            <span style="font-size:13.5px;color:var(--ink-secondary);">选出最像中国人的“流水句”改写：</span>
          </div>
          <div class="option-grid" style="grid-template-columns:1fr;">
            ${fOrder
              .map(
                (origIdx, pos) =>
                  `<button class="opt-btn" data-flow-opt="${origIdx}">${String.fromCharCode(65 + pos)}. ${escapeHtml(fd.options[origIdx])}</button>`
              )
              .join("")}
          </div>
          <div class="ex-feedback" id="flowFb"></div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">🎯 趣味闯关与流水句练习（选项已随机排序）</h3>
        <p class="panel-sub">答题结果会自动记入学习档案。做完别忘了练一练下面本课特色的“流水句”！</p>
        ${specialHtml}
        ${exHtml}
        ${flowingHtml}
        <div style="margin-top:16px;text-align:right;">
          <button class="btn-primary" id="btnNextToModel">下一步：做篇章拼图、看范文 →</button>
        </div>
      </div>
    `;

    function savePracticeTrace(exKey, correct, tag) {
      AUTH.updateCurrentStudent((u) => {
        u.practiceRecords = u.practiceRecords || {};
        u.practiceRecords[ch.id] = u.practiceRecords[ch.id] || {};
        const prev = u.practiceRecords[ch.id][exKey] || { attempts: 0, correct: false };
        u.practiceRecords[ch.id][exKey] = {
          attempts: prev.attempts + 1,
          correct: prev.correct || correct
        };
        AUTH.appendLog(u, `在第${ch.order}幕完成“${tag}”（${correct ? "答对" : "待巩固"}）`);
      });
    }

    if (ch.specialLab && ch.specialLab.type === "punctuation") {
      container.querySelectorAll(".punct-mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = ch.specialLab.modes[Number(btn.dataset.midx)];
          document.getElementById("punctResult").innerHTML = `
            <div><strong>${escapeHtml(m.punctuated)}</strong></div>
            <div style="font-size:14px;font-family:var(--font-sans);color:var(--ink-secondary);margin-top:6px;">意思：${escapeHtml(m.meaning)}</div>
          `;
        });
      });
      const checkPunctBtn = document.getElementById("btnCheckPunctQuiz");
      if (checkPunctBtn) {
        checkPunctBtn.addEventListener("click", () => {
          const ip = ch.specialLab.interactivePunct;
          let allOk = true;
          ip.tokens.forEach((tk) => {
            if (typeof tk === "object") {
              const sel = container.querySelector(`[data-pq-id="${tk.id}"]`);
              if (!sel || sel.value !== tk.ans) allOk = false;
            }
          });
          const fb = document.getElementById("punctQuizFb");
          fb.className = `ex-feedback show ${allOk ? "ok" : "err"}`;
          fb.innerHTML = allOk ? `✅ 全部标点都加对了！${escapeHtml(ip.explain)}` : `❌ 还有标点不对哦，再检查一下：${escapeHtml(ip.explain)}`;
          savePracticeTrace("punct", allOk, "动手加标点");
        });
      }
    }

    container.querySelectorAll("[data-choice-ex]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const exIdx = Number(btn.dataset.choiceEx);
        const origOptIdx = Number(btn.dataset.choiceOpt);
        const ex = ch.exercises[exIdx];
        container.querySelectorAll(`[data-choice-ex="${exIdx}"]`).forEach((b) => b.classList.remove("correct", "wrong"));
        const fb = document.getElementById(`ex-fb-${exIdx}`);
        const blank = document.getElementById(`blank-${exIdx}`);
        if (blank) blank.textContent = ex.options[origOptIdx];
        const ok = origOptIdx === ex.answer;
        btn.classList.add(ok ? "correct" : "wrong");
        fb.className = `ex-feedback show ${ok ? "ok" : "err"}`;
        fb.innerHTML = `${ok ? "✅ 回答正确！" : "❌ 再想想哦！"}${escapeHtml(ex.explanation)}`;
        savePracticeTrace(exIdx, ok, ex.tag);
      });
    });

    if (fd) {
      container.querySelectorAll("[data-flow-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const origIdx = Number(btn.dataset.flowOpt);
          container.querySelectorAll("[data-flow-opt]").forEach((b) => b.classList.remove("correct", "wrong"));
          const ok = origIdx === fd.answer;
          btn.classList.add(ok ? "correct" : "wrong");
          const fb = document.getElementById("flowFb");
          fb.className = `ex-feedback show ${ok ? "ok" : "err"}`;
          fb.innerHTML = `${ok ? "🌊 太棒了，这就是最自然的流水句！" : "❌ 再比较一下哪一句更自然、重复词最少。"}${escapeHtml(fd.explain)}`;
          savePracticeTrace("flow", ok, "流水句练习");
        });
      });
    }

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
        fb.innerHTML = `💡 参考答案：${escapeHtml(ex.explanation)}`;
      });
      container.querySelector(`[data-check-reorder="${exIdx}"]`).addEventListener("click", () => {
        const userSentence = reorderState[exIdx].map((wIdx) => ex.words[wIdx]).join("");
        const cleanAns = ex.answer.replace(/[，。！？；：、“”‘’\s]/g, "");
        const cleanUser = userSentence.replace(/[，。！？；：、“”‘’\s]/g, "");
        const ok = cleanUser === cleanAns;
        const fb = document.getElementById(`ex-fb-${exIdx}`);
        fb.className = `ex-feedback show ${ok ? "ok" : "err"}`;
        fb.innerHTML = ok
          ? `🎉 语序完全正确！${escapeHtml(ex.explanation)}`
          : `❌ 语序还差一点点，当前拼出：“${escapeHtml(userSentence || "（空）")}”。`;
        savePracticeTrace(exIdx, ok, ex.tag);
      });
    });

    document.getElementById("btnNextToModel").addEventListener("click", () => {
      state.currentStep = "model";
      renderMain();
    });
  }

  // ④ 篇章拼图 + 半成品填空 + 西安示范范文
  function renderStepModel(container, ch) {
    const po = PARA_ORDERS[ch.id];
    const gc = GUIDED_CLOZES[ch.id];
    const poOrder = po ? getShuffledOrder(`po_${ch.id}`, po.segments.length) : [];

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">🧭 写作思路流程图</h3>
        <p class="panel-sub">先看清一篇文章怎么分段，再完成下面的“篇章拼图”和“半成品填空”热身！</p>
        <div class="flow-steps">
          ${ch.structureFlow.map((step, i) => `${i > 0 ? `<span class="flow-arrow">→</span>` : ""}<div class="flow-node">${i + 1}. ${escapeHtml(step)}</div>`).join("")}
        </div>

        ${
          po
            ? `
          <div class="scaffold-box">
            <h4 style="font-family:var(--font-serif);font-size:17px;margin-bottom:4px;">🧩 篇章拼图：给 4 个段落排顺序</h4>
            <p style="font-size:13.5px;color:var(--ink-secondary);">${escapeHtml(po.prompt)}</p>
            <div class="reorder-answer-zone" id="paraOrderZone" style="flex-direction:column;align-items:stretch;">
              <span style="color:var(--ink-muted);font-size:13px;">点击下方段落卡片，按顺序排成一篇完整文章……</span>
            </div>
            <div class="para-slot-row" id="paraOrderBank">
              ${poOrder
                .map((origIdx) => {
                  const seg = po.segments[origIdx];
                  return `<button class="para-card-btn" data-para-id="${seg.id}">${escapeHtml(seg.text)}</button>`;
                })
                .join("")}
            </div>
            <div class="ex-actions">
              <button class="btn-primary" id="btnCheckPara">检查段落顺序</button>
              <button class="btn-secondary" id="btnResetPara">重排</button>
            </div>
            <div class="ex-feedback" id="paraFb"></div>
          </div>
        `
            : ""
        }

        ${
          gc
            ? `
          <div class="scaffold-box">
            <h4 style="font-family:var(--font-serif);font-size:17px;margin-bottom:4px;">✏️ ${escapeHtml(gc.title)}</h4>
            <p style="font-size:13px;color:var(--ink-muted);">从下拉框里选出合适的词，先填完一篇短文，再去写自己的作文就不难啦！</p>
            <div class="cloze-body">
              ${escapeHtml(gc.template).replace(/\{(\d+)\}/g, (_, idx) => {
                const i = Number(idx);
                const opts = getShuffledOrder(`gc_${ch.id}_${i}`, gc.wordBank.length);
                return `<select class="cloze-select" data-cloze-idx="${i}"><option value="">___</option>${opts.map((wIdx) => `<option value="${escapeHtml(gc.wordBank[wIdx])}">${escapeHtml(gc.wordBank[wIdx])}</option>`).join("")}</select>`;
              })}
            </div>
            <button class="btn-primary" id="btnCheckCloze" style="padding:8px 16px;font-size:13.5px;">检查填空</button>
            <div class="ex-feedback" id="clozeFb"></div>
          </div>
        `
            : ""
        }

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
        ${renderVocabBar(ch.id)}

        <div style="margin-top:20px;text-align:right;">
          <button class="btn-primary" id="btnNextToWrite">下一步：进入方格稿纸实战写作 →</button>
        </div>
      </div>
    `;

    // 段落排序逻辑
    if (po) {
      let picked = [];
      const renderParaZone = () => {
        const zone = document.getElementById("paraOrderZone");
        container.querySelectorAll("[data-para-id]").forEach((btn) => {
          btn.classList.toggle("selected", picked.includes(btn.dataset.paraId));
        });
        if (!picked.length) {
          zone.innerHTML = `<span style="color:var(--ink-muted);font-size:13px;">点击下方段落卡片，按顺序排成一篇完整文章……</span>`;
        } else {
          zone.innerHTML = picked
            .map((pid, idx) => {
              const seg = po.segments.find((s) => s.id === pid);
              return `<button class="para-card-btn in-order" data-para-rm="${idx}"><strong>第 ${idx + 1} 段：</strong>${escapeHtml(seg.text)}</button>`;
            })
            .join("");
          zone.querySelectorAll("[data-para-rm]").forEach((b) => {
            b.addEventListener("click", () => { picked.splice(Number(b.dataset.paraRm), 1); renderParaZone(); });
          });
        }
      };
      container.querySelectorAll("[data-para-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!picked.includes(btn.dataset.paraId)) { picked.push(btn.dataset.paraId); renderParaZone(); }
        });
      });
      document.getElementById("btnResetPara").addEventListener("click", () => {
        picked = [];
        document.getElementById("paraFb").className = "ex-feedback";
        renderParaZone();
      });
      document.getElementById("btnCheckPara").addEventListener("click", () => {
        const ok = picked.join("") === po.answer.join("");
        const fb = document.getElementById("paraFb");
        fb.className = `ex-feedback show ${ok ? "ok" : "err"}`;
        fb.innerHTML = ok ? `🎉 段落顺序完全正确！${escapeHtml(po.explain)}` : `❌ 顺序还不太对哦，再想想先写什么再写什么：${escapeHtml(po.explain)}`;
      });
    }

    // 半成品填空逻辑
    if (gc) {
      document.getElementById("btnCheckCloze").addEventListener("click", () => {
        let okCount = 0;
        gc.answers.forEach((ans, i) => {
          const sel = container.querySelector(`[data-cloze-idx="${i}"]`);
          if (sel && sel.value === ans) okCount++;
        });
        const allOk = okCount === gc.answers.length;
        const fb = document.getElementById("clozeFb");
        fb.className = `ex-feedback show ${allOk ? "ok" : "err"}`;
        fb.innerHTML = allOk
          ? `✅ 全对！（${okCount}/${gc.answers.length}）现在你可以照着这个感觉写自己的作文啦！`
          : `答对了 ${okCount}/${gc.answers.length} 个空，再检查一下空格里的词语搭配吧！`;
      });
    }

    document.getElementById("btnToggleModelHL").addEventListener("click", () => { state.modelHighlight = !state.modelHighlight; renderStepModel(container, ch); });
    document.getElementById("btnNextToWrite").addEventListener("click", () => { state.currentStep = "write"; renderMain(); });
  }

  // ⑤ 方格稿纸写作台（含实用词库、自查清单与教师评语展示）
  function renderStepWrite(container, ch) {
    const stu = getStudent();
    const savedEssay = stu?.essays?.[ch.id] || { title: ch.writingTask.defaultTitle, body: "" };
    const teacherFb = stu?.teacherFeedback?.[ch.id] || null;
    const bank = WORD_BANKS[ch.id] || [];

    container.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">✍️ 方格稿纸写作台</h3>
        <div class="writing-prompt-box">
          <strong>本幕写作任务：</strong>${escapeHtml(ch.writingTask.prompt)}
          <div style="font-size:12.5px;color:var(--ink-secondary);margin-top:6px;">
            📏 稿纸规范：① 题目写在第一行中间；② 姓名写在题目右下角；③ 每段开头空两格。
          </div>
        </div>

        ${
          teacherFb
            ? `
          <div class="teacher-fb-box" style="margin-bottom:14px;">
            <strong style="color:#8c5c12;">👩‍🏫 老师批改评语（${"⭐".repeat(teacherFb.stars || 0)}）</strong>
            <div style="font-size:14px;margin-top:4px;">${escapeHtml(teacherFb.comment || "写得不错，继续加油！")}</div>
            <div style="font-size:11.5px;color:var(--ink-muted);margin-top:4px;">批改时间：${escapeHtml(teacherFb.updatedAt || "")}</div>
          </div>
        `
            : ""
        }

        <div class="studio-grid">
          <div>
            ${
              bank.length
                ? `
              <div style="font-size:12.5px;color:var(--ink-secondary);margin-bottom:6px;font-weight:600;">💡 本课实用词库（点击直接插入到作文里${state.showVocabRu ? " · Нажмите, чтобы вставить слово" : ""}）：</div>
              <div class="word-bank-row">
                ${bank
                  .map((w) => {
                    const ru = WORDBANK_RU[w] || "";
                    return `<button class="word-bank-chip" data-insert-word="${escapeHtml(w)}" title="${ru ? escapeHtml(w + " · " + ru) : escapeHtml(w)}">+ ${escapeHtml(w)}${state.showVocabRu && ru ? ` <span class="wb-ru">${escapeHtml(ru)}</span>` : ""}</button>`;
                  })
                  .join("")}
              </div>
            `
                : ""
            }

            <div class="write-helper-bar">
              <button class="btn-secondary" id="btnInsertOutline" style="padding:7px 12px;font-size:13px;">🧩 一键填入分段提纲${state.showVocabRu ? " · План абзацев" : ""}</button>
              <details class="write-ref-drawer">
                <summary>📖 边写边看：参考本课示范短文${state.showVocabRu ? " · Образец" : ""}</summary>
                <div class="write-ref-body">
                  <strong style="font-family:var(--font-serif);font-size:15px;">《${escapeHtml(ch.modelEssay.title)}》</strong>
                  ${ch.modelEssay.paragraphs.map((p) => `<p>${formatPatternText(p, ch)}</p>`).join("")}
                </div>
              </details>
            </div>

            <div class="writing-meta-inputs">
              <input type="text" class="text-input" id="essayTitleInput" placeholder="输入你的作文题目" value="${escapeHtml(savedEssay.title)}" />
              <input type="text" class="text-input" id="essayAuthorInput" placeholder="作者姓名" value="${escapeHtml(stu?.name || "")}" />
            </div>
            <textarea class="essay-textarea" id="essayBodyInput" placeholder="在这里开始你的长安写作吧……（换行即新段落，预览方格稿纸时自动段首空两格）">${escapeHtml(savedEssay.body)}</textarea>

            <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;align-items:center;">
              <button class="btn-primary" id="btnToggleGaozhi">📄 切换方格稿纸预览</button>
              <button class="btn-secondary" id="btnCopyEssay">📋 一键复制作文（发微信/学习通）</button>
              <button class="btn-secondary" id="btnExportStudentNow">📤 导出学习档案 (.json)</button>
              <span id="saveStatus" style="font-size:12.5px;color:var(--jade);margin-left:auto;">✓ 已自动保存</span>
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
            <div style="font-size:13px;font-weight:700;margin-bottom:10px;">核心句型实时检测</div>
            <div id="patternChecklist"></div>
            <div class="selfcheck-list" id="selfCheckList"></div>
          </aside>
        </div>
      </div>
    `;

    const titleInput = document.getElementById("essayTitleInput");
    const authorInput = document.getElementById("essayAuthorInput");
    const bodyInput = document.getElementById("essayBodyInput");
    const charCountEl = document.getElementById("charCount");
    const checklistEl = document.getElementById("patternChecklist");
    const selfCheckEl = document.getElementById("selfCheckList");
    const gaozhiContainer = document.getElementById("gaozhiContainer");

    function insertAtCursor(str) {
      const start = bodyInput.selectionStart || bodyInput.value.length;
      const end = bodyInput.selectionEnd || bodyInput.value.length;
      bodyInput.value = bodyInput.value.slice(0, start) + str + bodyInput.value.slice(end);
      bodyInput.focus();
      updateWritingStats(true);
    }

    container.querySelectorAll("[data-insert-word]").forEach((btn) => {
      btn.addEventListener("click", () => insertAtCursor(btn.dataset.insertWord));
    });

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
        btn.addEventListener("click", () => insertAtCursor(ch.patterns[Number(btn.dataset.insertIdx)].insertText));
      });

      // 写作自查清单
      const hasParagraphs = text.split(/\n+/).filter((s) => s.trim()).length >= 2;
      const hasCnPunct = /[，。！？、；：]/.test(text);
      const reachedMin = cleanLen >= ch.writingTask.minChars;
      const hitEnough = hitNames.length >= Math.min(2, ch.patterns.length);
      selfCheckEl.innerHTML = `
        <div style="font-weight:700;margin-bottom:6px;color:var(--ink-primary);">✅ 交作业前自查</div>
        <div class="selfcheck-item ${reachedMin ? "ok" : ""}">${reachedMin ? "☑" : "☐"} 字数达到 ${ch.writingTask.minChars} 字</div>
        <div class="selfcheck-item ${hasParagraphs ? "ok" : ""}">${hasParagraphs ? "☑" : "☐"} 至少分了 2 段（层次清楚）</div>
        <div class="selfcheck-item ${hasCnPunct ? "ok" : ""}">${hasCnPunct ? "☑" : "☐"} 用了中文标点（，。！？、）</div>
        <div class="selfcheck-item ${hitEnough ? "ok" : ""}">${hitEnough ? "☑" : "☐"} 至少用上 2 个本课句型</div>
      `;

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
    document.getElementById("btnInsertOutline").addEventListener("click", () => {
      const outline = ch.structureFlow
        .map((step, idx) => `【第${idx + 1}段：${step}】\n`)
        .join("\n");
      if (bodyInput.value.trim()) {
        if (!confirm("作文框里已有文字，是否把分段提纲追加到末尾？（不会删除你已写的内容）")) return;
        bodyInput.value = bodyInput.value.trimEnd() + "\n\n" + outline;
      } else {
        bodyInput.value = outline;
      }
      bodyInput.focus();
      updateWritingStats(true);
    });
    document.getElementById("btnExportStudentNow").addEventListener("click", () => AUTH.exportCurrentStudentJson());
    document.getElementById("btnCopyEssay").addEventListener("click", () => {
      const c = getCountry();
      const full = `《${titleInput.value.trim() || ch.writingTask.defaultTitle}》\n作者：${authorInput.value.trim() || stu?.name || ""}（学号：${stu?.studentId || ""} · ${c.name}）\n（对应：第${ch.order}幕 · ${ch.origTitle}）\n\n${bodyInput.value}`;
      const showCopied = () => {
        document.getElementById("saveStatus").textContent = "✅ 已复制全文，可直接粘贴发给老师！";
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(showCopied).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = full;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          showCopied();
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = full;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showCopied();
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

  // ==================== 4. 学生个人学习档案（支持导入老师批改评语） ====================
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
            <p class="panel-sub" style="margin-bottom:0;">最近学习：${escapeHtml(stu.lastActiveAt)} · 累计登录 ${stu.loginCount || 1} 次。换手机或浏览器前请先点“导出学习档案”备份！</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn-secondary" style="cursor:pointer;">
              📥 导入老师评语 (.json)
              <input type="file" id="studentImportFeedback" accept=".json" style="display:none;" />
            </label>
            <button class="btn-primary" id="btnExportStudentJson">📤 导出学习档案 (.json)</button>
            <button class="btn-secondary" id="btnExportAllTxt">⬇️ 导出作文 (.txt)</button>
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

        <h4 style="font-family:var(--font-serif);margin-bottom:10px;">🕒 学习行为留痕足迹</h4>
        <div class="trace-log-list" style="margin-bottom:22px;">
          ${(stu.activityLog || [])
            .slice(0, 20)
            .map((log) => `<div class="trace-log-item"><span class="trace-time">${escapeHtml(log.time)}</span><span>${escapeHtml(log.action)}</span></div>`)
            .join("")}
        </div>

        <h4 style="font-family:var(--font-serif);margin-bottom:12px;">✍️ 已保存的习作与老师评语（${writtenChapters.length} 篇）</h4>
        ${
          writtenChapters.length === 0
            ? `<div style="padding:24px;text-align:center;background:var(--bg-paper);border-radius:12px;color:var(--ink-muted);">还没有保存作文，快去任意一幕开始写作吧！</div>`
            : writtenChapters
                .map((ch) => {
                  const e = stu.essays[ch.id];
                  const tfb = stu.teacherFeedback?.[ch.id];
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
                      ${
                        tfb
                          ? `<div class="teacher-fb-box"><strong>👩‍🏫 老师评语（${"⭐".repeat(tfb.stars || 0)}）：</strong>${escapeHtml(tfb.comment)}</div>`
                          : ""
                      }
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

    document.getElementById("studentImportFeedback").addEventListener("change", async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      try {
        const text = await f.text();
        AUTH.importStudentJsonText(text);
        alert("老师评语已成功导入！刷新即可查看。");
        renderPortfolioPage(stage);
      } catch (err) {
        alert("导入失败：" + err.message);
      }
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

  // ==================== 5. 教师管理看板（新增作文打星与评语回传！） ====================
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
            <h3 class="panel-title">👩‍🏫 教师教学管理与作文批改看板</h3>
            <p class="panel-sub" style="margin-bottom:0;">支持查看全班进度、给作文打星写评语、回传 <code>.json</code> 给学生，或导出全班 CSV 汇总表。</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-secondary" id="dashPreviewCourse" style="border-color:var(--jade);color:var(--jade);font-weight:700;">👁️ 预览互动课程</button>
            <label class="btn-primary" style="cursor:pointer;">
              📥 导入学生档案 (.json)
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
            ? `<div style="padding:36px;text-align:center;background:var(--bg-paper);border-radius:12px;color:var(--ink-muted);">目前还没有学生档案。请先体验学生登录或导入学生提交的 <code>.json</code> 档案！</div>`
            : `
          <div class="teacher-table-wrap" style="margin-bottom:22px;">
            <table class="teacher-table">
              <thead>
                <tr><th>学号</th><th>姓名</th><th>国家</th><th>已完成幕数</th><th>练习正确率</th><th>已写作文</th><th>总字数</th><th>最近活跃</th><th>操作</th></tr>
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
                        <td><button class="btn-ghost" data-view-stu="${escapeHtml(u.studentId)}" style="padding:4px 10px;font-size:12px;">批改/详情</button></td>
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
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
                <h4 style="font-family:var(--font-serif);font-size:18px;">🔍 学生详情：${escapeHtml(selectedUser.name)}（${escapeHtml(selectedUser.studentId)} · ${escapeHtml(countryMap[selectedUser.countryId] || "")}）</h4>
                <button class="btn-secondary" id="btnExportGradedStu">📤 导出含教师评语档案 (.json)</button>
              </div>
              <h5 style="margin-bottom:8px;">🕒 学习行为留痕日志</h5>
              <div class="trace-log-list" style="margin-bottom:16px;">
                ${(selectedUser.activityLog || [])
                  .slice(0, 25)
                  .map((l) => `<div class="trace-log-item"><span class="trace-time">${escapeHtml(l.time)}</span><span>${escapeHtml(l.action)}</span></div>`)
                  .join("")}
              </div>
              <h5 style="margin-bottom:8px;">✍️ 作文批改与打星</h5>
              ${
                CHAPTERS.filter((ch) => selectedUser.essays?.[ch.id]?.body?.trim()).length === 0
                  ? `<p style="color:var(--ink-muted);font-size:13.5px;">该生暂未提交作文。</p>`
                  : CHAPTERS.filter((ch) => selectedUser.essays?.[ch.id]?.body?.trim())
                      .map((ch) => {
                        const e = selectedUser.essays[ch.id];
                        const tfb = selectedUser.teacherFeedback?.[ch.id] || { stars: 4, comment: "" };
                        return `
                          <div class="pattern-table-card">
                            <div style="margin-bottom:6px;"><strong>《${escapeHtml(e.title)}》</strong> <span style="font-size:12px;color:var(--ink-muted);">第${ch.order}幕 · 命中句型：${escapeHtml((e.hitPatterns || []).join("、") || "无")}</span></div>
                            <div style="white-space:pre-wrap;font-size:14px;background:var(--bg-paper);padding:10px 12px;border-radius:8px;">${escapeHtml(e.body)}</div>
                            <div class="teacher-fb-box">
                              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                                <strong style="font-size:13px;">评分：</strong>
                                <div class="star-picker" data-star-ch="${ch.id}">
                                  ${[1, 2, 3, 4, 5].map((n) => `<span class="${n <= (tfb.stars || 0) ? "on" : ""}" data-star-val="${n}">★</span>`).join("")}
                                </div>
                              </div>
                              <textarea id="tComment-${ch.id}" placeholder="写给学生的鼓励或修改建议（如：顿号用得很好，第二段可以多加一句自己的感受！）">${escapeHtml(tfb.comment || "")}</textarea>
                              <button class="btn-primary" style="padding:6px 14px;font-size:13px;" data-save-fb="${ch.id}">保存评语</button>
                            </div>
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

    if (selectedUser) {
      const starDraft = {};
      stage.querySelectorAll("[data-star-ch]").forEach((picker) => {
        const cid = picker.dataset.starCh;
        starDraft[cid] = selectedUser.teacherFeedback?.[cid]?.stars || 4;
        picker.querySelectorAll("[data-star-val]").forEach((s) => {
          s.addEventListener("click", () => {
            const val = Number(s.dataset.starVal);
            starDraft[cid] = val;
            picker.querySelectorAll("[data-star-val]").forEach((x) => x.classList.toggle("on", Number(x.dataset.starVal) <= val));
          });
        });
      });

      stage.querySelectorAll("[data-save-fb]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.dataset.saveFb;
          const comment = document.getElementById(`tComment-${cid}`).value;
          AUTH.saveTeacherFeedback(selectedUser.studentId, cid, { stars: starDraft[cid] || 4, comment });
          btn.textContent = "✓ 已保存评语";
          setTimeout(() => (btn.textContent = "保存评语"), 1800);
        });
      });

      const expGraded = document.getElementById("btnExportGradedStu");
      if (expGraded) expGraded.addEventListener("click", () => AUTH.exportStudentFeedbackJson(selectedUser.studentId));
    }

    document.getElementById("teacherImportInput").addEventListener("change", async (ev) => {
      const files = Array.from(ev.target.files || []);
      let okCount = 0;
      for (const f of files) {
        try { AUTH.importStudentJsonText(await f.text()); okCount++; }
        catch (err) { alert(`导入 ${f.name} 失败：${err.message}`); }
      }
      if (okCount > 0) {
        alert(`成功导入 ${okCount} 份学生档案！`);
        renderTeacherDashboard(stage);
      }
    });

    document.getElementById("btnExportClassCsv").addEventListener("click", () => {
      if (users.length === 0) return alert("暂无学生数据可导出！");
      AUTH.exportClassCsv(COUNTRIES);
    });
    const dashPrevBtn = document.getElementById("dashPreviewCourse");
    if (dashPrevBtn) {
      dashPrevBtn.addEventListener("click", () => {
        state.teacherPreviewing = true;
        state.view = "overview";
        renderMain();
      });
    }
  }

  // ==================== 弹窗、生词即点即查与灯箱 ====================
  function showVocabPopover(targetEl) {
    const pop = document.getElementById("vocabPopover");
    if (!pop) return;
    const w = targetEl.dataset.vw || "";
    const p = targetEl.dataset.vp || "";
    const ru = targetEl.dataset.vru || "";
    const t = targetEl.dataset.vt || "";
    pop.innerHTML = `
      <div class="vp-head">
        <strong>${escapeHtml(w)}</strong>
        <span class="vp-pinyin">${escapeHtml(p)}</span>
        ${t ? `<span class="vp-tag">${escapeHtml(t)}</span>` : ""}
      </div>
      <div class="vp-ru">🇷🇺 ${escapeHtml(ru)}</div>
    `;
    pop.classList.remove("hidden");
    const rect = targetEl.getBoundingClientRect();
    if (window.innerWidth <= 600) {
      pop.style.left = "12px";
      pop.style.right = "12px";
      pop.style.top = "auto";
      pop.style.bottom = "16px";
    } else {
      pop.style.right = "auto";
      pop.style.bottom = "auto";
      const left = Math.min(window.innerWidth - 290, Math.max(12, rect.left));
      const top = rect.bottom + 8 + 90 > window.innerHeight ? Math.max(12, rect.top - 86) : rect.bottom + 8;
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
    }
  }

  function hideVocabPopover() {
    const pop = document.getElementById("vocabPopover");
    if (pop) pop.classList.add("hidden");
  }

  function openPatternModal(chapterId, pIdx) {
    const ch = getChapter(chapterId);
    const p = ch.patterns[pIdx];
    if (!p) return;
    const hint = PATTERN_HINTS[chapterId]?.[pIdx] || null;
    document.getElementById("modalBadge").textContent = `第 ${ch.order} 幕核心句型 · ${ch.origTitle}`;
    document.getElementById("modalTitle").textContent = hint?.ru && state.showVocabRu ? `${p.name}  (${hint.ru})` : p.name;
    document.getElementById("modalFormula").textContent = "结构：" + p.formula;
    document.getElementById("modalDesc").textContent = hint?.plain || p.meaning;
    const tipEl = document.getElementById("modalTip");
    if (hint?.good && hint?.bad) {
      tipEl.innerHTML = `<div>✅ <strong>对：</strong>${escapeHtml(hint.good)}</div><div style="margin-top:4px;">❌ <strong>错：</strong>${escapeHtml(hint.bad)}</div>`;
      tipEl.classList.remove("hidden");
    } else if (p.warn) {
      tipEl.textContent = "⚠️ 易错提醒：" + p.warn;
      tipEl.classList.remove("hidden");
    } else {
      tipEl.classList.add("hidden");
    }
    document.getElementById("modalExamples").innerHTML = p.examples.map((ex) => `<div class="pattern-ex">${escapeHtml(ex)}</div>`).join("");
    document.getElementById("patternModal").classList.remove("hidden");
  }

  function openItemLightbox(itemId) {
    const it = ITEMS[itemId];
    if (!it) return;
    document.getElementById("lightboxImg").src = it.img;
    document.getElementById("lightboxTag").textContent = `${it.tag} · ${it.origin}`;
    document.getElementById("lightboxTitle").textContent = it.name;
    document.getElementById("lightboxDesc").textContent = state.showVocabRu && it.descRu ? `${it.desc}\n🇷🇺 ${it.descRu}` : it.desc;
    document.getElementById("lightboxModal").classList.remove("hidden");
  }

  // ==================== 全局事件绑定 ====================
  document.addEventListener("click", (e) => {
    const vocabEl = e.target.closest(".vocab-inline");
    if (vocabEl) {
      e.stopPropagation();
      showVocabPopover(vocabEl);
      return;
    }
    if (!e.target.closest("#vocabPopover")) {
      hideVocabPopover();
    }

    const ttsBtn = e.target.closest("[data-tts-text]");
    if (ttsBtn) { speakChinese(ttsBtn.dataset.ttsText, ttsBtn, ttsBtn.dataset.ttsSide || ""); return; }

    const lbCard = e.target.closest("[data-lightbox-item]");
    if (lbCard) { openItemLightbox(lbCard.dataset.lightboxItem); return; }

    const openBtn = e.target.closest("[data-open-chapter]");
    if (openBtn) {
      stopSpeech();
      state.currentChapterId = openBtn.dataset.openChapter;
      state.view = "chapter";
      state.currentStep = "scene";
      state.dialogueIdx = 0;
      if (window.innerWidth <= 960) state.sidebarOpen = false;
      renderMain();
      return;
    }

    const hl = e.target.closest(".hl-pattern");
    if (hl && hl.dataset.chapter && hl.dataset.pidx !== undefined) {
      openPatternModal(hl.dataset.chapter, Number(hl.dataset.pidx));
    }
  });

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

  document.getElementById("btnVocabToggle").addEventListener("click", () => {
    state.showVocabRu = !state.showVocabRu;
    syncStudentControls();
    renderMain();
  });

  document.getElementById("btnTeacherPreview").addEventListener("click", () => {
    stopSpeech();
    if (state.teacherPreviewing) {
      state.teacherPreviewing = false;
      state.view = "teacher";
    } else {
      state.teacherPreviewing = true;
      state.view = "overview";
    }
    renderMain();
  });

  document.getElementById("btnLogout").addEventListener("click", () => {
    stopSpeech();
    state.teacherPreviewing = false;
    AUTH.logout();
    showAuthGate();
  });
  document.getElementById("btnHome").addEventListener("click", () => {
    if (AUTH.getSession()?.role === "teacher" && !state.teacherPreviewing) return;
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

  const btnToggleSidebar = document.getElementById("btnToggleSidebar");
  if (btnToggleSidebar) {
    btnToggleSidebar.addEventListener("click", () => {
      state.sidebarOpen = !state.sidebarOpen;
      updateHeaderUI();
    });
  }
  const btnCloseSidebar = document.getElementById("btnCloseSidebar");
  if (btnCloseSidebar) {
    btnCloseSidebar.addEventListener("click", () => {
      state.sidebarOpen = false;
      updateHeaderUI();
    });
  }

  const countrySelect = document.getElementById("countrySelect");
  if (countrySelect) {
    countrySelect.addEventListener("change", () => {
      stopSpeech();
      if (getStudent()) AUTH.updateCurrentStudent((u) => { u.countryId = countrySelect.value; });
      else state.previewCountryId = countrySelect.value;
      renderMain();
    });
  }
  document.querySelectorAll("[data-gender]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopSpeech();
      if (getStudent()) AUTH.updateCurrentStudent((u) => { u.gender = btn.dataset.gender; });
      else state.previewGender = btn.dataset.gender;
      syncStudentControls();
      renderMain();
    });
  });

  const modalBackdrop = document.getElementById("patternModal");
  document.getElementById("modalClose").addEventListener("click", () => modalBackdrop.classList.add("hidden"));
  modalBackdrop.addEventListener("click", (e) => { if (e.target === modalBackdrop) modalBackdrop.classList.add("hidden"); });

  const lbBackdrop = document.getElementById("lightboxModal");
  document.getElementById("lightboxClose").addEventListener("click", () => lbBackdrop.classList.add("hidden"));
  lbBackdrop.addEventListener("click", (e) => { if (e.target === lbBackdrop) lbBackdrop.classList.add("hidden"); });

  if (AUTH && AUTH.getSession()) {
    enterAppAfterAuth();
  } else {
    showAuthGate();
  }
})();
