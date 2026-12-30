// 独立账号系统、学习记录留痕与教师看板引擎
window.XIAN_AUTH = (function () {
  const USERS_KEY = "xian_silkroad_users_v2";
  const SESSION_KEY = "xian_silkroad_session_v2";
  const TEACHER_PASS = "xian2026";

  function loadAllUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveAllUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) {}
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(session) {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function nowStr() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function createBlankStudent({ studentId, name, pin, countryId, gender }) {
    return {
      studentId,
      name,
      pin: pin || "1234",
      countryId: countryId || "kz",
      gender: gender || "m",
      createdAt: nowStr(),
      lastActiveAt: nowStr(),
      loginCount: 1,
      completed: {},
      essays: {},
      sceneDone: {},
      sceneChoices: {},
      patternTries: {},
      practiceRecords: {},
      activityLog: [{ time: nowStr(), action: "注册并开启《长安留学手记》学习之旅" }]
    };
  }

  function loginOrRegisterStudent({ studentId, name, pin, countryId, gender }) {
    const sid = (studentId || "").trim();
    const sname = (name || "").trim();
    const spin = (pin || "").trim() || "1234";
    if (!sid) return { ok: false, msg: "请输入学号（或英文账号 ID）" };

    const users = loadAllUsers();
    if (users[sid]) {
      const u = users[sid];
      if (u.pin && u.pin !== spin) {
        return { ok: false, msg: "该学号已存在，但学习口令不正确，请重新输入。" };
      }
      u.loginCount = (u.loginCount || 0) + 1;
      u.lastActiveAt = nowStr();
      if (sname) u.name = sname;
      if (countryId) u.countryId = countryId;
      if (gender) u.gender = gender;
      u.activityLog = u.activityLog || [];
      u.activityLog.unshift({ time: nowStr(), action: `第 ${u.loginCount} 次登录系统继续学习` });
      if (u.activityLog.length > 80) u.activityLog.length = 80;
      saveAllUsers(users);
      setSession({ role: "student", studentId: sid });
      return { ok: true, user: u, isNew: false };
    } else {
      if (!sname) return { ok: false, msg: "首次登录请填写你的姓名（中文名或英文名）" };
      const u = createBlankStudent({ studentId: sid, name: sname, pin: spin, countryId, gender });
      users[sid] = u;
      saveAllUsers(users);
      setSession({ role: "student", studentId: sid });
      return { ok: true, user: u, isNew: true };
    }
  }

  function quickLoginStudent(sid) {
    const users = loadAllUsers();
    const u = users[sid];
    if (!u) return { ok: false, msg: "未找到该账号" };
    u.loginCount = (u.loginCount || 0) + 1;
    u.lastActiveAt = nowStr();
    u.activityLog = u.activityLog || [];
    u.activityLog.unshift({ time: nowStr(), action: `快速登录（第 ${u.loginCount} 次）` });
    if (u.activityLog.length > 80) u.activityLog.length = 80;
    saveAllUsers(users);
    setSession({ role: "student", studentId: sid });
    return { ok: true, user: u };
  }

  function loginTeacher(password) {
    if ((password || "").trim() === TEACHER_PASS) {
      setSession({ role: "teacher" });
      return { ok: true };
    }
    return { ok: false, msg: "教师口令错误（默认口令：xian2026）" };
  }

  function logout() {
    setSession(null);
  }

  function getCurrentStudent() {
    const s = getSession();
    if (!s || s.role !== "student") return null;
    const users = loadAllUsers();
    return users[s.studentId] || null;
  }

  function updateCurrentStudent(mutator) {
    const s = getSession();
    if (!s || s.role !== "student") return null;
    const users = loadAllUsers();
    const u = users[s.studentId];
    if (!u) return null;
    mutator(u);
    u.lastActiveAt = nowStr();
    saveAllUsers(users);
    return u;
  }

  function appendLog(u, action) {
    u.activityLog = u.activityLog || [];
    u.activityLog.unshift({ time: nowStr(), action });
    if (u.activityLog.length > 80) u.activityLog.length = 80;
  }

  function computeStudentStats(u) {
    const doneCount = Object.values(u.completed || {}).filter(Boolean).length;
    const essayEntries = Object.values(u.essays || {}).filter((e) => e && e.body && e.body.trim().length > 0);
    const essayCount = essayEntries.length;
    const totalWords = essayEntries.reduce((sum, e) => sum + e.body.replace(/\s+/g, "").length, 0);

    let pracTotal = 0;
    let pracCorrect = 0;
    Object.values(u.practiceRecords || {}).forEach((chRec) => {
      Object.values(chRec || {}).forEach((r) => {
        pracTotal++;
        if (r && r.correct) pracCorrect++;
      });
    });
    const accuracy = pracTotal > 0 ? Math.round((pracCorrect / pracTotal) * 100) : 0;

    let patternTryPassed = 0;
    Object.values(u.patternTries || {}).forEach((chRec) => {
      Object.values(chRec || {}).forEach((r) => {
        if (r && r.passed) patternTryPassed++;
      });
    });

    return {
      doneCount,
      essayCount,
      totalWords,
      pracTotal,
      pracCorrect,
      accuracy,
      patternTryPassed
    };
  }

  function exportCurrentStudentJson() {
    const u = getCurrentStudent();
    if (!u) return;
    const payload = {
      schema: "xian_writing_student_record_v2",
      exportedAt: nowStr(),
      student: u
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `学习档案_${u.studentId}_${u.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importStudentJsonText(jsonText) {
    const parsed = JSON.parse(jsonText);
    const stu = parsed.student || parsed;
    if (!stu || !stu.studentId || !stu.name) {
      throw new Error("文件格式无效，缺少学号或姓名");
    }
    const users = loadAllUsers();
    users[stu.studentId] = stu;
    saveAllUsers(users);
    return stu;
  }

  function exportClassCsv(countries) {
    const users = Object.values(loadAllUsers());
    const countryMap = {};
    (countries || []).forEach((c) => (countryMap[c.id] = c.name));

    const header = ["学号", "姓名", "国籍", "登录次数", "已完成幕数(/14)", "已写作文篇数", "累计写作字数", "闯关练习题数", "练习正确率(%)", "句型造句通过数", "最近学习时间"];
    const rows = users.map((u) => {
      const st = computeStudentStats(u);
      return [
        u.studentId,
        u.name,
        countryMap[u.countryId] || u.countryId,
        u.loginCount || 1,
        st.doneCount,
        st.essayCount,
        st.totalWords,
        st.pracTotal,
        st.accuracy,
        st.patternTryPassed,
        u.lastActiveAt || ""
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",");
    });

    const csv = "\uFEFF" + [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `长安留学手记_全班学习留痕汇总_${nowStr().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function saveTeacherFeedback(studentId, chapterId, { stars, comment }) {
    const users = loadAllUsers();
    const u = users[studentId];
    if (!u) return null;
    u.teacherFeedback = u.teacherFeedback || {};
    u.teacherFeedback[chapterId] = {
      stars: Number(stars) || 0,
      comment: (comment || "").trim(),
      updatedAt: nowStr()
    };
    appendLog(u, `收到教师批改评语（${stars}⭐）`);
    saveAllUsers(users);
    return u;
  }

  function exportStudentFeedbackJson(studentId) {
    const users = loadAllUsers();
    const u = users[studentId];
    if (!u) return;
    const payload = {
      schema: "xian_writing_student_record_v2",
      exportedAt: nowStr(),
      student: u
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `含教师评语_${u.studentId}_${u.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return {
    TEACHER_PASS,
    loadAllUsers,
    getSession,
    loginOrRegisterStudent,
    quickLoginStudent,
    loginTeacher,
    logout,
    getCurrentStudent,
    updateCurrentStudent,
    appendLog,
    computeStudentStats,
    exportCurrentStudentJson,
    importStudentJsonText,
    exportClassCsv,
    saveTeacherFeedback,
    exportStudentFeedbackJson
  };
})();
