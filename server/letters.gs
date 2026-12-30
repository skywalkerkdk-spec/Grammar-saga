/**
 * 공산중 신입생 편지함 (Google Apps Script)
 * 학교 탐험 게임에서 학생이 쓴 편지를 선생님 구글 시트에 한 줄씩 쌓는다.
 * 배포: 웹 앱 / 실행: 나 / 액세스: 모든 사용자
 * 첫 편지가 오면 내 드라이브에 '공산중 신입생 편지함' 시트가 생긴다.
 * 이 주소로는 편지를 보낼 수만 있고 읽을 수는 없다.
 */
var DAY_MAX = 1000; // 하루에 받는 편지 수

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out_({ ok: true, hello: 'gongsan-letters' }); }

function sheet_() {
  var P = PropertiesService.getScriptProperties(), id = P.getProperty('SID'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('공산중 신입생 편지함');
    P.setProperty('SID', ss.getId());
    var s = ss.getSheets()[0];
    s.appendRow(['날짜', '이름', '편지', '편지 번호']);
    s.setFrozenRows(1);
    s.setColumnWidth(1, 140);
    s.setColumnWidth(3, 620);
    s.hideColumns(4);
  }
  return ss.getSheets()[0];
}
// 글자 수를 제한하고, 수식으로 읽히지 않게 앞에 작은따옴표를 붙인다
function txt_(v, n) { v = String(v == null ? '' : v).trim().slice(0, n); return /^[=+\-@]/.test(v) ? "'" + v : v; }

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: 'bad' }); }
  var id = String(d.id || ''), name = txt_(d.name, 20), text = txt_(d.text, 500);
  if (!/^[a-z0-9]{12,40}$/.test(id) || !name || !text) return out_({ ok: false, err: 'bad' });
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    var sh = sheet_(), last = sh.getLastRow();
    // 같은 편지가 두 번 오면 새 줄을 만들지 않는다
    if (last > 1) {
      var ids = sh.getRange(2, 4, last - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return out_({ ok: true, again: true });
    }
    var P = PropertiesService.getScriptProperties(), day = 'N' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd');
    var n = Number(P.getProperty(day) || 0);
    if (n >= DAY_MAX) return out_({ ok: false, err: 'full' });
    P.setProperty(day, String(n + 1));
    sh.appendRow([Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'), name, text, id]);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, err: 'server' });
  } finally { lock.releaseLock(); }
}
