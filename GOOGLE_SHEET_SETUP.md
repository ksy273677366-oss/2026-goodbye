# 구글 시트 연결하기 — 크레딧을 모든 기기에서 함께 보이게

기본 상태에서 `2026 Special Thanks` 크레딧은 **이 브라우저(localStorage)에만** 저장됩니다.
아래 순서대로 하면 2~3분 만에 **모든 방문자가 같은 크레딧 목록을 실시간으로 함께 보게** 만들 수 있어요.
(이름과 한마디만 구글 시트에 한 줄씩 쌓입니다. 다른 개인정보는 전송되지 않아요.)

---

## 1. 구글 시트 + Apps Script 만들기

1. [sheet.new](https://sheet.new)로 새 스프레드시트를 엽니다. 이름은 아무거나(예: `2026 연말 연하장 크레딧`).
2. 상단 메뉴 **확장 프로그램 → Apps Script** 를 클릭합니다.
3. 편집기에 기본으로 있던 내용을 지우고, 아래 코드를 **그대로 붙여넣습니다.**

```javascript
// ==== 2026 연말 연하장 · 엔딩 크레딧 동기화 (Apps Script / V8) ====
const SHEET_NAME = 'credits';

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['id', 'name', 'message', 'timestamp']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    const sh = getSheet_();
    const last = sh.getLastRow();
    let entries = [];
    if (last > 1) {
      entries = sh.getRange(2, 1, last - 1, 4).getValues().map(function (r) {
        return {
          id: String(r[0]),
          name: String(r[1] || ''),
          message: String(r[2] || ''),
          ts: r[3] ? new Date(r[3]).toISOString() : ''
        };
      });
    }
    return json_({ ok: true, entries: entries });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = String(body.name || '').trim().slice(0, 24);
    const message = String(body.message || '').trim().slice(0, 60);
    if (!name) return json_({ ok: false, error: 'name_required' });

    const id = body.id ? String(body.id).slice(0, 64) : 'c' + Date.now();
    const sh = getSheet_();

    // 같은 id가 이미 있으면 다시 추가하지 않음 (재시도 중복 방지)
    const last = sh.getLastRow();
    if (last > 1) {
      const ids = sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return String(r[0]); });
      if (ids.indexOf(id) !== -1) return json_({ ok: true, duplicated: true, id: id });
    }

    sh.appendRow([id, name, message, new Date()]);
    return json_({ ok: true, id: id });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}
```

4. 저장(💾)하고, 오른쪽 위 **배포 → 새 배포** 를 클릭합니다.
   - **유형 선택**: `웹 앱`
   - **설명**: 아무거나 (예: `2026 year-end letter credits`)
   - **실행 계정**: `나`
   - **액세스 권한**: **`모든 사용자`** ← 꼭 이걸로! (Anyone)
5. **배포** → (처음이면 권한 승인 → 계정 선택 → "고급" → "이동" → "허용") → 마지막에 나오는 **웹 앱 URL**
   (`https://script.google.com/macros/s/AKfy…/exec`)을 복사합니다.

## 2. 웹페이지에 주소 붙여넣기

저장소의 `app.js` 맨 위쪽에 있는 이 줄을 찾아:

```javascript
const SHEET_ENDPOINT = '';
```

복사한 `/exec` 주소를 따옴표 안에 붙여넣습니다.

```javascript
const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfy…/exec';
```

커밋·푸시하면 GitHub Pages에 1분 안에 반영됩니다.
그 뒤로는 페이지 아래 상태 문구가
`LIVE — SYNCED WITH GOOGLE SHEET` 으로 바뀌고, 방문자 누구나 이름을 남기면
15초 안에 모든 기기의 크레딧에 함께 나타나요.

## 확인 방법

- 브라우저에서 `https://script.google.com/macros/s/AKfy…/exec` 를 열었을 때
  `{"ok":true,"entries":[]}` 같은 JSON이 보이면 정상입니다.
- 시트의 `credits` 탭에 `id | name | message | timestamp` 행이 차례로 쌓입니다.
- 이름을 지우고 싶으면 시트에서 해당 행을 지우면 돼요.
- 공유를 잠시 끄고 싶으면 `SHEET_ENDPOINT = ''` 로 되돌리면 됩니다.
- 스크립트를 고친 뒤에는 **배포 → 배포 관리 → 연필(수정) → 버전: 새 버전 → 배포** 로 다시 배포해야 반영돼요.
