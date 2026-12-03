const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

const ANTHROPIC_API_KEY = defineSecret("ANTHROPIC_API_KEY");

// hismile/index.html, apps/interview/index.html 등 공개 페이지가 이 origin에서만 호출한다.
// 로컬 테스트용 origin도 열어둔다.
const ALLOWED_ORIGINS = new Set([
  "https://hoseong911.github.io",
  // Firebase Hosting 기본 도메인 (lms/index.html의 생각 체크 AI 도움이 학생 화면에서 직접 호출한다)
  "https://ho0911seong-56638.web.app",
  "https://ho0911seong-56638.firebaseapp.com",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  // npm run preview (tools/preview-server.js) 기본 포트
  "http://localhost:4173",
  "http://127.0.0.1:4173",
]);

// Anthropic 키를 서버(Secret Manager)에만 두고, 클라이언트는 이 프록시로만 호출한다.
// 클라이언트가 보낼 수 있는 필드를 model/max_tokens/messages로 제한해 임의 파라미터 주입을 막는다.
exports.claudeProxy = onRequest(
  { secrets: [ANTHROPIC_API_KEY], region: "asia-northeast3", timeoutSeconds: 60 },
  async (req, res) => {
    const origin = req.get("Origin") || "";
    if (ALLOWED_ORIGINS.has(origin)) {
      res.set("Access-Control-Allow-Origin", origin);
    }
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (!ALLOWED_ORIGINS.has(origin)) {
      res.status(403).json({ error: "허용되지 않은 origin입니다" });
      return;
    }
    if (req.method !== "POST") {
      res.status(405).json({ error: "POST만 허용됩니다" });
      return;
    }

    const { model, max_tokens, messages } = req.body || {};
    if (!model || !max_tokens || !Array.isArray(messages)) {
      res.status(400).json({ error: "model, max_tokens, messages가 필요합니다" });
      return;
    }

    try {
      const upstream = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY.value(),
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({ model, max_tokens, messages }),
      });
      const data = await upstream.json();
      res.status(upstream.status).json(data);
    } catch (err) {
      console.error("claudeProxy upstream error", err);
      res.status(502).json({ error: "Claude API 호출 실패" });
    }
  }
);

/* ════════════════════════════════════════════════════════════════
   감사편지 트리 — 선생님 편지 열람
   (앱은 별도 레포 hoseong911/xmas 의 teacher.html. 함수만 여기 둔다.)

   왜 서버를 거치는가:
   학생도 선생님도 Firebase Auth로 로그인하지 않는다. 보안 규칙은 "누가
   요청했는지"만 볼 수 있어서 네 자리 번호를 확인해 줄 수 없다. 그래서
   xmas_letters는 규칙에서 클라이언트 읽기를 통째로 막아 두고, 번호 확인과
   편지 전달을 이 함수가 맡는다. 번호(xmas_teacher_pins)도 같은 이유로
   클라이언트가 못 읽는다 — 읽을 수 있으면 확인 절차 자체가 의미가 없다.
   ════════════════════════════════════════════════════════════════ */
const admin = require("firebase-admin");
if (!admin.apps.length) admin.initializeApp();

const MAX_FAILS = 8;              // 이만큼 틀리면
const LOCK_MS = 10 * 60 * 1000;   // 10분 쉬게 한다

