/* WeQuiz v31: \uacfc\ubaa9 \uad6c\ubd84 + \uc120\uc0dd\ub2d8\ubcc4 \ub9c1\ud06c. Code.gs \ub2e4\uc74c\uc5d0 \uc77d\ud600\uc57c \ud569\ub2c8\ub2e4. \ube44\ubc00\ubc88\ud638\u00b7\uc5f4\uc1e0\ub294 \uc5ec\uae30\uc5d0 \uc4f0\uc9c0 \uc54a\uc2b5\ub2c8\ub2e4. */
H.T = ['id', 'key', 'name', 'subj', 'cls', 'on', 'time'];
H.U = ['subj', 'units', 'time'];
NAME.T = '\uc120\uc0dd\ub2d8';
NAME.U = '\uacfc\ubaa9';
var ENG_ = '\uc601\uc5b4', SB_ = '', TM_ = null, SF_ = { Q: 'tag', P: 'tag', B: 'title', X: 'id' };
var sbOf_ = v => { v = String(v == null ? '' : v); const i = v.indexOf('::'); return i > 0 ? v.slice(0, i) : ''; };
var sbCut_ = v => { v = String(v == null ? '' : v); const i = v.indexOf('::'); return i > 0 ? v.slice(i + 2) : v; };
var sbPut_ = v => { v = String(v == null ? '' : v); if (SB_ && v.indexOf(SB_ + '::') === 0) return SB_ + '::' + v.slice(SB_.length + 2).replace(/::+/g, ':'); v = v.replace(/::+/g, ':'); return SB_ ? SB_ + '::' + v : v; };
var clsL_ = () => S_(TM_ && TM_.cls).split(/[\s,]+/).filter(Boolean);
var inC_ = (g, c) => { if (!TM_) return true; const l = clsL_(); return !l.length || l.indexOf(S_(g)) >= 0 || l.indexOf(S_(g) + '-' + S_(c)) >= 0; };
var inG_ = g => { if (!TM_) return true; const l = clsL_(); return !l.length || l.some(x => x.split('-')[0] === S_(g)); };
var seen_ = (k, r) => sbOf_(r[SF_[k]]) === SB_ && (k === 'P' || (k === 'B' && S_(r.kind) === 'grade' ? inG_(r.g) : inC_(r.g, r.c)));
var all0_ = all_, add0_ = add_, rowObj0_ = rowObj_, checkQ0_ = checkQ_, gj0_ = gj_, aiAsk0_ = aiAsk_;
all_ = function (k) {
  const r = all0_(k), f = SF_[k];
  if (!f) return r;
  return r.filter(o => seen_(k, o)).map(o => { const c = Object.assign({}, o); if (SB_) c[f] = sbCut_(o[f]); return c; });
};
add_ = function (k, o) {
  const f = SF_[k];
  if (f) { o = Object.assign({}, o); o[f] = sbPut_(o[f]); }
  return add0_(k, o);
};
rowObj_ = function (k, row) {
  const o = rowObj0_(k, row), f = SF_[k];
  if (!f) return o;
  if (!seen_(k, o)) throw new Error('\ub2e4\ub978 \uacfc\ubaa9\uc774\ub098 \ub2f4\ub2f9\uc774 \uc544\ub2cc \ubc18\uc758 \uc790\ub8cc\uc608\uc694.');
  if (SB_) o[f] = sbCut_(o[f]);
  return o;
};
checkQ_ = function (d) { const c = checkQ0_(d); c.tag = sbPut_(c.tag); return c; };
/* AI\uc5d0\uac8c \uc8fc\ub294 \uc124\uba85\uc744 \uacfc\ubaa9\uc5d0 \ub9de\uac8c \ubc14\uafc8 */
var aiSub_ = p => !SB_ ? p : String(p).split(OFFT_).join('A question that has nothing to do with the school subject "' + SB_ + '" (nonsense riddle, joke, personal chatter) is NOT allowed in this question bank.')
  .split('this English quiz question').join('this quiz question for the school subject "' + SB_ + '"')
  .split('the class English question bank').join('the class question bank for the school subject "' + SB_ + '"')
  .split(' Questions in Korean about an English passage, English words or grammar ARE allowed.').join('')
  .split('for classmates in English class').join('for classmates in the subject "' + SB_ + '"')
  .split('at the end of an English class').join('at the end of a "' + SB_ + '" class');
