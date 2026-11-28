/**
 * นักสำรวจจักรวาล — เซิร์ฟเวอร์กลางด้วย Google Sheets + Apps Script
 * วางไฟล์นี้ใน Extensions > Apps Script ของ Google Sheet แล้ว Deploy เป็น Web app
 * (Execute as: Me, Who has access: Anyone) อ่านขั้นตอนใน SETUP-TH.md
 */
var NAME_RE = /^[A-Za-z0-9_฀-๿]{3,14}$/;
var RESERVED = ['__proto__', 'constructor', 'prototype', 'tostring', 'valueof', 'hasownproperty', 'admin', 'root'];
var U_HEAD = ['key', 'name', 'av', 'salt', 'hash', 'token', 'tokenExp', 'fails', 'lockUntil', 'xp', 'lv', 'cards', 'dr', 'ts', 'state'];
var COL = {}; U_HEAD.forEach(function (h, i) { COL[h] = i; });
var TOKEN_DAYS = 30, MAX_USERS = 5000, MAX_FAILS = 5, LOCK_MS = 5 * 60 * 1000, PRES_TTL = 30000, HASH_ROUNDS = 300;
var NUM_KEYS = ['xp', 'coins', 'streak', 'bestStreak', 'duelWins', 'drank', 'dw', 'draws', 'pity'];
var OBJ_KEYS = ['lessons', 'best', 'perfects', 'cards', 'claimed', 'notified', 'lastQ', 'seenQ'];

function doGet() { return out({ ok: true, msg: 'star-quest api' }); }

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, err: 'bad_request' }); }
  if (!req || typeof req.action !== 'string') return out({ ok: false, err: 'bad_request' });
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (x) { return out({ ok: false, err: 'busy' }); }
  try {
    var fn = ACTIONS[req.action];
    if (!fn || !ACTIONS.hasOwnProperty(req.action)) return out({ ok: false, err: 'bad_action' });
    return out(fn(req));
  } catch (err) {
    return out({ ok: false, err: 'server' });
  } finally {
    lock.releaseLock();
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- storage ---------- */
function sheet_(name, head) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); }
  return sh;
}
function users_() { return sheet_('users', U_HEAD); }
function rooms_() { return sheet_('rooms', ['code', 'json', 'ts']); }
function findUser_(sh, key) {
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (v[i][COL.key] === key) return { row: i + 1, v: v[i], count: v.length - 1 };
  return { row: 0, v: null, count: v.length - 1 };
}
function byToken_(sh, token) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 100) return null;
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (v[i][COL.token] === token) {
      if (Number(v[i][COL.tokenExp]) < Date.now()) return null;
      return { row: i + 1, v: v[i] };
    }
  }
  return null;
}
function write_(sh, row, v) { sh.getRange(row, 1, 1, U_HEAD.length).setValues([v]); }