// 한국 시간 기준 오늘 날짜('YYYY-MM-DD'). shared/util.js의 kstDate와 같은 규칙이다.
function kstToday(ms = Date.now()) {
  return new Date(ms + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

exports.xmasLetters = onRequest(
  { region: "asia-northeast3", timeoutSeconds: 30 },
  async (req, res) => {
    const origin = req.get("Origin") || "";
    if (ALLOWED_ORIGINS.has(origin)) res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    res.set("Vary", "Origin");

    if (req.method === "OPTIONS") { res.status(204).send(""); return; }
    if (!ALLOWED_ORIGINS.has(origin)) {
      res.status(403).json({ ok: false, message: "허용되지 않은 접속입니다." });
      return;
    }
    if (req.method !== "POST") {
      res.status(405).json({ ok: false, message: "POST만 허용됩니다." });
      return;
    }

    const body = req.body || {};
    const teacherId = String(body.teacherId || "");
    const pin = String(body.pin || "");
    // 문서 id에 슬래시 같은 것이 섞이면 경로가 깨진다. 형식부터 막는다.
    if (!/^[A-Za-z0-9_-]{1,200}$/.test(teacherId) || !/^\d{4}$/.test(pin)) {
      res.status(400).json({ ok: false, message: "번호가 맞지 않아요." });
      return;
    }

    const db = admin.firestore();
    const pinRef = db.collection("xmas_teacher_pins").doc(teacherId);

    try {
      // 번호 확인과 실패 횟수 기록을 한 트랜잭션에서 한다
      // (여러 창에서 동시에 두드려도 횟수가 새지 않게).
      const verdict = await db.runTransaction(async (tx) => {
        const snap = await tx.get(pinRef);
        if (!snap.exists) return { state: "nopin" };
        const d = snap.data() || {};
        const now = Date.now();
        if (Number(d.lockUntil || 0) > now) {
          return { state: "locked", until: Number(d.lockUntil) };
        }
        if (String(d.pin || "") !== pin) {
          const fails = Number(d.fails || 0) + 1;
          if (fails >= MAX_FAILS) {
            tx.update(pinRef, { fails: 0, lockUntil: now + LOCK_MS });
            return { state: "locked", until: now + LOCK_MS };
          }
          tx.update(pinRef, { fails });
          return { state: "wrong" };
        }
        if (Number(d.fails || 0) !== 0) tx.update(pinRef, { fails: 0 });
        return { state: "ok" };
      });

      if (verdict.state === "locked") {
        const min = Math.max(1, Math.ceil((verdict.until - Date.now()) / 60000));
        res.status(429).json({ ok: false, message: `번호를 여러 번 잘못 넣었어요. ${min}분 뒤에 다시 해 주세요.` });
        return;
      }
      if (verdict.state !== "ok") {
        res.status(403).json({ ok: false, message: "번호가 맞지 않아요." });
        return;
      }

      // 공개일 판정 — 설정이 비어 있으면 바로 열린다
      const cfgSnap = await db.collection("settings").doc("xmas_config").get();
      const openAt = String((cfgSnap.exists ? cfgSnap.data() : {}).openAt || "").trim();
      const open = !openAt || kstToday() >= openAt;

      /* 같음 조건 하나뿐이라 따로 색인을 만들지 않아도 된다.
         숨긴 편지 거르기와 시간순 정렬은 받아 와서 한다(한 선생님 몫이라 양이 적다). */
      const qs = await db.collection("xmas_letters").where("teacherId", "==", teacherId).get();
      const rows = qs.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((r) => !r.hidden)
        .sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt));

      if (!open) {
        // 아직 읽을 수 없는 동안에도 "트리 어디에 걸려 있는지"는 알려 준다.
        // 오너먼트 문서 id가 편지 id와 같아서 이것만으로 트리에서 빛나게 할 수 있다.
        res.json({ ok: true, locked: true, count: rows.length, letterIds: rows.map((r) => r.id) });
        return;
      }

      res.json({
        ok: true,
        locked: false,
        letters: rows.map((r) => ({
          id: r.id,
          studentId: String(r.studentId || ""),
          studentName: String(r.studentName || ""),
          body: String(r.body || ""),
          ornament: String(r.ornament || ""),
          createdAt: toMs(r.createdAt),
        })),
      });
    } catch (err) {
      console.error("xmasLetters error", err);
      res.status(500).json({ ok: false, message: "편지를 가져오지 못했어요." });
    }
  }
);

function toMs(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts._seconds === "number") return ts._seconds * 1000;
  return 0;
}

/* ════════════════════════════════════════════════════════════════
   국립중앙박물관 관람 활동지 — 볼펜 뽑기 (apps/museum, 2026-12-03)

   왜 서버에서 뽑는가:
   학생은 Firebase Auth 없이 LMS 학번만으로 들어온다. 학생 화면에서 뽑으면
   개발자 도구로 결과를 바꾸거나 당첨될 때까지 다시 뽑을 수 있다. 그래서
   뽑기, 한 사람 한 번, 당첨 인원 마감을 모두 이 함수가 트랜잭션으로 한다.
   museum_draws, museum_draw_meta는 규칙에서 학생 읽기와 쓰기를 막아 둔다.

   방식(선생님 결정): 누구나 같은 확률(prob)로 뽑고, 당첨이 maxWinners명
   나오면 그 뒤로는 모두 꽝(선착순 마감). 확률과 인원은 어드민에서 바꾼다.
   ════════════════════════════════════════════════════════════════ */
const crypto = require("crypto");
const DRAW_DEFAULT = { prob: 0.05, maxWinners: 5 };
const DRAW_TEST_SIDS = new Set(["30600"]);   // 선생님 계정: 연습으로 뽑고 기록하지 않는다