gj_ = function (p) { return gj0_(aiSub_(p)); };
aiAsk_ = function (p) { return aiAsk0_(aiSub_(p)); };
API_.exitAI = function (pw, g, c, day) {
  if (!SB_) return exitAI(pw, g, c, day);
  const o = listExits(pw, g, c, day);
  if (!o.rows.length) throw new Error('NODATA');
  const j = f => o.rows.map(r => r[f]).filter(Boolean).map(s => '- ' + s).join('\n') || '(none)';
  const a = gj_('These are exit tickets written by Korean middle school students at the end of an English class. Write the summary for the teacher in Korean.\nLEARNED:\n' + j('learn') + '\nIMPRESSIVE:\n' + j('wow') + '\nSTILL CURIOUS:\n' + j('q') + '\nReturn only JSON: {"learn":"2-3 sentences","wow":"1-2 sentences","q":["questions to discuss next class, similar ones merged, at most 6"],"next":"one short suggestion for next lesson"}');
  return { learn: S_(a.learn), wow: S_(a.wow), q: (a.q || []).map(S_).slice(0, 8), next: S_(a.next) };
};
API_.editPassage = function (pw, id, d) {
  if (!isT_(pw)) throw new Error('\uad8c\ud55c\uc774 \uc5c6\uc2b5\ub2c8\ub2e4.');
  const row = findRow_('P', id);
  if (!row) throw new Error('\uc9c0\ubb38\uc744 \ucc3e\uc744 \uc218 \uc5c6\uc5b4\uc694. \uc0c8\ub85c\uace0\uce68\ud574 \ubcf4\uc138\uc694.');
  const o = rowObj_('P', row), text = String(d.text || '').replace(/\r/g, '').trim().slice(0, 20000);
  if (!text) throw new Error('\uc9c0\ubb38\uc744 \ubd99\uc5ec \ub123\uc73c\uc138\uc694.');
  sh_('P').getRange(row, H.P.indexOf('tag') + 1, 1, 4).setValues([[txt_(sbPut_(S_(d.tag).slice(0, 30) || S_(o.tag))), txt_(S_(d.title).slice(0, 60)), txt_(text), Date.now()]]);
  return true;
};
/* ---------- \uacfc\ubaa9\u00b7\ub2e8\uc6d0 ---------- */
function subjects() {
  const C = CacheService.getScriptCache(), h = C.get('subjects');
  if (h) return JSON.parse(h);
  const l = [{ n: ENG_, units: [] }];
  all0_('U').forEach(r => { let u = []; try { u = JSON.parse(r.units || '[]'); } catch (e) {} l.push({ n: S_(r.subj), units: u }); });
  C.put('subjects', JSON.stringify(l), 600);
  return l;
}
function subjSave_(n, units) {
  if (n === ENG_) return;
  const r = all0_('U').filter(x => S_(x.subj) === n)[0];
  if (!r) add0_('U', { subj: n, units: JSON.stringify(units || []), time: Date.now() });
  else if (units) { sh_('U').getRange(r._row, 2, 1, 2).setValues([[txt_(JSON.stringify(units)), Date.now()]]); delete AC_.U; }
  CacheService.getScriptCache().remove('subjects');
}
function saveUnits(pw, units) {
  if (!isT_(pw)) throw new Error('\uad8c\ud55c\uc774 \uc5c6\uc2b5\ub2c8\ub2e4.');
  if (!SB_) throw new Error('\uc601\uc5b4\ub294 Lesson 1~8\uc744 \uadf8\ub300\ub85c \uc368\uc694.');
  const l = (Array.isArray(units) ? units : []).map(x => S_(x).replace(/::+/g, ':').slice(0, 30)).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(0, 60);
  return lock_(() => { subjSave_(SB_, l); return subjects(); });
}
/* ---------- \uc120\uc0dd\ub2d8\ubcc4 \ub9c1\ud06c (\ub9cc\ub4e4\uae30\u00b7\ub04a\uae30\ub294 \uad00\ub9ac\uc790\ub9cc) ---------- */
var newKey_ = () => 'w_' + Utilities.getUuid().replace(/-/g, '');
var tRow_ = r => ({ id: S_(r.id), key: S_(r.key), name: S_(r.name), subj: S_(r.subj), cls: S_(r.cls), on: r.on === true });
function team_(k) {
  const C = CacheService.getScriptCache(), h = C.get('tm|' + k);
  if (h) return JSON.parse(h);
  const r = all0_('T').map(tRow_).filter(t => t.key === k && t.on)[0];
  if (!r) return null;
  C.put('tm|' + k, JSON.stringify(r), 300);
  return r;
}
function teams(pw) { if (!isT_(pw)) throw new Error('\uad8c\ud55c\uc774 \uc5c6\uc2b5\ub2c8\ub2e4.'); return all0_('T').map(tRow_); }
function saveTeam(pw, d) {
  if (!isT_(pw)) throw new Error('\uad8c\ud55c\uc774 \uc5c6\uc2b5\ub2c8\ub2e4.');
  const name = S_(d && d.name).slice(0, 20), subj = S_(d && d.subj).replace(/[:<>"']/g, '').slice(0, 12);
  const cls = S_(d && d.cls).split(/[\s,]+/).filter(Boolean);
  if (!name) throw new Error('\uc120\uc0dd\ub2d8 \uc774\ub984\uc744 \uc368 \uc8fc\uc138\uc694.');
  if (!subj) throw new Error('\uacfc\ubaa9\uc744 \uc368 \uc8fc\uc138\uc694.');
  if (cls.some(x => !/^[1-3](-\d{1,2})?$/.test(x))) throw new Error('\ub2f4\ub2f9 \ubc18\uc740 2-1, 2-2 \ub610\ub294 \ud559\ub144\ub9cc 2 \ucc98\ub7fc \uc368 \uc8fc\uc138\uc694.');
  return lock_(() => {
    subjSave_(subj);
    const old = d.id ? all0_('T').filter(r => S_(r.id) === S_(d.id))[0] : null;
    if (d.id && !old) throw new Error('\uc120\uc0dd\ub2d8\uc744 \ucc3e\uc744 \uc218 \uc5c6\uc5b4\uc694.');
    if (old) {
      sh_('T').getRange(old._row, 3, 1, 3).setValues([[txt_(name), txt_(subj), txt_(cls.join(', '))]]);
      delete AC_.T; CacheService.getScriptCache().remove('tm|' + S_(old.key));
    } else add0_('T', { id: 't' + Date.now(), key: newKey_(), name: name, subj: subj, cls: cls.join(', '), on: true, time: Date.now() });
    return teams(pw);
  });
}
function teamAct(pw, id, act) {
  if (!isT_(pw)) throw new Error('\uad8c\ud55c\uc774 \uc5c6\uc2b5\ub2c8\ub2e4.');
  return lock_(() => {
    const r = all0_('T').filter(x => S_(x.id) === S_(id))[0];
    if (!r) throw new Error('\uc120\uc0dd\ub2d8\uc744 \ucc3e\uc744 \uc218 \uc5c6\uc5b4\uc694.');
    const s = sh_('T');
    if (act === 'off' || act === 'on') s.getRange(r._row, H.T.indexOf('on') + 1).setValue(act === 'on');
    else if (act === 'new') { s.getRange(r._row, H.T.indexOf('key') + 1).setValue(txt_(newKey_())); s.getRange(r._row, H.T.indexOf('on') + 1).setValue(true); }
    else if (act === 'del') s.deleteRow(r._row);
    else throw new Error('bad request');
    CacheService.getScriptCache().remove('tm|' + S_(r.key)); delete AC_.T;
    return teams(pw);
  });
}
Object.assign(API_, { subjects: subjects, saveUnits: saveUnits, teams: teams, saveTeam: saveTeam, teamAct: teamAct });
/* \ud568\uc218\ub9c8\ub2e4 \ube44\ubc00\ubc88\ud638\uac00 \uba87 \ubc88\uc9f8 \uac12\uc778\uc9c0, \uc120\uc0dd\ub2d8 \ub9c1\ud06c\ub85c\ub294 \ubabb \uc4f0\ub294 \ud568\uc218, \ubb38\uc81c \ubc88\ud638\uac00 \uba87 \ubc88\uc9f8 \uac12\uc778\uc9c0 */
var PWI_ = { listQuestions: 1, editQuestion: 3, hideQuestion: 2, addPassage: 0, editPassage: 0, delPassage: 0, createBattle: 0, endBattle: 0, listBattles: 1, battleBoard: 1, teacherLink: 0, adminStatus: 0, setAdmin: 0, aiStatus: 0, setAiKey: 0, aiTest: 0, unreportQuestion: 1, restoreReport: 0, clearDismissed: 0, aiCheckReports: 0, listExits: 0, exitAI: 0, saveUnits: 0, teams: 0, saveTeam: 0, teamAct: 0 };
var ADMO_ = ['teacherLink', 'adminStatus', 'setAdmin', 'aiStatus', 'setAiKey', 'aiTest', 'teams', 'saveTeam', 'teamAct'];
var QIX_ = { unreportQuestion: 2, restoreReport: 1, clearDismissed: 1, reportQuestion: 1 };
function disp_(bd) {
  const fn = S_(bd.fn), a = Array.isArray(bd.a) ? bd.a.slice() : [];
  if (!Object.prototype.hasOwnProperty.call(API_, fn)) throw new Error('bad request');
  SB_ = S_(bd.s); if (SB_ === ENG_) SB_ = '';
  TM_ = null;
  const pi = PWI_[fn];
  if (pi != null && String(a[pi] || '').slice(0, 2) === 'w_') {
    TM_ = team_(String(a[pi]));
    if (!TM_) throw new Error('\ub04a\uc5b4\uc9c4 \uc120\uc0dd\ub2d8 \ub9c1\ud06c\uc608\uc694. \uc0c8 \ub9c1\ud06c\ub97c \ubc1b\uc544 \uc8fc\uc138\uc694.');
    if (ADMO_.indexOf(fn) >= 0) throw new Error('\uad00\ub9ac\uc790 \uc120\uc0dd\ub2d8\ub9cc \uc4f8 \uc218 \uc788\uc5b4\uc694.');
    SB_ = TM_.subj === ENG_ ? '' : TM_.subj;
    a[pi] = tkey_();
  } else if (SB_ && !subjects().some(x => x.n === SB_)) throw new Error('\uc5c6\ub294 \uacfc\ubaa9\uc774\uc5d0\uc694. \uc0c8\ub85c\uace0\uce68\ud574 \uc8fc\uc138\uc694.');
  if (fn === 'createBattle' && TM_) { const c = a[1] || {}; if (!(c.kind === 'grade' ? inG_(c.g) : inC_(c.g, c.c))) throw new Error('\ub2f4\ub2f9 \ubc18\uc774 \uc544\ub2c8\uc5d0\uc694. (\ub2f4\ub2f9: ' + TM_.cls + ')'); }
  if (QIX_[fn] != null) getQ_(a[QIX_[fn]]);
  if (fn === 'delPassage') { const r = findRow_('P', a[1]); if (r) rowObj_('P', r); }
  if (SB_ && a[0] && a[0].name && (fn === 'saveDraft' || fn === 'loadDraft')) a[0] = Object.assign({}, a[0], { name: a[0].name + '|' + SB_ });
  const r = API_[fn].apply(null, a);
  if (fn === 'listQuestions') { r.subjs = subjects(); r.subj = SB_ || ENG_; if (TM_) r.me = { name: TM_.name, subj: TM_.subj, cls: TM_.cls }; }
  return r;
}
doPost = function (ev) {
  let out;
  try { out = { ok: true, r: disp_(JSON.parse((ev && ev.postData && ev.postData.contents) || '{}')) }; }
  catch (er) { out = { ok: false, e: String((er && er.message) || er) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
};
/* \ud3b8\uc9d1\uae30\uc5d0\uc11c \uc2e4\ud589: \uc2dc\ud2b8\uc5d0 \uc544\ubb34\uac83\ub3c4 \uc4f0\uc9c0 \uc54a\uace0 \uc810\uac80\ub9cc \ud568 */
function check31() {
  const q = disp_({ fn: 'listQuestions', a: [null, tkey_()] });
  Logger.log('v31 ok, questions=' + q.qs.length + ', teacher=' + q.teacher + ', subjects=' + q.subjs.length + ', battles=' + disp_({ fn: 'listBattles', a: [null, tkey_()] }).list.length + ', passages=' + disp_({ fn: 'listPassages', a: [] }).length + ', exits=' + all_('X').length + '/' + all0_('X').length + ', rows=' + all0_('Q').length);
}