/* ---------- crypto ---------- */
function hex_(bytes) { return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function hashPw_(salt, pw) { var h = salt + '|' + pw; for (var i = 0; i < HASH_ROUNDS; i++) h = sha_(h + salt); return h; }
function newToken_() { return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); }
function same_(a, b) { if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

/* ---------- validation ---------- */
function cleanAv_(a) { a = String(a == null ? '' : a).replace(/[\u0000-\u001f<>&"'`]/g, '').slice(0, 8); return a || '🧑‍🚀'; }
function num_(v, max, def) { return (typeof v === 'number' && isFinite(v) && v >= 0 && v <= max) ? Math.floor(v) : def; }
function prim_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') return v.replace(/[\u0000-\u001f<>]/g, '').slice(0, 60);
  return undefined;
}
function cleanMap_(m) {
  var o = {};
  if (!m || typeof m !== 'object' || Array.isArray(m)) return o;
  var n = 0;
  Object.keys(m).forEach(function (k) {
    if (n >= 400 || !/^[A-Za-z0-9_\-]{1,40}$/.test(k) || k === '__proto__') return;
    var v = m[k], p = prim_(v);
    if (p !== undefined) { o[k] = p; n++; }
    else if (Array.isArray(v)) { o[k] = v.slice(0, 60).map(prim_).filter(function (x) { return x !== undefined; }); n++; }
  });
  return o;
}
function newState_() { return { xp: 0, coins: 30, lessons: {}, best: {}, perfects: {}, streak: 0, bestStreak: 0, cards: {}, claimed: {}, notified: {}, duelWins: 0, drank: 0, dw: 0, duels: [], draws: 0, pity: 0, lastQ: {}, seenQ: {} }; }
/* ตรวจและจำกัดข้อมูลที่หน้าเว็บส่งมา — กันค่าแปลกและการเพิ่ม XP รวดเดียว */
function sanitize_(s, old, oldTs) {
  var base = newState_(), o = {};
  s = (s && typeof s === 'object') ? s : {};
  NUM_KEYS.forEach(function (k) { o[k] = num_(s[k], 1e9, base[k]); });
  OBJ_KEYS.forEach(function (k) { o[k] = cleanMap_(s[k]); });
  o.duels = (Array.isArray(s.duels) ? s.duels : []).slice(-60).map(function (d) {
    d = d || {}; var r = {}; Object.keys(d).slice(0, 8).forEach(function (k) { if (/^[a-z]{1,8}$/.test(k)) { var p = prim_(d[k]); if (p !== undefined) r[k] = p; } }); return r;
  });
  var mins = Math.max(0, (Date.now() - (Number(oldTs) || Date.now())) / 60000);
  var cap = 900 + 40 * Math.min(mins, 600), adj = false;
  if (o.xp > old.xp + cap) { o.xp = old.xp + Math.floor(cap); adj = true; }
  if (o.coins > old.coins + cap) { o.coins = old.coins + Math.floor(cap); adj = true; }
  if (o.drank > old.drank + 2) { o.drank = old.drank + 2; adj = true; }
  if (o.drank > 6) o.drank = 6;
  if (o.xp < old.xp) return { state: old, adj: true }; /* ข้อมูลเก่าจากอีกเครื่อง: ใช้ของเซิร์ฟเวอร์ */
  if (JSON.stringify(o).length > 30000) return { state: old, adj: true };
  return { state: o, adj: adj };
}
function pub_(v) { return { name: v[COL.name], av: v[COL.av] }; }
function parseState_(v) { try { var s = JSON.parse(v[COL.state] || '{}'); return Object.assign(newState_(), s); } catch (e) { return newState_(); } }
function fill_(v, st) {
  v[COL.xp] = st.xp; v[COL.lv] = Math.min(99, Math.floor(Math.sqrt(st.xp / 60)) + 1);
  v[COL.cards] = Object.keys(st.cards).length; v[COL.dr] = st.drank; v[COL.ts] = Date.now(); v[COL.state] = JSON.stringify(st);
}
function session_(v) { var t = (v[COL.token] && Number(v[COL.tokenExp]) > Date.now()) ? String(v[COL.token]) : newToken_(); v[COL.token] = t; v[COL.tokenExp] = Date.now() + TOKEN_DAYS * 86400000; return t; }

/* ---------- actions ---------- */
var ACTIONS = {
  register: function (r) {
    var name = typeof r.name === 'string' ? r.name.trim() : '', pw = typeof r.pw === 'string' ? r.pw : '';
    if (!NAME_RE.test(name)) return { ok: false, err: 'bad_name' };
    if (pw.length < 4 || pw.length > 100) return { ok: false, err: 'bad_pw' };
    var key = name.toLowerCase();
    if (RESERVED.indexOf(key) >= 0) return { ok: false, err: 'reserved' };
    var sh = users_(), f = findUser_(sh, key);
    if (f.row) return { ok: false, err: 'taken' };
    if (f.count >= MAX_USERS) return { ok: false, err: 'full' };
    var salt = newToken_().slice(0, 32), v = [], st = newState_();
    U_HEAD.forEach(function () { v.push(''); });
    v[COL.key] = key; v[COL.name] = name; v[COL.av] = cleanAv_(r.av); v[COL.salt] = salt; v[COL.hash] = hashPw_(salt, pw);
    v[COL.fails] = 0; v[COL.lockUntil] = 0; fill_(v, st);
    var t = session_(v); sh.appendRow(v);
    return { ok: true, token: t, user: pub_(v), state: st };
  },
  login: function (r) {
    var name = typeof r.name === 'string' ? r.name.trim().toLowerCase() : '', pw = typeof r.pw === 'string' ? r.pw : '';
    if (!NAME_RE.test(name) || pw.length > 100) return { ok: false, err: 'bad_login' };
    var sh = users_(), f = findUser_(sh, name);
    if (!f.row) return { ok: false, err: 'bad_login' };
    var v = f.v;
    if (Number(v[COL.lockUntil]) > Date.now()) return { ok: false, err: 'locked' };
    if (!same_(String(v[COL.hash]), hashPw_(String(v[COL.salt]), pw))) {
      var n = Number(v[COL.fails]) + 1;
      v[COL.fails] = n;
      if (n >= MAX_FAILS) { v[COL.fails] = 0; v[COL.lockUntil] = Date.now() + LOCK_MS; }
      write_(sh, f.row, v);
      return { ok: false, err: n >= MAX_FAILS ? 'locked' : 'bad_login' };
    }
    v[COL.fails] = 0; v[COL.lockUntil] = 0;
    var t = session_(v); write_(sh, f.row, v);
    return { ok: true, token: t, user: pub_(v), state: parseState_(v) };
  },
  save: function (r) {
    var sh = users_(), u = byToken_(sh, r.token);
    if (!u) return { ok: false, err: 'bad_token' };
    var old = parseState_(u.v), res = sanitize_(r.state, old, u.v[COL.ts]);
    fill_(u.v, res.state); write_(sh, u.row, u.v);
    return { ok: true, adj: res.adj, state: res.adj ? res.state : undefined };
  },
  board: function () {
    var v = users_().getDataRange().getValues(), rows = [];
    for (var i = 1; i < v.length; i++) rows.push({ name: v[i][COL.name], av: v[i][COL.av], xp: Number(v[i][COL.xp]) || 0, lv: Number(v[i][COL.lv]) || 1, cards: Number(v[i][COL.cards]) || 0, dr: Number(v[i][COL.dr]) || 0 });
    rows.sort(function (a, b) { return b.xp - a.xp; });
    return { ok: true, rows: rows.slice(0, 50) };
  },
  /* ห้องดวล: ส่งสถานะตัวเอง (p) แล้วรับรายชื่อผู้เล่นทั้งห้องกลับมาในคำขอเดียว */
  rsync: function (r) {
    var sh = users_(), u = byToken_(sh, r.token);
    if (!u) return { ok: false, err: 'bad_token' };
    if (typeof r.code !== 'string' || !/^[0-9]{4}$/.test(r.code)) return { ok: false, err: 'bad_code' };
    var rs = rooms_(), v = rs.getDataRange().getValues(), row = 0, room = { players: {} }, now = Date.now(), i;
    for (i = 1; i < v.length; i++) if (String(v[i][0]) === r.code) { row = i + 1; try { room = JSON.parse(v[i][1]); } catch (e) { room = { players: {} }; } break; }
    var pl = room.players || {};
    Object.keys(pl).forEach(function (k) { if (now - pl[k].ts > PRES_TTL) delete pl[k]; });
    var key = u.v[COL.key], p = (r.p && typeof r.p === 'object') ? r.p : {}, me = pl[key];
    if (r.leave) { delete pl[key]; }
    else if (me || Object.keys(pl).length < 6) {
      pl[key] = {
        n: u.v[COL.name], av: u.v[COL.av], j: me ? me.j : now,
        q: num_(p.q, 20, 0), sc: num_(p.sc, 5000, 0), t: num_(p.t, 3600000, 0), dn: p.dn ? 1 : 0, ts: now
      };
    }
    room.players = pl;
    var json = JSON.stringify(room);
    if (row) rs.getRange(row, 1, 1, 3).setValues([[r.code, json, now]]);
    else {
      for (i = v.length - 1; i >= 1; i--) if (now - Number(v[i][2]) > 3600000) rs.deleteRow(i + 1);
      rs.appendRow([r.code, json, now]);
    }
    var list = Object.keys(pl).map(function (k) { var x = pl[k]; return { id: k, n: x.n, av: x.av, j: x.j, q: x.q, sc: x.sc, t: x.t, dn: x.dn }; });
    return { ok: true, me: key, players: list };
  }
};