let drawRoster = null, drawRosterAt = 0;
async function museumRoster() {
  if (drawRoster && Date.now() - drawRosterAt < 10 * 60 * 1000) return drawRoster;
  const snap = await admin.database().ref("students").get();
  const m = new Map();
  Object.values(snap.val() || {}).forEach((s) => {
    if (!s) return;
    const id = String(s.studentId || s.id || "").trim();
    if (id) m.set(id, String(s.name || ""));
  });
  drawRoster = m; drawRosterAt = Date.now();
  return m;
}

function drawConfig(d) {
  // 설정 문서가 없거나 칸이 비면 기본값. (Number(null)은 0이라 숫자인지 먼저 본다)
  const prob = d && typeof d.prob === "number" ? d.prob : NaN;
  const max = d && typeof d.maxWinners === "number" ? d.maxWinners : NaN;
  return {
    prob: Number.isFinite(prob) ? Math.min(1, Math.max(0, prob)) : DRAW_DEFAULT.prob,
    maxWinners: Number.isFinite(max) ? Math.max(0, Math.floor(max)) : DRAW_DEFAULT.maxWinners,
  };
}
const luck = (prob) => crypto.randomInt(1000000) < Math.round(prob * 1000000);

exports.museumDraw = onRequest(
  { region: "asia-northeast3", timeoutSeconds: 30 },
  async (req, res) => {
    const origin = req.get("Origin") || "";
    if (ALLOWED_ORIGINS.has(origin)) res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    res.set("Vary", "Origin");

    if (req.method === "OPTIONS") { res.status(204).send(""); return; }
    if (!ALLOWED_ORIGINS.has(origin)) { res.status(403).json({ ok: false, message: "허용되지 않은 접속입니다." }); return; }
    if (req.method !== "POST") { res.status(405).json({ ok: false, message: "POST만 허용됩니다." }); return; }

    const body = req.body || {};
    const studentId = String(body.studentId || "").trim();
    const peek = body.peek === true;   // 뽑지 않고 이미 뽑았는지만 본다
    if (!/^\d{5}$/.test(studentId)) { res.status(400).json({ ok: false, message: "학번이 맞지 않아요." }); return; }

    const db = admin.firestore();
    const metaRef = db.collection("museum_draw_meta").doc("state");
    const mineRef = db.collection("museum_draws").doc(studentId);

    try {
      if (DRAW_TEST_SIDS.has(studentId)) {
        const meta = await metaRef.get();
        const cfg = drawConfig(meta.exists ? meta.data() : null);
        if (peek) { res.json({ ok: true, drawn: false, max: cfg.maxWinners, test: true }); return; }
        res.json({ ok: true, drawn: true, win: luck(cfg.prob), test: true });
        return;
      }

      const roster = await museumRoster();
      if (!roster.has(studentId)) {
        res.status(403).json({ ok: false, notInRoster: true, message: "명단에 없는 학번이라 뽑을 수 없어요." });
        return;
      }

      if (peek) {
        const [mine, meta] = await Promise.all([mineRef.get(), metaRef.get()]);
        const cfg = drawConfig(meta.exists ? meta.data() : null);
        res.json(mine.exists
          ? { ok: true, drawn: true, win: !!mine.data().win }
          : { ok: true, drawn: false, max: cfg.maxWinners });
        return;
      }

      // 서버 트랜잭션은 문서를 잠그고 차례로 처리하므로 여럿이 한꺼번에 눌러도 당첨이 넘치지 않는다.
      const out = await db.runTransaction(async (tx) => {
        const [mine, meta] = await Promise.all([tx.get(mineRef), tx.get(metaRef)]);
        if (mine.exists) return { win: !!mine.data().win, already: true };
        const m = meta.exists ? meta.data() : {};
        const cfg = drawConfig(m);
        const winners = Number(m.winners || 0), drawn = Number(m.drawn || 0);
        const win = winners < cfg.maxWinners && luck(cfg.prob);
        tx.set(mineRef, {
          studentId, name: roster.get(studentId) || "", win, order: drawn + 1,
          at: admin.firestore.FieldValue.serverTimestamp(),
        });
        tx.set(metaRef, { drawn: drawn + 1, winners: winners + (win ? 1 : 0) }, { merge: true });
        return { win, already: false };
      });
      res.json({ ok: true, drawn: true, win: out.win, already: out.already });
    } catch (err) {
      console.error("museumDraw error", err);
      res.status(500).json({ ok: false, message: "뽑기 서버에 문제가 생겼어요. 잠시 뒤에 다시 해 주세요." });
    }
  }
);
