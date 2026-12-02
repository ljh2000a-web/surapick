// 수라픽 의견·오류 → 구글 시트. 시트에서 [확장 프로그램 → Apps Script]에 통째로 붙여 넣고 웹 앱으로 배포한다.
// 설정 방법은 HANDOVER.md 「의견·오류 보내기」 참고.

const NOTIFY_EMAIL = ""; // 새 글이 오면 메일로 받을 주소 (비워 두면 메일 안 보냄)

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["받은 시각", "종류", "내용", "답장 받을 곳", "앱 버전", "기기", "화면", "처리"]);
    sheet.setFrozenRows(1);
  }
  // =, +, -, @ 로 시작하는 글이 수식으로 실행되지 않게
  const safe = (v) => { const s = String(v || ""); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  sheet.appendRow([d.time, d.kind, d.message, d.contact, d.version, d.device, d.screen, ""].map(safe));
  if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, "[수라픽] 새 " + d.kind, d.message + "\n\n답장: " + (d.contact || "-") + "\n버전: " + d.version);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
