(function wefunPanel() {
  /* 오피스 호스트 — 본서버 + 장애 시 RnD가 여는 임시 서버(ngrok). 패널은 상대경로(/office/…)만 쓰므로 호스트만 열어주면 그대로 동작한다 */
  var OK_HOSTS = ['office.wefun.kr', 'office-wefun.ngrok.io'];
  if (OK_HOSTS.indexOf(location.host) < 0) {
    alert('위펀 오피스(office.wefun.kr 또는 임시 서버)에 로그인한 상태에서 실행해주세요.');
    return;
  }
  if (document.getElementById('__wp')) {
    document.getElementById('__wp').remove();
  }

  /* ── 자동 최신화 ──
     부트 스크립트는 캐시로 패널이 이미 떠 있으면 새 코드를 '저장만' 하고 실행하지 않는다.
     그래서 수정사항이 항상 다음에 누를 때 적용됐다(한 박자 늦음).
     여기서 직접 최신본을 확인해, 빌드가 더 새로우면 그 자리에서 교체한다. */
  var PANEL_BUILD = '20261229-1851t';
  /* 이 페이지에서 더 새 빌드를 이미 받아둔 적이 있으면, 낡은 캐시본이 다시 떠도 바로 그걸로 넘긴다 */
  try {
    if (window.__wpNewB && window.__wpNewT && window.__wpNewB > PANEL_BUILD) { (0, eval)(window.__wpNewT); return; }
  } catch (_nb) {}
  /* 죽은 캐시 정리 — 안 쓰는 탭(배송통계·기사통계·대시보드) 캐시가 오피스 저장공간(약 5MB)을 꽉 채워서
     패널 새 버전이 저장되지 못했고, 그래서 낡은 캐시본이 계속 먼저 떴다 (큐레이션 버튼이 떴다 안 떴다 한 원인, 2026-11-24 실측: __wpStats3 혼자 2MB). */
  try {
    Object.keys(localStorage).forEach(function (k) {
      if (/^__wpStats[0-9]*$/.test(k) || /^__wpDash[0-9]*:/.test(k)) { localStorage.removeItem(k); }
    });
  } catch (_pr) {}
  /* 저장된 패널이 지금 도는 빌드보다 낡았으면(또는 없으면) 최신본으로 갈아 끼운다. 저장이 안 되면 낡은 본을 지운다 — 낡은 게 먼저 뜨느니 매번 새로 받는 게 낫다 */
  try {
    if (window.__wpCacheSync !== PANEL_BUILD) {
      window.__wpCacheSync = PANEL_BUILD;
      setTimeout(function () {
        var RX = /PANEL_BUILD\s*=\s*'([0-9]{8}-[0-9]{4})'/;
        var c = '';
        try { c = localStorage.getItem('__wpPanelV2') || ''; } catch (_c) {}
        var cm = RX.exec(c);
        if (cm && cm[1] >= PANEL_BUILD) { return; }
        fetch('https://wefun-boot.kg-yim.workers.dev/panel.js?v=' + Date.now(), { cache: 'no-store' }).then(function (r) {
          if (!r.ok) { throw 0; }
          return r.text();
        }).then(function (t) {
          var tm = RX.exec(t || '');
          if (!t || t.charAt(0) === '<' || t.indexOf('wefunPanel') < 0 || !tm || tm[1] < PANEL_BUILD) { return; }
          try { localStorage.setItem('__wpPanelV2', t); } catch (_q) { try { localStorage.removeItem('__wpPanelV2'); } catch (_r) {} }
        }).catch(function () {});
      }, 2500);
    }
  } catch (_cs) {}
  try {
    if (!window.__wpSelfUpd) {
      window.__wpSelfUpd = 1;
      setTimeout(function () {
        var SRC = ['https://wefun-boot.kg-yim.workers.dev/panel.js?v=',
          'https://raw.githubusercontent.com/kgyim-ship-it/wefun-panel/main/panel.js?v='];
        var i = 0;
        function tryNext() {
          if (i >= SRC.length) { return; }
          fetch(SRC[i++] + Date.now(), { cache: 'no-store' }).then(function (r) {
            if (!r.ok) { throw 0; }
            return r.text();
          }).then(function (t) {
            if (!t || t.charAt(0) === '<' || t.indexOf('wefunPanel') < 0) { throw 0; }
            var m = /PANEL_BUILD\s*=\s*'([0-9]{8}-[0-9]{4})'/.exec(t);
            if (!m || m[1] <= PANEL_BUILD) { return; }       /* 같거나 더 오래된 빌드는 무시 */
            try { new Function(t); } catch (_s) { return; }   /* 문법 깨진 코드는 버린다 */
            try { localStorage.setItem('__wpPanelV2', t); } catch (_l) { try { localStorage.removeItem('__wpPanelV2'); } catch (_l2) {} }
            window.__wpNewT = t; window.__wpNewB = m[1];
            var fm = document.getElementById('__wpForm');
            if (fm && fm.innerHTML) { return; }               /* 뭔가 작성 중이면 건드리지 않는다 */
            (0, eval)(t);
          }).catch(tryNext);
        }
        tryNext();
      }, 900);
    }
  } catch (_u) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function norm(v) {
    if (v == null) return '';
    var s = String(v).trim();
    if (s.charAt(0) === "'") s = s.slice(1);
    return s;
  }

  function nn(s) {
    return norm(s).replace(/\s+/g, '');
  }

  function now() {
    var d = new Date();
    var k = new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + (9 * 3600000));
    var p = function(n) {
      return ('0' + n).slice(-2);
    };
    return k.getFullYear() + '-' + p(k.getMonth() + 1) + '-' + p(k.getDate()) + ' ' + p(k.getHours()) + ':' + p(k.getMinutes());
  }

  function kstDate() {
    var d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + (9 * 3600000));
  }

  /* ── 휴무일 ──
     배송이 돌지 않는 날. 영업일 계산(반영 희망일·첫배송일)이 이 날짜를 건너뛴다.
     주말만 건너뛰던 때는 연휴가 끼면 코드전달이 하루 늦게 나갔다.
     (예: 추석 연휴 직후 9/28 반영 건이 9/23에 안 담기고 9/28에야 담겨 자회사 반영이 9/29로 밀림)
     아래 날짜는 위펀오피스 배송동선 실측으로 검증했다 — 평일은 주간 47코스, 이 날짜들은 0~4코스.
     ※ 매년 말 다음 해 날짜를 추가할 것. 목록이 끝나갈 때쯤 관리자 화면에 안내가 뜬다. */
  var HOLIDAYS = {
    /* 2026 — 신정·설날·삼일절대체·근로자의날·어린이날·부처님오신날대체·지방선거·제헌절·광복절대체·추석·개천절대체·한글날·성탄절 */
    '2026-01-01': 1, '2026-02-16': 1, '2026-02-17': 1, '2026-02-18': 1, '2026-03-02': 1,
    '2026-05-01': 1, '2026-05-05': 1, '2026-05-25': 1, '2026-06-03': 1, '2026-07-17': 1,
    '2026-08-17': 1, '2026-09-24': 1, '2026-09-25': 1, '2026-10-05': 1, '2026-10-09': 1,
    '2026-12-25': 1,
    /* 2027 */
    '2027-01-01': 1, '2027-02-08': 1, '2027-02-09': 1, '2027-03-01': 1, '2027-05-05': 1,
    '2027-05-13': 1, '2027-08-16': 1, '2027-09-14': 1, '2027-09-15': 1, '2027-09-16': 1,
    '2027-10-04': 1, '2027-10-11': 1, '2027-12-27': 1
  };
  var HOLIDAY_UNTIL = '2027-12-31';   /* 위 목록이 커버하는 마지막 날 */

  function ymdOf(d) {
    var p = function(n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function isOffDay(d) {          /* 주말이거나 공휴일 */
    var w = d.getDay();
    return w === 0 || w === 6 || !!HOLIDAYS[ymdOf(d)];
  }

  /* 휴무일이면 다음 영업일로 밀어준다 (YYYY-MM-DD 문자열) */
  function pushOffDay(ymd) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd || '')) { return ymd; }
    var p = ymd.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var n = 0;
    while (isOffDay(d) && n++ < 40) { d.setDate(d.getDate() + 1); }
    return ymdOf(d);
  }

  function offDayLabel(ymd) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd || '')) { return ''; }
    var p = ymd.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var w = d.getDay();
    if (w === 0 || w === 6) { return '주말'; }
    if (HOLIDAYS[ymd]) { return '휴무일'; }
    return '';
  }

  function addWorkdays(d, num) {
    var r = new Date(d.getTime()),
      a = 0;
    while (a < num) {
      r.setDate(r.getDate() + 1);
      if (!isOffDay(r)) a++;
    }
    return r;
  }

  function firstDeliveryStr() {
    var f = addWorkdays(kstDate(), 3),
      p = function(n) {
        return ('0' + n).slice(-2);
      };
    return f.getFullYear() + '-' + p(f.getMonth() + 1) + '-' + p(f.getDate());
  }

  function workdayD1Str() {
    var f = addWorkdays(kstDate(), 1),
      p = function(n) {
        return ('0' + n).slice(-2);
      };
    return f.getFullYear() + '-' + p(f.getMonth() + 1) + '-' + p(f.getDate());
  }

  /* 오늘 — 휴무일이면 다음 영업일. 오피스에 직접 반영하는 작업의 최소 반영일. */
  function workdayTodayStr() { return pushOffDay(todayStr()); }

  /* ── 발주 마감 ──
     배송일 D의 발주는 2영업일 전 14시 배치로 만들어지고 15시에 확정된다.
     → 지금 시각 기준으로 바꿀 수 있는 가장 빠른 배송일 = 15시 전이면 +2영업일, 15시 이후면 +3영업일.
     그보다 이른 날짜를 건드리는 승인은 막는다(발주는 이미 나갔는데 일정만 바뀌면 오출고·미출). */
  var ORDER_CUTOFF_MIN = 15 * 60;
  function cutoffMinDate() {
    var k = kstDate();
    var n = (k.getHours() * 60 + k.getMinutes() >= ORDER_CUTOFF_MIN) ? 3 : 2;
    return ymdOf(addWorkdays(k, n));
  }
  function isOrderLocked(ymd) { return !!ymd && ymd < cutoffMinDate(); }
  /* ── 14시 이후 생성 안내 (물류팀 기준 26.12.15) ──
     배송일 D의 발주는 2영업일 전 14시에 만들어진다. 14시 ~ 15시(승인 차단) 사이에 새로 생기는 배송일은 승인되지만
     14시 발주에 들어가지 않아 큐레이션팀이 따로 챙겨야 한다 → 요청자에게 큐레이션팀 전달을 안내한다(접수 팝업 · 승인 슬랙 회신). */
  var CURE_CUT = '14:00';
  var CURE_MSG = '14시 이후 일정 생성 건입니다. 큐레이션팀에 전달 부탁드립니다';
  function cureLate(dates, at) {   /* dates 중 2영업일 전 14:00이 at(없으면 지금) 이전·같은 날짜 */
    var t = String(at || now()).replace('T', ' ').slice(0, 16);
    return (dates || []).map(function(d) { return String(d || '').trim(); }).filter(function(d) {
      return /^\d{4}-\d{2}-\d{2}$/.test(d) && t >= subWorkdays(d, 2) + ' ' + CURE_CUT;
    });
  }
  function cureNote(dates) {   /* 승인 메모(= 요청자 슬랙 회신)에 붙일 한 줄. 해당 없으면 '' */
    var h = cureLate(dates);
    return h.length ? ' · ' + CURE_MSG + ' (' + h.map(function(d) { return d.slice(5).replace('-', '/'); }).join(', ') + ')' : '';
  }
  function cureDatesOf(action, detail, branchName) {   /* 요청이 새로 만드는 배송일 (조식 건 · 일정 안 만드는 주기는 없음) */
    if (/조식/.test(String(branchName || ''))) return [];
    if (action === '배송일정생성') return String(detailGet(detail, '배송일') || '').split(',');
    if (action === '배송일정변경') return [detailGet(detail, '변경배송일')];
    if (action === '배송주기변경') {
      var cyc = String(detailGet(detail, '변경주기') || '');
      if (!cyc || /계획일정없음|수기일정생성/.test(cyc)) return [];
      var d1 = d1Of({ detail: detail }), cmin = cutoffMinDate(), b = (d1 && d1 > cmin) ? d1 : cmin;
      var days = String(detailGet(detail, '변경요일') || detailGet(detail, '배송요일') || '').split(',').map(function(x) { return x.trim().charAt(0); }).filter(Boolean);
      return (!days.length || days.indexOf(dowOf(b)) > -1) ? [b] : [];
    }
    return [];
  }
  function curePop(action, detail, branchName) {   /* 접수 · 직접 반영 직후 패널 안 팝업 (브라우저 알림창 아님) */
    var h = cureLate(cureDatesOf(action, detail, branchName));
    if (!h.length) return;
    var id = '__wpCurePop', old = document.getElementById(id);
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = id;
    box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,92vw);background:#fff;border:2px solid #F59E0B;border-radius:10px;box-shadow:0 24px 60px rgba(2,8,20,.35);padding:18px 20px;z-index:2147483647;font-size:14px;color:#0F172A;line-height:1.6;word-break:keep-all';
    box.innerHTML = '<div style="font-weight:800;color:#B45309;font-size:15px;margin-bottom:6px">큐레이션팀 전달 필요</div>' +
      '<div>14시 이후 접수된 일정 생성 요청입니다.<br>승인되면 큐레이션팀에 전달 부탁드립니다.</div>' +
      '<div style="color:#64748B;font-size:12.5px;margin-top:6px">대상 배송일: ' + h.map(function(d) { return esc(addDow(d)); }).join(', ') + '</div>' +
      '<div style="text-align:right;margin-top:14px"><button class="wp-btn" id="__wpCurePopOk">확인</button></div>';
    (document.getElementById('__wp') || document.body).appendChild(box);
    document.getElementById('__wpCurePopOk').onclick = function() { box.remove(); };
  }
  /* ── 14시 안내 끝 ── */
  function dowOf(ymd) { return DOWK[new Date(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10)).getDay()]; }
  function lockMsg(dates) {
    var m = cutoffMinDate();
    return '⛔ 발주 마감 지남 — ' + dates.map(function(d) { return d + '(' + dowOf(d) + ')'; }).join(', ') +
      ' 배송은 발주 마감(2영업일 전 15시)이 지나 변경할 수 없습니다.\n지금 바꿀 수 있는 가장 빠른 배송일: ' + m + '(' + dowOf(m) + ')\n' +
      '요청자에게 날짜 수정을 요청하거나 [수정승인]으로 날짜를 바꿔 승인하세요.';
  }

  /* ── 기일반영 ──
     거래처명·주소 변경이 "언제부터"인 경우가 있다(예: 9/29부터 8층).
     반영예정일을 요청서에 담아두고, 그날이 오기 전에는 코드전달 엑셀에 담지 않는다.
     자회사가 엑셀을 받은 날 바로 반영해버리면 그 사이 배송이 엉뚱한 곳으로 간다. */
  function d1Of(it) {
    var v = detailGet(it && it.detail, '반영예정일') || detailGet(it && it.detail, 'D1반영예정일') || '';
    v = String(v).trim().slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
  }
  function dayGap(ymd) {   /* 오늘까지 남은 일수. 오늘이면 0, 지났으면 음수 */
    if (!ymd) return 0;
    var a = Date.parse(ymd + 'T00:00:00+09:00'), b = Date.parse(todayStr() + 'T00:00:00+09:00');
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.round((a - b) / 864e5);
  }
  /* ── 예약 승인 ──
     배송주기변경은 승인=오피스 즉시 재생성이라 미리 승인하면 그 전 배송까지 바뀐다.
     그래서 반영일이 남았으면 오피스는 건드리지 않고 detail 에 '예약승인'만 적어둔다.
     반영일이 오면 검토 화면 배너의 [지금 반영] 한 번으로 일괄 처리된다. */
  function bookedOf(it) {
    return detailGet(it && it.detail, '예약승인') || '';
  }
  /* 오피스 반영일 = 희망일 2영업일 전. 주기 재생성 결과가 14시 발주 배치에 잡히려면 첫 새 배송(희망일)의 발주가 생성되기 전에 들어가 있어야 한다.
     (예: 희망일 10/19(월) → 10/15(목) 10시 반영. 10/19 10시에 반영하면 그날 배송 발주는 이미 지나가 있다) */
  var BOOK_LEAD_WD = 2;
  /* 예약할 수 있는 작업과 오피스 반영일(희망일의 N영업일 전).
     배송메모(26.12.28): 희망일 당일 배송부터 새 메모 → 전 영업일 10시 반영(그날 배송 준비는 끝났고 다음 날 배송 준비 전) */
  var BOOK_LEAD = { '배송주기변경': 2, '배송메모': 1 };
  function subWorkdays(ymd, n) {
    var p = ymd.split('-'), r = new Date(+p[0], +p[1] - 1, +p[2]), a = 0;
    while (a < n) { r.setDate(r.getDate() - 1); if (!isOffDay(r)) a++; }
    return ymdOf(r);
  }
  function bookApplyDate(d1, action) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d1 || '')) return '';
    var ad = subWorkdays(d1, BOOK_LEAD[action] || BOOK_LEAD_WD), t = todayStr();
    return ad < t ? t : ad;
  }
  function bookedDate(it) {
    var v = bookedOf(it);
    var m = /(\d{4}-\d{2}-\d{2})/.exec(v);
    if (!m) return '';
    /* 예전 예약(희망일 당일로 잡힌 것)도 2영업일 전으로 당겨 돌린다 */
    var ad = bookApplyDate(d1Of(it), it && it.action);
    return (ad && ad < m[1]) ? ad : m[1];
  }
  /* 반영 희망일이 남은 주기변경은 '그날 반영'이 유일한 정답이다.
     오피스 주기 재생성은 오늘부터 전체를 다시 그리기 때문에, 미리 돌리면 희망일 이전 배송까지 바뀐다.
     → 어느 경로(승인·일괄승인·수정승인·바로 반영)로 오든 희망일이 남았으면 예약으로 돌린다. */
  function withBooking(detail, d, who) {
    var nd = String(detail || '');
    return (nd ? nd + ' · ' : '') + '예약승인: ' + d + '(' + (who || '물류') + ')';
  }
  function mustBook(action, detail) {
    if (!BOOK_LEAD[action]) return '';
    var d = String(detailGet(detail, '반영예정일') || '').trim().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return '';
    var ad = bookApplyDate(d, action);
    return dayGap(ad) > 0 ? ad : '';
  }
  function bookMsg(d1, ad, action) {
    var dw = DOWK[new Date(+d1.slice(0, 4), +d1.slice(5, 7) - 1, +d1.slice(8, 10)).getDay()];
    if (action === '배송메모') return '희망일 ' + d1 + '(' + dw + ') 배송부터 새 메모 → 오피스 반영은 ' + ad + ' 오전 10시 (희망일 전 영업일)';
    return '희망일 ' + d1 + '(' + dw + ')부터 새 주기 → 오피스 반영은 ' + ad + ' 오전 10시 (2영업일 전 · 14시 발주 배치 전)';
  }
  function canBook(it) {   /* 예약 대상 = 승인 즉시 오피스에 반영되는 주기변경 · 반영 희망일을 적은 배송메모 */
    return !!it && !!BOOK_LEAD[it.action] && (it.action !== '배송메모' || !!d1Of(it));
  }
  /* 예약 배송메모 — 예약해 둔 사이 위펀오피스 메모가 요청 당시(기존메모)와 달라졌으면 덮어쓰지 않는다 */
  function memoHeld(it) { return /·\s*예약보류:/.test(String((it && it.detail) || '')); }
  function memoNorm(v) { v = String(v == null ? '' : v).replace(/\r/g, ''); if (v.trim() === '(없음)') v = ''; return v.split('\n').map(function(x) { return x.replace(/\s+$/, ''); }).join('\n').trim(); }
  var MEMO_DRIFT_MSG = '⛔ 예약해 둔 사이 위펀오피스 배송메모가 바뀌었습니다.\n이 예약은 기존 줄을 고치거나 지우는 내용이라 자동으로 반영하지 않았습니다.\n\n[날짜·내용 수정]에서 지금 메모를 확인하고 다시 저장해 주세요.';
  /* 예약 메모 적용 (26.12.28): 메모 전체를 바꾸지 않고, 요청에서 바뀐 줄만 지금 메모에 적용한다.
     om = 요청 당시 메모, nm = 요청한 새 메모, cur = 지금 오피스 메모.
     추가한 줄(nm 에만 있는 줄)은 지금 메모 끝에 붙이고, 지운 줄(om 에만 있는 줄)은 지금 메모에서 뺀다. 그 사이 바뀐 다른 줄은 그대로 둔다.
     지우려던 줄이 지금 메모에 없으면(그 사이 그 줄이 바뀜) conflict 에 담아 돌려준다 — 그때만 사람이 본다. */
  function memoMerge(om, nm, cur) {
    function L(v) { return String(v == null ? '' : v).replace(/\r/g, '').split('\n'); }
    function K(x) { return String(x).replace(/\s+/g, ' ').trim(); }
    if (String(om == null ? '' : om).trim() === '(없음)') om = '';
    var o = L(om), n = L(nm), c = L(cur), oS = {}, nS = {}, cS = {};
    o.forEach(function(x) { if (K(x)) oS[K(x)] = 1; });
    n.forEach(function(x) { if (K(x)) nS[K(x)] = 1; });
    c.forEach(function(x) { if (K(x)) cS[K(x)] = 1; });
    var del = Object.keys(oS).filter(function(k) { return !nS[k]; });
    var conflict = del.filter(function(k) { return !cS[k]; });
    var dS = {}; del.forEach(function(k) { dS[k] = 1; });
    var out = c.filter(function(x) { return !dS[K(x)]; }), addN = 0, seen = {};
    n.forEach(function(x) { var k = K(x); if (!k || oS[k] || cS[k] || seen[k]) return; seen[k] = 1; out.push(String(x).replace(/\s+$/, '')); addN++; });
    return { text: out.join('\n').replace(/^\n+|\s+$/g, ''), add: addN, del: del.length - conflict.length, delAll: del.length, conflict: conflict };
  }

  function d1Badge(it) {   /* 목록에 붙는 '9-29 반영 (D-19)' 배지 */
    var d = d1Of(it);
    if (!d) return '';
    var g = dayGap(d);
    if (g <= 0) return '';
    return '<div style="margin-top:3px;display:inline-block;padding:1px 7px;border-radius:999px;background:#EEF2FF;color:#3730A3;' +
      'font-size:11px;font-weight:800;letter-spacing:-.2px">' + d.slice(5).replace('-', '/') + ' 반영 · D-' + g + '</div>';
  }

  function fmtTs(v) {
    if (!v) return '';
    var s = String(v);
    var d = new Date(s);
    if (isNaN(d.getTime())) return s.replace('T', ' ').slice(5, 16);
    var p = function(n) {
      return ('0' + n).slice(-2);
    };
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function toast(msg, color) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:44px;transform:translateX(-50%);background:' + (color || '#0f2c47') + ';color:#fff;padding:13px 24px;border-radius:11px;font-size:14px;font-weight:700;z-index:2147483647;box-shadow:0 12px 34px rgba(0,0,0,.32);font-family:system-ui,-apple-system,\"Malgun Gothic\",sans-serif';
    document.body.appendChild(t);
    setTimeout(function() {
      t.style.transition = 'opacity .4s';
      t.style.opacity = '0';
      setTimeout(function() {
        if (t.parentNode) t.remove();
      }, 400);
    }, 1900);
  }
  var VALID = {
    '신규': 1,
    '코스변경': 1,
    '주소변경': 1,
    '거래처명': 1,
    '담당자변경': 1,     /* 오피스 반영 항목은 없다(택배사 측) — 인식만 하고 스킵 */
    '피킹방법변경': 1    /* 같음 */
  };
  /* 오피스에 실제로 반영되는 구분. 나머지(담당자·피킹방법)는 인식은 하되 반영 없음으로 스킵 */
  var APPLY_PARTS = { '신규': 1, '코스변경': 1, '주소변경': 1, '거래처명': 1 };
  var PART_ALIAS = {
    '신규': '신규',
    '신규코드발급': '신규',
    '코스변경': '코스변경',
    '주소변경': '주소변경',
    '거래처명': '거래처명',
    '거래처명변경': '거래처명',
    '상호변경': '거래처명'
  };

  /* '코스,주소,거래처명 변경' 처럼 마지막에만 '변경'이 붙거나, '거래처명변경'·'담당자' 같이 오는 것도 전부 받는다 */
  var PART_BASE = { '코스': '코스변경', '주소': '주소변경', '거래처명': '거래처명', '상호': '거래처명',
    '담당자': '담당자변경', '피킹방법': '피킹방법변경', '피킹': '피킹방법변경', '신규': '신규', '신규코드발급': '신규', '신규코드': '신규' };
  function normPart(p) {
    p = String(p || '').replace(/\s+/g, '');
    if (PART_ALIAS[p]) return PART_ALIAS[p];
    var b = p.replace(/변경$/, '');
    return PART_BASE[b] || PART_BASE[p] || p;
  }
  var DAYS = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];
  var rows = [],
    results = [],
    busy = false,
    REQ = {
      dept: '',
      name: '',
      email: ''
    };
  var MODE = localStorage.getItem('__wpMode') || 'requester'; /* ===== 설정: 배포 전에 이 두 줄만 채우세요 ===== */
  /* 공유 큐 API — Cloudflare Workers + D1.
     계정 subdomain 을 바꾸면 워커 주소가 통째로 바뀐다. 그때 패널이 죽지 않도록
     후보를 여러 개 두고 살아있는 쪽을 자동으로 잡는다. 앞에 있는 것부터 우선. */
  var API_CANDIDATES = [
    'https://wefun.leesangjin.workers.dev/',
    'https://wefun-queu.leesangjin.workers.dev/',
    'https://wefun-queu.kg-yim.workers.dev/'
  ];
  var API_URL = API_CANDIDATES[API_CANDIDATES.length - 1];
  try {
    var _pick = localStorage.getItem('__wpApiPick') || '';
    if (_pick && API_CANDIDATES.indexOf(_pick) > -1) API_URL = _pick;
  } catch (e) {}
  /* 부팅 시 한 번만 후보를 훑어 살아있는 주소를 기억해둔다 */
  (function probeApi() {
    var i = 0;
    function next() {
      if (i >= API_CANDIDATES.length) return;
      var u = API_CANDIDATES[i++];
      fetch(u + '?e=ping', { cache: 'no-store' })
        .then(function(r) { return r.json(); })
        .then(function(j) {
          if (j && j.ok) {
            API_URL = u;
            try { localStorage.setItem('__wpApiPick', u); } catch (e) {}
            return;
          }
          next();
        })
        .catch(next);
    }
    next();
  })();
  var ADMINS = ['kg_yim@wefun.io', 'sm_jung@wefun.io']; /* 관리자용을 볼 수 있는 이메일(물류팀). 쉼표로 추가 */ /* ============================================= */
  var IS_ADMIN = false;
  /* 큐레이션팀 — [큐레이션] 모드(상품 차감 접수·처리). 심윤보m 명단 2026-11-24 + 임광규 */
  var CURATION = ['gu_bae@wefun.io', 'sj_lee@wefun.io', 'hj_gu@wefun.io', 'dhkim@wefun.io', 'bm_kim@wefun.io', 'ybsim@wefun.io', 'kg_yim@wefun.io'];
  var IS_CUR = false;
  var VERSION = '26.09.16';
  var CYCLES = ['매일', '매주1회', '매주2회', '매주3회', '매주4회', '격주', '매월1회_첫째주', '매월1회_둘째주', '매월1회_셋째주', '매월1회_넷째주', '매월2회_첫째_셋째주', '매월2회_둘째_넷째주', '매월3회_첫째_둘째_셋째주', '매월3회_첫째_둘째_넷째주', '매월3회_첫째_셋째_넷째주', '매월3회_둘째_셋째_넷째주', '매월4회_첫째_둘째_셋째_넷째주', '수기일정생성', '계획일정없음'];

  function eqRange(name, n) {
    var a = [];
    for (var i = 1; i <= n; i++) a.push(name + ' * ' + i);
    return a;
  }
  /* 「없음」은 맨 위 — 요청 설비가 필수라(26.12.29 물류팀 요청) 설비가 없는 건은 이걸 고른다 */
  var EQUIP = ['없음', '자체설비(매대)', '자체설비(냉장고)'].concat(eqRange('스탠드매대900', 5), eqRange('스탠드매대500', 5), eqRange('테이블매대(원목)', 10), eqRange('냉장고(대형)', 5), eqRange('냉장고(소형)', 5), eqRange('냉동고(스탠드)', 5), eqRange('냉동고(소형)', 5), eqRange('종이트레이(6구)', 16), ['스마트냉장고', '구형 키오스크', '신형 키오스크', '라면바 1구', '라면바 2구', '시리얼디스펜서', '전자레인지', '온장고']);
  /* 배송취소 사유 기본값 — 실제 배송일정삭제 요청 사유(2026-07~10)를 묶어 만든 초안. 관리자가 [배송취소 통계 › 사유 관리]에서 바꾼다.
     g = 귀책(고객사/위펀/기타). 사유명에 가운뎃점(·)은 쓰지 않는다(요청내용 구분자). */
  var DC_REASONS0 = [
    { g: '고객사', r: '고객사 휴무/연휴' },
    { g: '고객사', r: '재고 과다/소진 부진' },
    { g: '고객사', r: '행사/이전/공사' },
    { g: '고객사', r: '수령 불가(출입/담당자 부재)' },
    { g: '고객사', r: '해지/종료 예정' },
    { g: '고객사', r: '고객사 요청(기타)' },
    { g: '위펀', r: '결품/상품 준비 불가' },
    { g: '위펀', r: '배송 캐파/차량 사정' },
    { g: '위펀', r: '일정 등록 착오' },
    { g: '기타', r: '공휴일 대체배송 조정' },
    { g: '기타', r: '기상/재난' },
    { g: '기타', r: '기타(직접 입력)' }
  ];
  var ACTIONS = {
    '배송주기변경': {
      auto: 'cycle',
      d1: true,          /* 반영 희망일 — 승인(=오피스 반영)을 그날 하도록 안내한다 */
      fields: [{
        k: '변경주기',
        label: '변경 배송주기',
        type: 'select',
        opts: CYCLES,
        req: true
      }, {
        k: '변경요일',
        label: '변경 배송요일(매주 계열)',
        type: 'days'
      }, {
        k: '사유',
        label: '변경 사유',
        type: 'text'
      }]
    },
    '배송일정생성': {
      auto: 'create',
      fields: [{
        k: '배송일',
        label: '배송일(여러 날짜 추가 가능)',
        type: 'dates',
        req: true
      }, {
        k: '비고',
        label: '비고',
        type: 'text'
      }]
    },
    '배송일정변경': {
      auto: 'move',
      fields: [{
        k: '기존배송일',
        label: '기존 배송일',
        type: 'date',
        req: true
      }, {
        k: '변경배송일',
        label: '변경할 날짜',
        type: 'date',
        req: true
      }, {
        k: '사유',
        label: '사유',
        type: 'text'
      }]
    },
    '배송일정삭제': {
      auto: 'delete',
      fields: [{
        k: '삭제일',
        label: '삭제할 배송일(여러 날짜 추가 가능)',
        type: 'dates',
        req: true
      }, {
        k: '사유',
        label: '사유',
        type: 'text'
      }]
    },
    '배송취소': {
      dc: true,          /* 사유 통계용 — 승인 시 발주 전 날짜만 오피스 일정 삭제, 나머지는 기록 (dcApply) */
      fields: [{
        k: '취소배송일',
        label: '취소할 배송일(여러 날짜 추가 가능)',
        type: 'dates',
        req: true
      }, {
        k: '취소사유',
        label: '취소 사유',
        type: 'select',
        opts: DC_REASONS0.map(function(x) { return x.r; }),
        req: true
      }, {
        k: '상세사유',
        label: '상세 사유',
        sub: '사유가 기타면 필수 · 고객사 표현 그대로 짧게',
        type: 'text'
      }]
    },
    '배송메모': {
      memo: true,
      fields: [{
        k: '메모내용',
        label: '배송메모 (기타 주차 및 출입 관련 메모)',
        type: 'textarea'
      }]
    },
    '신규코드발급': {
      fields: [{
        k: '서비스구분',
        label: '서비스 구분',
        type: 'select',
        opts: ['스낵24', '조식24'],
        req: true
      }, {
        k: '월예산',
        label: '월 예산 (오피스 자동)',
        type: 'text',
        ro: true
      }, {
        k: '담당자성함',
        label: '담당자 성함',
        type: 'text',
        req: true
      }, {
        k: '담당자연락처',
        label: '담당자 연락처',
        type: 'text',
        req: true
      }, {
        k: '요청주기',
        label: '요청 배송주기(정기)',
        type: 'select',
        opts: CYCLES,
        req: true
      }, {
        k: '정기배송요일',
        label: '정기 배송요일(매주 계열)',
        sub: '고객 요청 요일이 있을 때만 선택 · 비우면 물류팀이 캐파에 따라 금→목→화 순으로 배정',
        type: 'days'
      }, {
        k: '첫배송희망일',
        label: '첫 배송희망일',
        sub: '고객 요청일이 있을 때만 입력 · 비우면 물류팀이 배정',
        type: 'date',
        min3: true,
        reqAdmin: true
      }, {
        k: '배송형태',
        label: '배송형태',
        type: 'select',
        opts: ['스낵택배', '방문진열', '보냉가방 적재'],
        req: true
      }, {
        k: '요청설비',
        label: '요청 설비 (복수 선택)',
        sub: '설비가 없으면 「없음」을 선택',
        type: 'multi',
        opts: EQUIP,
        req: true,
        missMsg: '요청 설비: 설비가 없는 건이면 「없음」을 선택해 주세요. (목록 맨 위에 있습니다)'
      }, {
        k: '설치일',
        label: '설치 희망일 (자산 · 전체 날짜 선택 가능)',
        type: 'date',
        req: true,
        reqIf: '요청설비'
      }, {
        k: '배송특이사항',
        label: '배송 특이사항 및 요청사항',
        type: 'textarea',
        req: true
      }]
    },
    '수기피킹': {
      picking: true
    },
    '주소변경': {
      passthru: true,
      d1: true,
      fields: [{
        k: '변경주소',
        label: '변경 주소 (신주소)',
        type: 'addr',
        req: true
      }, {
        k: '변경상세주소',
        label: '상세주소 (동/호 등)',
        type: 'text'
      }, {
        k: '사유',
        label: '변경 사유',
        type: 'text'
      }]
    },
    '거래처명변경': {
      passthru: true,
      d1: true,
      fields: [{
        k: '변경거래처명',
        label: '변경 거래처명 (신규 상호)',
        type: 'text',
        req: true
      }, {
        k: '사유',
        label: '변경 사유',
        type: 'text'
      }]
    },
    '담당자변경': {
      passthru: true,
      d1: true,
      svc: true,
      fields: [{
        k: '담당자성함',
        label: '담당자 성함',
        type: 'text',
        req: true
      }, {
        k: '담당자연락처',
        label: '담당자 연락처',
        type: 'text',
        req: true
      }, {
        k: '사유',
        label: '변경 사유',
        type: 'text'
      }]
    },
    '배송시간문의': {
      dtime: true,
      fields: [{
        k: '문의내용',
        label: '문의 내용',
        type: 'textarea'
      }]
    },
    '코스변경': {
      passthru: true,
      d1: true,
      fields: [{
        k: '변경코스',
        label: '변경 코스 (우린배송담당)',
        type: 'text',
        req: true
      }, {
        /* 스낵택배로 바꾸면 자회사가 시너지에 택배 수령인 연락처를 넣어야 한다 — 빈칸으로 오면 되물어야 해서 필수로 받는다 (26.12.22) */
        k: '담당자연락처',
        label: '택배 수령인 연락처',
        sub: '변경 코스가 스낵택배(택배)일 때 필수',
        type: 'text',
        reqFn: function(vals, br) { return parcelTurn(vals['변경코스'], br && br.course); },
        telFn: function(vals, br) { return parcelTurn(vals['변경코스'], br && br.course); }
      }, {
        k: '사유',
        label: '변경 사유',
        type: 'text'
      }]
    },
    '피킹방법변경': {
      passthru: true,
      d1: true,
      fields: [{
        k: '피킹방식',
        label: '피킹방식',
        type: 'select',
        opts: ['보냉백', '빵박스'],
        req: true
      }, {
        k: '사유',
        label: '변경 사유',
        type: 'text'
      }]
    }
  };
  /* 코드전달(자회사 일괄입력)로 나가는 작업엔 '반영 희망일'을 공통으로 붙인다.
     기본값은 지금까지와 같은 평일 D+1 이라 아무것도 안 고르면 동작이 안 바뀐다. */
  Object.keys(ACTIONS).forEach(function(_ak) {
    var _sp = ACTIONS[_ak];
    if (_sp && _sp.d1 && _sp.fields) {
      /* 코드전달 건은 전날 엑셀로 나가야 해서 빨라야 D+1.
         배송주기변경처럼 오피스에 직접 반영하는 건은 오늘도 가능하다. */
      var _d0 = !_sp.passthru;
      _sp.fields.push({ k: '반영예정일', label: '반영 희망일', sub: '이 날짜부터 적용 · 영업일만', type: 'date', dmin: true, d0: _d0, req: true });
    }
  });

  function actionKeys() {
    var ks = Object.keys(ACTIONS);
    ks.sort(function(a, b) {
      if (a === '신규코드발급') return -1;
      if (b === '신규코드발급') return 1;
      if (a === '배송시간문의') return 1;      /* 조회성 문의라 맨 끝 */
      if (b === '배송시간문의') return -1;
      if (a === '피킹방법변경') return 1;      /* 코스변경 바로 아래 */
      if (b === '피킹방법변경') return -1;
      if (a === '코스변경') return 1;
      if (b === '코스변경') return -1;
      return 0;
    });
    return ks;
  } /* ---------- 공유 큐 API ---------- */
  function apiUrl() {
    var b = (API_URL.indexOf('PASTE') === -1) ? API_URL : '';
    /* 구 앱스크립트 주소로 수동 설정해둔 경우 자동 해제 → 새 기본(워커)으로 전환 */
    var ov = localStorage.getItem('__wpApi') || '';
    /* 옛 주소를 손으로 박아둔 사람은 워커 주소가 바뀌면 패널이 죽는다 → 자동 해제 */
    if (ov && (ov.indexOf('script.google.com') > -1 ||
               (API_CANDIDATES.indexOf(ov.replace(/\/*$/, '/')) === -1 && /workers\.dev/.test(ov)))) {
      try { localStorage.removeItem('__wpApi'); } catch (e) {}
      ov = '';
    }
    return ov || b;
  }

  function api(params, _retry) {
    var u = apiUrl();
    if (!u) return Promise.reject(new Error('연결설정(웹앱 URL)이 필요합니다. 상단 ⚙️ 연결설정에서 등록하세요.'));
    var qs = Object.keys(params).map(function(k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    var READS = { list: 1, ping: 1, one: 1, comment_list: 1, board_list: 1, aij_list: 1, aij_add: 1 };   /* 순수 읽기 (aij_add 는 요청 목록을 안 바꾸므로 캐시 무효화 제외) */
    var RETRY_OK = { list: 1, ping: 1, one: 1, comment_list: 1, board_list: 1, sent: 1, aij_list: 1, aij_add: 1 };  /* sent·aij_add=멱등이라 재시도 안전 */
    return fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: qs }).then(function(r) {
      return r.text();
    }).then(function(t) {
      var j = null;
      /* 구글이 JSON 대신 HTML(로그인/일시장애 페이지)을 뱉는 일이 있다. 이때 서버 실행은 이미
         끝났을 수 있으므로 '실패'로 단정하면 안 된다 → badResponse 로 표시만 하고 호출부가 확인. */
      try { j = JSON.parse(t); } catch (pe) { throw new Error('서버 응답이 JSON이 아닙니다(구글 일시장애)'); }
      if (!j || j.ok === false) { var ae = new Error((j && j.error) || '응답 오류'); ae.appError = true; throw ae; }
      if (!READS[params.e]) { cacheBust(params.id || params.ids || ''); }   /* 쓰기 성공 → 캐시를 헌 것으로 표시 + 해당 행 제거 */
      return j;
    }).catch(function(e) {
      if (!_retry && RETRY_OK[params.e]) {
        return new Promise(function(rs) { setTimeout(rs, 600); }).then(function() { return api(params, true); });
      }
      if (e && !e.appError) { try { e.badResponse = true; } catch (_be) {} }  /* 전송·응답 단계 실패 = 서버엔 반영됐을 수 있음 */
      throw e;
    });
  }

  function submitReq(o) {
    return api({
      e: 'submit',
      data: JSON.stringify(o)
    });
  }

  function listReq(f) {
    f = f || {};
    f.e = 'list';
    return api(f).then(function(j) {
      var items = j.items || [];
      items.forEach(function(it) { var e = it && EDITED[it.id]; if (e) { if (it.status !== '대기' || e.detail === it.detail) { delete EDITED[it.id]; } else { editedApply(it); } } });
      return items;
    });
  }

  /* 목록 캐시: 있으면 즉시 그려주고(=대기 화면 없음) 뒤에서 새로 받아 교체한다.
     쓰기가 성공하면 api()가 cacheBust()로 통째로 버리므로 옛 목록이 남지 않는다.
     LOADSEQ: 늦게 도착한 응답이 최신 화면을 덮어쓰는 것 방지. */
  var LCACHE = {}, LOADSEQ = 0;
  /* 쓰기 후 캐시를 통째로 버리면 승인할 때마다 다음 화면 전환에서 '불러오는 중…'이 떴다.
     → 버리지 않고 '헌 것' 표시만 한다. 헌 캐시라도 일단 그려서 대기 화면을 없애고 뒤에서 새로 받아 교체한다.
     처리된 건의 id 를 알면 캐시에서 그 행을 미리 빼서, 새로고침 전 잠깐의 낡은 표시도 줄인다. */
  function cacheBust(ids) {
    var rm = String(ids || '').split(',').map(function(x) { return x.trim(); }).filter(Boolean);
    for (var k in LCACHE) {
      LCACHE[k].stale = true;
      var arr = LCACHE[k].items;
      if (rm.length && arr) {
        for (var i = arr.length - 1; i >= 0; i--) {
          if (rm.indexOf(String(arr[i].id)) > -1) { arr.splice(i, 1); }
        }
      }
    }
    _pendCache = { n: 0, t: 0 };
  }
  function listReqSWR(elId, f, cb) {
    var my = ++LOADSEQ;
    var key = elId + '|' + JSON.stringify(f);
    var el = document.getElementById(elId);
    var c = LCACHE[key];
    var shown = false;
    if (c) {
      /* 헌 캐시라도 일단 그린다 — '불러오는 중…'은 캐시가 아예 없을 때(첫 진입)만 */
      try { cb(c.items); shown = true; } catch (e) {}
    } else if (el) {
      el.innerHTML = '<div style="color:#94a3b8;padding:10px">불러오는 중…</div>';
    }
    return listReq(f).then(function(items) {
      LCACHE[key] = { items: items, t: Date.now() };
      if (my === LOADSEQ) { cb(items); }
      return items;
    }, function(err) {
      if (shown) { return; }          /* 캐시로 이미 보여줬으면 조용히 넘어간다 */
      if (el && el.innerHTML.indexOf('불러오는 중') > -1) {
        el.innerHTML = '<div style="color:#b00;padding:10px">불러오기 실패: ' + esc((err && err.message) || err) + '<br><span style="color:#94a3b8;font-size:12px">[조회]를 다시 눌러주세요.</span></div>';
      }
      throw err;                      /* 삼키지 않는다 — '불러오는 중…'에서 멈추는 것 방지 */
    });
  }

  /* 동시 실행 개수 제한 — 한꺼번에 다 던지면 브라우저 연결 한도에 걸려 오히려 느려진다 */
  function mapLimit(arr, limit, fn, onProgress) {
    var res = new Array(arr.length), nx = 0, done = 0, active = 0;
    return new Promise(function(resolve, reject) {
      if (!arr.length) { resolve(res); return; }
      function pump() {
        while (active < limit && nx < arr.length) {
          active++;
          (function(idx) {
            Promise.resolve().then(function() { return fn(arr[idx], idx); }).then(function(v) {
              res[idx] = v; active--; done++;
              if (onProgress) { try { onProgress(done, arr.length); } catch (_p) {} }
              if (done === arr.length) { resolve(res); } else { pump(); }
            }, reject);
          })(nx++);
        }
      }
      pump();
    });
  }

  /* 쓰기 응답이 깨졌을 때(badResponse) 실제 반영 여부를 '읽기'로만 확인한다.
     ★ 쓰기 재시도는 절대 하지 않는다 — 중복 등록/중복 슬랙 위험. */
  function reqStatus(id) {
    return api({ e: 'one', id: id }).then(function(j) { return j && j.found ? j : null; });
  }
  function afterWriteFail(e, id, okMsg, failLabel, onOk, onFail) {
    var base = failLabel + ': ' + ((e && e.message) || e);
    if (!(e && e.badResponse && id)) { onFail(base); return; }
    reqStatus(id).then(function(r) {
      if (r && r.status && r.status !== '대기') { onOk(okMsg); }
      else { onFail(base + '\n\n서버 확인 결과 아직 반영 안 됐습니다. 다시 시도하세요.'); }
    }).catch(function() {
      onFail(base + '\n\n반영 여부를 확인하지 못했습니다. 목록을 새로고침해 상태를 먼저 확인하세요.\n(이미 완료로 바뀌어 있으면 다시 승인하지 마세요 — 중복 알림이 갑니다)');
    });
  }
  /* 일괄 반영 기록: 요약 1건 올리고 ts 받아 → 상세를 그 스레드에만 이어붙인다.
     실패해도 반영 자체는 이미 끝난 상태라 사용자 흐름은 막지 않는다. */
  function bulkLogStart(o) { o.e = 'bulklog'; return api(o).then(function(j) { return (j && j.ts) || ''; }); }
  function bulkLogReply(threadTs, body) { return api({ e: 'bulklog', threadTs: threadTs, body: body }); }
  /* 일괄입력 실행 이력 — 슬랙에 올리지 않고 D1에만 저장, 관리자 화면 '실행 이력'에서 조회 */
  function execLogAdd(o) { o.e = 'exec_log_add'; return api(o); }
  function execLogList(o) { o = o || {}; o.e = 'exec_log_list'; return api(o); }

  function setNotice(id, val) {
    return api({ e: 'meta', id: id, custNotice: val });
  }
  function ncXlsx(items) {
    return ensureExcel().then(function() {   /* 이 경로는 ExcelJS만 쓴다 — SheetJS(≈900KB) 받을 이유 없음 */
      var head = ['요청일시', '고객사 안내', '구분', '월예산', '거래처명', '주소', '담당자성함', '담당자연락처', '요청주기', '정기배송요일', '첫배송희망일', '배송형태', '배송특이사항', '요청설비', '설치일', '점포코드(상온)', '점포코드(저온)', '상태', '처리자', '처리메모', '처리일시'];
      function g(it, k) { return detailGet(it.detail, k) || ''; }
      var rows = [head].concat(items.map(function(it) {
        return [String(it.ts || '').slice(0, 10), String(it.custNotice || ''), g(it, '서비스구분'), g(it, '월예산'), String(it.branchName || ''), g(it, '주소'), g(it, '담당자성함'), String(g(it, '담당자연락처')), g(it, '요청주기'), g(it, '정기배송요일'), g(it, '첫배송희망일'), g(it, '배송형태'), g(it, '배송특이사항'), g(it, '요청설비'), g(it, '설치일'), String(it.hot || ''), String(it.cold || ''), String(it.status || ''), String(it.admin || ''), String(it.adminNote || ''), String(it.decidedTs || '')];
      }));
      var cols = head.map(function(h, ci) {
        var w = h.length * 2;
        rows.forEach(function(r) { var v = String(r[ci] == null ? '' : r[ci]); var len = 0; for (var x = 0; x < v.length; x++) { len += v.charCodeAt(x) > 127 ? 2 : 1; } if (len > w) w = len; });
        return { wch: Math.min(60, w + 2) };
      });
      return xlsxDownload(rows, cols, '신규코드', '신규코드_' + NC_DR.from + '~' + NC_DR.to + '.xlsx').then(function() {
        toast('✓ 신규코드 엑셀 ' + items.length + '건', '#0a7d47');
      });
    }).catch(function(e) { alert('엑셀 생성 실패: ' + (e && e.message || e)); });
  }
  /* 승인 직전에 고친 요청내용은 서버가 승인 처리하면서 옛 값으로 되돌리는 경합이 있다(KV 지연) → 승인 뒤 한 번 더 써서 되살린다 */
  function reassertEdited(id) {
    var e = (typeof EDITED !== 'undefined') && EDITED[id];
    if (!e) return Promise.resolve();
    return new Promise(function(rs) { setTimeout(rs, 1500); }).then(function() { return api({ e: 'editdetail', id: id, detail: e.detail, admin: REQ.name || '' }); }).catch(function() {});
  }
  function decideReq(id, status, note, threadTs, extra) {
    var prm = {
      e: 'decide',
      id: id,
      status: status,
      note: note || '',
      admin: REQ.name,
      threadTs: threadTs || ''
    };
    if (extra) { Object.keys(extra).forEach(function(k) { prm[k] = extra[k]; }); }
    return api(prm).then(function(j) {
      /* AI 대조 기록 — 승인·반려가 실제로 반영된 때만. 예약 승인으로 이미 기록된 건은 서버가 한 번만 받는다 */
      if (!(j && j.already) && (status === '완료' || status === '반려')) { aijRecord(id, status === '완료' ? '승인' : '반려', { note: note || '' }); }
      return reassertEdited(id).then(function() { return j; });
    });
  }

  function decideStage(id, stage, note, threadTs) {
    return api({
      e: 'decide',
      id: id,
      stage: stage,
      note: note || '',
      admin: REQ.name,
      threadTs: threadTs || ''
    }).then(function(j) {
      if (!(j && j.already)) { aijRecord(id, '승인', { note: note || '' }); }   /* 신규코드발급 물류승인 — AI 대조 기록 */
      return reassertEdited(id).then(function() { return j; });
    });
  } /* ---------- 스타일 ---------- */
  var st = document.createElement('style');
  st.id = '__wpStyle';
  st.textContent = '#__wp *{box-sizing:border-box;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif}#__wp{position:fixed;inset:0;background:rgba(4,12,20,.62);z-index:2147483647;overflow:auto;padding:24px 16px}.wp-card{width:min(1480px,98vw);margin:0 auto;background:#F8FAFC;border-radius:10px;box-shadow:0 24px 70px rgba(2,8,20,.45);overflow:hidden;border:1px solid #0B1220}.wp-head{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;background:#0B1220;color:#F1F5F9;border-bottom:2px solid #38BDF8}.wp-head h2{margin:0;font-size:18px;font-weight:800;letter-spacing:-.02em;display:flex;align-items:center;gap:8px}.wp-logo{display:inline-flex;align-items:center;justify-content:center;background:#fff;border:1px solid #E2E8F0;border-radius:7px;padding:5px 9px}.wp-who{font-size:12.5px;color:#94A3B8;margin-top:3px}.wp-hbtn{height:34px;display:inline-flex;align-items:center;background:#1E293B;color:#CBD5E1;border:1px solid #334155;border-radius:5px;padding:0 12px;cursor:pointer;font-size:13.5px;margin-left:6px}.wp-hbtn:hover{background:#334155;color:#fff}.wp-hbtn.on{background:#38BDF8;color:#04121F;font-weight:800;border-color:#38BDF8}.wp-ico{width:34px;padding:0;justify-content:center;font-weight:700}#__wp.wp-max{padding:0;overflow:hidden}#__wp.wp-max .wp-card{width:100vw;max-width:100vw;height:100vh;border-radius:0;margin:0;box-shadow:none;border:none;overflow:hidden;display:flex;flex-direction:column}#__wp.wp-max .wp-head{flex:none}#__wp.wp-max .wp-body{padding:14px 30px;flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column}#__wp.wp-max #__wpTabs{flex:none}#__wp.wp-max #__wpView{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column}#__wp.wp-max #__wpView .wp-scroll{flex:1;min-height:0;max-height:none;border:1px solid #E2E8F0}.wp-launch{position:fixed;right:22px;bottom:22px;min-width:96px;padding:10px 12px 8px;border-radius:14px;background:#fff;color:#0B1220;border:2px solid #0B1220;cursor:grab;box-shadow:0 10px 26px rgba(2,8,20,.35);z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;user-select:none}.wp-launch:active{cursor:grabbing}.wp-badge{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;background:#EF4444;color:#fff;font-size:12px;font-weight:700;line-height:20px;text-align:center;border-radius:10px;border:2px solid #0B1220}.wp-launch:hover{transform:scale(1.06)}.wp-body{padding:16px 20px}.wp-tabs{display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap}.wp-tab{height:38px;display:inline-flex;align-items:center;padding:0 12px;cursor:pointer;border:1px solid #E2E8F0;border-radius:5px;background:#fff;color:#475569;font-weight:700;font-size:14.5px}.wp-tab:hover{background:#F1F5F9}.wp-tab.on{background:#0B1220;color:#fff;border-color:#0B1220}.wp-inp{height:37px;padding:0 11px;border:1px solid #CBD5E1;border-radius:6px;font-size:14.5px;outline:none;background:#fff;color:#17222E}.wp-inp:focus{border-color:#38BDF8;box-shadow:0 0 0 3px rgba(56,189,248,.25)}select.wp-inp{height:37px;cursor:pointer;padding-right:28px}textarea.wp-inp{height:auto;min-height:96px;padding:8px 10px;line-height:1.5}input.wp-inp[type=date]{cursor:pointer;min-width:160px;height:37px;font-size:14.5px;font-weight:500;padding:0 10px;color:#0F172A}input.wp-inp[type=date]::-webkit-calendar-picker-indicator{cursor:pointer;opacity:.6;width:17px;height:17px}.wp-btn{height:37px;display:inline-flex;align-items:center;cursor:pointer;border-radius:6px;font-weight:700;font-size:14px;padding:0 15px;border:1px solid transparent}.wp-btn.pri{background:#0B1220;color:#fff}.wp-btn.pri:hover{background:#1E293B}.wp-btn.ok{background:#16A34A;color:#fff}.wp-btn.ok:hover{background:#15803D}.wp-btn.dg{background:#EF4444;color:#fff}.wp-btn.dg:hover{background:#DC2626}.wp-btn.gh{background:#fff;color:#334155;border-color:#CBD5E1}.wp-btn.gh:hover{background:#F1F5F9}.wp-tbl{border-collapse:collapse;width:100%;font-size:14px}.wp-tbl th{position:sticky;top:0;z-index:2;background:#0F172A;color:#CBD5E1;text-align:left;padding:9px 10px;border-bottom:1px solid #0B1220;font-weight:700;font-size:12.5px}.wp-tbl.wp-cmp th{padding:6px 10px}.wp-tbl.wp-cmp td{padding:4px 10px;vertical-align:middle;white-space:nowrap}.wp-tbl td{padding:9px 10px;border-bottom:1px solid #E2E8F0;color:#1E293B;vertical-align:top;background:#fff}.wp-tbl tbody tr:hover td{background:#F1F5F9}.wp-act{height:29px;display:inline-flex;align-items:center;cursor:pointer;border:1px solid #0B1220;color:#0B1220;background:#fff;border-radius:6px;font-size:12.5px;padding:0 10px;margin:2px;font-weight:600}.wp-act:hover{background:#0B1220;color:#fff}.wp-dd{position:relative;display:inline-block}.wp-ddbtn{height:37px;display:inline-flex;align-items:center;cursor:pointer;border:1px solid #0B1220;color:#0B1220;background:#fff;border-radius:6px;font-size:13.5px;padding:0 12px;font-weight:700}.wp-ddbtn:hover{background:#0B1220;color:#fff}.wp-ddmenu{display:none;position:absolute;right:0;top:100%;margin-top:4px;background:#fff;border:1px solid #E2E8F0;border-radius:8px;box-shadow:0 14px 34px rgba(2,8,20,.18);z-index:20;min-width:160px;overflow:hidden}.wp-dd.on .wp-ddmenu{display:block}.wp-ddi{display:block;width:100%;text-align:left;cursor:pointer;border:none;background:none;padding:10px 15px;font-size:14px;color:#1E293B}.wp-ddi:hover{background:#F1F5F9;color:#0B1220;font-weight:600}.wp-scroll{max-height:64vh;overflow:auto;border:1px solid #E2E8F0;border-radius:8px}.wp-form{border:1px solid #E2E8F0;border-radius:8px;padding:18px;margin-top:12px;background:#fff}.wp-meta{background:#F1F5F9;border:1px solid #E2E8F0;border-radius:8px;padding:12px 14px;margin:10px 0;font-size:13px;line-height:1.8;color:#334155}.wp-fld{display:flex;align-items:center;gap:10px;margin:11px 0}.wp-fld>span{width:200px;color:#475569;font-size:14px;flex:none;font-weight:600}.wp-fld .wp-inp,.wp-fld select{flex:1;min-width:0;height:41px}.wp-pill{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:5px;font-size:12px;font-weight:800;font-family:ui-monospace,Menlo,monospace}.wp-day{height:36px;cursor:pointer;border:1px solid #CBD5E1;background:#fff;border-radius:6px;padding:0 12px;margin:2px;font-size:13.5px}.wp-day.on{background:#0B1220;color:#fff;border-color:#0B1220}.wp-log{font-size:12.5px;max-height:52vh;overflow:auto;border:1px solid #E2E8F0;border-radius:8px;padding:6px 12px;margin-top:8px}.wp-log>div{padding:4px 0;border-bottom:1px solid #F1F5F9}';
  (document.head || document.documentElement).appendChild(st);

  /* 화면·확인창 표시용으로만 날짜 뒤에 요일을 붙인다.
     시트에 저장되는 요청내용은 그대로 둔다 — runActionCore 의 detailGet 이 '2026-08-13' 원형을 그대로 써야 한다. */
  var DOWK = ['일', '월', '화', '수', '목', '금', '토'];
  function addDow(s) {
    return String(s == null ? '' : s).replace(/(\d{4})-(\d{2})-(\d{2})/g, function(m, y, mo, d) {
      var dt = new Date(+y, +mo - 1, +d);
      if (isNaN(dt.getTime()) || dt.getMonth() !== +mo - 1) return m;
      return m + '(' + DOWK[dt.getDay()] + ')';
    });
  }

  function pill(status) {
    var m = {
      '대기': '#F59E0B',
      '완료': '#16A34A',
      '반려': '#EF4444',
      '예약': '#0EA5E9',
      '수정요청': '#A855F7'
    };
    var c = m[status] || '#64748B';
    return '<span class="wp-pill" style="background:' + c + '1f;color:' + c + ';border:1px solid ' + c + '55">' + esc(status) + '</span>';
  } /* ---------- 패널 ---------- */
  var LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 197 37" width="116" height="22" style="display:block"><path d="M14.7 34.8C12.2 32.3 1.3 13.4 1.0 11.0C0.3 6.1 3.5 2.0 8.0 2.0C11.4 2.0 13.2 3.5 16.8 9.4L19.8 14.3L21.4 11.3C25.5 3.2 30.1 0.4 35.0 3.0C37.7 4.4 50.0 26.4 50.0 29.8C50.0 35.3 43.0 38.9 38.6 35.7C37.7 35.0 35.6 32.3 34.1 29.6L31.2 24.8L28.5 29.4C24.0 37.2 19.0 39.1 14.7 34.8ZM116.6 35.0C110.3 33.0 107.1 26.7 109.3 20.3C110.9 15.4 114.8 12.7 120.1 12.8C125.7 12.9 129.2 16.2 129.4 21.6L129.5 25.5L122.2 25.8C118.3 26.0 115.0 26.5 115.0 27.0C115.0 29.3 120.1 31.3 124.4 30.7C128.2 30.2 128.9 30.3 129.3 32.0C129.6 33.2 129.2 34.1 128.1 34.4C124.2 35.6 119.3 35.8 116.6 35.0ZM158.4 35.3C157.2 35.1 155.2 33.8 154.0 32.5C152.0 30.4 151.7 28.9 151.6 21.8L151.5 13.5L154.5 13.5L157.5 13.5L158.0 21.5C158.5 29.1 158.6 29.5 160.9 29.8C164.6 30.4 166.0 27.6 166.0 19.8L166.0 13.0L169.1 13.0L172.3 13.0L171.8 21.2C171.6 25.9 170.7 30.5 169.9 31.8C168.7 33.6 162.9 36.3 161.0 35.9C160.7 35.8 159.5 35.5 158.4 35.3ZM77.8 23.9L74.1 12.9L77.3 13.2C80.4 13.5 80.6 13.8 82.5 21.0L84.4 28.5L86.8 20.8C88.8 13.9 89.4 13.0 91.5 13.0C93.6 13.0 94.2 13.9 96.1 19.9C98.5 27.2 99.3 27.9 100.4 23.3C102.9 13.0 102.9 13.0 106.1 13.0C108.2 13.0 109.1 13.4 108.8 14.2C108.5 14.9 106.8 19.9 105.1 25.2C102.0 34.4 101.7 35.0 99.1 35.0C96.6 35.0 96.2 34.4 94.1 28.0C92.9 24.1 91.7 21.0 91.5 21.0C91.2 21.0 90.1 24.1 88.9 28.0C87.0 34.4 86.6 35.0 84.1 35.0C81.6 35.0 81.2 34.4 77.8 23.9ZM136.0 26.5C136.0 18.7 135.8 18.0 134.0 18.0C132.5 18.0 132.0 17.3 132.0 15.5C132.0 13.7 132.5 13.0 133.9 13.0C135.4 13.0 136.0 12.0 136.5 8.8C137.4 3.7 140.9 -0.0 144.9 0.0C149.5 0.0 150.8 0.8 150.2 3.5C149.9 5.4 149.3 5.9 147.6 5.5C144.7 4.8 143.1 6.1 142.4 9.8C141.8 12.9 141.9 13.0 144.9 13.0C147.5 13.0 148.0 13.4 148.0 15.5C148.0 17.6 147.5 18.0 145.0 18.0L142.0 18.0L142.0 26.5L142.0 35.0L139.0 35.0L136.0 35.0L136.0 26.5ZM176.0 24.0L176.0 13.0L179.0 13.0C181.1 13.0 182.0 13.5 182.0 14.7C182.0 16.1 182.2 16.1 184.0 14.5C186.8 12.0 191.6 12.2 194.3 14.9C196.2 16.7 196.6 18.4 196.8 26.0L197.2 35.0L194.1 35.0L191.0 35.0L191.0 27.7C191.0 19.9 190.1 18.0 186.3 18.0C183.3 18.0 182.0 21.3 182.0 29.1C182.0 35.0 182.0 35.0 179.0 35.0L176.0 35.0L176.0 24.0ZM124.0 20.6C124.0 16.6 117.7 16.0 115.2 19.8C113.8 22.0 113.8 22.0 118.9 22.0C122.6 22.0 124.0 21.6 124.0 20.6Z" fill="#17181A"/><circle cx="53.5" cy="8.5" r="7.5" fill="#FFE100"/></svg>';
  var ov = document.createElement('div');
  ov.id = '__wp';
  ov.innerHTML = '<div class="wp-card">' + '<div class="wp-head"><div style="display:flex;align-items:center;gap:11px"><span class="wp-logo">' + LOGO + '</span><div><h2>물류 · 배송관리 <span style="font-size:10.5px;font-weight:600;color:#38BDF8">· 최대화(전체화면) 단독 사용 권장</span></h2><div class="wp-who" id="__wpWho">요청자 확인 중…</div></div></div>' + '<div style="text-align:right"><div><button class="wp-hbtn" id="__wpMreq">요청자용</button><button class="wp-hbtn" id="__wpMadm">관리자용</button><button class="wp-hbtn" id="__wpMcur" style="display:none">큐레이션</button>' + '<button class="wp-hbtn" id="__wpCfg">⚙️ 연결설정</button>' + '<button class="wp-hbtn wp-ico" id="__wpMin" title="최소화">—</button>' + '<button class="wp-hbtn wp-ico" id="__wpMax" title="최대화">▢</button>' + '<button class="wp-hbtn wp-ico" id="__wpX" title="닫기">✕</button></div>' + '</div></div>' + '<div class="wp-body"><div class="wp-tabs" id="__wpTabs"></div><div id="__wpView"></div></div></div>';
  /* 배경(바깥) 클릭으로는 닫히지 않음 — 실수로 꺼짐 방지 */ /* 날짜칸 아무 곳이나 클릭/포커스하면 달력 바로 열림 */
  function popDate(e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-wdcal') === '1') {
      openWorkdayCal(t);
      return;
    }
    if (t && t.tagName === 'INPUT' && t.type === 'date') {
      try {
        t.showPicker();
      } catch (_) {}
    }
  }
  ov.addEventListener('click', popDate);
  ov.addEventListener('focusin', popDate); /* Esc: 열린 메뉴/폼 닫기 */
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape' || !document.getElementById('__wp')) return;
    if (document.getElementById('__wpActMenu')) {
      closeActMenu();
      return;
    }
    var f = document.getElementById('__wpForm');
    if (f && f.innerHTML) {
      f.innerHTML = '';
      var qr = document.getElementById('__wpQr');
      if (qr) qr.style.display = 'block';
    }
  });
  document.body.appendChild(ov);
  ov.classList.add('wp-max');
  var _mx0 = document.getElementById('__wpMax'); if (_mx0) { _mx0.textContent = '❐'; _mx0.title = '기본 크기'; }
  document.body.style.overflow = 'hidden';
  // 패널 내 입력창에서 Enter가 오피스 페이지 폼을 제출/새로고침해 패널이 사라지는 것 방지
  // (Enter 기본동작만 차단, 각 입력창의 개별 Enter 핸들러는 그대로 동작. textarea 줄바꿈은 허용)
  ov.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') {
      e.preventDefault();
    }
  }, true);
  var launcher = null;
  var __wpOrigTitle = document.title;
  document.title = '위펀 오피스 / 물류';

  function close() {
    stopPoll();
    document.body.style.overflow = '';
    document.title = __wpOrigTitle;
    ov.remove();
    if (st.parentNode) st.remove();
    if (launcher && launcher.parentNode) launcher.remove();
  }
  var badgePoll = null;

  function reopen() {
    if (wpUpdApply(false)) { return; }   /* 기다리던 새 버전이 있으면 새 버전으로 연다 */
    stopPoll();
    ov.style.display = '';
    ov.classList.add('wp-max');
    document.getElementById('__wpMax').textContent = '❐';
    document.getElementById('__wpMax').title = '기본 크기';
    document.body.style.overflow = 'hidden';
    resetPos();
    if (launcher) launcher.style.display = 'none';
    if (window.__wpPendingCode) { wpUpdMark(); }
  }

  /* ── 열린 탭 자동 최신화 (2026-10) ──
     최신본 확인을 페이지 열 때 한 번만 해서, 아침부터 띄워 둔 탭은 배포 뒤에도 하루 종일 옛 버전으로 돌았다
     (배송VOC 협력사 요청이 안 나간 원인). → 10분마다 최신 빌드를 확인해 두었다가(저장만)
     ① 최소화한 패널을 런처로 다시 열 때 새 버전으로 바꿔 열고 ② 패널이 열려 있으면 헤더에 [새 버전 받기]를 띄운다. */
  window.__wpRunBuild = PANEL_BUILD;
  function wpUpdApply(force) {
    var t = window.__wpPendingCode;
    var m = t && /PANEL_BUILD\s*=\s*'([0-9]{8}-[0-9]{4})'/.exec(t);
    if (!m || m[1] <= PANEL_BUILD) { return false; }
    var fm = document.getElementById('__wpForm');
    if (fm && fm.innerHTML && !force) { return false; }   /* 작성 중이면 건드리지 않는다 */
    window.__wpPendingCode = null;
    try { close(); } catch (_c) {}
    (0, eval)(t);
    return true;
  }
  function wpUpdMark() {
    if (document.getElementById('__wpUpdBtn')) { return; }
    var cfg = document.getElementById('__wpCfg');
    if (!cfg || !cfg.parentNode) { return; }
    var b = document.createElement('button');
    b.id = '__wpUpdBtn';
    b.className = 'wp-hbtn';
    b.textContent = '🔄 새 버전 받기';
    b.title = '패널 새 버전이 나왔어요 — 누르면 바로 바뀝니다';
    b.style.cssText = 'background:#38BDF8;color:#04121F;font-weight:800;border-color:#38BDF8';
    b.onclick = function() {
      var fm = document.getElementById('__wpForm');
      if (fm && fm.innerHTML && !confirm('작성 중인 내용이 있어요. 새 버전으로 바꾸면 사라집니다.\n바꿀까요?')) { return; }
      wpUpdApply(true);
    };
    cfg.parentNode.insertBefore(b, cfg);
  }
  function wpUpdTick() {
    if (window.__wpRunBuild !== PANEL_BUILD) { return; }
    var SRC = ['https://wefun-boot.kg-yim.workers.dev/panel.js?v=', 'https://raw.githubusercontent.com/kgyim-ship-it/wefun-panel/main/panel.js?v='];
    var i = 0;
    (function next() {
      if (i >= SRC.length) { return; }
      fetch(SRC[i++] + Date.now(), { cache: 'no-store' }).then(function(r) {
        if (!r.ok) { throw 0; }
        return r.text();
      }).then(function(t) {
        if (!t || t.charAt(0) === '<' || t.indexOf('wefunPanel') < 0) { throw 0; }
        var m = /PANEL_BUILD\s*=\s*'([0-9]{8}-[0-9]{4})'/.exec(t);
        if (!m || m[1] <= PANEL_BUILD) { return; }
        try { new Function(t); } catch (_s) { return; }   /* 문법 깨진 코드는 버린다 */
        try { localStorage.setItem('__wpPanelV2', t); } catch (_l) {}
        var first = !window.__wpPendingCode;
        window.__wpPendingCode = t;
        if (ov.style.display === 'none' || !ov.parentNode) { return; }   /* 최소화 상태 — 런처로 다시 열 때 바꾼다 */
        wpUpdMark();
        if (first) { toast('패널 새 버전이 나왔어요 — 위쪽 [🔄 새 버전 받기]를 눌러 주세요', '#0369A1'); }
      }).catch(next);
    })();
  }
  if (window.__wpUpdTimer) { clearInterval(window.__wpUpdTimer); }
  window.__wpUpdTimer = setInterval(wpUpdTick, 10 * 60000);

  /* 미전달(승인됐는데 코드전달 안 된 건) 개수 — 배지용. 서버 부담 줄이려 5분 캐시 */
  var _pendCache = { n: 0, t: 0 };
  function pendingCodeCount() {
    if (Date.now() - _pendCache.t < 600000) { return Promise.resolve(_pendCache.n); }
    return listReq({ pending: 'code' }).then(function(items) {
      _pendCache = { n: items.length, t: Date.now() };
      return items.length;
    }).catch(function() { return _pendCache.n; });
  }

  function updateBadge() {
    if (!launcher || launcher.style.display === 'none') return;
    /* 두 발을 동시에 던지면 서버(Apps Script)가 직렬화하며 서로 막는다 → 순차로 */
    var p = IS_ADMIN ? listReq({ status: '대기' }).then(function(items) {
      var n = items.length;
      return pendingCodeCount().then(function(m) { return n + m; });
    }) : listReq({
      email: REQ.email
    }).then(function(items) {
      var seen = localStorage.getItem('__wpSeen') || '';
      return items.filter(function(it) {
        return it.status !== '대기' && String(it.decidedTs || '') > seen;
      }).length;
    });
    p.then(function(n) {
      var b = launcher.querySelector('.wp-badge');
      if (n > 0) {
        if (!b) {
          b = document.createElement('span');
          b.className = 'wp-badge';
          launcher.appendChild(b);
        }
        b.textContent = n > 99 ? '99+' : n;
      } else if (b) {
        b.remove();
      }
    }).catch(function() {});
  }

  function startPoll() {
    stopPoll();
    updateBadge();
    badgePoll = setInterval(updateBadge, 180000);   /* 30초는 너무 잦다 — Apps Script 직렬 큐를 계속 점유해 다른 조회를 막았다 */
  }

  function stopPoll() {
    if (badgePoll) {
      clearInterval(badgePoll);
      badgePoll = null;
    }
  }

  function showLauncher() {
    if (!launcher) {
      launcher = document.createElement('div');
      launcher.className = 'wp-launch';
      launcher.title = '위펀 물류 · 배송관리 (드래그로 이동)';
      /* 26.12.10: 어두운 바탕에 검은 로고라 안 보였다(정민경m 최소화 후 못 찾음) → 흰 바탕 + '물류패널' 글자 */
      launcher.innerHTML = LOGO.replace('width="116" height="22"', 'width="74" height="14"') + '<span style="font-size:12px;font-weight:800;color:#0B1220;letter-spacing:-.2px;line-height:1">물류패널</span>';
      var moved = false,
        dr = null;
      launcher.addEventListener('mousedown', function(e) {
        dr = {
          x: e.clientX,
          y: e.clientY,
          l: launcher.getBoundingClientRect().left,
          t: launcher.getBoundingClientRect().top
        };
        moved = false;
        e.preventDefault();
      });
      document.addEventListener('mousemove', function(e) {
        if (!dr) return;
        var dx = e.clientX - dr.x,
          dy = e.clientY - dr.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        launcher.style.left = Math.max(6, Math.min(window.innerWidth - launcher.offsetWidth - 6, dr.l + dx)) + 'px';
        launcher.style.top = Math.max(6, Math.min(window.innerHeight - launcher.offsetHeight - 6, dr.t + dy)) + 'px';
        launcher.style.right = 'auto';
        launcher.style.bottom = 'auto';
      });
      document.addEventListener('mouseup', function() {
        dr = null;
      });
      launcher.addEventListener('click', function() {
        if (moved) {
          moved = false;
          return;
        }
        reopen();
      });
      document.body.appendChild(launcher);
    }
    launcher.style.display = 'flex';
    startPoll();
  }
  document.getElementById('__wpX').onclick = close;
  document.getElementById('__wpMin').onclick = function() {
    ov.style.display = 'none';
    document.body.style.overflow = '';
    showLauncher();
  };
  var CARD = ov.querySelector('.wp-card');

  function resetPos() {
    CARD.style.position = '';
    CARD.style.left = '';
    CARD.style.top = '';
    CARD.style.margin = '';
  }
  document.getElementById('__wpMax').onclick = function() {
    var on = ov.classList.toggle('wp-max');
    this.textContent = on ? '❐' : '▢';
    this.title = on ? '기본 크기' : '최대화';
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) resetPos();
  }; /* 헤더 드래그로 이동 */
  var HEAD = ov.querySelector('.wp-head');
  HEAD.style.cursor = 'move';
  var drag = null;
  function __wpPt(e) { return (e.touches && e.touches[0]) ? e.touches[0] : e; }
  function __wpDown(e) {
    var h = e.target && e.target.closest ? e.target.closest('.wp-head') : null;
    if (!h || h !== HEAD) return;
    if (e.target.closest('button')) return;
    if (ov.classList.contains('wp-max')) return;
    var p = __wpPt(e);
    var r = CARD.getBoundingClientRect();
    CARD.style.position = 'fixed';
    CARD.style.margin = '0';
    CARD.style.left = r.left + 'px';
    CARD.style.top = r.top + 'px';
    drag = {
      dx: p.clientX - r.left,
      dy: p.clientY - r.top
    };
    document.body.style.userSelect = 'none';
    e.preventDefault();
    e.stopPropagation();
  }
  function __wpMove(e) {
    if (!drag) return;
    var p = __wpPt(e);
    CARD.style.left = Math.max(0, Math.min(window.innerWidth - 80, p.clientX - drag.dx)) + 'px';
    CARD.style.top = Math.max(0, Math.min(window.innerHeight - 40, p.clientY - drag.dy)) + 'px';
    e.preventDefault();
    e.stopPropagation();
  }
  function __wpUp(e) {
    if (!drag) return;
    drag = null;
    document.body.style.userSelect = '';
    e.stopPropagation();
  }
  document.addEventListener('mousedown', __wpDown, true);
  document.addEventListener('mousemove', __wpMove, true);
  document.addEventListener('mouseup', __wpUp, true);
  document.addEventListener('touchstart', __wpDown, { capture: true, passive: false });
  document.addEventListener('touchmove', __wpMove, { capture: true, passive: false });
  document.addEventListener('touchend', __wpUp, true);
  document.getElementById('__wpCfg').onclick = function() {
    var cur = apiUrl();
    var u = prompt('공유 큐 웹앱 URL(.../exec)을 붙여넣으세요.', cur);
    if (u === null) return;
    localStorage.setItem('__wpApi', u.trim());
    alert(u.trim() ? '연결설정 저장됨' : 'URL 비움');
  };
  document.getElementById('__wpMreq').onclick = function() {
    setMode('requester');
  };
  document.getElementById('__wpMadm').onclick = function() {
    setMode('admin');
  };
  document.getElementById('__wpMcur').onclick = function() {
    setMode('curation');
  };
  var VIEW = document.getElementById('__wpView');

  function applyAccess() {
    var e = (REQ.email || '').toLowerCase();
    if (!e) { return; }  /* 프로필 로딩 전엔 모드 변경 금지 (요청자용으로 튀는 것 방지) */
    var byEmail = ADMINS.map(function(x) {
      return String(x).toLowerCase();
    }).indexOf(e) > -1;
    var byDept = String(REQ.dept || '').indexOf('물류') > -1; /* 부서에 '물류' 포함 시 자동 관리자 */
    IS_ADMIN = byEmail || byDept;
    document.getElementById('__wpMadm').style.display = IS_ADMIN ? '' : 'none';
    document.getElementById('__wpCfg').style.display = IS_ADMIN ? '' : 'none';
    if (!IS_ADMIN && MODE === 'admin') setMode('requester');
    IS_CUR = CURATION.indexOf(e) > -1;
    document.getElementById('__wpMcur').style.display = IS_CUR ? '' : 'none';
    if (!IS_CUR && MODE === 'curation') setMode('requester');
    /* 접속 기록 — 패널 열 때 1회만 D1에 남긴다 (누가 언제 열었는지, 관리자 '접속 이력'에서 조회).
       실패해도 무시 — 접속 로그 때문에 패널이 막히면 안 된다. */
    if (!window.__wpVisitSent) {
      window.__wpVisitSent = true;
      try { api({ e: 'visit_add', name: REQ.name || '', email: REQ.email || '', dept: REQ.dept || '' }).catch(function() {}); } catch (e) {}
    }
    if (IS_ADMIN) { try { scheduleAutoRun(); } catch (_sa) {} }
  }

  /* ── 예약 자동 반영 ──
     예약(반영 희망일이 남은 주기변경 · 배송메모)은 반영일 오전 10시에 자동으로 오피스에 반영한다.
     예약 배송메모는 그 사이 오피스 메모가 바뀌었으면: 추가만 한 예약은 지금 메모 끝에 붙이고, 기존 줄을 고치거나 지운 예약은 반영하지 않고 「예약보류」 표시만 남긴다(사람이 확인).
     서버는 오피스에 로그인할 수 없으니, 그 시각에 관리자 패널이 열려 있는 브라우저가 대신 돌린다.
     10시에 아무도 안 열려 있으면 그 뒤 처음 여는 패널이 돌린다. (월~금 매일 여는 업무라 사실상 10시) */
  var AUTO_HOUR = 10;
  function kstNowMin() { var d = kstDate(); return d.getHours() * 60 + d.getMinutes(); }
  function autoRunBooked(why) {
    if (!IS_ADMIN || window.__wpAutoBusy) { return Promise.resolve(); }
    window.__wpAutoBusy = true;
    return listReq({ status: '대기' }).then(function(items) {
      var t = todayStr();
      var nowMin = kstNowMin();
      function claimFresh(it) {                                   /* 10분 안에 찍힌 선점 표시만 '진행 중'으로 본다 */
        var m = /자동반영:\s*[^·]*?(\d{2}):(\d{2})\s*$/.exec(String(it.detail || ''));
        if (!m) { return false; }
        var at = (+m[1]) * 60 + (+m[2]);
        return nowMin >= at && nowMin - at < 10;
      }
      var due = (items || []).filter(function(it) {
        return !!BOOK_LEAD[it.action] && it.status === '대기' && bookedDate(it) && bookedDate(it) <= t && !claimFresh(it) && !memoHeld(it);
      });
      if (!due.length) { return; }
      toast('예약 ' + due.length + '건 자동 반영 시작 (' + why + ')', '#1f4e78');
      var ok = 0, fails = [], held = [];
      var ch = Promise.resolve();
      due.forEach(function(it) {
        ch = ch.then(function() {
          var stamp = '자동반영: ' + (REQ.name || '패널') + ' ' + fmtTs(now()).slice(-5);
          var base = String(it.detail || '').replace(/\s*·\s*자동반영:[^·]*$/, '');   /* 지난 시도 흔적 제거 */
          /* 선점 표시 → 1.5초 뒤 다시 읽어 내 표시가 남아 있을 때만 진행 (두 PC가 동시에 돌리는 것 방지) */
          return editDetail(it.id, base + ' · ' + stamp, REQ.name || '').then(function() {
            return new Promise(function(r) { setTimeout(r, 1500); });
          }).then(function() {
            return listReq({ status: '대기' });
          }).then(function(fresh) {
            var me = (fresh || []).filter(function(x) { return String(x.id) === String(it.id); })[0];
            if (!me || String(me.detail || '').indexOf(stamp) < 0) { return; }     /* 남이 먼저 잡았거나 이미 처리됨 */
            it.detail = me.detail;
            it._auto = true;
            return runActionCore(it).then(function(note) {
              return decideReq(it.id, '완료', (note || '') + ' · 예약 자동반영', it.slackTs);
            }).then(function() { ok++; });
          }).catch(function(e) {
            if (e && e.memoDrift) {   /* 예약 메모: 기존 줄을 고치는 예약인데 그 사이 메모가 바뀜 → 다시 시도하지 않게 보류 표시를 남기고 사람에게 넘긴다 */
              held.push(it.branchName || it.id);
              return editDetail(it.id, base + ' · 예약보류: 기존 메모 바뀜 ' + fmtTs(now()).slice(0, 5), REQ.name || '').catch(function() {});
            }
            fails.push((it.branchName || it.id) + ' — ' + ((e && e.message) || e));
            /* 실패하면 선점 표시를 걷어낸다 — 안 걷으면 '진행 중'으로 보여 영영 다시 안 돈다 */
            return editDetail(it.id, base, REQ.name || '').catch(function() {});
          });
        });
      });
      return ch.then(function() {
        toast('✓ 예약 자동 반영 ' + ok + '건' + (fails.length ? ' / 실패 ' + fails.length : '') + (held.length ? ' / 보류 ' + held.length : ''), (fails.length || held.length) ? '#b45309' : '#0a7d47');
        if (fails.length) { alert('예약 자동 반영 실패 ' + fails.length + '건 — [예약] 탭에 남아 있습니다.\n\n' + fails.join('\n')); }
        if (held.length) { alert('예약 배송메모 ' + held.length + '건은 자동 반영하지 않았습니다.\n기존 줄을 고치거나 지우는 예약인데, 예약해 둔 사이 위펀오피스 메모가 바뀌었습니다.\n\n' + held.join('\n') + '\n\n[배송요청검토 › 예약]에서 [날짜·내용 수정]으로 확인해 주세요.'); }
        if (document.getElementById('__wpRevList')) { try { viewReview(); } catch (_vr) {} }
      });
    }).catch(function() {}).then(function() { window.__wpAutoBusy = false; });
  }
  function scheduleAutoRun() {
    if (window.__wpAutoSched) { return; }
    window.__wpAutoSched = true;
    setTimeout(function() {                                  /* 패널 뜨고 조금 뒤 1회 — 10시가 지났으면 바로 */
      if (kstNowMin() >= AUTO_HOUR * 60) { autoRunBooked('패널 열림'); }
    }, 2500);
    setInterval(function() {                                 /* 열어둔 패널이 10시를 지나는 순간 */
      var m = kstNowMin();
      if (m >= AUTO_HOUR * 60 && m < AUTO_HOUR * 60 + 2) { autoRunBooked('10시 정각'); }
    }, 60000);
  }

  var _tabsBuilt = false;
  function setMode(m) {
    if ((m === 'admin' && !IS_ADMIN) || (m === 'curation' && !IS_CUR)) {
      m = 'requester';
    }
    var _changed = (MODE !== m) || !_tabsBuilt;
    MODE = m;
    localStorage.setItem('__wpMode', m);
    document.getElementById('__wpMreq').className = 'wp-hbtn' + (m === 'requester' ? ' on' : '');
    document.getElementById('__wpMadm').className = 'wp-hbtn' + (m === 'admin' ? ' on' : '');
    document.getElementById('__wpMcur').className = 'wp-hbtn' + (m === 'curation' ? ' on' : '');
    if (_changed) { _tabsBuilt = true; buildTabs(); }
  }
  var TABS = {
    requester: [
      ['find', '거래처 조회 · 요청'],
      ['newcode', '신규코드'],
      ['voc', '배송 VOC'],
      ['tracking', '운송장조회'],
      ['inventory', '재고조사'],
      ['cold', '저온 발주'],
      ['mine', '내 요청 상태']
    ],
    admin: [
      ['review_deliv', '배송요청검토'],
      ['review_syn', '시너지요청검토'],
      ['review_pick', '수기피킹검토'],
      ['find', '거래처 조회'],
      ['tracking', '운송장조회'],
      ['inventory', '재고조사'],
      /* 저온 발주는 요청자용에만 · 배차·온도관제 탭은 안 써서 뺐다(2026-11, 코드는 남겨둠) · 배송통계·기사통계·대시보드는 코드까지 삭제(2026-11-24) */
      ['bulk', '배송정보 일괄입력'],
      ['sched_bulk', '배송일정 일괄'],
      ['dcstat', '배송취소'],
      ['ticket', '차량고지서'],
      ['visits', '접속 이력']
    ],
    curation: [
      ['dd_rev', '차감 처리']
    ]
  };

  function buildTabs() {
    var list = TABS[MODE];
    var tb = document.getElementById('__wpTabs');
    tb.innerHTML = '';
    list.forEach(function(t, i) {
      var b = document.createElement('button');
      b.className = 'wp-tab' + (i === 0 ? ' on' : '');
      b.textContent = t[1];
      b.setAttribute('data-t', t[0]);
      b.onclick = function() {
        [].forEach.call(tb.children, function(x) {
          x.className = 'wp-tab';
        });
        b.className = 'wp-tab on';
        showTab(t[0]);
      };
      tb.appendChild(b);
    });
    showTab(list[0][0]);
    revBadges();
  }
  /* 검토 탭 미처리(대기) 건수 — 탭 이름 옆 빨간 숫자. 수시로 목록을 열어보지 않아도 쌓인 걸 보게 (이상진 요청 2026-11).
     예약 승인된 주기변경(반영일 대기)은 이미 처리한 건이라 뺀다. 2분마다 + 승인·반려 직후 갱신 */
  var REVB = { t: null, busy: false };
  function revBadges(soon) {
    var CURM = MODE === 'curation' && IS_CUR;
    if (!CURM && (MODE !== 'admin' || !IS_ADMIN)) return;
    if (soon) { clearTimeout(REVB.t); REVB.t = setTimeout(function() { revBadges(); }, 1500); return; }
    if (REVB.busy || !document.getElementById('__wpTabs')) return;
    REVB.busy = true;
    listReq({ status: '대기' }).then(function(items) {
      var n = { review_deliv: 0, review_syn: 0, review_pick: 0, dd_rev: 0 };
      (items || []).forEach(function(it) {
        if (!it || it.status !== '대기') return;
        try { if (bookedDate(it)) return; } catch (_b) {}
        if (it.action === DD_ACTION) { n.dd_rev++; return; }
        if (REV_GROUPS.deliv.indexOf(it.action) > -1) n.review_deliv++;
        else if (REV_GROUPS.syn.indexOf(it.action) > -1) n.review_syn++;
        else if (REV_GROUPS.pick.indexOf(it.action) > -1) n.review_pick++;
      });
      Object.keys(n).forEach(function(k) {
        var b = document.querySelector('#__wpTabs .wp-tab[data-t="' + k + '"]');
        if (!b) return;
        var bd = b.querySelector('.wp-tbadge');
        if (!n[k]) { if (bd) bd.remove(); return; }
        if (!bd) { bd = document.createElement('span'); bd.className = 'wp-tbadge'; bd.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 5px;margin-left:6px;border-radius:10px;background:#EF4444;color:#fff;font-size:11.5px;font-weight:800;line-height:1'; b.appendChild(bd); }
        bd.textContent = n[k] > 99 ? '99+' : String(n[k]);
      });
    }).catch(function() {}).then(function() { REVB.busy = false; });
  }
  if (window.__wpRevBTimer) { clearInterval(window.__wpRevBTimer); }
  window.__wpRevBTimer = setInterval(function() { if (ov.parentNode && ov.style.display !== 'none') revBadges(); }, 120000);

  function showTab(t) {
    if (t === 'find') viewFind();
    else if (t === 'mine') viewMine();
    else if (t === 'review_deliv') viewReview('deliv');
    else if (t === 'review_syn') viewReview('syn');
    else if (t === 'review_pick') viewReview('pick');
    else if (t === 'bulk') viewBulk();
    else if (t === 'sched_bulk') viewSchedBulk();
    else if (t === 'dcstat') viewDcStat();
    else if (t === 'dispatch') viewDispatch();
    else if (t === 'temp') viewTemp();
    else if (t === 'ticket') viewTicket();
    else if (t === 'tracking') viewTracking();
    else if (t === 'inventory') viewInventory();
    else if (t === 'cold') viewCold();
    else if (t === 'visits') viewVisits();
    else if (t === 'voc') viewVoc();
    else if (t === 'newcode') viewNewCode();
    else if (t === 'dd_new') viewDdNew();
    else if (t === 'dd_rev') viewDdRev();
    else if (t === 'board_update') viewBoard('update');
    else if (t === 'board_feature') viewBoard('feature');
  } /* ---------- 거래처 조회 ---------- */
  function cellLines(td) {
    if (!td) return [];
    var h = td.innerHTML.replace(/<br\s*\/?>/gi, '\n');
    var d = document.createElement('div');
    d.innerHTML = h;
    return (d.textContent || '').split('\n').map(function(s) {
      return s.trim();
    }).filter(Boolean);
  }

  function parseRich(tr) {
    var oc = null;
    tr.querySelectorAll('a').forEach(function(a) {
      var o = a.getAttribute('onclick') || '';
      if (o.indexOf('branchView') > -1) oc = o;
    });
    if (!oc) return null;
    var id = (oc.match(/branchView\('(\d+)'\)/) || [])[1];
    if (!id) return null;
    var td = [].slice.call(tr.querySelectorAll('td'));
    var na = cellLines(td[2]);
    var dv = cellLines(td[4]).join(' ');
    var codes = cellLines(td[5]);
    var mgr = (cellLines(td[13])[0] || '').split('/').map(function(s) {
      return s.trim();
    });
    return {
      id: id,
      hot: codes[0] || '',
      cold: codes[1] || '',
      name: na[0] || '',
      addr: na[1] || '',
      course: cellLines(td[6])[0] || '',
      method: /^택배/.test(dv) ? '택배' : (/^방문/.test(dv) ? '방문' : ''),
      manager: mgr[0] || '',
      cc: (codes[0] || '') + (codes[1] || '')
    };
  }

  function searchRich(kw, snackActiveOnly) {
    var f = snackActiveOnly ? ('&serviceStatuses=' + encodeURIComponent('활동')) : '';
    return fetch('/office/sales/branch?size=50&page=1&searchYN=Y' + f + '&searchKeyword=' + encodeURIComponent(kw)).then(function(r) {
      return r.text();
    }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      return [].slice.call(doc.querySelectorAll('table tbody tr')).map(parseRich).filter(Boolean);
    });
  }

  function searchBranch(kw) {
    return searchRich(kw).then(function(a) {
      return a.map(function(x) {
        return {
          id: x.id,
          name: x.name,
          cc: x.cc,
          driver: x.course
        };
      });
    });
  } /* 상품 검색 (수기피킹) — /office/item/item HTML 파싱. 품목명/바코드/용량/출고기준/주문단위(moq) */
  function searchItems(kw) {
    var base = '/office/item/item?size=30&page=1&searchYN=Y&pageSize=30';
    base += '&searchParamItemStatuses=' + encodeURIComponent('판매중') + '&searchParamItemStatuses=' + encodeURIComponent('일시품절');
    base += '&searchParamItemStorages=' + encodeURIComponent('상온') + '&searchParamItemStorages=' + encodeURIComponent('저온') + '&searchParamItemStorages=' + encodeURIComponent('직배송_상온') + '&searchParamItemStorages=' + encodeURIComponent('직배송_저온');
    base += '&itemListSearchKeyword=' + encodeURIComponent(kw);
    return fetch(base).then(function(r) {
      return r.text();
    }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var trs = [].slice.call(doc.querySelectorAll('table tbody tr'));
      var out = [];
      trs.forEach(function(tr) {
        var tds = tr.querySelectorAll('td');
        if (tds.length < 17) return;
        var link = '';
        tr.querySelectorAll('a').forEach(function(a) {
          var oc = a.getAttribute('onclick') || '';
          if (!link && oc.indexOf('itemView') > -1) link = oc;
        });
        var code = (link.match(/itemView\('([^']+)'\)/) || [])[1] || '';
        function tx(i) {
          return tds[i] ? (tds[i].innerText || '').replace(/\s+/g, ' ').trim() : '';
        }
        var c0 = tx(0);
        var barcode = (c0.match(/\[B\]\s*([0-9]+)/) || [])[1] || '';
        var name = tx(4);
        if (!name && !code) return;
        var pkg = tx(6);
        var orderUnit = tx(7); // 주문단위(moq) 예: "6개"
        var volume = tx(10);
        var priceCell = tx(12); // 판매가공급가세액 예: "₩2,170 ₩1,973 ₩197"
        var price = (priceCell.match(/₩\s*([\d,]+)/) || [])[1] || '';
        var storage = tx(16).split(' ')[0]; // 상온/저온/조식
        out.push({
          code: code,
          barcode: barcode,
          name: name,
          brand: tx(2),
          pkg: pkg,
          orderUnit: orderUnit,
          moq: (orderUnit.match(/\d+/) || [])[0] || '',
          volume: volume,
          storage: storage,
          price: price
        });
      });
      return out;
    });
  } /* 거래처(branchId) → 해당 서비스들의 serviceId (배송일정 캘린더 딥링크용, 읽기전용) */
  function resolveServiceIds(branchId) {
    function isoD(dt) {
      var p = function(n) {
        return ('0' + n).slice(-2);
      };
      return dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate());
    }

    function q(monthsBack, monthsFwd) {
      var a = new Date(),
        b = new Date();
      a.setMonth(a.getMonth() - monthsBack);
      b.setMonth(b.getMonth() + monthsFwd);
      var url = '/office/order/schedule?searchYN=Y&branchId=' + encodeURIComponent(branchId) + '&deliveryDateBegin=' + isoD(a) + '&deliveryDateEnd=' + isoD(b) + '&size=50';
      return fetch(url).then(function(r) {
        return r.text();
      }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var ids = [];
        doc.querySelectorAll('a').forEach(function(a) {
          var m = (a.getAttribute('href') || '').match(/\/office\/order\/schedule\/service\/(\d+)/);
          if (m) ids.push(m[1]);
        });
        return ids.filter(function(v, i) {
          return ids.indexOf(v) === i;
        });
      });
    }
    return q(6, 6).then(function(ids) {
      return ids.length ? ids : q(18, 18);
    });
  } /* 신규 등 스케줄이 아직 없는 거래처용: 서비스 목록에서 거래처명+활동으로 serviceId 찾기 (승인 시 이 serviceId로 주기 생성→스케줄 생성) */
  function resolveServicesByName(name) {
    if (!name) return Promise.resolve([]);
    var base = '/office/sales/service?searchYN=Y&size=50&page=1&searchKeyword=' + encodeURIComponent(name);
    var want = nn(name);
    function load(url) {
      return fetch(url).then(function(r) {
        return r.text();
      }).then(function(html) {
        return new DOMParser().parseFromString(html, 'text/html');
      });
    }
    function pick(doc) {
      var trs = [].slice.call(doc.querySelectorAll('tr')).filter(function(tr) {
        return /service\/update\/\d+/.test(tr.innerHTML);
      });
      var ids = [];
      trs.forEach(function(tr) {
        var m = tr.innerHTML.match(/service\/update\/(\d+)/);
        if (!m) return;
        var tds = tr.querySelectorAll('td');
        var bn = nn(tds[2] && tds[2].innerText || ''); // 거래처명칸엔 주소가 뒤에 붙어있음 → 시작부분 일치로 매칭
        var st = (tds[3] && tds[3].innerText || '');
        if (want && bn.indexOf(want) === 0 && /활동/.test(st)) ids.push(m[1]);
      });
      return ids;
    }
    return load(base).then(function(doc) {
      var ids = pick(doc);
      if (ids.length) return ids;
      /* 위펀오피스 서비스 목록은 기본 조건이 「파생 서비스: 해당없음」이라 렌탈24 · 사내카페24 같은 파생 서비스 거래처는 기본 검색에 안 나온다.
         → 못 찾았을 때만, 그 화면의 파생 서비스 선택지를 전부 넣어 한 번 더 찾는다 (26.12.29 · 조회만) */
      var opts = [].slice.call(doc.querySelectorAll('[name=derivedServiceIds] option')).map(function(o) {
        return o.getAttribute('value');
      }).filter(function(v) { return v != null && v !== ''; });
      if (opts.length < 2) return ids;
      return load(base + opts.map(function(v) { return '&derivedServiceIds=' + encodeURIComponent(v); }).join('')).then(pick);
    }).catch(function() {
      return [];
    });
  }

  /* 스케줄이 아직 없는 거래처는 스케줄 페이지에서 serviceId가 안 나온다.
     → 서비스 목록에서 거래처명+활동으로 한 번 더 찾는다. (신규코드발급이 쓰던 방식을 공용화) */
  function resolveSid(branchId, branchName) {
    return resolveServiceIds(branchId).then(function(ids) {
      return (ids && ids.length) ? ids : (branchName ? resolveServicesByName(branchName) : []);
    }).catch(function() {
      return branchName ? resolveServicesByName(branchName) : [];
    });
  }

  function openSchedule(branchId) {
    return resolveServiceIds(branchId).then(function(ids) {
      if (ids.length === 1) {
        window.open('/office/order/schedule/service/' + ids[0], '_blank');
      } else {
        window.open('/office/order/schedule?searchYN=Y&branchId=' + encodeURIComponent(branchId), '_blank');
      }
    }).catch(function() {
      window.open('/office/order/schedule', '_blank');
    });
  }

  function openServiceEdit(branchId) {
    return resolveServiceIds(branchId).then(function(ids) {
      if (ids.length) {
        window.open('/office/sales/service/update/' + ids[0], '_blank');
      } else {
        window.open('/office/sales/service?searchYN=Y&branchId=' + encodeURIComponent(branchId), '_blank');
      }
    }).catch(function() {
      window.open('/office/sales/service', '_blank');
    });
  }

  function getCurrentCycle(branchId) {
    return resolveServiceIds(branchId).then(function(ids) {
      if (!ids.length) return null;
      return fetch('/office/sales/service/update/' + ids[0]).then(function(r) {
        return r.text();
      }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var dc = doc.querySelector('[name=deliveryCycle]');
        var cyc = dc ? dc.value : '';
        var dw = doc.querySelector('[name=dayOfWeek]');
        var days = [];
        if (dw) {
          [].forEach.call(dw.options, function(o) {
            if (o.selected) days.push(o.value);
          });
        }
        return {
          cyc: cyc,
          days: days
        };
      });
    });
  }

  /* 조식24 서비스는 오피스 서비스 목록이 따로다(/sales/service/josik). 스낵 목록 이름검색엔 안 나오고,
     '계획일정없음'이면 배송일정에서도 serviceId가 안 잡힌다 → 신규코드 월예산이 비어 반려되던 원인(포컴퍼니 2026-11).
     거래처ID 링크로 먼저 맞추고, 없으면 거래처명 앞부분 일치. 활동 서비스를 우선한다. */
  function resolveJosikIds(branchId, branchName) {
    var kw = String(branchName || '').replace(/^\(조식\)\s*/, '');
    if (!kw) return Promise.resolve([]);
    return fetch('/office/sales/service/josik?searchYN=Y&size=50&page=1&searchKeyword=' + encodeURIComponent(kw)).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var want = nn(branchName), hit = [];
      [].slice.call(doc.querySelectorAll('tbody tr')).forEach(function(tr) {
        var m = tr.innerHTML.match(/service\/josik\/update\/(\d+)/);
        if (!m) return;
        var byId = branchId && tr.innerHTML.indexOf('/sales/branch/' + branchId + '"') > -1;
        var tds = tr.querySelectorAll('td');
        var bn = nn(tds[2] && tds[2].innerText || '');
        if (!byId && !(want && bn.indexOf(want) === 0)) return;
        hit.push({ id: m[1], live: /활동/.test(tds[3] && tds[3].innerText || ''), byId: byId });
      });
      hit.sort(function(a, b) { return (b.byId - a.byId) || (b.live - a.live); });
      return hit.map(function(h) { return h.id; });
    }).catch(function() { return []; });
  }
  function serviceInfo(branchId, branchName) {
    return resolveServiceIds(branchId).then(function(ids) {
      return ids.length ? ids : (branchName ? resolveServicesByName(branchName) : []);
    }).then(function(ids) {
      return ids.length ? ids : resolveJosikIds(branchId, branchName);
    }).then(function(ids) {
      if (!ids.length) return null;
      var sid = ids[0];
      return fetch('/office/sales/service/update/' + sid).then(function(r) {
        return r.text();
      }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');

        function v(n) {
          var e = doc.querySelector('[name="' + n + '"]');
          return e ? (e.value || '') : '';
        }
        return {
          sid: sid,
          serviceType: v('serviceType'),
          budget: v('budget'),
          beginDate: v('deliveryBeginDate')
        };
      });
    });
  } /* 배송일정 실제 조회/생성/삭제 (검증된 API) */
  function getScheduleEvents(serviceId) {
    return fetch('/office/order/schedule/service/' + serviceId).then(function(r) {
      return r.text();
    }).then(function(html) {
      /* 오피스 일정 페이지의 orderScheduleList JSON에는 orderId·orderStatus가 같이 들어있다.
         발주가 이미 생성된 배송일(= orderId 있음)은 변경·삭제하면 안 되므로 그 정보를 버리지 않고 가져온다. */
      var jm = html.match(/orderScheduleList\s*=\s*(\[[\s\S]*?\]);/);
      if (jm) {
        try {
          var arr = JSON.parse(jm[1]);
          return arr.filter(function(e) { return e && e.deliveryDate && e.orderScheduleId; }).map(function(e) {
            return {
              deliveryDate: String(e.deliveryDate),
              orderScheduleId: String(e.orderScheduleId),
              orderId: e.orderId ? String(e.orderId) : '',
              orderStatus: e.orderStatus ? String(e.orderStatus) : ''
            };
          });
        } catch (_) {}
      }
      var re = /deliveryDate["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?[\s\S]{0,40}?orderScheduleId["'\s:]+(\d+)/g,
        m, out = [];
      while ((m = re.exec(html))) {
        out.push({
          deliveryDate: m[1],
          orderScheduleId: m[2],
          orderId: '',
          orderStatus: ''
        });
      }
      return out;
    });
  }
  /* 발주가 이미 생성된 배송일이면 사유 문자열, 아니면 '' */
  function orderedMsg(ev, d) {
    if (!ev || !ev.orderId) return '';
    return d + ' 배송건은 이미 발주가 생성되어(' + (ev.orderStatus || '주문 ' + ev.orderId) + ') 변경·삭제할 수 없습니다. 출고 취소·회수는 CS/개발팀 경로로 처리해 주세요.';
  }

  function createDelivery(serviceId, date) {
    return fetch('/office/order/schedule/service/update/' + serviceId, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'   /* 오피스 화면($.ajax)과 동일하게 — 없으면 서버가 다른 분기를 타 500이 날 수 있다 */
      },
      body: 'orderScheduleId=0&deliveryDate=' + encodeURIComponent(date)
    }).then(function(r) {
      if (!r.ok) throw new Error('생성 실패 HTTP ' + r.status);
      return r.json().catch(function() {
        return {};
      });
    });
  }

  function moveDelivery(serviceId, orderScheduleId, newDate) {
    return fetch('/office/order/schedule/service/update/' + serviceId, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: 'orderScheduleId=' + encodeURIComponent(orderScheduleId) + '&deliveryDate=' + encodeURIComponent(newDate)
    }).then(function(r) {
      if (!r.ok) throw new Error('변경 실패 HTTP ' + r.status);
      return true;
    });
  }

  function deleteDelivery(serviceId, orderScheduleId, date) {
    return fetch('/office/order/schedule/service/delete/' + serviceId, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: 'orderScheduleId=' + encodeURIComponent(orderScheduleId) + '&deliveryDate=' + encodeURIComponent(date)
    }).then(function(r) {
      if (!r.ok) throw new Error(date + ' 삭제 실패 HTTP ' + r.status + (r.status === 500 ? ' (거래명세 생성 여부 확인)' : ''));
      return true;
    });
  } /* 배송주기 변경: 서비스 편집 페이지를 숨긴 iframe으로 로드→필드 세팅→next() 실행(팝업 없이 자동). 헤드리스 POST는 서버 DTO검증에 막혀 이 방식만 유효. */
  function driveCycle(sid, cyc, days, beginDate) {
    return new Promise(function(resolve, reject) {
      var ifr = document.createElement('iframe');
      ifr.style.cssText = 'position:fixed;left:-9999px;top:0;width:1200px;height:900px;border:0';
      ifr.src = '/office/sales/service/update/' + sid;
      var timer = setTimeout(function() {
        done();
        reject(new Error('편집 화면 로딩 지연 — 수동 확인'));
      }, 25000);

      function done() {
        clearTimeout(timer);
        setTimeout(function() {
          if (ifr.parentNode) ifr.remove();
        }, 6000);
      }
      ifr.onload = function() {
        setTimeout(function() {
          try {
            var w = ifr.contentWindow,
              d = ifr.contentDocument;
            var dc = d.querySelector('[name=deliveryCycle]');
            if (!dc) {
              done();
              return reject(new Error('편집 폼 없음'));
            }
            var $ = w.jQuery;
            var t = [].slice.call(dc.options).filter(function(o) {
              return o.value === cyc;
            })[0];
            if (!t) {
              done();
              return reject(new Error('주기 옵션 매칭 실패: ' + cyc));
            } [].forEach.call(dc.options, function(o) {
              o.selected = (o === t);
            });
            dc.value = t.value;
            $(dc).trigger('change');
            var noDay = (cyc === '매일' || cyc === '계획일정없음' || cyc === '수기일정생성');
            var useDays = noDay ? [] : days;
            var dw = d.querySelector('[name=dayOfWeek]');
            if (dw) {
              [].forEach.call(dw.options, function(o) {
                o.selected = useDays.indexOf(o.value) > -1;
              });
              $(dw).trigger('change');
            }
            if (beginDate) {
              var bd = d.querySelector('[name=deliveryBeginDate]');
              if (bd) {
                bd.value = beginDate;
                try {
                  $(bd).trigger('change');
                } catch (_) {}
              }
            }
            fixAgreementDoc(d, $);
            d.querySelector('[name=recreateScheduleYN]').checked = true;
            w.confirm = function() {
              return true;
            };
            w.alert = function() {};
            w.eval('next()');
            done();
            resolve(true);
          } catch (e) {
            done();
            reject(e);
          }
        }, 1200);
      };
      document.body.appendChild(ifr);
    });
  }

  function detailGet(detail, key) {
    var m = String(detail || '').split('·').map(function(s) {
      return s.trim();
    });
    for (var i = 0; i < m.length; i++) {
      var kv = m[i].split(':');
      if (kv[0] && kv[0].trim() === key) return kv.slice(1).join(':').trim();
    }
    return '';
  }
  var FOUND = {};

  function closeActMenu() {
    var e = document.getElementById('__wpActMenu');
    if (e) e.remove();
    document.removeEventListener('mousedown', __amOut, true);
    window.removeEventListener('resize', closeActMenu, true);
  }

  function __amOut(e) {
    var m = document.getElementById('__wpActMenu');
    if (m && !m.contains(e.target)) closeActMenu();
  }

  function openActMenu(btn, bid) {
    closeActMenu();
    var acts = actionKeys().filter(function(a) { return a !== '신규코드발급'; });
    acts.push(DD_ACTION);   /* 상품차감 — 26.11.24 전체 요청자에게 오픈 (승인·반려는 큐레이션팀 명단만) */
    var m = document.createElement('div');
    m.id = '__wpActMenu';
    m.style.cssText = 'position:fixed;z-index:2147483647;background:#fff;border:1px solid #e2e8f0;border-radius:11px;box-shadow:0 16px 40px rgba(15,23,42,.22);min-width:168px;padding:5px;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif';
    m.innerHTML = acts.map(function(a) {
      if (a === DD_ACTION) { return '<button class="wp-ami" data-a="' + esc(a) + '" data-red="1" style="display:block;width:100%;text-align:left;border:none;background:#FEF2F2;padding:10px 14px;font-size:13px;color:#B91C1C;font-weight:700;cursor:pointer;border-radius:7px;margin-top:3px">' + esc(a) + '</button>'; }
      return '<button class="wp-ami" data-a="' + esc(a) + '" style="display:block;width:100%;text-align:left;border:none;background:none;padding:10px 14px;font-size:13px;color:#1e293b;cursor:pointer;border-radius:7px">' + esc(a) + '</button>';
    }).join('');
    document.body.appendChild(m);
    var r = btn.getBoundingClientRect(),
      mw = m.offsetWidth,
      mh = m.offsetHeight;
    var left = Math.min(r.right - mw, window.innerWidth - mw - 10);
    if (left < 10) left = 10;
    var top = (r.bottom + 6 + mh > window.innerHeight - 10) ? Math.max(10, r.top - mh - 6) : r.bottom + 6;
    m.style.left = left + 'px';
    m.style.top = top + 'px';
    [].forEach.call(m.querySelectorAll('.wp-ami'), function(b) {
      b.onmouseover = function() {
        b.style.background = '#eef4fb';
        b.style.color = '#1f4e78';
        b.style.fontWeight = '600';
      };
      b.onmouseout = function() {
        var red = b.getAttribute('data-red');
        b.style.background = red ? '#FEF2F2' : 'none';
        b.style.color = red ? '#B91C1C' : '#1e293b';
        b.style.fontWeight = red ? '700' : '400';
      };
      b.onclick = function() {
        var a = b.getAttribute('data-a');
        closeActMenu();
        /* 배송시간문의는 먼저 조회한다 — 이미 완료된 건이면 요청을 만들 이유가 없다 */
        if (a === '배송시간문의') { openDeliveryTime(FOUND[bid]); return; }
        if (a === DD_ACTION) { ddOpenForBranch(FOUND[bid]); return; }
        openForm(a, FOUND[bid]);
      };
    });
    setTimeout(function() {
      document.addEventListener('mousedown', __amOut, true);
      window.addEventListener('resize', closeActMenu, true);
    }, 0);
  }

  function viewFind() {
    VIEW.innerHTML = '<div style="display:flex;gap:8px;margin-bottom:12px"><input id="__wpQ" class="wp-inp" placeholder="점포코드 또는 거래처명 입력 후 Enter" style="flex:1"><button id="__wpQb" class="wp-btn pri">검색</button></div><div id="__wpQr" class="wp-scroll" style="display:none"></div><div id="__wpForm"></div>';
    document.getElementById('__wpQb').onclick = runFind;
    document.getElementById('__wpQ').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        runFind();
      }
    });
    document.getElementById('__wpQ').focus();
  }

  function runFind() {
    var q = document.getElementById('__wpQ').value.trim();
    var box = document.getElementById('__wpQr');
    document.getElementById('__wpForm').innerHTML = '';
    if (!q) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    box.innerHTML = '<div style="color:#94a3b8;padding:10px">검색 중…</div>';
    searchRich(q, true).then(function(list) {
      FOUND = {};
      list.forEach(function(r) {
        FOUND[r.id] = r;
      });
      if (!list.length) {
        box.innerHTML = '<div style="color:#b00;padding:10px">결과 없음</div>';
        return;
      }
      var acts = actionKeys();
      var showActs = (MODE === 'requester');
      var h = (showActs ? '<div id="__wpBulkBar" style="display:none;align-items:center;gap:8px;margin-bottom:10px;padding:8px 12px;background:#0B1220;color:#fff;border-radius:6px;flex-wrap:wrap"><b>선택 <span id="__wpBkN">0</span>건</b><span style="opacity:.45">|</span><select id="__wpBulkAct" class="wp-inp" style="height:32px;max-width:190px;color:#17222E"><option value="배송일정생성">배송일정생성</option><option value="배송일정변경">배송일정변경</option><option value="배송일정삭제">배송일정삭제</option><option value="배송취소">배송취소</option><option value="배송주기변경">배송주기변경</option><option value="배송메모">배송메모</option></select><button id="__wpBulkGo" class="wp-btn" style="height:32px;background:#38BDF8;color:#04121F;border:none">선택 일괄요청</button></div>' : '') + '<table class="wp-tbl"><thead><tr>' + (showActs ? ['<input type="checkbox" id="__wpBkAll" style="cursor:pointer">'] : []).concat(['점포코드', '거래처명', '담당코스', '배송', '주소']).concat(showActs ? ['작업요청'] : []).map(function(x) {
        return '<th>' + x + '</th>';
      }).join('') + '</tr></thead><tbody>';
      list.forEach(function(r) {
        var menu = showActs ? ('<td style="white-space:nowrap;text-align:right"><button class="wp-ddbtn" data-id="' + r.id + '">＋ 작업 요청 ▾</button></td>') : '';
        var code = esc(r.hot) + (r.cold ? '<span style="color:#94a3b8"> / ' + esc(r.cold) + '</span>' : '');
        h += '<tr>' + (showActs ? '<td style="text-align:center;white-space:nowrap"><input type="checkbox" class="__wpBk" data-id="' + r.id + '" style="cursor:pointer"></td>' : '') + '<td style="font-weight:700;white-space:nowrap">' + (code || '<span style="color:#cbd5e1">-</span>') + '</td><td style="min-width:180px">' + esc(r.name) + '</td><td style="white-space:nowrap">' + esc(r.course || '-') + '</td><td style="white-space:nowrap">' + esc(r.method || '-') + '</td><td style="color:#64748b;line-height:1.4">' + esc(r.addr || '-') + '</td>' + menu + '</tr>';
      });
      h += '</tbody></table>';
      box.innerHTML = h;
      [].forEach.call(box.querySelectorAll('.wp-ddbtn'), function(b) {
        b.onclick = function(e) {
          e.stopPropagation();
          openActMenu(b, b.getAttribute('data-id'));
        };
      });
      var _bkBar = document.getElementById('__wpBulkBar');
      function _bkUpd() { var n = box.querySelectorAll('.__wpBk:checked').length; if (_bkBar) { document.getElementById('__wpBkN').textContent = n; _bkBar.style.display = n ? 'flex' : 'none'; } }
      [].forEach.call(box.querySelectorAll('.__wpBk'), function(c) { c.onchange = _bkUpd; });
      var _bkAll = document.getElementById('__wpBkAll');
      if (_bkAll) _bkAll.onchange = function() { [].forEach.call(box.querySelectorAll('.__wpBk'), function(c) { c.checked = _bkAll.checked; }); _bkUpd(); };
      var _bkGo = document.getElementById('__wpBulkGo');
      if (_bkGo) _bkGo.onclick = function() { var ids = [].map.call(box.querySelectorAll('.__wpBk:checked'), function(c) { return c.getAttribute('data-id'); }); var brs = ids.map(function(id) { return FOUND[id]; }).filter(Boolean); if (!brs.length) return; openBulkForm(document.getElementById('__wpBulkAct').value, brs); };
    }).catch(function(e) {
      box.innerHTML = '<div style="color:#b00;padding:10px">오류: ' + esc(e.message) + '</div>';
    });
  } /* ---------- 요일 다중선택 ---------- */
  function bindDays(key) {
    var inp = document.getElementById('__wpf_' + key);
    var dd = document.getElementById('__wpf_' + key + '_dd');
    if (!inp || !dd) return;
    inp.onclick = function() {
      dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
    };
    [].forEach.call(dd.querySelectorAll('.wp-day'), function(b) {
      b.onclick = function() {
        var cyc = (document.getElementById('__wpf_변경주기') || document.getElementById('__wpf_요청주기') || {}).value || '';
        if (/^매월/.test(cyc)) {
          if (!b.classList.contains('on')) {
            [].forEach.call(dd.querySelectorAll('.wp-day.on'), function(x) {
              x.classList.remove('on');
            });
            b.classList.add('on');
          } else {
            b.classList.remove('on');
          }
        } else {
          b.classList.toggle('on');
        }
        var sel = [].slice.call(dd.querySelectorAll('.wp-day.on')).map(function(x) {
          return x.getAttribute('data-d');
        });
        inp.value = sel.join(',');
      };
    });
  }

  function buildSchedCal(host, dates) {
    var setD = {};
    (dates || []).forEach(function(d) { setD[d] = 1; });
    var t = new Date();
    var cur = { y: t.getFullYear(), m: t.getMonth() };
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    var BTN = 'width:30px;height:30px;border:1px solid #e2e8f0;background:#fff;border-radius:8px;cursor:pointer;color:#475569;font-size:16px;line-height:1;display:flex;align-items:center;justify-content:center';
    function draw() {
      var startDow = new Date(cur.y, cur.m, 1).getDay();
      var dim = new Date(cur.y, cur.m + 1, 0).getDate();
      var td = new Date();
      var todayStr = td.getFullYear() + '-' + pad(td.getMonth() + 1) + '-' + pad(td.getDate());
      var h = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><button type="button" class="__wpCalPrev" style="' + BTN + '">‹</button><b style="font-size:14.5px;color:#0f172a;letter-spacing:.3px">' + cur.y + '. ' + pad(cur.m + 1) + '</b><button type="button" class="__wpCalNext" style="' + BTN + '">›</button></div>';
      h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-bottom:3px">';
      var W = ['일', '월', '화', '수', '목', '금', '토'];
      W.forEach(function(w, i) { h += '<div style="text-align:center;font-size:11px;font-weight:600;padding:3px 0;color:' + (i === 0 ? '#ef4444' : (i === 6 ? '#3b82f6' : '#94a3b8')) + '">' + w + '</div>'; });
      h += '</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">';
      var b;
      for (b = 0; b < startDow; b++) { h += '<div></div>'; }
      for (var d = 1; d <= dim; d++) {
        var ds = cur.y + '-' + pad(cur.m + 1) + '-' + pad(d);
        var on = setD[ds];
        var isToday = (ds === todayStr);
        var dow = (startDow + d - 1) % 7;
        var st = 'height:36px;display:flex;align-items:center;justify-content:center;font-size:12.5px;border-radius:9px;';
        if (on) { st += 'background:#0EA5E9;color:#fff;font-weight:700;box-shadow:0 2px 5px rgba(14,165,233,.35)'; }
        else { st += 'color:' + (dow === 0 ? '#ef4444' : (dow === 6 ? '#3b82f6' : '#334155')) + ';background:#f8fafc'; if (isToday) { st += ';border:1.5px solid #cbd5e1'; } }
        h += '<div style="' + st + '">' + d + '</div>';
      }
      h += '</div>';
      host.innerHTML = h;
      host.querySelector('.__wpCalPrev').onclick = function() { cur.m--; if (cur.m < 0) { cur.m = 11; cur.y--; } draw(); };
      host.querySelector('.__wpCalNext').onclick = function() { cur.m++; if (cur.m > 11) { cur.m = 0; cur.y++; } draw(); };
    }
    draw();
  }

  /* ── 영업일 달력 ──
     브라우저 기본 달력은 특정 날짜만 회색 처리할 방법이 없다(min/max는 연속 구간만 막는다).
     그래서 반영 희망일·첫배송일은 이 달력을 쓴다 — 주말·공휴일은 눌러도 반응하지 않는다. */
  function openWorkdayCal(el) {
    var old = document.getElementById('__wpWdCal');
    /* 같은 칸이면 그대로 둔다 — focusin·click이 연달아 들어와 열자마자 닫히던 문제 */
    if (old) { if (old.getAttribute('data-for') === el.id) { return; } old.remove(); }
    var minY = el.getAttribute('data-min') || todayStr();
    var curV = el.value || minY;
    var mp = curV.split('-');
    var cur = { y: +mp[0], m: +mp[1] - 1 };
    var box = document.createElement('div');
    box.id = '__wpWdCal';
    box.setAttribute('data-for', el.id);
    var r = el.getBoundingClientRect();
    box.style.cssText = 'position:fixed;z-index:2147483647;left:' + Math.round(Math.min(r.left, window.innerWidth - 276)) + 'px;top:' +
      Math.round(Math.min(r.bottom + 4, window.innerHeight - 330)) + 'px;width:268px;background:#fff;border:1px solid #cbd5e1;' +
      'border-radius:12px;padding:12px;box-shadow:0 16px 44px rgba(15,23,42,.22);font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif';
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    var BTN = 'width:28px;height:28px;border:1px solid #e2e8f0;background:#fff;border-radius:8px;cursor:pointer;color:#475569;font-size:15px;line-height:1;display:flex;align-items:center;justify-content:center';
    function draw() {
      var startDow = new Date(cur.y, cur.m, 1).getDay();
      var dim = new Date(cur.y, cur.m + 1, 0).getDate();
      var h = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">' +
        '<button type="button" class="__wpWdP" style="' + BTN + '">‹</button>' +
        '<b style="font-size:14px;color:#0f172a">' + cur.y + '. ' + pad(cur.m + 1) + '</b>' +
        '<button type="button" class="__wpWdN" style="' + BTN + '">›</button></div>';
      h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:2px">';
      ['일', '월', '화', '수', '목', '금', '토'].forEach(function(w, i) {
        h += '<div style="text-align:center;font-size:10.5px;font-weight:700;padding:2px 0;color:' + (i === 0 ? '#ef4444' : (i === 6 ? '#3b82f6' : '#94a3b8')) + '">' + w + '</div>';
      });
      h += '</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px">';
      var b;
      for (b = 0; b < startDow; b++) { h += '<div></div>'; }
      for (var d = 1; d <= dim; d++) {
        var ds = cur.y + '-' + pad(cur.m + 1) + '-' + pad(d);
        var dt = new Date(cur.y, cur.m, d);
        var off = isOffDay(dt) || ds < minY;
        var sel = (ds === el.value);
        var st = 'height:33px;display:flex;align-items:center;justify-content:center;font-size:12.5px;border-radius:8px;';
        if (off) { st += 'color:#cbd5e1;background:#f8fafc;cursor:not-allowed'; }
        else if (sel) { st += 'background:#1f4e78;color:#fff;font-weight:800;cursor:pointer'; }
        else { st += 'color:#1e293b;background:#eef2f7;cursor:pointer;font-weight:600'; }
        h += '<div style="' + st + '"' + (off ? '' : ' data-d="' + ds + '"') + '>' + d + '</div>';
      }
      h += '</div><div style="margin-top:9px;font-size:11px;color:#94a3b8;text-align:center">회색 날짜(주말·공휴일)는 선택할 수 없습니다</div>';
      box.innerHTML = h;
      box.querySelector('.__wpWdP').onclick = function() { cur.m--; if (cur.m < 0) { cur.m = 11; cur.y--; } draw(); };
      box.querySelector('.__wpWdN').onclick = function() { cur.m++; if (cur.m > 11) { cur.m = 0; cur.y++; } draw(); };
    }
    draw();
    box.addEventListener('click', function(e) {
      var t = e.target;
      var ds = t && t.getAttribute && t.getAttribute('data-d');
      if (!ds) { return; }
      el.value = ds;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      box.remove();
    });
    /* 패널 오버레이(#__wp)가 z-index 최대값이라 body에 붙이면 달력이 그 뒤로 깔려 안 보인다 */
    (document.getElementById('__wp') || document.body).appendChild(box);
  }
  document.addEventListener('mousedown', function(e) {
    var box = document.getElementById('__wpWdCal');
    if (!box) { return; }
    if (box.contains(e.target)) { return; }
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-wdcal') === '1') { return; }
    box.remove();
  }, true);

  function bindDates(key) {
    var pick = document.getElementById('__wpf_' + key + '_pick');
    var addb = document.getElementById('__wpf_' + key + '_add');
    var chips = document.getElementById('__wpf_' + key + '_chips');
    var hid = document.getElementById('__wpf_' + key);
    if (!pick || !addb || !chips || !hid) return;
    var arr = [];
    function render() {
      arr.sort();
      hid.value = arr.join(',');
      /* 칩에는 요일까지 보여주되 hid.value(=제출값)는 'YYYY-MM-DD' 원형 그대로 둔다 */
      chips.innerHTML = arr.map(function(d) { return '<span style="display:inline-flex;align-items:center;gap:4px;background:#e0f2fe;color:#075985;border-radius:6px;padding:2px 8px;font-size:12px">' + addDow(d) + ' <b data-d="' + d + '" style="cursor:pointer;color:#0369a1;font-weight:700">×</b></span>'; }).join('');
      [].forEach.call(chips.querySelectorAll('b[data-d]'), function(x) { x.onclick = function() { arr = arr.filter(function(y) { return y !== x.getAttribute('data-d'); }); render(); }; });
    }
    addb.onclick = function() { var v = pick.value; if (!v) { toast('날짜를 선택하세요', '#c0392b'); return; } if (arr.indexOf(v) < 0) arr.push(v); pick.value = ''; render(); };
  }

  function multiVals(v) { return String(v || '').split(',').map(function(x) { return x.trim(); }).filter(Boolean); }
  function multiNoneMix(v) { var a = multiVals(v); return a.length > 1 && a.indexOf('없음') > -1; }   /* 「없음」 + 다른 항목 */
  function bindMulti(key) {
    var inp = document.getElementById('__wpf_' + key);
    var dd = document.getElementById('__wpf_' + key + '_dd');
    if (!inp || !dd) return;
    inp.onclick = function(e) {
      e.stopPropagation();
      /* 수정 창은 저장된 값이 입력칸에만 들어 있다 — 열 때 체크박스를 그 값에 맞춘다 (안 맞추면 하나 누르는 순간 기존 선택이 사라진다) */
      if (dd.style.display === 'none') {
        var cur = multiVals(inp.value);
        [].forEach.call(dd.querySelectorAll('input[type=checkbox]'), function(c) { c.checked = cur.indexOf(c.value) > -1; });
      }
      dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
    };
    dd.addEventListener('click', function(e) {
      e.stopPropagation();
    });
    [].forEach.call(dd.querySelectorAll('input[type=checkbox]'), function(cb) {
      cb.onchange = function() {
        /* 「없음」과 다른 항목은 같이 못 고른다 — 나중에 고른 쪽만 남긴다 */
        if (cb.checked) {
          [].forEach.call(dd.querySelectorAll('input[type=checkbox]'), function(c) {
            if (c !== cb && ((cb.value === '없음') || c.value === '없음')) c.checked = false;
          });
        }
        var sel = [];
        [].forEach.call(dd.querySelectorAll('input[type=checkbox]'), function(c) {
          if (c.checked) sel.push(c.value);
        });
        inp.value = sel.join(', ');
      };
    });
  } /* ---------- 요청 폼 ---------- */
  function flab(f) { return esc(f.label) + (f.req ? ' <span style="color:#dc2626" title="필수">*</span>' : '') + (f.sub ? '<div style="font-weight:400;color:#94a3b8;font-size:11px;line-height:1.4;margin-top:2px">' + esc(f.sub) + '</div>' : ''); }

  function fieldHtml(f) {
    var id = '__wpf_' + f.k;
    if (f.type === 'dates') return '<div class="wp-fld"><span>' + flab(f) + '</span><div style="flex:1"><div style="display:flex;gap:6px"><input type="date" id="' + id + '_pick" class="wp-inp" style="flex:1"><button type="button" id="' + id + '_add" class="wp-btn gh" style="white-space:nowrap">+ 추가</button></div><div id="' + id + '_chips" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px"></div><input type="hidden" id="' + id + '"></div></div>';
    if (f.type === 'select') return '<div class="wp-fld"><span>' + flab(f) + '</span><select id="' + id + '" class="wp-inp"><option value=""></option>' + f.opts.map(function(o) {
      return '<option>' + esc(o) + '</option>';
    }).join('') + '</select></div>';
    if (f.type === 'days') return '<div class="wp-fld"><span>' + flab(f) + '</span><div style="flex:1;position:relative"><input id="' + id + '" class="wp-inp" readonly placeholder="요일 선택(복수 가능)" style="width:100%;cursor:pointer"><div id="' + id + '_dd" style="display:none;position:absolute;z-index:9;left:0;right:0;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:8px;margin-top:3px;box-shadow:0 10px 30px rgba(0,0,0,.18)">' + DAYS.map(function(d) {
      return '<button type="button" class="wp-day" data-d="' + d + '">' + d.slice(0, 1) + '</button>';
    }).join('') + '</div></div></div>';
    if (f.type === 'multi') return '<div class="wp-fld"><span>' + flab(f) + '</span><div style="flex:1;position:relative"><input id="' + id + '" class="wp-inp" readonly placeholder="설비 선택(복수 가능) · 없으면 「없음」" style="width:100%;cursor:pointer"><div id="' + id + '_dd" style="display:none;position:absolute;z-index:9;left:0;right:0;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:6px;margin-top:3px;box-shadow:0 10px 30px rgba(0,0,0,.18);max-height:260px;overflow:auto">' + f.opts.map(function(o) {
      return '<label style="display:block;padding:5px 8px;font-size:13px;cursor:pointer;border-radius:6px"><input type="checkbox" value="' + esc(o) + '" style="margin-right:8px;vertical-align:middle">' + esc(o) + '</label>';
    }).join('') + '</div></div></div>';
    if (f.type === 'textarea') return '<div style="margin:10px 0"><div style="color:#475569;font-size:13px;margin-bottom:4px">' + flab(f) + '</div><textarea id="' + id + '" class="wp-inp" style="width:100%;height:130px;font-family:inherit"></textarea></div>';
    if (f.type === 'addr') return '<div class="wp-fld"><span>' + flab(f) + '</span><div style="flex:1;display:flex;gap:6px"><input id="' + id + '" class="wp-inp" type="text" readonly style="flex:1;background:#F8FAFC;cursor:pointer" placeholder="🔍 주소검색으로만 입력 가능 (클릭) · 동/호/층은 상세주소에"><button type="button" id="' + id + '_btn" class="wp-btn pri" style="padding:7px 12px;white-space:nowrap">주소검색</button></div></div>';
    if (f.type === 'date') {
      /* 날짜 고르면 옆에 요일이 바로 뜬다 — 잘못된 요일 선택을 입력 시점에 잡기 위함.
         반영 희망일·첫배송일은 주말·공휴일을 눌러도 안 되는 자체 달력을 쓴다. */
      if (f.dmin || f.min3) {
        return '<div class="wp-fld"><span>' + flab(f) + '</span><div style="flex:1;display:flex;align-items:center;gap:9px"><input id="' + id + '" class="wp-inp" type="text" readonly data-wdcal="1" placeholder="' + (f.min3 ? '비워두면 물류팀이 배정' : '날짜 선택') + '" style="flex:1;cursor:pointer;background:#fff">' + (f.dmin ? '' : '<span id="' + id + '_dow" style="min-width:34px;font-size:13.5px;font-weight:700;color:#1f4e78"></span>') + (f.min3 ? '<button type="button" class="wp-act" id="' + id + '_clr" title="날짜를 지우면 물류팀이 배정합니다" style="flex:none">비우기</button>' : '') + '</div></div>';
      }
      return '<div class="wp-fld"><span>' + flab(f) + '</span><div style="flex:1;display:flex;align-items:center;gap:9px"><input id="' + id + '" class="wp-inp" type="date" style="flex:1"><span id="' + id + '_dow" style="min-width:34px;font-size:13.5px;font-weight:700;color:#1f4e78"></span></div></div>';
    }
    return '<div class="wp-fld"><span>' + flab(f) + '</span><input id="' + id + '" class="wp-inp" type="text"' + (f.ro ? ' readonly style="background:#f1f5f9;color:#475569"' : '') + '></div>';
  }

  function openPostcodeModal(cb) {
    ensurePostcode().then(function() {
      var ov = document.createElement('div');
      ov.id = '__wpPcOv';
      ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif';
      ov.innerHTML = '<div style="background:#fff;border-radius:12px;padding:10px;width:460px;max-width:94vw;box-shadow:0 20px 60px rgba(0,0,0,.35)"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="font-size:14px">주소 검색</b><button id="__wpPcX" class="wp-btn gh" style="padding:4px 10px">✕</button></div><div id="__wpPcBox" style="width:100%;height:440px;overflow:hidden;border-radius:8px"></div></div>';
      document.body.appendChild(ov);

      function close() {
        if (ov.parentNode) ov.remove();
      }
      document.getElementById('__wpPcX').onclick = close;
      ov.onclick = function(e) {
        if (e.target === ov) close();
      };
      new daum.Postcode({
        oncomplete: function(d) {
          cb(d.roadAddress || d.address, d);
          close();
        },
        width: '100%',
        height: '100%'
      }).embed(document.getElementById('__wpPcBox'), {
        autoClose: false
      });
      /* 위젯 iframe이 컨테이너를 넘치지 않게 강제 */
      setTimeout(function() {
        var bx = document.getElementById('__wpPcBox');
        if (!bx) return;
        [].forEach.call(bx.querySelectorAll('iframe, div'), function(el) { el.style.maxWidth = '100%'; });
      }, 100);
    }).catch(function(e) {
      alert('주소검색 로드 실패: ' + (e && e.message || e));
    });
  }

  function bindAddr(key) {
    var id = '__wpf_' + key;
    var btn = document.getElementById(id + '_btn');
    var inp = document.getElementById(id);
    if (!btn) return;
    function pick() {
      openPostcodeModal(function(addr) {
        var el = document.getElementById(id);
        if (el) el.value = addr;
        /* 검색 확정 후 상세주소 칸으로 포커스 이동 — 동/호를 자연스럽게 상세에 쓰게 유도 */
        var fld = el && el.closest ? el.closest('.wp-fld') : null;
        var nx = fld && fld.nextElementSibling ? fld.nextElementSibling.querySelector('input.wp-inp:not([readonly])') : null;
        if (nx) nx.focus();
      });
    }
    btn.onclick = pick;
    if (inp) inp.onclick = pick; /* readonly 입력칸 클릭해도 검색 열림 */
  }

      var BOARD_CACHE = {};
  function boardList(type) { return api({ e: 'board_list', type: type }).then(function(j) { return j.posts || []; }); }
  function boardAdd(type, title, body) { return api({ e: 'board_add', type: type, title: title, body: body, name: REQ.name || '', email: REQ.email || '' }); }
  function boardEdit(id, title, body) { return api({ e: 'board_edit', id: id, title: title, body: body }); }
  function boardView(id) { return api({ e: 'board_view', id: id }).then(function(j) { return j.views || 0; }); }
  function boardDelete(id) { return api({ e: 'board_delete', id: id, email: REQ.email || '', admin: IS_ADMIN ? '1' : '0' }); }
  function cmtList(pid) { return api({ e: 'comment_list', postId: pid }).then(function(j) { return j.comments || []; }); }
  function cmtAdd(pid, body) { return api({ e: 'comment_add', postId: pid, body: body, name: REQ.name || '', email: REQ.email || '' }); }
  function viewBoard(type) {
    var isUpd = (type === 'update');
    var canWrite = isUpd ? IS_ADMIN : true;
    var title = isUpd ? '업데이트 이력' : '기능개선 · 문의 게시판';
    var hint = isUpd ? '패널 업데이트 내역입니다. 제목을 누르면 상세와 댓글이 열립니다.' : '개선 아이디어·불편·문의를 자유롭게 남겨주세요. 제목을 누르면 댓글도 달 수 있어요.';
    VIEW.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:8px"><b style="font-size:15px">' + title + '</b>' + (canWrite ? '<button id="__wpBdNew" class="wp-btn pri">글쓰기</button>' : '') + '</div><div style="font-size:12px;color:#94a3b8;margin-bottom:10px">' + hint + '</div><div id="__wpBdWrap"></div><div id="__wpBdList" class="wp-scroll">불러오는 중…</div>';
    if (canWrite) document.getElementById('__wpBdNew').onclick = function() { boardWriteForm(type, null); };
    loadBoard(type);
  }
  function loadBoard(type) {
    document.getElementById('__wpBdList').innerHTML = '<div style="color:#94a3b8;padding:10px">불러오는 중…</div>';
    boardList(type).then(function(posts) { renderBoard(type, posts); }).catch(function(e) { document.getElementById('__wpBdList').innerHTML = '<div style="color:#b00;padding:10px">' + esc(e.message) + '</div>'; });
  }
  function renderCmts(el, cs) {
    if (!cs.length) { el.innerHTML = '<span style="color:#94a3b8;font-size:12px">첫 댓글을 남겨보세요.</span>'; return; }
    el.innerHTML = cs.map(function(c) { return '<div style="padding:5px 0;border-bottom:1px solid #eef2f7;font-size:12.5px"><b>' + esc(c.name || '-') + '</b> <span class="mono" style="color:#94a3b8;font-size:11px">' + esc(c.ts || '') + '</span><div style="color:#334155;white-space:pre-wrap;margin-top:1px">' + esc(c.body || '') + '</div></div>'; }).join('');
  }
  function renderBoard(type, posts) {
    var isUpd = (type === 'update');
    var el = document.getElementById('__wpBdList');
    if (!posts.length) { el.innerHTML = '<div style="color:#94a3b8;padding:14px">아직 글이 없습니다.</div>'; return; }
    var h = '<table class="wp-tbl" style="width:100%"><thead><tr><th style="width:60px">번호</th><th>제목</th><th style="width:120px">작성자</th><th style="width:140px">작성일</th><th style="width:70px;text-align:center">조회수</th></tr></thead><tbody>';
    posts.forEach(function(po, i) {
      BOARD_CACHE[po.id] = po;
      var editable = isUpd ? IS_ADMIN : (IS_ADMIN || (po.email && String(po.email) === String(REQ.email)));
      h += '<tr class="__wpBdRow" data-i="' + i + '" style="cursor:pointer"><td style="color:#64748b">' + (posts.length - i) + '</td><td style="font-weight:600">' + esc(po.title) + '</td><td>' + esc(po.name) + '</td><td class="mono" style="color:#64748b">' + esc(po.ts) + '</td><td class="mono" style="color:#64748b;text-align:center" data-vc="' + esc(po.id) + '">' + (po.views || 0) + '</td></tr>';
      h += '<tr class="__wpBdBody" data-i="' + i + '" data-post="' + esc(po.id) + '" style="display:none"><td></td><td colspan="4" style="background:#F8FAFC;padding:12px"><div class="__wpBdText" data-i="' + i + '" style="white-space:pre-wrap;color:#334155;line-height:1.6">' + esc(po.body || '') + '</div>' + (editable ? '<div style="margin-top:8px;display:flex;gap:6px"><button class="wp-btn gh __wpBdEdit" data-id="' + esc(po.id) + '" style="padding:4px 11px;font-size:12px">수정</button><button class="wp-btn gh __wpBdDel" data-id="' + esc(po.id) + '" style="padding:4px 11px;font-size:12px;color:#b91c1c">삭제</button></div>' : '') + '<div style="margin-top:10px;border-top:1px solid #E2E8F0;padding-top:8px"><div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px">댓글</div><div class="__wpCmtList" data-post="' + esc(po.id) + '"></div><div style="display:flex;gap:6px;margin-top:6px"><input class="wp-inp __wpCmtIn" data-post="' + esc(po.id) + '" placeholder="댓글 입력" style="flex:1;height:32px"><button class="wp-btn ok __wpCmtBtn" data-post="' + esc(po.id) + '" style="height:32px">등록</button></div></div></td></tr>';
    });
    h += '</tbody></table>';
    el.innerHTML = h;
    [].forEach.call(el.querySelectorAll('.__wpBdRow'), function(row) {
      row.onclick = function() {
        var i = row.getAttribute('data-i');
        var bd = el.querySelector('.__wpBdBody[data-i="' + i + '"]');
        if (!bd) return;
        var show = (bd.style.display === 'none');
        bd.style.display = show ? 'table-row' : 'none';
        if (show && bd.getAttribute('data-loaded') !== '1') {
          bd.setAttribute('data-loaded', '1');
          var pid0 = bd.getAttribute('data-post');
          boardView(pid0).then(function(vc) { var vcell = el.querySelector('[data-vc="' + pid0 + '"]'); if (vcell) vcell.textContent = vc; }).catch(function() {});
          var cl = bd.querySelector('.__wpCmtList');
          cl.innerHTML = '<span style="color:#94a3b8;font-size:12px">불러오는 중…</span>';
          cmtList(bd.getAttribute('data-post')).then(function(cs) { renderCmts(cl, cs); }).catch(function() { cl.innerHTML = '<span style="color:#b00;font-size:12px">댓글 로드 실패</span>'; });
        }
      };
    });
    [].forEach.call(el.querySelectorAll('.__wpBdEdit'), function(b) {
      b.onclick = function(e) { e.stopPropagation(); boardWriteForm(type, BOARD_CACHE[b.getAttribute('data-id')]); try { document.getElementById('__wpBdWrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) {} };
    });
    [].forEach.call(el.querySelectorAll('.__wpBdDel'), function(b) {
      b.onclick = function(e) { e.stopPropagation(); if (!confirm('이 글을 삭제할까요? 되돌릴 수 없습니다.')) return; b.disabled = true; boardDelete(b.getAttribute('data-id')).then(function() { toast('삭제되었습니다', '#0a7d47'); loadBoard(type); }).catch(function(e2) { b.disabled = false; alert(e2.message); }); };
    });
    [].forEach.call(el.querySelectorAll('.__wpCmtBtn'), function(b) {
      b.onclick = function(e) {
        e.stopPropagation();
        var pid = b.getAttribute('data-post');
        var inp = el.querySelector('.__wpCmtIn[data-post="' + pid + '"]');
        var v = inp.value.trim();
        if (!v) return;
        b.disabled = true;
        cmtAdd(pid, v).then(function() { inp.value = ''; b.disabled = false; var cl = el.querySelector('.__wpCmtList[data-post="' + pid + '"]'); cmtList(pid).then(function(cs) { renderCmts(cl, cs); }); }).catch(function(e2) { b.disabled = false; alert(e2.message); });
      };
    });
    [].forEach.call(el.querySelectorAll('.__wpCmtIn'), function(inp) {
      inp.onclick = function(e) { e.stopPropagation(); };
      inp.onkeydown = function(e) { if (e.key === 'Enter') { e.preventDefault(); var pid = inp.getAttribute('data-post'); el.querySelector('.__wpCmtBtn[data-post="' + pid + '"]').click(); } };
    });
  }
  function boardWriteForm(type, ep) {
    var wrap = document.getElementById('__wpBdWrap');
    wrap.innerHTML = '<div class="wp-form"><b style="font-size:14px">' + (ep ? '글 수정' : '새 글') + '</b><div class="wp-fld" style="margin-top:8px"><span>제목</span><input id="__wpBdTitle" class="wp-inp"></div><div style="margin:10px 0"><div style="color:#475569;font-size:13px;margin-bottom:4px">내용</div><textarea id="__wpBdBodyIn" class="wp-inp" style="width:100%;height:120px"></textarea></div><div style="display:flex;gap:8px"><button id="__wpBdSave" class="wp-btn ok">' + (ep ? '수정 저장' : '등록') + '</button><button id="__wpBdCancel" class="wp-btn gh">취소</button></div></div>';
    if (ep) { document.getElementById('__wpBdTitle').value = ep.title || ''; document.getElementById('__wpBdBodyIn').value = ep.body || ''; }
    document.getElementById('__wpBdCancel').onclick = function() { wrap.innerHTML = ''; };
    document.getElementById('__wpBdSave').onclick = function() {
      var t = document.getElementById('__wpBdTitle').value.trim(), b = document.getElementById('__wpBdBodyIn').value.trim();
      if (!t) { toast('제목을 입력하세요', '#c0392b'); return; }
      var sb = this; sb.disabled = true; sb.textContent = '저장 중…';
      var pr = ep ? boardEdit(ep.id, t, b) : boardAdd(type, t, b);
      pr.then(function() { toast(ep ? '수정되었습니다' : '등록되었습니다', '#0a7d47'); wrap.innerHTML = ''; loadBoard(type); }).catch(function(e) { sb.disabled = false; sb.textContent = ep ? '수정 저장' : '등록'; alert(e.message); });
    };
  }
    function openBulkForm(action, brs) {
    var spec = ACTIONS[action];
    if (!spec) return;
    if (action === '배송취소' && !dcReady()) { dcLoadReasons(false).then(function() { openBulkForm(action, brs); }); return; }
    var box = document.getElementById('__wpForm');
    var qr = document.getElementById('__wpQr');
    if (qr) qr.style.display = 'none';
    var meta = '<div class="wp-meta"><b>일괄 대상 ' + brs.length + '개 거래처</b><br><span style="color:#475569">' + brs.map(function(b){return esc(b.name);}).join(', ') + '</span><br><b>요청자</b> ' + esc(REQ.dept) + ' / ' + esc(REQ.name) + '</div>';
    var fh = (spec.fields || []).map(fieldHtml).join('');
    if (spec.dc) fh = dcGuideHtml() + fh;
    box.innerHTML = '<div class="wp-form"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:15px">일괄 요청 · ' + esc(action) + '</b><button id="__wpBBack" class="wp-btn gh" style="padding:6px 12px">← 목록</button></div>' + meta + fh + '<div style="margin-top:12px;display:flex;gap:10px;align-items:center"><button id="__wpBSave" class="wp-btn ok">' + brs.length + '개 거래처에 일괄 제출</button><span id="__wpBProg" style="font-size:12.5px;color:#64748b"></span></div><div style="font-size:11.5px;color:#94a3b8;margin-top:6px">* 선택한 거래처 각각에 동일 내용으로 요청이 생성됩니다. (물류팀 승인 후 반영)</div></div>';
    document.getElementById('__wpBBack').onclick = function() { box.innerHTML = ''; if (qr) qr.style.display = 'block'; };
    (spec.fields || []).forEach(function(f) { if (f.type === 'days') bindDays(f.k); if (f.type === 'multi') bindMulti(f.k); if (f.type === 'addr') bindAddr(f.k); if (f.type === 'dates') bindDates(f.k); });
    if (spec.dc) dcDecorate('');
    document.getElementById('__wpBSave').onclick = function() {
      var self = this;
      if (spec.dc) dcAutoAdd();
      var vals = {}, parts = [];
      (spec.fields || []).forEach(function(f) { var el = document.getElementById('__wpf_' + f.k); var v = el ? el.value.trim() : ''; vals[f.k] = v; if (v) parts.push(f.k + ': ' + v); });
      var cyc = vals['변경주기'] || '', day = vals['변경요일'] || '';
      var DRX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
      if (action === '배송주기변경') {
        if (!cyc) { toast('변경 주기를 선택하세요', '#c0392b'); return; }
        if (!/^(매일|수기일정생성|계획일정없음)$/.test(cyc) && day.split(',').filter(Boolean).length === 0) { toast('배송요일을 선택하세요', '#c0392b'); return; }
      }
      if (action === '배송일정생성' && !vals['배송일']) { toast('배송일을 1개 이상 추가하세요', '#c0392b'); return; }
      if (action === '배송일정삭제' && !vals['삭제일']) { toast('삭제할 배송일을 1개 이상 추가하세요', '#c0392b'); return; }
      if (action === '배송일정변경' && (!DRX.test(vals['기존배송일']) || !DRX.test(vals['변경배송일']))) { toast('기존/변경 배송일을 선택하세요', '#c0392b'); return; }
      if (action === '배송메모' && !vals['메모내용']) { toast('메모 내용을 입력하세요', '#c0392b'); return; }
      if (spec.dc) { var _dcE0 = dcCheck(vals); if (_dcE0) { alert(_dcE0); return; } }
      if (!confirm(brs.length + '개 거래처에 [' + action + '] 요청을 일괄 생성합니다. 진행할까요?')) return;
      if (!REQ.email) { alert('요청자 정보를 아직 못 불러왔어요. 잠시 후 다시 시도하세요.'); return; }
      self.disabled = true;
      var prog = document.getElementById('__wpBProg');
      var ok = 0, fail = 0, idx = 0;
      /* 일괄도 단건과 같은 사전검증을 거친다 — 없던 배송일 변경·이미 있는 날짜 생성·발주 마감 지난 날짜 등은 여기서 걸러낸다
         (예전엔 일괄 경로만 검증을 건너뛰어 '배송일정 없는 날짜 변경' 요청이 그대로 들어왔다) */
      var bad = [], vi = 0;
      function vstep() {
        if (vi >= brs.length) { return afterValidate(); }
        var b0 = brs[vi];
        prog.textContent = '확인 중… ' + (vi + 1) + '/' + brs.length + ' (' + b0.name + ')';
        preValidate(action, b0, vals).then(function(res) {
          if (!res.ok) bad.push({ br: b0, msg: String(res.msg || '').replace(/^⛔\s*/, '') });
        }).catch(function(e) { bad.push({ br: b0, msg: '확인 실패: ' + ((e && e.message) || e) }); }).then(function() { vi++; vstep(); });
      }
      function afterValidate() {
        if (bad.length) {
          var badIds = bad.map(function(x) { return x.br.id; });
          var good = brs.filter(function(b1) { return badIds.indexOf(b1.id) < 0; });
          var lines = bad.slice(0, 12).map(function(x) { return '· ' + x.br.name + ' — ' + x.msg.split('\n')[0]; }).join('\n') + (bad.length > 12 ? '\n… 외 ' + (bad.length - 12) + '곳' : '');
          if (!good.length) { self.disabled = false; prog.textContent = ''; alert('⛔ 접수 불가 ' + bad.length + '곳 — 제출하지 않았습니다.\n\n' + lines); return; }
          if (!confirm('⛔ 접수 불가 ' + bad.length + '곳은 빼고 제출합니다.\n\n' + lines + '\n\n나머지 ' + good.length + '곳만 제출할까요?')) { self.disabled = false; prog.textContent = ''; return; }
          brs = good;
        }
        step();
      }
      function detailFor(br) {
        if (action === '배송주기변경') {
          return getCurrentCycle(br.id).then(function(cur) { var pre = []; if (cur) { pre.push('기존주기: ' + (cur.cyc || '-')); pre.push('기존요일: ' + ((cur.days && cur.days.length) ? cur.days.map(function(x){x=String(x).trim();return /요일$/.test(x)?x:(/^[월화수목금토일]$/.test(x)?x+'요일':x);}).join(',') : '-')); } return pre.concat(parts).join(' · '); }).catch(function() { return parts.join(' · '); });
        }
        if (action === '배송메모') {
          return getForm(br.id).then(function(f) { var cur = getVal(f, 'parkingMemo') || ''; return '기존메모: ' + (cur || '(없음)') + ' · 변경메모: ' + vals['메모내용']; }).catch(function() { return '변경메모: ' + vals['메모내용']; });
        }
        if (spec.dc) return Promise.resolve(dcDetail(vals, br, ''));
        return Promise.resolve(parts.join(' · '));
      }
      function step() {
        if (idx >= brs.length) {
          toast('일괄 제출 완료 · 성공 ' + ok + (fail ? (' · 실패 ' + fail) : ''), '#0a7d47');
          box.innerHTML = '<div class="wp-form"><b style="color:#0a7d47">완료 ' + ok + '건 제출' + (fail ? (' (실패 ' + fail + ')') : '') + '</b><div style="margin-top:10px"><button id="__wpBB2" class="wp-btn gh">← 목록으로</button></div></div>';
          document.getElementById('__wpBB2').onclick = function() { box.innerHTML = ''; if (qr) qr.style.display = 'block'; };
          return;
        }
        var br = brs[idx];
        prog.textContent = '제출 중… ' + (idx + 1) + '/' + brs.length + ' (' + br.name + ')';
        detailFor(br).then(function(detail) {
          return submitReq({ ts: now(), dept: REQ.dept, name: REQ.name, email: REQ.email, action: action, hot: br.hot, cold: br.cold, branchId: br.id, branchName: br.name, detail: detail });
        }).then(function() { ok++; }).catch(function() { fail++; }).then(function() { idx++; step(); });
      }
      vstep();
    };
  }
  function openForm(action, br, edit) {
    if (!br) return;
    /* 배송취소: 사유 목록(관리자 편집분)을 먼저 받아 드롭다운을 그린다 */
    if (action === '배송취소' && !dcReady()) { dcLoadReasons(false).then(function() { openForm(action, br, edit); }); return; }
    if (MODE !== 'requester' && !(edit && (edit.adminEdit || edit.adminEditOnly))) {
      alert('요청 제출은 요청자용 모드에서 하세요.');
      return;
    }
    var spec = ACTIONS[action];
    if (IS_ADMIN && !edit) { aijDirectWarm(action, br); }   /* 「바로 반영」 때 남길 AI 판단용 값 미리 읽기 */
    var box = document.getElementById('__wpForm');
    document.getElementById('__wpQr').style.display = 'none';
    var meta = '<div class="wp-meta"><b>거래처</b> ' + esc(br.name) + ' · 점포코드 ' + esc(br.hot) + (br.cold ? '/' + esc(br.cold) : '') + ' · 담당코스 ' + esc(br.course || '-') + '<br><span style="color:#94a3b8">' + esc(br.addr || '') + '</span><br><b>요청자</b> ' + esc(REQ.dept) + ' / ' + esc(REQ.name) + ' (' + esc(REQ.email) + ')</div>';

    function shell(inner, saveLabel) {
      var lbl = IS_ADMIN ? '바로 반영' : '요청 제출';
      var note = IS_ADMIN ?
        '* <b>반영요청</b> — 일반 요청자와 똑같이 큐에 올립니다. 관리자용 검토 화면에서 승인해야 오피스에 반영됩니다.<br>* <b>바로 반영</b> — 승인 절차 없이 위펀 오피스에 즉시 반영합니다.' :
        '* 제출하면 물류팀 승인 후 위펀 오피스에 반영됩니다.';
      var btns = (IS_ADMIN ? '<button id="__wpAsk" class="wp-btn gh">반영요청</button>' : '') + '<button id="__wpSave" class="wp-btn ok">' + lbl + '</button>';
      return '<div class="wp-form"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:15px">' + esc(action) + '</b><button id="__wpBack" class="wp-btn gh" style="padding:6px 12px">← 목록</button></div>' + meta + inner + '<div style="margin-top:12px;display:flex;gap:8px;align-items:center">' + btns + '</div><div style="font-size:11.5px;color:#94a3b8;margin-top:6px;line-height:1.7">' + note + '</div></div>';
    }
    /* 관리자가 [반영요청]을 눌렀는가 — true면 바로 반영하지 않고 일반 요청처럼 큐에 올린다 */
    var ASK = false;
    var DC_OK = false;   /* 배송취소: 날짜별 처리 확인창을 이미 띄웠으면 '바로 반영' 확인창은 건너뛴다 */

    function bind() {
      document.getElementById('__wpBack').onclick = function() {
        box.innerHTML = '';
        document.getElementById('__wpQr').style.display = 'block';
      };
      var _sv = document.getElementById('__wpSave');
      var _ak = document.getElementById('__wpAsk');
      if (_sv) { _sv.addEventListener('mousedown', function() { ASK = false; }); }   /* 바로 반영을 직접 누르면 항상 즉시반영 */
      if (_ak && _sv) {
        _ak.onclick = function() {
          ASK = true;
          _ak.disabled = true;
          _sv.click();                       /* 저장 로직은 한 곳(__wpSave)만 두고 모드만 바꾼다 */
          setTimeout(function() { if (_ak) { _ak.disabled = false; } }, 1500);
        };
      }
      if (spec.deeplink) {
        var ob = document.getElementById('__wpOpen');
        if (ob) ob.onclick = function() {
          ob.disabled = true;
          var o = ob.textContent;
          ob.textContent = '여는 중…';
          openSchedule(br.id).then(function() {
            ob.disabled = false;
            ob.textContent = o;
          });
        };
      }
    }

    function successScreen(msg) {
      box.innerHTML = '<div class="wp-form"><b style="color:#0a7d47">' + msg + '</b><div style="margin-top:10px"><button id="__wpBack2" class="wp-btn gh">← 목록으로</button></div></div>';
      document.getElementById('__wpBack2').onclick = function() {
        box.innerHTML = '';
        document.getElementById('__wpQr').style.display = 'block';
      };
    }

    function doSubmit(detail) {
      var sb = document.getElementById('__wpSave');
      if (!REQ.email) {
        sb.disabled = true;
        sb.textContent = '요청자 확인 중…';
        ensureProfile().then(function() {
          if (!REQ.email) {
            sb.disabled = false;
            sb.textContent = (IS_ADMIN ? '바로 반영' : '요청 제출');
            alert('요청자 정보를 아직 불러오지 못했습니다. 로그인 상태 확인 후 다시 시도해주세요.');
            return;
          }
          applyAccess();
          doSubmit(detail);
        });
        return;
      }
      var o = {
        ts: now(),
        dept: REQ.dept,
        name: REQ.name,
        email: REQ.email,
        action: action,
        hot: br.hot,
        cold: br.cold,
        branchId: br.id,
        branchName: br.name,
        detail: detail
      };
      /* 확인창에서 [취소]하면 '확인 중…'으로 잠긴 버튼을 되돌린다 */
      function unlockBtns() {
        if (sb) { sb.disabled = false; sb.textContent = (IS_ADMIN ? '바로 반영' : '요청 제출'); }
        var ab = document.getElementById('__wpAsk'); if (ab) { ab.disabled = false; ab.textContent = '반영요청'; }
      }
      /* 반영 희망일을 기본값(평일 D+1 / 오늘)과 다르게 골랐으면 한 번 더 확인 —
         "왜 아직 반영 안 됐냐" 문의의 대부분이 희망일을 뒤로 잡아놓고 잊는 경우라, 날짜를 눈에 박고 제출하게 한다. */
      var _d1v = String(detailGet(detail, '반영예정일') || '').trim().slice(0, 10);
      var _d1sp = ACTIONS[action];
      var _d1def = (_d1sp && _d1sp.d1) ? (_d1sp.passthru ? workdayD1Str() : cutoffMinDate()) : '';
      if (_d1v && _d1def && _d1v !== _d1def && !(IS_ADMIN && !ASK)) {
        var _d1g = dayGap(_d1v), _d1dow = DOWK[new Date(+_d1v.slice(0, 4), +_d1v.slice(5, 7) - 1, +_d1v.slice(8, 10)).getDay()];
        if (!confirm('⚠ 반영 희망일 확인\n\n[' + action + '] ' + br.name + '\n\n이 요청은 ' + _d1v + '(' + _d1dow + ')' + (_d1g > 0 ? ' · D-' + _d1g : '') + '에 위펀 오피스에 반영됩니다.\n' +
            '그 전까지는 지금 정보 그대로 배송되고, 그날 이전에는 반영되지 않습니다.\n\n' +
            '이 날짜가 맞으면 [확인]을 눌러 요청하세요.\n바로 반영하려는 거면 [취소] 후 반영 희망일을 ' + _d1def + '로 바꿔주세요.')) { unlockBtns(); return; }
      }
      if (edit && edit.id) o.id = edit.id;
      if (edit && edit.adminEditOnly) {
        sb.disabled = true;
        sb.textContent = '저장 중…';
        editDetail(edit.id, o.detail, REQ.name).then(function() {
          toast('✓ 요청 내용 수정됨 (대기 유지)', '#0a7d47');
          if (typeof viewReview === 'function') { viewReview(); } else { successScreen('✓ 요청 내용이 수정됐습니다. 물류승인을 진행하세요.'); }
        }).catch(function(e) {
          sb.disabled = false;
          sb.textContent = (IS_ADMIN ? '바로 반영' : '요청 제출');
          alert('저장 실패: ' + (e && e.message || e));
        });
        return;
      }
      if (edit && edit.adminEdit) {
        /* 수정승인 — AI 반려인데 승인하거나, AI 승인인데 내용을 고쳐 승인하면 사유를 받는다 */
        if (!detailGet(edit.prefill, '예약승인') && !aijAskWhy(edit.id, '승인', aijFixedReal(edit.prefill, o.detail))) { unlockBtns(); return; }
        var _bk2 = mustBook(action, o.detail);
        if (_bk2) {
          if (!confirm('[' + action + '] 예약 승인\n' + bookMsg(d1Of(o), _bk2, action) + '\n수정 내용을 저장하고 예약으로 둡니다.\n\n진행할까요?')) { unlockBtns(); return; }
          sb.disabled = true;
          sb.textContent = '예약 중…';
          editDetail(edit.id, withBooking(o.detail, _bk2, REQ.name), REQ.name).then(function() {
            toast('✓ 수정 저장 · ' + _bk2 + ' 반영 예약', '#0a7d47');
            if (typeof viewReview === 'function') { try { viewReview(); } catch (ve) {} } else { successScreen('✓ 수정 저장 · ' + _bk2 + ' 반영으로 예약됐습니다.'); }
          }).catch(function(e) {
            sb.disabled = false; sb.textContent = (IS_ADMIN ? '바로 반영' : '요청 제출');
            alert('저장 실패: ' + (e && e.message || e));
          });
          return;
        }
        if (!confirm('[' + action + '] 수정 후 승인 · 위펀 오피스 반영 — ' + (br.name || '') + ' 진행할까요?')) { unlockBtns(); return; }
        sb.disabled = true;
        sb.textContent = '반영 중…';
        var _cmE = action === '수기피킹' && cmIs(br);
        (_cmE ? cmPriceParam(o.detail) : Promise.resolve(null)).then(function(pp) {
          return runActionCore(o).then(function(note) {
            return editApprove(edit.id, o.detail, REQ.name, (note || '') + ' · 수정반영', pp || undefined);
          });
        }).then(function(ej) {
          if (_cmE && ej && ej.po && (ej.po.st !== 'done' || (ej.po.so && !ej.po.so.ok))) { alert('수정 승인은 됐지만 시너지 쪽이 끝나지 않았습니다.\n\n' + (ej.po.text || '') + '\n\n완료 목록에서 [시너지 발주 다시 보내기]를 눌러 주세요.'); }
          toast('✓ 수정 반영 완료', '#0a7d47');
          if (typeof viewReview === 'function') { try { viewReview(); } catch (ve) {} } else { successScreen('✓ 수정 후 승인 · 위펀 오피스에 반영됐습니다.'); }
        }).catch(function(e) {
          if (e && e.cmPrice) { sb.disabled = false; sb.textContent = (IS_ADMIN ? '바로 반영' : '요청 제출'); unlockBtns(); alert(e.message); return; }
          sb.textContent = '반영 확인 중…';
          afterWriteFail(e, edit.id, '✓ 수정 반영 완료 (응답 지연 → 서버에서 확인됨)', '반영 실패', function(msg) {
            toast(msg, '#0a7d47');
            if (typeof viewReview === 'function') { try { viewReview(); } catch (ve) {} } else { successScreen(msg); }
          }, function(msg) {
            sb.disabled = false;
            sb.textContent = (IS_ADMIN ? '바로 반영' : '요청 제출');
            alert(msg);
          });
        });
        return;
      }
      if (IS_ADMIN && !ASK) {
        var _bk = mustBook(action, o.detail);
        if (_bk) {
          if (!confirm('[' + action + '] 예약\n' + bookMsg(d1Of(o), _bk, action) + '\n\n예약으로 등록할까요? ([예약] 탭에서 볼 수 있습니다)')) { unlockBtns(); return; }
          o.detail = withBooking(o.detail, _bk, REQ.name);
          sb.disabled = true;
          sb.textContent = '예약 중…';
          submitReq(o).then(function() {
            toast('✓ 예약 등록 · ' + _bk + ' 반영 예정', '#0a7d47');
            successScreen('✓ ' + _bk + ' 오전 10시 자동 반영으로 예약됐습니다. [배송요청검토 › 예약]에서 확인할 수 있습니다.');
          }).catch(function(e) {
            sb.disabled = false; sb.textContent = '바로 반영';
            alert('예약 등록 실패: ' + (e && e.message || e));
          });
          return;
        }
        /* 물류팀 = 승인 없이 바로 반영 */
        if (action === '주소변경') {
          if (confirm('코스를 바꾸시겠습니까? (주소 변경으로 배송코스가 달라지면 새 코스를 입력하세요)')) {
            var nc = prompt('새 코스(우린배송담당)를 입력하세요.', br.course || '');
            if (nc !== null && nc.trim()) o._newCourse = nc.trim();
          }
        }
        if (!DC_OK && !confirm('물류팀 계정이라 승인 없이 바로 반영합니다.\n[' + action + '] ' + br.name + '\n진행할까요?')) {
          unlockBtns(); return;
        }
        sb.disabled = true;
        sb.textContent = '반영 중…';
        var _cmD = action === '수기피킹' && cmIs(br);
        (_cmD ? cmPriceParam(o.detail) : Promise.resolve(null)).then(function(pp) {
          /* AI 판단은 위펀오피스에 쓰기 전 값으로 구해 둔다 (쓰고 나면 지금 값 · 일정이 바뀐다) */
          return aijDirectJ(o).then(function(_dj) {
            return runActionCore(o).then(function(note) {
              return submitReq(o).then(function(r) {
                if (r && r.id) { aijDirectSet(r.id, o, _dj); return decideReq(r.id, '완료', (note || '') + ' · 직접반영', r && r.slackTs, pp || undefined); }
              }).catch(function() {});
            });
          });
        }).then(function() {
          toast('✓ 위펀 오피스에 바로 반영됐습니다', '#0a7d47');
          successScreen('✓ 위펀 오피스에 바로 반영됐습니다.');
          curePop(action, o.detail, br.name);
        }).catch(function(e) {
          sb.disabled = false;
          sb.textContent = '바로 반영';
          alert('반영 실패: ' + (e && e.message || e));
        });
        return;
      }
      sb.disabled = true;
      sb.textContent = '제출 중…';
      submitReq(o).then(function() {
        toast('✓ ' + action + ' 요청이 제출됐습니다', '#0a7d47');
        successScreen(IS_ADMIN ?
          '✓ 반영요청으로 접수됐습니다. 관리자용 검토 화면에서 승인해야 오피스에 반영됩니다.' :
          '✓ 요청이 제출됐습니다. 관리자 승인 대기 중입니다.');
        curePop(action, o.detail, br.name);
      }).catch(function(e) {
        sb.disabled = false;
        sb.textContent = (IS_ADMIN ? '바로 반영' : '요청 제출');
        alert('제출 실패: ' + e.message);
      });
    }
    if (spec.memo) {
      box.innerHTML = shell('<div style="color:#94a3b8;padding:8px">기존 배송메모 불러오는 중…</div>', '요청 제출');
      bind();
      document.getElementById('__wpSave').disabled = true;
      getForm(br.id).then(function(form) {
        var cur = (form.querySelector('[name="parkingMemo"]') || {}).value || '';
        var inner = '<div style="margin:6px 0"><div style="color:#475569;font-size:13px;margin-bottom:4px">기존 메모 (참고)</div><div style="background:#fff;border:1px dashed #cbd5e1;border-radius:8px;padding:8px;font-size:12.5px;white-space:pre-wrap;color:#64748b;max-height:120px;overflow:auto">' + (esc(cur) || '<span style=\"color:#cbd5e1\">(비어 있음)</span>') + '</div></div><div style="margin:10px 0"><div style="color:#475569;font-size:13px;margin-bottom:4px">배송메모 (수정 후 제출 → 승인 시 반영)</div><textarea id="__wpf_메모내용" class="wp-inp" style="width:100%;height:130px;font-family:inherit"></textarea></div>' +
          /* 배송메모 예약 (26.12.28) — 반영 희망일을 고르면 그날 배송부터 새 메모. 오피스 반영은 희망일 전 영업일 10시(자동) */
          '<div id="__wpf_메모예약상자" style="margin:10px 0 4px;padding:11px 13px;border:2px solid #C7D2FE;background:#EEF2FF;border-radius:8px">' +
          '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;color:#312E81;font-size:15px;font-weight:800"><input type="checkbox" id="__wpf_메모예약" style="cursor:pointer;width:17px;height:17px"> 배송메모 예약</label>' +
          '<div style="font-size:13px;color:#3730A3;margin-top:4px">체크하고 날짜를 고르면 <b>그날 배송부터</b> 새 메모가 적용됩니다. 체크하지 않으면 승인되는 <b>즉시 반영됩니다.</b> <b>하루만</b> 해당하는 요청은 아래 <b>「1회성 요청사항」</b>에 적어 주세요.</div>' +
          '<div id="__wpf_메모예약줄" style="display:none;margin-top:10px;gap:9px;align-items:center;flex-wrap:wrap"><span style="font-size:14px;font-weight:800;color:#312E81;flex:none">언제 배송부터</span><input id="__wpf_반영예정일" class="wp-inp" type="date" style="width:190px;font-weight:700;font-size:14px"><span id="__wpf_반영예정일_dow" style="display:none"></span><span id="__wpf_반영예정일_note" style="font-size:14px;color:#312E81"></span></div></div>' +
          /* 1회성 요청은 영구 배송메모에 섞지 않고 따로 받는다 → 접수 슬랙에 배차담당 태그 (정소민 요청 2026-11) */
          '<div style="margin:12px 0 4px;padding:10px 12px;border:1px solid #FDE68A;background:#FFFBEB;border-radius:8px"><div style="color:#92400E;font-size:13px;font-weight:700;margin-bottom:6px">1회성 요청사항 <span style="font-weight:400;color:#B45309;font-size:12px">이번 배송에만 해당 · 배송메모에 저장되지 않고 배차담당에게 전달</span></div>' +
          '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><span style="font-size:12.5px;color:#475569;width:64px;flex:none">대상 배송일</span><input id="__wpf_1회성배송일" class="wp-inp" type="date" style="width:180px"><span id="__wpf_1회성배송일_dow" style="font-size:13px;font-weight:700;color:#1f4e78"></span></div>' +
          '<textarea id="__wpf_1회성요청" class="wp-inp" placeholder="예) 11/4 배송건 중 엑스봉지(중)는 냉장고 말고 실온에 진열" style="width:100%;height:70px;font-family:inherit;min-height:70px"></textarea></div>';
        box.innerHTML = shell(inner, '요청 제출');
        bind();
        var _cur = cur, _prevNew = '';
        var _1d = document.getElementById('__wpf_1회성배송일'), _1t = document.getElementById('__wpf_1회성요청'), _1w = document.getElementById('__wpf_1회성배송일_dow');
        _1d.min = todayStr();
        var _1dw = function() { _1w.textContent = _1d.value ? '(' + DOWK[new Date(+_1d.value.slice(0, 4), +_1d.value.slice(5, 7) - 1, +_1d.value.slice(8, 10)).getDay()] + ')' : ''; };
        _1d.addEventListener('change', _1dw);
        var _bdEl = document.getElementById('__wpf_반영예정일'), _bdW = document.getElementById('__wpf_반영예정일_dow'), _bdN = document.getElementById('__wpf_반영예정일_note');
        _bdEl.min = todayStr();
        var _bkCk = document.getElementById('__wpf_메모예약'), _bkRow = document.getElementById('__wpf_메모예약줄');
        var _bdw = function() {
          var v = _bdEl.value || '';
          _bdW.textContent = v ? '(' + DOWK[new Date(+v.slice(0, 4), +v.slice(5, 7) - 1, +v.slice(8, 10)).getDay()] + ')' : '';
          var ad = v ? bookApplyDate(v, '배송메모') : '';
          var vd = v ? (+v.slice(5, 7)) + '/' + (+v.slice(8, 10)) + _bdW.textContent : '';
          _bdN.innerHTML = !v ? '' : (offDayLabel(v) ? '<b style="color:#B91C1C">⛔ ' + esc(vd) + '은 배송이 없는 날(' + esc(offDayLabel(v)) + ')입니다. 배송일을 골라 주세요</b>' :
            (dayGap(ad) > 0 ? '<b style="font-size:15px;background:#FEF08A;padding:1px 5px;border-radius:4px">' + esc(vd) + ' 배송부터 새 메모</b>로 나갑니다 · 그 전 배송은 <b>지금 메모 그대로</b>' + (IS_ADMIN ? ' <span style="font-size:12px;color:#4338CA">(위펀오피스 반영 ' + esc(ad.slice(5).replace('-', '/')) + ' 오전 10시)</span>' : '') : '<b>' + esc(vd) + '은 날짜가 가까워 승인되는 즉시 반영됩니다</b>'));
        };
        var _bkBox = document.getElementById('__wpf_메모예약상자');
        var _bkw = function() { _bkRow.style.display = _bkCk.checked ? 'flex' : 'none'; if (_bkBox) _bkBox.style.borderColor = _bkCk.checked ? '#6366F1' : '#C7D2FE'; if (!_bkCk.checked) { _bdEl.value = ''; _bdw(); } };
        _bkCk.addEventListener('change', _bkw);
        _bdEl.addEventListener('change', _bdw);
        if (edit && edit.prefill != null) {
          var _pf = String(edit.prefill);
          if (_pf.indexOf('변경메모: ') > -1) { _prevNew = memoNewOf(_pf); var _gm = memoOldOf(_pf); if (_gm != null) _cur = _gm; } else { _prevNew = _pf; }
          /* 예약된 메모를 다시 고칠 때는 기존메모를 지금 오피스 값으로 맞춘다 — 그 사이 바뀐 메모를 보고 합쳐 저장하도록 */
          if (bookedOf({ detail: _pf })) _cur = cur;
          _1d.value = memoOnce(_pf).d; _1t.value = memoOnce(_pf).t; _1dw();
          _bdEl.value = d1Of({ detail: _pf }); _bkCk.checked = !!_bdEl.value; _bkRow.style.display = _bkCk.checked ? 'flex' : 'none'; if (_bkBox) _bkBox.style.borderColor = _bkCk.checked ? '#6366F1' : '#C7D2FE'; _bdw();
        }
        document.getElementById('__wpf_메모내용').value = (edit ? _prevNew : _cur);
        document.getElementById('__wpSave').onclick = function() {
          var _nv = document.getElementById('__wpf_메모내용').value;
          var _ot = String(_1t.value || '').replace(/·/g, ',').trim(), _od = _1d.value || '';
          if (_od && !_ot) { alert('1회성 요청 내용을 적어주세요. (대상 배송일만 고르고 내용이 비어 있어요)'); return; }
          if (!_ot && _nv.trim() === String(_cur || '').trim()) { alert('바뀐 내용이 없어요. 배송메모를 고치거나 1회성 요청사항을 적어주세요.'); return; }
          var _bd = _bkCk.checked ? (_bdEl.value || '') : '';
          if (_bkCk.checked && !_bd) { alert('「배송메모 예약」을 체크하셨습니다.\n언제 배송부터 새 메모를 쓸지 날짜를 골라 주세요. (즉시 반영하려면 체크를 풀어 주세요)'); return; }
          if (_bd && offDayLabel(_bd)) { alert('고른 날짜가 배송이 없는 날(' + offDayLabel(_bd) + ')입니다.\n새 메모가 처음 적용될 배송일을 골라 주세요.'); return; }
          if (_bd && _bd < todayStr()) { alert('고른 날짜가 지난 날짜입니다. 다시 골라 주세요.'); return; }
          if (_bd && _ot) { alert('배송메모 예약과 1회성 요청사항은 한 요청에 같이 넣을 수 없습니다.\n\n예약 메모는 적용일 직전까지 기다렸다가 처리돼서, 1회성 요청이 제때 전달되지 않습니다.\n따로 나눠서 요청해 주세요.'); return; }
          var _bad = _bd ? bookApplyDate(_bd, '배송메모') : '';
          if (_bd && dayGap(_bad) > 0 && !(IS_ADMIN && !ASK) && !(edit && (edit.adminEdit || edit.adminEditOnly))) {
            if (!confirm('⚠ 배송메모 예약 확인\n\n[배송메모] ' + br.name + '\n\n새 메모는 ' + _bd + '(' + DOWK[new Date(+_bd.slice(0, 4), +_bd.slice(5, 7) - 1, +_bd.slice(8, 10)).getDay()] + ') 배송부터 적용됩니다.\n' +
                '그 전 배송은 지금 메모 그대로 나갑니다.\n\n' +
                '이 날짜가 맞으면 [확인]을 눌러 요청하세요.\n즉시 반영하려는 거면 [취소] 후 「배송메모 예약」 체크를 풀어 주세요.')) { return; }
          }
          doSubmit('기존메모: ' + (_cur || '(없음)') + (_bd ? ' · 반영예정일: ' + _bd : '') + (_ot ? (_od ? ' · 1회성배송일: ' + _od : '') + ' · 1회성요청: ' + _ot : '') + ' · 변경메모: ' + _nv);
        };
      }).catch(function(e) {
        box.innerHTML = shell('<div style="color:#b00;padding:8px">메모 불러오기 실패: ' + esc(e.message) + '</div>', '요청 제출');
        bind();
      });
      return;
    }
    if (spec.picking) {
      openPickingForm(br, meta, shell, bind, doSubmit, box, edit && edit.prefill);
      return;
    }
    var fh = (spec.fields || []).map(fieldHtml).join('');
    if (spec.dc) fh = dcGuideHtml() + fh;
    if (spec.d1) {
      fh = '<div id="__wpD1Note" style="background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:9px;padding:9px 11px;font-size:12.5px;margin:2px 0 4px;line-height:1.6"></div>' + fh;
    }
    box.innerHTML = shell(fh, '요청 제출');
    bind();
    var _schedDates = [];
    if (/^배송일정/.test(action) || action === '배송취소') {
      var _sbx = document.createElement('div');
      _sbx.style.cssText = 'background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;font-size:12.5px;color:#475569;margin:2px 0 10px;box-shadow:0 1px 3px rgba(15,23,42,.06)';
      _sbx.textContent = '기존 배송일정 불러오는 중…';
      box.insertBefore(_sbx, box.firstChild);
      resolveSid(br.id, br.name).then(function(_ids) {
        if (!_ids.length) { _sbx.textContent = '기존 배송일정: (서비스 없음)'; return; }
        return getScheduleEvents(_ids[0]).then(function(_evs) {
          var _dl = _evs.map(function(e) { return e.deliveryDate; }).filter(function(v, i, a) { return a.indexOf(v) === i; }).sort();
          _schedDates = _dl;
          _sbx.innerHTML = '<div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:10px">📅 기존 배송일정 <span style="color:#0EA5E9">' + _dl.length + '건</span></div><div class="__wpCalHost"></div>';
          buildSchedCal(_sbx.querySelector('.__wpCalHost'), _dl);
        });
      }).catch(function() { _sbx.textContent = '기존 배송일정: 불러오기 실패'; });
    }
    /* 바꾸기 전에 지금 뭘로 돌고 있는지 보여준다 — 오피스를 따로 안 열어봐도 되게 */
    if (action === '배송주기변경') {
      var _cyEl = document.getElementById('__wpf_변경주기');
      if (_cyEl && _cyEl.parentNode) {
        var _cbx = document.createElement('div');
        _cbx.style.cssText = 'background:#F8FAFC;border:1px solid #E2E8F0;border-radius:9px;padding:9px 12px;font-size:12.5px;color:#64748b;margin:2px 0 6px;line-height:1.6';
        _cbx.textContent = '현재 배송주기 불러오는 중…';
        _cyEl.parentNode.parentNode.insertBefore(_cbx, _cyEl.parentNode);
        getCurrentCycle(br.id).then(function(cur) {
          if (!cur || !cur.cyc) { _cbx.innerHTML = '<b style="color:#0f172a">현재 배송주기</b> <span style="color:#94a3b8">확인되지 않음</span>'; return; }
          var _ds = (cur.days && cur.days.length) ? cur.days.map(function(x) { return String(x).trim().replace(/요일$/, ''); }).join('·') : '';
          _cbx.innerHTML = '<b style="color:#0f172a">현재 배송주기</b> &nbsp;<span style="font-weight:800;color:#1f4e78;font-size:13.5px">' + esc(cur.cyc) + '</span>' +
            (_ds ? (' <span style="color:#cbd5e1">|</span> <span style="font-weight:800;color:#1f4e78;font-size:13.5px">' + esc(_ds) + '</span>') : '');
        }).catch(function() { _cbx.innerHTML = '<b style="color:#0f172a">현재 배송주기</b> <span style="color:#b45309">불러오기 실패</span>'; });
      }
    }
    (spec.fields || []).forEach(function(f) {
      if (f.type === 'days') bindDays(f.k);
      if (f.type === 'multi') bindMulti(f.k);
      if (f.type === 'addr') bindAddr(f.k);
      if (f.type === 'dates') bindDates(f.k);
      if (f.type === 'date') {
        var el = document.getElementById('__wpf_' + f.k);
        if (el) {
          if (f.min3) {
            /* 첫배송일: 요청자는 D+3 영업일부터. 관리자 수정승인은 현장 사정을 아는 사람이 고치는 거라 D+1부터 연다 */
            var _m3 = (edit && (edit.adminEdit || edit.adminEditOnly)) ? workdayD1Str() : firstDeliveryStr();
            el.min = _m3; el.setAttribute('data-min', _m3);
            /* 기본값을 넣지 않는다 — '비우면 물류팀이 배정'인데 날짜가 미리 채워져 비울 방법이 없었다(영업 지적 2026-10).
               고른 날짜를 지우려면 [비우기]. */
            var _clr = document.getElementById('__wpf_' + f.k + '_clr');
            if (_clr) { _clr.onclick = (function(inp) { return function() { inp.value = ''; inp.dispatchEvent(new Event('change')); }; })(el); }
          }
          if (f.dmin) {
            var _mn = f.d0 ? cutoffMinDate() : workdayD1Str();
            el.min = _mn; el.setAttribute('data-min', _mn);
            if (!el.value) { el.value = _mn; }
          }
          if (f.dmin || f.min3) {
            /* 주말·공휴일은 배송이 없다. 달력에서 개별 날짜를 막을 방법이 없으니 고르는 즉시 다음 영업일로 맞춘다. */
            el.addEventListener('change', function() {
              var v = el.value;
              if (!v) { return; }
              var lb = offDayLabel(v);
              if (!lb) { return; }
              var nv = pushOffDay(v);
              el.value = nv;
              toast(v.slice(5).replace('-', '/') + '은 ' + lb + '이라 ' + nv.slice(5).replace('-', '/') + '로 맞췄습니다', '#B45309');
            });
          }
          var dowEl = document.getElementById('__wpf_' + f.k + '_dow');
          if (dowEl) {
            var upd = function() { dowEl.textContent = el.value ? ('(' + DOWK[new Date(el.value.slice(0,4), +el.value.slice(5,7) - 1, +el.value.slice(8,10)).getDay()] + ')') : ''; };
            el.addEventListener('change', upd);
            el.addEventListener('input', upd);
            upd();
          }
          if (f.dmin) {
            var noteEl = document.getElementById('__wpD1Note');
            var upd2 = function() {
              if (!noteEl) return;
              var v = el.value || (f.d0 ? cutoffMinDate() : workdayD1Str()), g = dayGap(v);
              noteEl.innerHTML = g > 0 ?
                ('📅 <b>' + esc(v) + '부터</b> 적용됩니다. 그 전까지는 기존 정보 그대로 배송됩니다.' + (action === '배송주기변경' ? '<br><span style="color:#B45309">오피스 반영은 <b>' + esc(bookApplyDate(v)) + ' 10시</b>(2영업일 전, 발주 배치 전)에 자동으로 됩니다. 그날 배송부터 새 주기로 나가려면 이 날짜를 <b>첫 배송일</b>로 넣으세요.</span>' : '')) :
                (f.d0 ?
                  ('ℹ️ <b>오늘(' + esc(v) + ')</b>부터 적용됩니다. 승인되는 즉시 위펀 오피스에 반영됩니다.<br>' +
                   '<span style="color:#B45309">나중부터 바뀌는 건이면 위 <b>반영 희망일</b>을 그 날짜로 바꿔주세요.</span>') :
                  ('ℹ️ 변경 내용은 <b>' + esc(v) + '</b>에 반영됩니다. (자회사 코드전달 일괄입력)<br>' +
                   '<span style="color:#B45309">나중부터 바뀌는 건이면 위 <b>반영 희망일</b>을 그 날짜로 바꿔주세요.</span>'));
            };
            el.addEventListener('change', upd2);
            el.addEventListener('input', upd2);
            upd2();
          }
        }
      }
    });
    if (edit && edit.prefill) {
      var _pfm = {};
      String(edit.prefill).split(' · ').forEach(function(pp) { pp = pp.trim(); var ix = pp.indexOf(':'); if (ix < 0) return; _pfm[pp.slice(0, ix).trim()] = pp.slice(ix + 1).trim(); });
      (spec.fields || []).forEach(function(f) { var el = document.getElementById('__wpf_' + f.k); if (el && _pfm[f.k] != null && _pfm[f.k] !== '') el.value = _pfm[f.k]; });
    }
    if (spec.dc) { dcDecorate(edit && edit.prefill ? detailGet(edit.prefill, '취소사유') : ''); if (edit && edit.prefill) dcPrefillDates(edit.prefill); }
    if (action === '신규코드발급') {
      serviceInfo(br.id, br.name).then(function(si) {
        var be = document.getElementById('__wpf_월예산');
        if (be && si && si.budget) be.value = si.budget;
      }).catch(function() {});
    }
          (function() { var cs = document.getElementById('__wpf_변경주기') || document.getElementById('__wpf_요청주기'); var dk = document.getElementById('__wpf_변경요일') ? '변경요일' : (document.getElementById('__wpf_정기배송요일') ? '정기배송요일' : ''); if (!cs || !dk) return; var di = document.getElementById('__wpf_' + dk); var df = di ? di.closest('.wp-fld') : null; function sync() { var nd = /^(매일|수기일정생성|계획일정없음)$/.test(cs.value || ''); if (df) df.style.display = nd ? 'none' : ''; if (nd && di) di.value = ''; } cs.onchange = sync; sync(); })();
document.getElementById('__wpSave').onclick = function() {
      var self = this;
      if (spec.dc) dcAutoAdd();
      var vals = {},
        parts = [];
      (spec.fields || []).forEach(function(f) {
        var el = document.getElementById('__wpf_' + f.k);
        var v = el ? el.value.trim() : '';
        vals[f.k] = v;
        if (v) parts.push(f.k + ': ' + v);
      });
      /* 필수값 검사 — 빈 채로 요청이 올라가면 물류팀이 되물어야 한다 */
      /* 영업 이관 시 요일·첫배송일은 선택 사항(대표님 지시, 2026-10) — 물류팀이 수정승인에서 배정한다.
         그래서 reqAdmin 항목은 관리자 수정승인 폼에서만 필수다. */
      var ADM_EDIT = !!(edit && (edit.adminEdit || edit.adminEditOnly));
      var miss = (spec.fields || []).filter(function(f) {
        if (!f.req && !(f.reqAdmin && ADM_EDIT) && !(f.reqFn && f.reqFn(vals, br))) { return false; }
        /* reqIf: 지정한 항목이 채워진 경우에만 필수 (예: 설비가 있어야 설치일이 의미 있음) */
        if (f.reqIf) {
          var g = vals[f.reqIf] || '';
          if (!g || g === '없음') { return false; }
        }
        return !vals[f.k];
      }).map(function(f) { return f.label || f.k; });
      /* missMsg: 비어 있을 때 어떻게 채우면 되는지 그 자리에서 알려 준다 (예: 설비가 없으면 「없음」) */
      var missTips = (spec.fields || []).filter(function(f) { return f.missMsg && miss.indexOf(f.label || f.k) > -1; }).map(function(f) { return f.missMsg; });
      var _mix = (spec.fields || []).filter(function(f) { return f.type === 'multi' && multiNoneMix(vals[f.k]); })[0];
      if (!miss.length && _mix) {
        alert('「' + (_mix.label || _mix.k) + '」에서 「없음」과 다른 항목을 같이 고를 수 없습니다.\n설비가 없으면 「없음」만, 있으면 해당 설비만 선택해 주세요.');
        var _me = document.getElementById('__wpf_' + _mix.k);
        if (_me && _me.focus) { try { _me.focus(); } catch (_mf) {} }
        return;
      }
      if (miss.length) {
        alert('빈 값을 확인하세요.\n\n다음 항목을 입력해주세요\n · ' + miss.join('\n · ') + (missTips.length ? '\n\n※ ' + missTips.join('\n※ ') : ''));
        var _fe = document.getElementById('__wpf_' + (spec.fields || []).filter(function(f) { return (f.label || f.k) === miss[0]; })[0].k);
        if (_fe && _fe.focus) { try { _fe.focus(); } catch (_ff) {} }
        return;
      }
      /* telFn: 조건에 해당하면 전화번호(숫자 9자리 이상)여야 한다 — 「모름」 같은 글자로 필수를 넘기지 못하게 */
      var badTel = (spec.fields || []).filter(function(f) { return f.telFn && f.telFn(vals, br) && !telOk(vals[f.k]); })[0];
      if (badTel) {
        alert('「' + (badTel.label || badTel.k) + '」에 전화번호를 입력해주세요.\n예: 010-1234-5678');
        var _te = document.getElementById('__wpf_' + badTel.k);
        if (_te && _te.focus) { try { _te.focus(); } catch (_tf) {} }
        return;
      }
      var cycV = vals['변경주기'] || vals['요청주기'] || '',
        dayV = vals['변경요일'] || vals['정기배송요일'] || '';
      if (/^매월/.test(cycV) && dayV && dayV.split(',').filter(Boolean).length > 1) {
        toast('매월 주기는 배송요일을 1개만 선택하세요', '#c0392b');
        return;
      }
      if (cycV && !/^(매일|수기일정생성|계획일정없음)$/.test(cycV) && dayV.split(',').filter(Boolean).length === 0) {
        /* 신규코드발급(영업 이관)은 요일을 비워도 올라간다 — 승인 시 물류팀이 수정승인에서 배정 */
        if (!(action === '신규코드발급' && !ADM_EDIT)) {
          toast('배송요일을 선택하세요 (요일 미선택 시 반영 불가)', '#c0392b');
          return;
        }
      }
      if (spec.dc) { var _dcE = dcCheck(vals); if (_dcE) { alert(_dcE); return; } }
      self.disabled = true;
      var o0 = self.textContent;
      self.textContent = '확인 중…';
      preValidate(action, br, vals).then(function(res) {
        if (!res.ok) {
          self.disabled = false;
          self.textContent = o0;
          if (res.alert) { alert(res.msg); } else { toast(res.msg, '#c0392b'); }
          return;
        }
        if (spec.dc) {
          var _dcMode = (edit && (edit.adminEdit || edit.adminEditOnly)) ? 'quiet' : ((IS_ADMIN && !ASK) ? 'direct' : 'submit');
          return dcPrepare(br, vals, _dcMode, edit && edit.prefill).then(function(dd) {
            if (!dd) { self.disabled = false; self.textContent = o0; return; }
            DC_OK = (_dcMode === 'direct');
            doSubmit(dd);
          });
        }
        if (action === '배송주기변경') {
          return getCurrentCycle(br.id).then(function(cur) {
            var pre = [];
            if (cur) {
              pre.push('기존주기: ' + (cur.cyc || '-'));
              pre.push('기존요일: ' + (cur.days && cur.days.length ? cur.days.map(function(x){x=String(x).trim();return /요일$/.test(x)?x:(/^[월화수목금토일]$/.test(x)?x+'요일':x);}).join(',') : '-'));
            }
            doSubmit(pre.concat(parts).join(' · '));
          }).catch(function() {
            doSubmit(parts.join(' · '));
          });
        }
        if (action === '신규코드발급') {
          return getForm(br.id).then(function(f) {
            return { a1: (getVal(f, 'address1') || '').trim() || (br.addr || ''), a2: (getVal(f, 'address2') || '').trim() };
          }).catch(function() {
            return { a1: (br.addr || ''), a2: '' };
          }).then(function(ad) {
            var pre = ['작성일: ' + now().slice(0, 10), '주소: ' + ad.a1];
            if (ad.a2) pre.push('상세주소: ' + ad.a2);
            doSubmit(pre.concat(parts).join(' · '));
          });
        }
        if (spec.passthru) {
          var preP = [];
          if (!vals['반영예정일']) { preP.push('반영예정일: ' + workdayD1Str()); }
          if (action === '주소변경' || action === '코스변경' || action === '담당자변경') preP.push('기존코스: ' + (br.course || '-'));   /* 담당자변경: 택배 여부 판별용 */
          if (action === '담당자변경' && br.method) preP.push('배송형태: ' + br.method);   /* 코스가 비어 있어도 택배 판정이 되게 */
          if (action === '주소변경') {
            return getForm(br.id).then(function(f) {
              var a1 = (getVal(f, 'address1') || '').trim() || (br.addr || '-');
              var a2 = (getVal(f, 'address2') || '').trim();
              preP.push('기존주소: ' + a1);
              if (a2) preP.push('기존상세주소: ' + a2);
              doSubmit(preP.concat(parts).join(' · '));
            }).catch(function() {
              preP.push('기존주소: ' + (br.addr || '-'));
              doSubmit(preP.concat(parts).join(' · '));
            });
          }
          if (spec.svc) {
            return serviceInfo(br.id, br.name).then(function(si) {
              if (si) preP.push('서비스구분: ' + (si.serviceType || '-'));
              doSubmit(preP.concat(parts).join(' · '));
            }).catch(function() {
              doSubmit(preP.concat(parts).join(' · '));
            });
          }
          doSubmit(preP.concat(parts).join(' · '));
          return;
        }
        doSubmit(parts.join(' · '));
      }).catch(function(e) {
        self.disabled = false;
        self.textContent = o0;
        alert('확인 실패: ' + e.message);
      });
    };
  } /* ---------- 수기피킹 폼 (품목 라인 + 오피스 상품검색 자동채움) ---------- */
  function pkComma(n) {
    n = Math.round(Number(n) || 0);
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* ---------- 위펀커머스 전산발주용(37815) 수기피킹 (26.12.21 광규 확정) ----------
     품목마다 출고 구분(풀필 출고 / 직송)을 받는다 → 물류팀 승인 시 워커가 ScanGate 를 거쳐 시너지 상온 발주를 매입처별로 한 번만 넣는다.
     요청 줄 끝에 ' | 출고 풀필' 또는 ' | 출고 직송'. 커머스는 구글 시트·시너지 수기 발주 없이 패널로만 요청한다. */
  var CM_HOT = '37815';
  function cmIs(x) { return String((x && x.hot) || '').trim() === CM_HOT; }
  /* 매출 단가 (26.12.22 광규 확정): 시너지 커머스 매출 단가 = 위펀오피스 '위펀커머스_전산발주용'(서비스 39011) 판매단가 × 65%, 반올림 · 낱개 · 부가세 포함 · 정수 원.
     담당자가 15시 일괄로 시너지에 올리던 값과 같다 — 9/3~12/23 37815 매출 244줄 중 243줄 일치, 12/23 전표 0862 30줄 전부 일치(오피스 현재 판매가 기준).
     승인할 때마다 오피스에서 그 순간 판매가를 읽는다(지난 단가 재사용 없음). 하나라도 못 읽으면 승인하지 않는다. */
  var CM_SID = '39011', CM_RATE = 65;
  function cmPriceParam(detail) {
    var bcs = [], seen = {};
    cmLines(detail).forEach(function(x) { if (x.barcode && !seen[x.barcode]) { seen[x.barcode] = x.name || x.barcode; bcs.push(x.barcode); } });
    if (!bcs.length) { return Promise.reject(Object.assign(new Error('바코드가 있는 품목이 없습니다'), { cmPrice: true })); }
    var out = {}, miss = [];
    function one(bc) {
      return fetch('/office/item/barcode/' + encodeURIComponent(bc) + '?serviceId=' + CM_SID, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then(function(r) { return r.json(); })
        .then(function(j) {
          var sp = j && j.ok && j.map && j.map.item && j.map.item.prices ? Number(j.map.item.prices.salesPrice) : 0;
          if (sp > 0) { out[bc] = Math.floor((sp * CM_RATE + 50) / 100); } else { miss.push(seen[bc] + ' (' + bc + ')'); }
        }, function() { miss.push(seen[bc] + ' (' + bc + ') 조회 실패'); });
    }
    var i = 0;
    function next() { if (i >= bcs.length) { return Promise.resolve(); } return one(bcs[i++]).then(next); }
    return Promise.all([next(), next(), next(), next()]).then(function() {
      if (miss.length) { throw Object.assign(new Error('위펀오피스 판매가를 못 읽은 품목이 있어 승인하지 않았습니다 (시너지 매출 단가가 필요합니다).\n\n· ' + miss.join('\n· ')), { cmPrice: true }); }
      return { prices: JSON.stringify(out) };
    });
  }
  function cmLines(detail) {
    return String(detail || '').split('\n').filter(function(l) { return /^▸ /.test(l); }).map(function(l) {
      var bc = /바코드 (\S+)/.exec(l), q = /주문 ([\d,]+)EA/.exec(l), m = /\| 출고 (풀필|직송)\s*$/.exec(l);
      return { raw: l, name: l.replace(/^▸ /, '').split(' | ')[0].trim(), barcode: bc ? bc[1] : '', ea: q ? Number(q[1].replace(/,/g, '')) || 0 : 0, mode: m ? m[1] : '' };
    });
  }
  function cmSetMode(detail, idx, mode) {
    var k = -1;
    var out = String(detail || '').split('\n').map(function(l) {
      if (!/^▸ /.test(l)) { return l; }
      k++;
      if (k !== idx) { return l; }
      return l.replace(/\s*\| 출고 (풀필|직송)\s*$/, '') + ' | 출고 ' + mode;
    });
    var ls = cmLines(out.join('\n')), f = 0, dd = 0;
    ls.forEach(function(x) { if (x.mode === '풀필') { f++; } else if (x.mode === '직송') { dd++; } });
    return out.map(function(l) { return /^출고구분: /.test(l) ? '출고구분: 풀필 ' + f + ' / 직송 ' + dd : l; }).join('\n');
  }
  /* 발주 마감 = 배송일 2영업일 전(D-2) 14:00 — MD 발주가 만들어지는 시각과 같다(26.12.15 기준).
     그 뒤에 시너지 발주가 들어가면 매입처가 배송일 전에 루트원(직송)·광주센터(풀필)로 못 넣는다 → 접수·승인 모두 막는다 (26.12.22 광규) */
  function cmDeadline(date) { return /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? subWorkdays(date, 2) + ' ' + CURE_CUT : ''; }
  function cmLate(date, at) { var dl = cmDeadline(date); return !dl || String(at || now()).replace('T', ' ').slice(0, 16) >= dl; }
  function cmDateOf(detail) { return ((/배송일:\s*(\d{4}-\d{2}-\d{2})/.exec(detail || '') || [])[1]) || ''; }
  function cmPoOf(it) { try { var j = JSON.parse(it.syn || '{}'); return j.kind === 'po' ? j : null; } catch (e) { return null; } }
  /* 관리자 목록 · 요청내용 칸 — 품목별 출고 구분(대기 중엔 물류팀이 바꿀 수 있음) + 시너지 발주 결과 */
  function cmCellHtml(it, admin) {
    if (!cmIs(it) || it.action !== '수기피킹') { return ''; }
    var head = String(it.detail || '').split('\n').filter(function(l) { return !/^▸ /.test(l); });
    var ls = cmLines(it.detail);
    var edit = !!admin && it.status === '대기';
    var cdt = cmDateOf(it.detail), late = it.status === '대기' && cmLate(cdt);
    var h = '<div style="font-size:12px;color:#64748b;margin-bottom:4px">' + head.map(function(l) { return esc(l); }).join(' · ') + '</div>' +
      (late ? '<div style="display:inline-block;margin:0 0 5px;padding:2px 8px;border-radius:5px;background:#FEE2E2;color:#B91C1C;font-size:12px;font-weight:800">⛔ 발주 마감 지남 (' + esc(cmDeadline(cdt)) + ') — 물류팀 판단으로 승인 가능</div>' : (it.status === '대기' && cdt ? '<div style="font-size:11.5px;color:#64748b;margin-bottom:4px">발주 마감 ' + esc(cmDeadline(cdt)) + '</div>' : '')) +
      '<table style="width:auto;max-width:100%;border-collapse:collapse;font-size:12.5px;table-layout:auto">' +
      ls.map(function(x, i) {
        var mc = x.mode === '직송' ? '#0284C7' : (x.mode === '풀필' ? '#16A34A' : '#B91C1C');
        var sel = edit ? '<select class="__wpCmMode wp-inp" data-id="' + esc(it.id) + '" data-i="' + i + '" style="height:26px;font-size:12px;padding:0 4px;width:86px;color:' + mc + ';font-weight:700">' +
          (x.mode ? '' : '<option value="">미선택</option>') + ['풀필', '직송'].map(function(m) { return '<option value="' + m + '"' + (x.mode === m ? ' selected' : '') + '>' + (m === '풀필' ? '풀필 출고' : '직송') + '</option>'; }).join('') + '</select>' :
          '<b style="color:' + mc + '">' + (x.mode === '풀필' ? '풀필 출고' : (x.mode || '미선택')) + '</b>';
        return '<tr><td style="padding:3px 12px 3px 0;border-bottom:1px solid #f1f5f9;vertical-align:middle">' + esc(x.name) + '</td>' +
          '<td style="padding:3px 12px 3px 0;border-bottom:1px solid #f1f5f9;vertical-align:middle;color:#94a3b8;font-size:11px;white-space:nowrap">' + esc(x.barcode) + '</td>' +
          '<td style="padding:3px 12px 3px 0;border-bottom:1px solid #f1f5f9;vertical-align:middle;text-align:right;white-space:nowrap;min-width:72px"><b>' + x.ea.toLocaleString() + '</b> EA</td>' +
          '<td style="padding:3px 0;border-bottom:1px solid #f1f5f9;vertical-align:middle;white-space:nowrap">' + sel + '</td></tr>';
      }).join('') + '</table>';
    if (it.status === '대기') {
      h += '<div style="font-size:11.5px;color:#5B21B6;margin-top:4px">승인하면 시너지 상온 발주가 매입처별로 등록됩니다 (풀필 비고 「위펀커머스-루트원」 · 직송 「위펀커머스-직송」)</div>';
    } else if (it.status === '완료') {
      var po = cmPoOf(it);
      var soBad = !!(po && po.st === 'done' && po.so && !po.so.ok);
      var pc = !po ? '#94a3b8' : (po.st === 'done' && !soBad ? '#0a7d47' : (po.st === 'off' || po.st === 'canceled' ? '#b45309' : '#B91C1C'));
      var canResend = admin && (!po || (po.st !== 'done' && po.st !== 'canceled') || soBad);
      var canCancel = admin && po && po.st === 'done';
      h += '<div style="font-size:12px;margin-top:5px;line-height:1.5;color:' + pc + '"><b>시너지</b> ' + esc(po ? po.text : '발주 기록 없음') +
        (canResend ? ' <button class="wp-act __wpCmPo" data-id="' + esc(it.id) + '" style="height:22px;font-size:11.5px;padding:0 7px;margin:0 0 0 4px">시너지 발주 다시 보내기</button>' : '') +
        (canCancel ? ' <button class="wp-act __wpCmCx" data-id="' + esc(it.id) + '" style="height:22px;font-size:11.5px;padding:0 7px;margin:0 0 0 4px;color:#B91C1C">발주 · 전표 취소</button>' : '') + '</div>';
      if (po && po.cancel && !po.cancel.ok) { h += '<div style="font-size:12px;color:#B91C1C;margin-top:2px">취소 안 됨 — ' + esc(po.cancel.text || '') + (po.cancel.at ? ' <span style="color:#94a3b8">(' + esc(po.cancel.by || '') + ' ' + esc(po.cancel.at) + ')</span>' : '') + '</div>'; }
    }
    return h;
  }
  function cmBind(box, map) {
    [].forEach.call(box.querySelectorAll('.__wpCmMode'), function(sel) {
      sel.onchange = function() {
        var it = map[sel.getAttribute('data-id')];
        if (!it || !sel.value) { return; }
        var nd = cmSetMode(it.detail, +sel.getAttribute('data-i'), sel.value);
        sel.disabled = true;
        editDetail(it.id, nd, REQ.name).then(function() {
          it.detail = nd; sel.disabled = false;
          sel.style.color = sel.value === '직송' ? '#0284C7' : '#16A34A';
          toast('✓ 출고 구분 저장 — ' + (sel.value === '풀필' ? '풀필 출고' : '직송'), '#0a7d47');
        }).catch(function(e) { sel.disabled = false; alert('출고 구분 저장 실패: ' + ((e && e.message) || e)); });
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpCmPo'), function(b) {
      b.onclick = function() {
        var it = map[b.getAttribute('data-id')];
        if (!confirm('시너지 상온 발주를 다시 보냅니다.\n' + (it.branchName || '') + '\n\n같은 요청으로 이미 들어간 발주가 있으면 새로 넣지 않습니다. 진행할까요?')) { return; }
        b.disabled = true; b.textContent = '단가 읽는 중…';
        cmPriceParam(it.detail).then(function(pp) {
          b.textContent = '보내는 중…';
          return api({ e: 'cmpo_send', id: it.id, prices: pp.prices });
        }).then(function(j) {
          var po = (j && j.po) || {};
          if (po.st === 'done' && po.so && !po.so.ok) { alert(po.text || '매출 전표 · 주문이 안 만들어졌습니다'); } else if (po.st === 'done') { toast('✓ ' + (po.text || '시너지 발주 등록'), '#0a7d47'); } else { alert((po.text || (j && j.error) || '시너지 발주를 넣지 못했습니다')); }
          try { viewReview(); } catch (_r) {}
        }).catch(function(e) { b.disabled = false; b.textContent = '시너지 발주 다시 보내기'; var em = String((e && e.message) || e); alert(/unknown e=cmpo/.test(em) ? '보내기 실패 — 큐 워커(wefun-queu)에 커머스 발주 기능이 아직 배포되지 않았습니다.\n이번 건은 시너지에 직접 발주해 주세요.' : '보내기 실패: ' + em); });
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpCmCx'), function(b) {
      b.onclick = function() {
        var it = map[b.getAttribute('data-id')];
        if (!confirm('⚠ 커머스 전산발주 취소\n' + (it.branchName || '') + '\n\n이 요청으로 들어간 시너지 발주 · 매출 전표 · ScanGate 주문을 지웁니다.\n이미 배정 · 출고된 주문이면 취소되지 않습니다.\n\n진행할까요?')) { return; }
        b.disabled = true; b.textContent = '취소 중…';
        api({ e: 'cmpo_cancel', id: it.id, admin: REQ.name || '' }).then(function(j) {
          var c = (j && j.cancel) || {};
          if (c.ok) { toast('✓ ' + (c.text || '취소됨'), '#0a7d47'); } else { alert(c.text || '취소하지 못했습니다'); }
          try { viewReview(); } catch (_r) {}
        }).catch(function(e) { b.disabled = false; b.textContent = '발주 · 전표 취소'; alert('취소 실패: ' + ((e && e.message) || e)); });
      };
    });
  }

  function openPickingForm(br, meta, shell, bind, doSubmit, box, prefill) {
    var cm = cmIs(br);
    var inner = '' +
      '<div style="background:#eef4fb;border:1px solid #cfe0f3;border-radius:9px;padding:9px 11px;font-size:12.5px;margin:2px 0 8px;color:#334155">수기피킹 요청 — 품목명 검색으로 바코드·용량·출고기준·주문단위 자동 입력. 엑셀 업로드도 가능 (양식 다운로드 참고). 단가·수량은 직접 입력.</div>' +
      '<div class="wp-fld"><span>배송일</span><input id="__wpPkDate" class="wp-inp" type="date"></div>' +
      '<div class="wp-fld"><span>수기피킹 구분</span><select id="__wpPkType" class="wp-inp"><option>기본</option><option>유통기한 임박</option></select></div>' +
      '<div class="wp-fld"><span>비고</span><input id="__wpPkBigo" class="wp-inp" placeholder="요청 전체 비고 (선택)"></div>' +
      (cm ? '<div style="background:#F5F3FF;border:1px solid #DDD6FE;border-radius:9px;padding:9px 11px;font-size:12.5px;margin:2px 0 8px;color:#4C1D95;line-height:1.7"><b>위펀커머스 전산발주용</b> — 품목마다 <b>출고 구분</b>(풀필 출고 / 직송)을 꼭 골라 주세요.<br>· 배송일 <b>2영업일 전(D-2) 14시</b>까지만 접수됩니다 (발주 마감). 물류팀이 승인하면 <b>시너지 발주가 자동으로 등록</b>됩니다.<br>· 시너지에 따로 발주하거나 구글 시트에 적지 마세요 (발주가 두 번 들어갑니다).<br>· 풀필 출고 = 광주센터 재고로 출고 · 직송 = 제조사가 루트원으로 바로 보냄</div>' : '') +
      '<div id="__wpPkNote" style="display:none;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:8px;padding:7px 10px;font-size:11.5px;margin:6px 0"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 4px;flex-wrap:wrap;gap:5px"><b style="font-size:13px">품목</b><span style="display:flex;gap:5px;flex-wrap:wrap"><button id="__wpPkTpl" type="button" class="wp-btn gh" style="padding:5px 10px">양식</button><button id="__wpPkUp" type="button" class="wp-btn gh" style="padding:5px 10px">엑셀 업로드</button><button id="__wpPkAdd" type="button" class="wp-btn gh" style="padding:5px 11px">+ 품목 추가</button></span></div>' +
      '<input id="__wpPkFile" type="file" accept=".xlsx,.xls" style="display:none">' +
      '<div id="__wpPkItems"></div>' +
      '<div style="text-align:right;font-size:13px;margin-top:6px">' + (cm ? '<span id="__wpPkMode" style="margin-right:12px;color:#475569"></span>' : '') + '총 합계금액 <b id="__wpPkTotal" style="color:#0a7d47">0</b> 원 · <span id="__wpPkCnt">0</span>건</div>';
    box.innerHTML = shell(inner, '요청 제출');
    bind();
    var itemsBox = document.getElementById('__wpPkItems');
    var dateEl = document.getElementById('__wpPkDate');
    dateEl.min = now().slice(0, 10);
    if (cm) {
      (function() { var d = now().slice(0, 10); for (var g = 0; g < 10 && cmLate(d); g++) { d = ymdOf(addWorkdays(new Date(d + 'T00:00:00'), 1)); } dateEl.min = d; })();
      dateEl.onchange = function() { if (dateEl.value && cmLate(dateEl.value)) { toast('⛔ ' + dateEl.value + ' 은 발주 마감(' + cmDeadline(dateEl.value) + ')이 지났습니다 — 가장 빠른 배송일 ' + dateEl.min, '#c0392b'); dateEl.value = ''; } };
    }
    var typeEl = document.getElementById('__wpPkType');
    var noteEl = document.getElementById('__wpPkNote');
    typeEl.onchange = function() {
      if (typeEl.value === '유통기한 임박') {
        noteEl.style.display = 'block';
        noteEl.textContent = '※ 유통기한 임박 상품은 기존 배송일정에 맞춰서만 배송 가능합니다. (배송일이 아니면 별도 전달 요망)';
      } else {
        noteEl.style.display = 'none';
      }
    };

    function recalc() {
      var total = 0,
        cnt = 0;
      [].forEach.call(itemsBox.querySelectorAll('.pk-item'), function(card) {
        var price = Number((card.querySelector('.pk-price').value || '').replace(/[^\d.]/g, '')) || 0;
        /* 주문수량(EA)을 직접 입력받는다 — 입수×박스 환산은 혼선만 만들어서 폐기.
           입수박스 값이 있으면 박스 환산치를 참고로만 보여준다. */
        var ea = Number((card.querySelector('.pk-qty').value || '').replace(/[^\d.]/g, '')) || 0;
        var inbox = Number(card.getAttribute('data-inbox') || 0);
        var sum = price * ea;
        card.querySelector('.pk-boxinfo').textContent = (inbox > 0 && ea > 0) ? (Math.round(ea / inbox * 100) / 100) + '박스 (입수 ' + inbox + ')' : '-';
        card.querySelector('.pk-sum').textContent = pkComma(sum);
        if (card.getAttribute('data-code') || card.getAttribute('data-barcode')) cnt++;
        total += sum;
      });
      document.getElementById('__wpPkTotal').textContent = pkComma(total);
      document.getElementById('__wpPkCnt').textContent = cnt;
      if (cm) {
        var mf = 0, md = 0, mn = 0;
        [].forEach.call(itemsBox.querySelectorAll('.pk-item'), function(card) { var m = card.getAttribute('data-mode'); if (m === '풀필') { mf++; } else if (m === '직송') { md++; } else { mn++; } });
        document.getElementById('__wpPkMode').innerHTML = '풀필 <b style="color:#16A34A">' + mf + '</b> · 직송 <b style="color:#0284C7">' + md + '</b>' + (mn ? ' · <b style="color:#B91C1C">미선택 ' + mn + '</b>' : '');
      }
    }

    function addItem(pre) {
      var card = document.createElement('div');
      card.className = 'pk-item';
      card.style.cssText = 'border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:8px;background:#fff';
      card.innerHTML = '' +
        '<div style="display:flex;gap:6px;align-items:center"><input class="pk-name wp-inp" placeholder="품목명 검색 후 Enter/검색" style="flex:1"><button type="button" class="pk-search wp-btn gh" style="padding:6px 10px">검색</button><button type="button" class="pk-del wp-btn gh" style="padding:6px 10px;border-color:#c0392b;color:#c0392b">삭제</button></div>' +
        '<div class="pk-dd" style="display:none;border:1px solid #cbd5e1;border-radius:8px;margin-top:4px;max-height:190px;overflow:auto;background:#fff"></div>' +
        '<div class="pk-meta" style="font-size:11.5px;color:#94a3b8;margin:6px 0">품목 미선택</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">' +
        '<label style="font-size:11.5px;color:#475569">단가<br><input class="pk-price wp-inp" type="number" min="0" style="width:90px"></label>' +
        '<label style="font-size:11.5px;color:#475569">주문수량(EA)<br><input class="pk-qty wp-inp" type="number" min="0" style="width:90px"></label>' +
        '<span style="font-size:11.5px;color:#475569">박스환산(참고)<br><b class="pk-boxinfo" style="font-size:12px;color:#94a3b8">-</b></span>' +
        '<span style="font-size:11.5px;color:#475569">합계<br><b class="pk-sum" style="font-size:14px;color:#0a7d47">0</b></span>' +
        (cm ? '<span style="font-size:11.5px;color:#475569">출고 구분<br><span class="pk-modes" style="display:inline-flex;border:1px solid #CBD5E1;border-radius:7px;overflow:hidden"><button type="button" class="pk-mb" data-m="풀필" style="border:0;background:#fff;padding:6px 11px;font-weight:700;font-size:12.5px;color:#64748B;cursor:pointer">풀필 출고</button><button type="button" class="pk-mb" data-m="직송" style="border:0;border-left:1px solid #CBD5E1;background:#fff;padding:6px 11px;font-weight:700;font-size:12.5px;color:#64748B;cursor:pointer">직송</button></span></span>' : '') +
        '</div>';
      itemsBox.appendChild(card);
      function setMode(m) {
        card.setAttribute('data-mode', m || '');
        [].forEach.call(card.querySelectorAll('.pk-mb'), function(b) {
          var on = b.getAttribute('data-m') === m;
          b.style.background = on ? (m === '직송' ? '#0284C7' : '#16A34A') : '#fff';
          b.style.color = on ? '#fff' : '#64748B';
        });
      }
      if (cm) {
        [].forEach.call(card.querySelectorAll('.pk-mb'), function(b) { b.onclick = function() { setMode(b.getAttribute('data-m')); recalc(); }; });
        if (pre && pre.mode) { setMode(pre.mode); }
      }
      var nameEl = card.querySelector('.pk-name');
      var ddEl = card.querySelector('.pk-dd');
      var metaEl = card.querySelector('.pk-meta');
      if (pre) {
        card.setAttribute('data-code', pre.code || '');
        card.setAttribute('data-barcode', pre.barcode || '');
        card.setAttribute('data-storage', pre.storage || '');
        card.setAttribute('data-volume', pre.volume || '');
        card.setAttribute('data-moq', pre.moq || '');
        card.setAttribute('data-name', pre.name || '');
        nameEl.value = pre.name || '';
        if (pre.price) card.querySelector('.pk-price').value = pre.price;
        if (pre.inbox) card.setAttribute('data-inbox', pre.inbox);
        /* 구양식 호환: 주문수량(EA) 열이 있으면 그대로, 없으면 입수×박스로 환산해서 EA로 넣는다 */
        var preQty = Number(pre.qty || 0) || ((Number(pre.inbox || 0) || 1) * (Number(pre.boxes || 0) || 0));
        if (preQty) card.querySelector('.pk-qty').value = preQty;
        metaEl.innerHTML = '✔ <b style="color:#334155">' + esc(pre.name || '') + '</b> · 바코드 ' + esc(pre.barcode || '') + ' · ' + esc(pre.storage || '') + ' · ' + esc(pre.volume || '') + (pre.moq ? ' · 주문단위 ' + esc(pre.moq) : '');
        metaEl.style.color = '#0a7d47';
      }

      function doSearch() {
        var kw = (nameEl.value || '').trim();
        if (kw.length < 1) {
          return;
        }
        ddEl.style.display = 'block';
        ddEl.innerHTML = '<div style="padding:8px;color:#94a3b8;font-size:12px">검색 중…</div>';
        searchItems(kw).then(function(list) {
          if (!list.length) {
            ddEl.innerHTML = '<div style="padding:8px;color:#b00;font-size:12px">결과 없음</div>';
            return;
          }
          ddEl.innerHTML = list.slice(0, 20).map(function(it, idx) {
            return '<button type="button" class="pk-opt" data-i="' + idx + '" style="display:block;width:100%;text-align:left;border:none;border-bottom:1px solid #f1f5f9;background:none;padding:7px 9px;font-size:12px;cursor:pointer">' + esc(it.name) + ' <span style="color:#94a3b8">· ' + esc(it.volume) + ' · ' + esc(it.storage) + ' · 주문단위 ' + esc(it.orderUnit) + ' · 바코드 ' + esc(it.barcode) + '</span></button>';
          }).join('');
          [].forEach.call(ddEl.querySelectorAll('.pk-opt'), function(b) {
            b.onmouseover = function() {
              b.style.background = '#eef4fb';
            };
            b.onmouseout = function() {
              b.style.background = 'none';
            };
            b.onclick = function() {
              var it = list[Number(b.getAttribute('data-i'))];
              card.setAttribute('data-code', it.code || '');
              card.setAttribute('data-barcode', it.barcode || '');
              card.setAttribute('data-storage', it.storage || '');
              card.setAttribute('data-volume', it.volume || '');
              card.setAttribute('data-moq', it.orderUnit || '');
              card.setAttribute('data-name', it.name || '');
              nameEl.value = it.name || '';
              metaEl.innerHTML = '✔ <b style="color:#334155">' + esc(it.name) + '</b> · 바코드 ' + esc(it.barcode) + ' · ' + esc(it.storage) + ' · ' + esc(it.volume) + ' · 주문단위 ' + esc(it.orderUnit) + (it.price ? ' · 판매가 ' + esc(it.price) : '');
              metaEl.style.color = '#0a7d47';
              if (it.price && !card.querySelector('.pk-price').value) card.querySelector('.pk-price').value = String(it.price).replace(/[^\d]/g, '');
              ddEl.style.display = 'none';
              recalc();
            };
          });
        }).catch(function(e) {
          ddEl.innerHTML = '<div style="padding:8px;color:#b00;font-size:12px">검색 실패: ' + esc(e.message) + '</div>';
        });
      }
      card.querySelector('.pk-search').onclick = doSearch;
      nameEl.onkeydown = function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          doSearch();
        }
      };
      nameEl.oninput = function() {
        card.removeAttribute('data-code');
        card.removeAttribute('data-barcode');
        metaEl.textContent = '품목 미선택';
        metaEl.style.color = '#94a3b8';
      };
      card.querySelector('.pk-del').onclick = function() {
        card.remove();
        recalc();
      };
      [].forEach.call(card.querySelectorAll('.pk-price,.pk-qty'), function(i) {
        i.oninput = recalc;
      });
      recalc();
    }
    document.getElementById('__wpPkAdd').onclick = function() {
      addItem();
    };
    document.getElementById('__wpPkTpl').onclick = function() {
      downloadPickingTemplate();
    };
    document.getElementById('__wpPkFile').onchange = function() {
      var f = this.files[0];
      if (!f) return;
      var self = this;
      ensureXLSX().then(function() {
        return f.arrayBuffer();
      }).then(function(buf) {
        var wb = XLSX.read(buf, {
          type: 'array'
        });
        var ws = wb.Sheets[wb.SheetNames[0]];
        var arr = XLSX.utils.sheet_to_json(ws, {
          header: 1,
          defval: ''
        });
        // 헤더 행 위치 찾기 (바코드/품목명 포함)
        var hi = -1;
        for (var i = 0; i < arr.length; i++) {
          var joined = arr[i].map(function(x) {
            return String(x).replace(/\s+/g, '');
          }).join('|');
          if (joined.indexOf('바코드') > -1 && joined.indexOf('품목명') > -1) {
            hi = i;
            break;
          }
        }
        if (hi < 0) {
          toast('헤더(바코드·품목명)를 찾지 못했습니다', '#c0392b');
          return;
        }
        var H = arr[hi].map(function(x) {
          return String(x).replace(/\s+/g, '');
        });

        function col(name) {
          return H.indexOf(name);
        }
        var ci = {
          barcode: col('바코드'),
          name: col('품목명'),
          storage: col('출고기준'),
          volume: col('용량'),
          price: col('단가'),
          inbox: col('입수박스'),
          boxes: col('박스수량'),
          qty: (col('주문수량(EA)') > -1 ? col('주문수량(EA)') : col('주문수량')),
          moq: col('주문단위'),
          mode: (function() { for (var hx = 0; hx < H.length; hx++) { if (/^출고구분/.test(H[hx])) { return hx; } } return -1; })()
        };
        // 기존 빈 카드 제거
        [].forEach.call(itemsBox.querySelectorAll('.pk-item'), function(c) {
          if (!c.getAttribute('data-barcode') && !c.getAttribute('data-code') && !(c.querySelector('.pk-name').value || '').trim()) c.remove();
        });
        var added = 0;
        for (var r = hi + 1; r < arr.length; r++) {
          var row = arr[r];
          function g(k) {
            return ci[k] > -1 ? String(row[ci[k]] == null ? '' : row[ci[k]]).trim() : '';
          }
          var bc = g('barcode'),
            nm = g('name');
          if (!bc && !nm) continue;
          addItem({
            barcode: bc,
            name: nm,
            storage: g('storage'),
            volume: g('volume'),
            moq: g('moq'),
            price: g('price').replace(/[^\d.]/g, ''),
            inbox: g('inbox').replace(/[^\d.]/g, ''),
            boxes: g('boxes').replace(/[^\d.]/g, ''),
            qty: g('qty').replace(/[^\d.]/g, ''),
            mode: /직송/.test(g('mode')) ? '직송' : (/풀필/.test(g('mode')) ? '풀필' : '')
          });
          added++;
        }
        recalc();
        toast('✓ ' + added + '개 품목 업로드됨', '#0a7d47');
        self.value = '';
      }).catch(function(e) {
        toast('업로드 실패: ' + (e && e.message || e), '#c0392b');
        self.value = '';
      });
    };
    document.getElementById('__wpPkUp').onclick = function() {
      document.getElementById('__wpPkFile').click();
    };
    /* 수정(내 대기 요청 · 수정해 다시요청 · 관리자 수정승인) — 원 요청 내용을 그대로 채워 연다 (26.12.22) */
    var pf = String(prefill || '');
    var pfLines = pf.split('\n').filter(function(l) { return /^▸ /.test(l); });
    if (pfLines.length) {
      var pg = function(k) { var m = new RegExp('^' + k + ':\\s*(.*)$', 'm').exec(pf); return m ? m[1].trim() : ''; };
      if (/^\d{4}-\d{2}-\d{2}$/.test(pg('배송일'))) { dateEl.value = pg('배송일'); }
      if (pg('피킹구분')) { typeEl.value = pg('피킹구분'); typeEl.onchange(); }
      if (pg('비고')) { document.getElementById('__wpPkBigo').value = pg('비고'); }
      pfLines.forEach(function(l) {
        var a = l.replace(/^▸ /, '').split(' | ').map(function(x) { return x.trim(); });
        var f = function(pre) { for (var i = 1; i < a.length; i++) { if (a[i].indexOf(pre) === 0) { return a[i].slice(pre.length).trim(); } } return ''; };
        var nn = function(v) { return String(v || '').replace(/[^\d.]/g, ''); };
        addItem({ name: a[0], barcode: f('바코드 '), storage: a[2] || '', volume: a[3] || '', price: nn(f('단가 ')), inbox: nn(f('입수 ')), qty: nn(f('주문 ')), moq: (f('주문단위 ') === '-' ? '' : f('주문단위 ')), mode: f('출고 ') });
      });
      if (cm && dateEl.value && cmLate(dateEl.value)) { toast('⛔ 배송일 ' + dateEl.value + ' 은 발주 마감(' + cmDeadline(dateEl.value) + ')이 지났습니다 — 배송일을 다시 골라 주세요', '#c0392b'); dateEl.value = ''; }
    } else {
      addItem();
    }
    document.getElementById('__wpSave').onclick = function() {
      var date = dateEl.value;
      if (!date) {
        toast('배송일을 선택하세요', '#c0392b');
        return;
      }
      var cards = [].slice.call(itemsBox.querySelectorAll('.pk-item'));
      var lines = [],
        total = 0,
        bad = 0,
        noMode = [], noQty = [], cntF = 0, cntD = 0;
      cards.forEach(function(card) {
        var name = card.getAttribute('data-name') || (card.querySelector('.pk-name').value || '').trim();
        var barcode = card.getAttribute('data-barcode') || '';
        if (!card.getAttribute('data-code') && !barcode) {
          bad++;
          return;
        }
        var storage = card.getAttribute('data-storage') || '';
        var volume = card.getAttribute('data-volume') || '';
        var moq = card.getAttribute('data-moq') || '';
        var price = Number((card.querySelector('.pk-price').value || '').replace(/[^\d.]/g, '')) || 0;
        var ea = Number((card.querySelector('.pk-qty').value || '').replace(/[^\d.]/g, '')) || 0;
        var inbox = Number(card.getAttribute('data-inbox') || 0);
        var sum = price * ea;
        total += sum;
        var mode = cm ? (card.getAttribute('data-mode') || '') : '';
        if (cm && !mode) { noMode.push(name); }
        if (cm && !(ea > 0)) { noQty.push(name); }
        if (mode === '풀필') { cntF++; } else if (mode === '직송') { cntD++; }
        lines.push('▸ ' + name + ' | 바코드 ' + barcode + ' | ' + storage + ' | ' + volume + ' | 단가 ' + pkComma(price) + '원 | 입수 ' + (inbox || '-') + ' | 주문 ' + pkComma(ea) + 'EA | 합계 ' + pkComma(sum) + '원 | 주문단위 ' + (moq || '-') + (mode ? ' | 출고 ' + mode : ''));
      });
      if (noMode.length) { alert('출고 구분(풀필 출고 / 직송)을 고르지 않은 품목이 있습니다.\n\n· ' + noMode.join('\n· ')); return; }
      if (noQty.length) { alert('주문수량(EA)이 없는 품목이 있습니다.\n\n· ' + noQty.join('\n· ')); return; }
      if (cm) {
        if (cmLate(date)) { alert('⛔ 발주 마감이 지난 배송일입니다.\n\n배송일 ' + date + '의 발주 마감은 ' + cmDeadline(date) + ' (2영업일 전 14시)입니다.\n마감 뒤에 들어간 시너지 발주는 매입처가 배송일 전에 입고할 수 없습니다.\n\n배송일을 다시 골라 주세요.'); return; }
      }
      if (!lines.length) {
        toast(bad ? '품목을 검색해서 선택하세요' : '품목을 1개 이상 추가하세요', '#c0392b');
        return;
      }
      var bigo = (document.getElementById('__wpPkBigo').value || '').trim();
      var head = ['배송일: ' + date, '피킹구분: ' + typeEl.value].concat(cm ? ['출고구분: 풀필 ' + cntF + ' / 직송 ' + cntD] : []).concat(['품목수: ' + lines.length + '건', '합계금액: ' + pkComma(total) + '원']);
      if (bigo) head.push('비고: ' + bigo);
      var detail = head.join('\n') + '\n' + lines.join('\n');
      doSubmit(detail);
    };
  } /* 요청자 단계 사전검증: 실시간 스케줄로 이미있음/없음 판정 → 잘못된 요청은 제출 차단(관리자 미전달) */
  /* 배송일정 생성기간 안내문 — 생성기간은 계약기본정보라 물류가 수정 못 함 */
  function windowMsg(w, extra) {
    return (extra ? extra + '\n\n' : '') +
      '이 거래처의 배송일정 생성기간이 ' + w.expire + ' 까지입니다. (최초계약일 ' + w.contract + ' + ' + w.period + '개월)\n\n' +
      '생성기간은 계약기본정보라 물류팀에서 수정할 수 없습니다.\n' +
      '영업팀에 [배송일정 생성기간] 연장을 먼저 요청하신 후 다시 접수해주세요.';
  }
  function preValidate(action, br, vals) {
    if (/조식/.test(String(br.name || ''))) return Promise.resolve({ ok: true });
    if (action === '배송시간문의') return Promise.resolve({ ok: true });
    if (action !== '배송일정생성' && action !== '배송일정삭제' && action !== '배송일정변경' && action !== '배송주기변경') return Promise.resolve({
      ok: true
    });
    return resolveSid(br.id, br.name).then(function(ids) {
      if (!ids.length) return {
        ok: false,
        msg: '이 거래처에 스낵24 서비스가 없습니다. (거래처명·서비스 상태 확인 필요)'
      };
      /* 배송주기변경: 생성기간 만료면 재생성 자체가 불가 → 접수 차단 */
      if (action === '배송주기변경') {
        return schedWindow(ids[0]).then(function(w) {
          if (w && w.expire <= todayStr()) {
            return { ok: false, alert: true, msg: windowMsg(w, '⛔ 배송주기변경 접수 불가 — 배송일정 생성기간 만료') };
          }
          return { ok: true };
        });
      }
      /* 배송일정생성/변경: 요청 날짜가 생성기간 밖이면 접수 차단 */
      var gateDates = [];
      if (action === '배송일정생성') gateDates = String(vals['배송일'] || '').split(',').filter(Boolean);
      if (action === '배송일정변경' && vals['변경배송일']) gateDates = [vals['변경배송일']];
      var winP = gateDates.length ? schedWindow(ids[0]) : Promise.resolve(null);
      return winP.then(function(w) {
        if (w) {
          var over = gateDates.filter(function(x) { return x > w.expire; });
          if (over.length) {
            return { ok: false, alert: true, msg: windowMsg(w, '⛔ 접수 불가 — 요청하신 배송일(' + over.join(', ') + ')이 배송일정 생성기간 이후입니다') };
          }
        }
        return preValidateEvents(action, ids[0], vals);
      });
    });
  }
  function preValidateEvents(action, sid0, vals) {
    var _lk0 = [];
    if (action === '배송일정생성') _lk0 = String(vals['배송일'] || '').split(',').filter(isOrderLocked);
    if (action === '배송일정삭제') _lk0 = String(vals['삭제일'] || '').split(',').filter(isOrderLocked);
    if (action === '배송일정변경') _lk0 = [vals['기존배송일'], vals['변경배송일']].filter(isOrderLocked);
    if (_lk0.length && !IS_ADMIN) return Promise.resolve({ ok: false, alert: true, msg: lockMsg(_lk0).replace('\n요청자에게 날짜 수정을 요청하거나 [수정승인]으로 날짜를 바꿔 승인하세요.', '\n이미 발주된 건의 출고 취소·회수는 CS/개발팀 경로로 요청해 주세요.') });
    return getScheduleEvents(sid0).then(function(evs) {
        var set = {}, byDate = {};
        evs.forEach(function(e) {
          set[e.deliveryDate] = 1;
          byDate[e.deliveryDate] = e;
        });
        if (action === '배송일정생성') {
          var ds = String(vals['배송일'] || '').split(',').filter(Boolean);
          if (!ds.length) return { ok: false, msg: '배송일을 1개 이상 추가하세요.' };
          var dup = ds.filter(function(x) { return set[x]; });
          if (dup.length) return { ok: false, msg: dup.join(', ') + ' 에 이미 배송일정이 있습니다 (생성 불필요)' };
        }
        if (action === '배송일정삭제') {
          var xs = String(vals['삭제일'] || '').split(',').filter(Boolean);
          if (!xs.length) return { ok: false, msg: '삭제할 배송일을 1개 이상 추가하세요.' };
          var miss = xs.filter(function(x) { return !set[x]; });
          if (miss.length) return { ok: false, msg: miss.join(', ') + ' 에 배송일정이 없습니다 (삭제 불가)' };
          for (var xi = 0; xi < xs.length; xi++) {
            var om = orderedMsg(byDate[xs[xi]], xs[xi]);
            if (om) return { ok: false, alert: true, msg: '⛔ ' + om };
          }
        }
        if (action === '배송일정변경') {
          var od = vals['기존배송일'],
            nd = vals['변경배송일'];
          if (!/^\d{4}-\d{2}-\d{2}$/.test(od) || !/^\d{4}-\d{2}-\d{2}$/.test(nd)) return {
            ok: false,
            msg: '기존/변경 배송일을 선택하세요.'
          };
          if (!set[od]) return {
            ok: false,
            msg: '기존 배송일(' + od + ')에 일정이 없습니다'
          };
          var omv = orderedMsg(byDate[od], od);
          if (omv) return { ok: false, alert: true, msg: '⛔ ' + omv };
          if (set[nd]) return {
            ok: false,
            msg: '변경할 날짜(' + nd + ')에 이미 배송일정이 있습니다'
          };
          if (od === nd) return {
            ok: false,
            msg: '기존 날짜와 변경 날짜가 같습니다'
          };
        }
        return {
          ok: true
        };
      });
  } /* ---------- 기간 필터 · 엑셀 공통 ---------- */
  function todayStr() {
    return now().slice(0, 10);
  }

  function filterByDate(items, from, to) {
    return items.filter(function(it) {
      var d = String(it.ts || '').slice(0, 10);
      return (!from || d >= from) && (!to || d <= to);
    });
  }

  function drBar(fromId, toId, goId, csvId) {
    if (!window.__wpQBound) {
      window.__wpQBound = true;
      document.addEventListener('click', function(e) {
        var b = (e.target && e.target.closest) ? e.target.closest('[data-wpq]') : null;
        if (!b) return;
        var days = parseInt(b.getAttribute('data-wpq'), 10) || 0;
        var d = new Date(); d.setDate(d.getDate() + days);
        var sv = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
        var f = document.getElementById(b.getAttribute('data-f')), t = document.getElementById(b.getAttribute('data-t')), g = document.getElementById(b.getAttribute('data-g'));
        if (f) f.value = sv;
        if (t) t.value = sv;
        if (g) g.click();
      }, true);
    }
    return '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><input type="date" id="' + fromId + '" class="wp-inp"><span style="color:#94a3b8">~</span><input type="date" id="' + toId + '" class="wp-inp"><button id="' + goId + '" class="wp-btn pri" style="padding:7px 13px">조회</button><button class="wp-btn gh" style="padding:7px 11px" data-wpq="-1" data-f="' + fromId + '" data-t="' + toId + '" data-g="' + goId + '">전일</button><button class="wp-btn gh" style="padding:7px 11px" data-wpq="0" data-f="' + fromId + '" data-t="' + toId + '" data-g="' + goId + '">오늘</button><button id="' + csvId + '" class="wp-btn gh" style="padding:7px 13px">⬇ 엑셀</button></div>';
  }

  function reqCsv(items, fname) {
    function parseDetail(d) {
      var map = {}, order = [];
      String(d || '').split(' · ').forEach(function(p) {
        p = p.trim(); if (!p) return;
        var idx = p.indexOf(':'); if (idx < 0) return;
        var k = p.slice(0, idx).trim(), v = p.slice(idx + 1).trim();
        if (!(k in map)) order.push(k);
        map[k] = v;
      });
      return { map: map, order: order };
    }
    var keys = [], seen = {};
    var parsed = items.map(function(it) {
      var pd = parseDetail(it.detail);
      pd.order.forEach(function(k) { if (!seen[k]) { seen[k] = 1; keys.push(k); } });
      return pd;
    });
    var head = ['요청일시', '부서', '요청자', '이메일', '작업', '점포코드(상온)', '점포코드(저온)', '거래처명'].concat(keys).concat(['상태', '처리자', '처리메모', '처리일시']);
    var rows = [head].concat(items.map(function(it, i) {
      var m = parsed[i].map;
      return [it.ts, it.dept, it.name, it.email, it.action, it.hot, it.cold, it.branchName].concat(keys.map(function(k) { return m[k] == null ? '' : m[k]; })).concat([it.status, it.admin, it.adminNote, it.decidedTs]);
    }));
    var csv = '﻿' + rows.map(function(r) {
      return r.map(function(c) {
        var s = String(c == null ? '' : c).replace(/"/g, '""');
        return /[",\n]/.test(s) ? '"' + s + '"' : s;
      }).join(',');
    }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], {
      type: 'text/csv;charset=utf-8'
    }));
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } /* ---------- 내 요청 상태(요청자) ---------- */
  var NC_DR = { from: '', to: '' };
  var NC_STATUS = '완료';
  function ncFromDefault() {
    var d = new Date();
    d.setDate(d.getDate() - 90);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function runNcFind() {
    var q = document.getElementById('__wpNcQ').value.trim();
    var box = document.getElementById('__wpQr');
    document.getElementById('__wpForm').innerHTML = '';
    if (!q) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    box.innerHTML = '<div style="color:#94a3b8;padding:10px">검색 중…</div>';
    searchRich(q, true).then(function(list) {
      FOUND = {};
      list.forEach(function(r) { FOUND[r.id] = r; });
      if (!list.length) { box.innerHTML = '<div style="color:#b00;padding:10px">결과 없음</div>'; return; }
      var h = '<table class="wp-tbl"><thead><tr>' + ['점포코드', '거래처명', '담당코스', '배송', '주소', '발급'].map(function(x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>';
      list.forEach(function(r) {
        var code = esc(r.hot) + (r.cold ? '<span style="color:#94a3b8"> / ' + esc(r.cold) + '</span>' : '');
        h += '<tr><td style="font-weight:700;white-space:nowrap">' + (code || '<span style="color:#cbd5e1">-</span>') + '</td><td style="min-width:180px">' + esc(r.name) + '</td><td style="white-space:nowrap">' + esc(r.course || '-') + '</td><td style="white-space:nowrap">' + esc(r.method || '-') + '</td><td style="color:#64748b;line-height:1.4">' + esc(r.addr || '-') + '</td><td style="white-space:nowrap;text-align:right"><button class="wp-ncbtn" data-id="' + r.id + '">＋ 신규코드 발급요청</button></td></tr>';
      });
      h += '</tbody></table>';
      box.innerHTML = h;
      [].forEach.call(box.querySelectorAll('.wp-ncbtn'), function(b) {
        b.onclick = function(e) { e.stopPropagation(); openForm('신규코드발급', FOUND[b.getAttribute('data-id')]); };
      });
    }).catch(function(e) {
      box.innerHTML = '<div style="color:#b00;padding:10px">오류: ' + esc(e.message) + '</div>';
    });
  }
  function viewNewCode() {
    var isReq = (MODE === 'requester');
    if (!NC_DR.from) { NC_DR.to = todayStr(); NC_DR.from = ncFromDefault(); }
    VIEW.innerHTML = (isReq ? '<div style="display:flex;gap:8px;margin-bottom:12px"><input id="__wpNcQ" class="wp-inp" placeholder="신규코드 발급할 거래처: 점포코드 또는 거래처명 입력 후 Enter" style="flex:1"><button id="__wpNcQb" class="wp-btn pri">검색</button></div><div id="__wpQr" class="wp-scroll" style="display:none"></div><div id="__wpForm" style="margin-bottom:14px"></div>' : '') + '<div style="display:flex;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:10px"><div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap"><b style="font-size:14px">신규코드 발급 이력</b><span style="color:#cbd5e1;margin:0 5px">|</span>' + ['대기','완료','반려','전체'].map(function(f){return '<button class="wp-btn ' + (f===NC_STATUS?'pri':'gh') + ' __wpNcFt" data-f="' + f + '" style="padding:0 12px">' + f + '</button>';}).join('') + '</div>' + drBar('__wpNcF', '__wpNcT', '__wpNcGo', '__wpNcCsv') + '</div><div id="__wpNcList" class="wp-scroll">불러오는 중…</div>';
    if (isReq) {
      document.getElementById('__wpNcQb').onclick = runNcFind;
      document.getElementById('__wpNcQ').addEventListener('keydown', function(e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); runNcFind(); } });
    }
    document.getElementById('__wpNcF').value = NC_DR.from;
    document.getElementById('__wpNcT').value = NC_DR.to;
    [].forEach.call(VIEW.querySelectorAll('.__wpNcFt'), function(b) { b.onclick = function() { NC_STATUS = b.getAttribute('data-f'); viewNewCode(); }; });
    var cache = [];
    function load() {
      NC_DR.from = document.getElementById('__wpNcF').value;
      NC_DR.to = document.getElementById('__wpNcT').value;
      listReqSWR('__wpNcList', { from: NC_DR.from, to: NC_DR.to }, function(items) {
        var only = items.filter(function(it) { return String(it.action) === '신규코드발급'; });
        cache = filterByDate(only, NC_DR.from, NC_DR.to);
        if (NC_STATUS !== '전체') cache = cache.filter(function(it) { return String(it.status) === NC_STATUS; });
        renderReqTable('__wpNcList', cache, false, { custNotice: true });
      }).catch(function(e) {
        document.getElementById('__wpNcList').innerHTML = '<div style="color:#b00;padding:10px">' + esc(e.message) + '</div>';
      });
    }
    document.getElementById('__wpNcGo').onclick = load;
    document.getElementById('__wpNcCsv').onclick = function() { ncXlsx(cache); };
    load();
  }
  var MINE_DR = {
    from: '',
    to: ''
  };

  function viewMine() {
    try {
      localStorage.setItem('__wpSeen', now());
    } catch (e) {}
    if (!MINE_DR.from) {
      MINE_DR.from = todayStr();
      MINE_DR.to = todayStr();
    }
    VIEW.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px"><b style="font-size:14px">내 요청 상태</b>' + drBar('__wpMF', '__wpMT', '__wpMGo', '__wpMCsv') + '</div><div id="__wpMineList" class="wp-scroll">불러오는 중…</div>';
    document.getElementById('__wpMF').value = MINE_DR.from;
    document.getElementById('__wpMT').value = MINE_DR.to;
    var cache = [];

    function load() {
      MINE_DR.from = document.getElementById('__wpMF').value;
      MINE_DR.to = document.getElementById('__wpMT').value;
      listReqSWR('__wpMineList', {
        email: REQ.email,
        from: MINE_DR.from,
        to: MINE_DR.to
      }, function(items) {
        cache = filterByDate(items, MINE_DR.from, MINE_DR.to);
        renderReqTable('__wpMineList', cache, false);
        /* 내가 넣은 대기 건은 기간 밖이어도 항상 위에 붙인다 — 어제 요청이 안 보여서
           처리된 줄 알고 넘어가는 것 방지. 실패해도 기간 결과는 이미 그려져 있다. */
        listReq({ email: REQ.email, status: '대기' }).then(function(pend) {
          if (!pend || !pend.length) { return; }
          var seen = {}, merged = [];
          pend.concat(cache).forEach(function(it) {
            if (!seen[it.id]) { seen[it.id] = 1; merged.push(it); }
          });
          if (merged.length === cache.length) { return; }   /* 새로 붙을 게 없으면 다시 안 그린다 */
          merged.sort(function(a, b) { return String(b.ts || '').localeCompare(String(a.ts || '')); });
          cache = merged;
          renderReqTable('__wpMineList', cache, false);
        }).catch(function() {});
      }).catch(function(e) {
        document.getElementById('__wpMineList').innerHTML = '<div style="color:#b00;padding:10px">' + esc(e.message) + '</div>';
      });
    }
    document.getElementById('__wpMGo').onclick = load;
    document.getElementById('__wpMCsv').onclick = function() {
      reqCsv(cache, '내요청_' + MINE_DR.from + '~' + MINE_DR.to + '.csv');
    };
    load();
  } /* ---------- 요청 검토/처리 내역(관리자) ---------- */
  var REV_STATUS = '대기',
    REV_ACTION = '전체',
    REV_DR = {
      from: '',
      to: ''
    };
  var REV_GROUP = 'deliv';
  var REV_GROUPS = {
    deliv: ['배송주기변경', '배송일정생성', '배송일정변경', '배송일정삭제', '배송취소', '배송메모', '배송시간문의', '배송VOC', '재고조사변경'],
    syn: ['신규코드발급', '주소변경', '거래처명변경', '담당자변경', '코스변경', '피킹방법변경'],
    pick: ['수기피킹']
  };

  function viewReview(group) {
    if (group) { REV_GROUP = group; REV_ACTION = '전체'; }
    group = REV_GROUP || 'deliv';
    var GACTS = REV_GROUPS[group] || REV_GROUPS.deliv;
    if (!REV_DR.from) {
      REV_DR.from = todayStr();
      REV_DR.to = todayStr();
    }
    /* 미전달 = 승인 완료됐는데 아직 코드전달 엑셀에 안 담긴 건. 시너지(코드전달) 그룹에서만 의미 있음 */
    var PENDOK = (group === 'syn' || group === 'pick');   /* 미전달 큐를 쓰는 그룹 */
    if (REV_STATUS === '미전달' && !PENDOK) { REV_STATUS = '대기'; }
    var PEND = (REV_STATUS === '미전달');
    /* 미처리 건은 날짜로 자르면 안 된다 — 어제 들어온 대기 건이 오늘 화면에서 사라져 그대로 묻힌다.
       '대기'와 '미전달'은 기간을 무시하고 전부 보여준다. 완료·반려는 이력 조회라 기간 유지. */
    var ALLW = (REV_STATUS === '대기');
    var BOOK = (REV_STATUS === '예약');            /* 예약 = 승인됐고 반영일을 기다리는 주기변경 (서버상 대기) */
    if (BOOK && group !== 'deliv') { REV_STATUS = '대기'; BOOK = false; }
    var NODATE = PEND || ALLW || BOOK;
    var filters = PENDOK ? ['대기', '완료', '미전달', '반려', '전체'] : (group === 'deliv' ? ['대기', '예약', '완료', '반려', '전체'] : ['대기', '완료', '반려', '전체']);
    var actSel = '<select id="__wpAf" class="wp-inp" style="min-height:38px;padding:7px 9px;max-width:190px"><option value="전체">전체 작업</option>' + GACTS.map(function(a) {
      return '<option value="' + esc(a) + '"' + (a === REV_ACTION ? ' selected' : '') + '>' + esc(a) + '</option>';
    }).join('') + '</select>';
    VIEW.innerHTML = '<div style="margin-bottom:10px"><div style="margin-bottom:8px;display:flex;align-items:center;gap:5px;flex-wrap:wrap">' + filters.map(function(f) {
      return '<button class="wp-btn ' + (f === REV_STATUS ? 'pri' : 'gh') + ' __wpFt" data-f="' + f + '" style="padding:7px 13px">' + f + '</button>';
    }).join('') + '<span style="color:#cbd5e1;margin:0 3px">|</span>' + actSel + ((group === 'deliv' || group === 'syn') ? '<button class="wp-btn gh" id="__wpAijLogicBtn" style="padding:7px 13px" title="지금 AI 판단 칸이 쓰는 기준">현재 로직</button><button class="wp-btn gh" id="__wpAijBtn" style="padding:7px 13px" title="AI 판단과 실제 처리의 일자별 일치율">AI 대조</button><button class="wp-btn gh" id="__wpAijLogBtn" style="padding:7px 13px" title="판단 기준을 고쳐 나간 이력과 보완 후보">AI 학습일지</button>' : '') + '</div>' + drBar('__wpRF', '__wpRT', '__wpRGo', '__wpRCsv') + (PEND ? '<div style="margin-top:7px;padding:9px 12px;background:#FFF7ED;border:1px solid #FDBA74;border-radius:7px;font-size:12.5px;color:#9A3412;line-height:1.65"><b>미전달 — 승인은 끝났는데 아직 ' + (group === 'pick' ? '수기피킹' : '코드전달') + ' 엑셀에 안 담긴 건입니다.</b><br>위 기간과 상관없이 전부 나옵니다. 엑셀을 받으면 전달완료로 표시되고 이 목록에서 사라집니다.</div>' : '') + (ALLW ? '<div style="margin-top:7px;padding:9px 12px;background:#FFFBEB;border:1px solid #FCD34D;border-radius:7px;font-size:12.5px;color:#92400E;line-height:1.65"><b>대기 — 아직 처리 안 된 요청 전부입니다.</b><br>기간과 상관없이 나옵니다. 어제·지난주에 들어온 건도 처리할 때까지 계속 보입니다.</div>' : '') + (BOOK ? '<div style="margin-top:7px;padding:9px 12px;background:#F0F9FF;border:1px solid #7DD3FC;border-radius:7px;font-size:12.5px;color:#075985;line-height:1.65"><b>예약 — 검토는 끝났고 반영 희망일을 기다리는 배송주기변경 · 배송메모입니다.</b><br>안 건드리면 <b>반영일 오전 10시</b>에 자동으로 위펀 오피스에 반영되고 완료로 넘어갑니다. (관리자 패널이 열려 있는 PC가 대신 돌립니다 · 10시에 아무도 안 열려 있으면 그다음 여는 순간 돌아갑니다)</div>' : '') + '<div style="margin-top:6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">' + (ALLW ? '<button id="__wpBulkAp" class="wp-btn ok" style="padding:7px 13px">✓ 일괄승인</button><button id="__wpBulkRj" class="wp-btn dg" style="padding:7px 13px">일괄반려</button><span style="color:#cbd5e1">|</span>' : '') + '<button id="__wpRCode" class="wp-btn ' + (PEND ? 'pri' : 'gh') + '" style="padding:7px 13px">⬇ 코드전달 엑셀</button><button id="__wpRPick" class="wp-btn gh" style="padding:7px 13px">⬇ 수기피킹 엑셀</button><span style="color:#94a3b8;font-size:11px">코드전달=신규·주소·거래처명·담당자·코스·피킹방법변경 / 수기피킹=피킹 품목 양식</span></div></div><div id="__wpD1Alert"></div><div id="__wpRevList" class="wp-scroll">불러오는 중…</div>';
    document.getElementById('__wpRF').value = REV_DR.from;
    document.getElementById('__wpRT').value = REV_DR.to;
    var _ajb = document.getElementById('__wpAijBtn');
    if (_ajb) { _ajb.onclick = function() { AIJ_GRP = (group === 'syn' ? 'syn' : 'deliv'); AIJ_ACT = '전체'; viewAij(); }; }
    var _ajl = document.getElementById('__wpAijLogBtn');
    if (_ajl) { _ajl.onclick = function() { AIJ_LOG_GRP = (group === 'syn' ? 'syn' : 'deliv'); viewAijLog(); }; }
    var _ajg = document.getElementById('__wpAijLogicBtn');
    if (_ajg) { _ajg.onclick = viewAijLogic; }
    if (NODATE) {  /* 대기·미전달은 기간 개념이 없다 — 날짜칸 잠금 */
      document.getElementById('__wpRF').disabled = true;
      document.getElementById('__wpRT').disabled = true;
      document.getElementById('__wpRF').style.opacity = '.45';
      document.getElementById('__wpRT').style.opacity = '.45';
    }
    [].forEach.call(VIEW.querySelectorAll('.__wpFt'), function(b) {
      b.onclick = function() {
        REV_STATUS = b.getAttribute('data-f');
        viewReview();
      };
    });
    document.getElementById('__wpAf').onchange = function() {
      REV_ACTION = this.value;
      load();
    };
    var cache = [];

    function load() {
      REV_DR.from = document.getElementById('__wpRF').value;
      REV_DR.to = document.getElementById('__wpRT').value;
      listReqSWR('__wpRevList', PEND ? { pending: (group === 'pick' ? 'pick' : 'code') } : (ALLW || BOOK) ? { status: '대기' } : {
        status: REV_STATUS === '전체' ? '' : REV_STATUS,
        from: REV_DR.from,
        to: REV_DR.to
      }, function(items) {
        cache = NODATE ? items : filterByDate(items, REV_DR.from, REV_DR.to);
        cache = cache.filter(function(it) { return GACTS.indexOf(it.action) > -1; });
        /* 예약 건은 '예약' 탭에만, 대기 탭에선 뺀다 — 섞여 있으면 승인 대기로 오해한다 */
        if (BOOK) { cache = cache.filter(function(it) { return !!bookedDate(it); }); }
        else if (ALLW) { cache = cache.filter(function(it) { return !bookedDate(it); }); }
        if (REV_ACTION !== '전체') cache = cache.filter(function(it) {
          return it.action === REV_ACTION;
        });
        /* 검토는 처리 대기열이다 → 들어온 순서(과거 → 최근)로 놓아야 위에서부터 순서대로 처리할 수 있다.
           (서버는 최근순으로 내려주므로 여기서 뒤집는다) */
        cache.sort(function(x, y) { return String(x.ts || '').localeCompare(String(y.ts || '')); });
        REV_CACHE = cache;
        function paint() {
          REV_CACHE = cache;
          renderReqTable('__wpRevList', cache, true, { codeSent: PENDOK, selectable: PEND || ALLW });
          loadD1();
        }
        /* 미전달 큐에는 '자회사에 보낼 게 없는 건'(방문 담당자변경 등)이 섞여 들어온다.
           코스를 모르는 건은 먼저 조회해 판정한 뒤, 대상이 아니면 화면과 서버에서 바로 뺀다. */
        if (PEND && group === 'syn') {
          var _need = cache.filter(needCourse);
          (_need.length ? fillCourse(_need) : Promise.resolve()).then(function() {
            var _skip = cache.filter(notTargetPend);
            if (_skip.length) {
              cache = cache.filter(function(it) { return !notTargetPend(it); });
              clearNotTarget(_skip);
            }
            paint();
          }).catch(paint);
          return;
        }
        paint();
      }).catch(function(e) {
        document.getElementById('__wpRevList').innerHTML = '<div style="color:#b00;padding:10px">' + esc(e.message) + '</div>';
      });
    }
    document.getElementById('__wpRGo').onclick = load;
    /* ── 반영예정일 알림 ──
       기일반영 건은 반영일 전날까지 코드전달 엑셀에 안 담긴다.
       그래서 '그날이 왔는데 아무도 엑셀을 안 뽑는' 구멍이 생긴다.
       미전달 큐를 훑어 지금 담아야 할 건·지나버린 건을 화면 맨 위에 띄운다. */
    function paintD1(items) {
      var box = document.getElementById('__wpD1Alert');
      if (!box) { return; }
      var t = todayStr(), nw = workdayD1Str();
      var over = [], due = [], soon = [];
      (items || []).forEach(function(it) {
        if (!codeTarget(it) || it.status !== '완료') { return; }
        var d = d1Of(it);
        if (!d) { due.push(it); return; }
        if (d < t) { over.push(it); }
        else if (d <= nw) { due.push(it); }
        else { soon.push(it); }
      });
      var btn = document.getElementById('__wpRCode');
      if (btn) {
        var n = over.length + due.length;
        btn.textContent = '⬇ 코드전달 엑셀' + (n ? ' (' + n + '건)' : '');
        if (n) { btn.className = 'wp-btn pri'; }
      }
      function names(a, k) {
        return a.slice(0, k).map(function(x) { return (d1Of(x) ? d1Of(x).slice(5).replace('-', '/') + ' ' : '') + (x.branchName || '') + '(' + x.action + ')'; }).join(' · ') +
          (a.length > k ? ' 외 ' + (a.length - k) + '건' : '');
      }
      var h = '';
      /* 휴무일 목록이 끝나가면 알려준다 — 그냥 두면 연휴를 못 건너뛰어 코드전달이 하루씩 밀린다 */
      var hoWarn = addWorkdays(kstDate(), 40);
      if (ymdOf(hoWarn) > HOLIDAY_UNTIL) {
        h += '<div style="margin:8px 0;padding:10px 14px;background:#FEF9C3;border:1px solid #FDE047;border-radius:8px;font-size:12.5px;color:#854D0E;line-height:1.7">' +
          '<b>휴무일 목록 갱신 필요</b> — 현재 <b>' + HOLIDAY_UNTIL + '</b>까지만 등록돼 있습니다. ' +
          '그 이후 연휴는 건너뛰지 못해 코드전달이 하루 늦게 나갈 수 있습니다.</div>';
      }
      if (over.length) {
        h += '<div style="margin:8px 0;padding:11px 14px;background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;font-size:13px;color:#991B1B;line-height:1.7">' +
          '<b>⚠ 반영일이 지났는데 아직 전달 안 된 건 ' + over.length + '건</b><br>' +
          '<span style="font-size:12.5px">' + esc(names(over, 6)) + '</span><br>' +
          '<span style="color:#B91C1C;font-weight:700">지금 [코드전달 엑셀]을 뽑아 자회사에 전달해야 합니다.</span></div>';
      }
      if (due.length) {
        h += '<div style="margin:8px 0;padding:11px 14px;background:#FFF7ED;border:1px solid #FDBA74;border-radius:8px;font-size:13px;color:#9A3412;line-height:1.7">' +
          '<b>📤 오늘 담아야 할 건 ' + due.length + '건</b> <span style="font-size:12px;opacity:.8">(반영일 ' + nw + ' 이하)</span><br>' +
          '<span style="font-size:12.5px">' + esc(names(due, 6)) + '</span></div>';
      }
      if (soon.length) {
        soon.sort(function(x, y) { return d1Of(x).localeCompare(d1Of(y)); });
        h += '<div style="margin:8px 0;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;line-height:1.7">' +
          '<b>🗓 예약 ' + soon.length + '건</b> — 반영 희망일 2영업일 전 10시에 자동 반영됩니다. 가장 이른 건 <b>' + esc(d1Of(soon[0])) + '</b> (D-' + dayGap(d1Of(soon[0])) + ')<br>' +
          '<span style="font-size:12px;opacity:.85">' + esc(names(soon, 5)) + '</span></div>';
      }
      box.innerHTML = h;
    }
    /* 배송주기변경은 승인=오피스 즉시 반영이라 '그날 승인'이 곧 기일반영이다.
       반영 희망일이 오늘 이하인데 아직 대기인 건을 놓치지 않게 맨 위에 띄운다. */
    function paintCyc(items) {
      var box = document.getElementById('__wpD1Alert');
      if (!box) { return; }
      var t = todayStr();
      var dueBk = [], soonBk = [], dueUn = [], soonUn = [], heldBk = [];
      (items || []).forEach(function(it) {
        if (!BOOK_LEAD[it.action] || it.status !== '대기') { return; }
        var bk = bookedDate(it);
        if (bk) { if (memoHeld(it)) { heldBk.push(it); } else if (bk <= t) { dueBk.push(it); } else { soonBk.push(it); } return; }
        if (it.action !== '배송주기변경') { return; }   /* 아직 승인 전인 배송메모는 일반 대기 건 — 승인하면 예약으로 잡힌다 */
        var d = d1Of(it);
        if (!d || d <= t) { dueUn.push(it); } else { soonUn.push(it); }
      });
      function names(a, k) {
        return a.slice(0, k).map(function(x) { return ((bookedDate(x) || d1Of(x) || '').slice(5).replace('-', '/') + ' ' + (x.branchName || '')).replace(/^\s+/, ''); }).join(' · ') +
          (a.length > k ? ' 외 ' + (a.length - k) + '건' : '');
      }
      var h = '';
      if (heldBk.length) {
        h += '<div style="margin:8px 0;padding:11px 14px;background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;font-size:13px;color:#991B1B;line-height:1.7">' +
          '<b>⚠ 예약 배송메모 자동 반영 보류 ' + heldBk.length + '건</b> <span style="font-size:12px;opacity:.85">(기존 줄을 고치는 예약인데, 예약해 둔 사이 위펀오피스 메모가 바뀜)</span><br>' +
          '<span style="font-size:12.5px">' + esc(names(heldBk, 6)) + '</span><br>' +
          '<span style="font-size:12.5px">[예약] 탭에서 <b>[날짜·내용 수정]</b>으로 지금 메모를 확인하고 다시 저장해 주세요.</span></div>';
      }
      if (dueBk.length) {
        h += '<div style="margin:8px 0;padding:11px 14px;background:#ECFDF5;border:1px solid #6EE7B7;border-radius:8px;font-size:13px;color:#065F46;line-height:1.7">' +
          '<b>✅ 오늘 반영할 예약 ' + dueBk.length + '건</b> <span style="font-size:12px;opacity:.8">(10시에 자동 반영 · 지금 바로 돌리려면 아래 버튼)</span><br>' +
          '<span style="font-size:12.5px">' + esc(names(dueBk, 6)) + '</span><br>' +
          '<button id="__wpRunBk" class="wp-btn ok" style="margin-top:7px;padding:7px 14px">▶ 지금 반영 ' + dueBk.length + '건</button></div>';
      }
      if (dueUn.length) {
        h += '<div style="margin:8px 0;padding:11px 14px;background:#FFF7ED;border:1px solid #FDBA74;border-radius:8px;font-size:13px;color:#9A3412;line-height:1.7">' +
          '<b>📌 오늘 반영할 배송주기변경 ' + dueUn.length + '건</b> <span style="font-size:12px;opacity:.8">(반영 희망일 도래 · 아직 승인 전)</span><br>' +
          '<span style="font-size:12.5px">' + esc(names(dueUn, 6)) + '</span></div>';
      }
      if (soonBk.length) {
        soonBk.sort(function(x, y) { return bookedDate(x).localeCompare(bookedDate(y)); });
        h += '<div style="margin:8px 0;padding:10px 14px;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;font-size:12.5px;color:#166534;line-height:1.7">' +
          '<b>✓ 예약 ' + soonBk.length + '건</b> — 반영일 오전 10시에 자동 반영됩니다. 가장 이른 건 <b>' + esc(bookedDate(soonBk[0])) + '</b> (D-' + dayGap(bookedDate(soonBk[0])) + ')<br>' +
          '<span style="font-size:12px;opacity:.85">' + esc(names(soonBk, 5)) + '</span></div>';
      }
      if (soonUn.length) {
        soonUn.sort(function(x, y) { return d1Of(x).localeCompare(d1Of(y)); });
        h += '<div style="margin:8px 0;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;line-height:1.7">' +
          '<b>🗓 반영 희망일 예정 ' + soonUn.length + '건</b> — 미리 승인하면 <b>예약</b>으로 잡히고, 오피스 반영은 희망일 2영업일 전 10시에 자동으로 합니다. 가장 이른 건 <b>' + esc(d1Of(soonUn[0])) + '</b> (D-' + dayGap(d1Of(soonUn[0])) + ')<br>' +
          '<span style="font-size:12px;opacity:.85">' + esc(names(soonUn, 5)) + '</span></div>';
      }
      box.innerHTML = h;
      var rb = document.getElementById('__wpRunBk');
      if (rb) {
        rb.onclick = function() {
          var btn = this;
          if (!confirm('[예약 반영] ' + dueBk.length + '건\n' + names(dueBk, 8) +
            '\n\n위펀 오피스에 반영하고 요청자에게 슬랙 회신이 나갑니다.\n진행할까요?')) { return; }
          runBooked(dueBk, btn);
        };
      }
    }
    /* 예약 승인된 주기변경을 반영일에 일괄로 실제 반영한다 — _runBooked를 켜야 approve 예약분기를 건너뛴다 */
    function runBooked(list, btn) {
      var i = 0, ok = 0, fails = [], o0 = btn.textContent;
      btn.disabled = true;
      function fin() {
        btn.disabled = false; btn.textContent = o0;
        toast('예약 반영 완료 · 성공 ' + ok + (fails.length ? ' / 실패 ' + fails.length : ''), fails.length ? '#b45309' : '#0a7d47');
        if (fails.length) { alert('예약 반영 실패 ' + fails.length + '건 — 목록에 남아 있습니다.\n\n' + fails.join('\n')); }
        load();
      }
      function step() {
        if (i >= list.length) { fin(); return; }
        var it = list[i++];
        btn.textContent = '반영 중 ' + i + '/' + list.length;
        it._runBooked = true;
        runActionCore(it).then(function(note) {
          return decideReq(it.id, '완료', note || '', it.slackTs);
        }).then(function() {
          ok++; dropReqRow(it.id);
        }).catch(function(e) {
          fails.push((it.branchName || it.id) + ' — ' + ((e && e.message) || e));
        }).then(function() { setTimeout(step, 400); });
      }
      step();
    }
    function loadD1() {
      if (group === 'syn') {
        if (PEND) { paintD1(cache); return; }
        listReq({ pending: 'code' }).then(paintD1).catch(function() {});
        return;
      }
      if (group === 'deliv') {
        if (ALLW) { paintCyc(cache); return; }
        listReq({ status: '대기' }).then(paintCyc).catch(function() {});
        return;
      }
    }
    /* ---- 일괄 승인/반려 (대기 화면 전용) ----
       신규코드발급은 건별로 우린담당 입력이 필요해 일괄에서 제외한다.
       주소변경의 '코스도 바꿀까요?' 질문은 일괄에선 건너뛴다(코스 유지). */
    function bulkSelIds() {
      var bx = document.getElementById('__wpRevList');
      var m = {};
      [].forEach.call(bx ? bx.querySelectorAll('.__wpSel:checked') : [], function(c) { m[c.getAttribute('data-id')] = 1; });
      return m;
    }
    function bulkRun(items, worker, label, btn, onDone) {
      var o0 = btn.textContent, i = 0, ok = 0, fails = [];
      btn.disabled = true;
      var other = document.getElementById(btn.id === '__wpBulkAp' ? '__wpBulkRj' : '__wpBulkAp');
      if (other) { other.disabled = true; }
      function fin() {
        btn.disabled = false; btn.textContent = o0;
        if (other) { other.disabled = false; }
        toast(label + ' 완료 · 성공 ' + ok + (fails.length ? ' / 실패 ' + fails.length : ''), fails.length ? '#b45309' : '#0a7d47');
        if (fails.length) { alert(label + ' 실패 ' + fails.length + '건 — 목록에 남아 있습니다.\n\n' + fails.join('\n')); }
        if (onDone) { try { onDone(); } catch (_od) {} }
      }
      function step() {
        if (i >= items.length) { fin(); return; }
        var it = items[i++];
        btn.textContent = label + ' ' + i + '/' + items.length;
        worker(it).then(function() {
          ok++; if (!it._bookedNow) { dropReqRow(it.id); }
        }).catch(function(e) {
          fails.push((it.branchName || it.id) + ' — ' + ((e && e.message) || e));
        }).then(function() { setTimeout(step, 400); });   /* 웹앱 직렬 큐 배려 — 몰아치면 스로틀 걸린다 */
      }
      step();
    }
    var _bAp = document.getElementById('__wpBulkAp');
    if (_bAp) {
      _bAp.onclick = function() {
        var self = this;
        var ids = bulkSelIds();
        var all = cache.filter(function(it) { return ids[it.id] && it.status === '대기'; });
        var sel = all.filter(function(it) { return it.action !== '신규코드발급' && !(it.action === '수기피킹' && cmIs(it)); });   /* 위펀커머스 전산발주는 발주 마감·출고 구분 확인 때문에 건별 승인만 */
        var skip = all.length - sel.length;
        /* AI 판단이 반려인 건은 사유를 건마다 받아야 해서 일괄승인에서 뺀다 (건별 승인) */
        var _dn = sel.length;
        sel = sel.filter(function(it) { return bookedDate(it) || !aijDiffOf(it.id, '승인', false); });
        var dskip = _dn - sel.length;
        if (dskip) { toast('AI 판단이 반려인 ' + dskip + '건은 빼고 일괄승인합니다 — 건별로 승인하며 사유를 적어 주세요', '#b45309'); }
        if (!sel.length && dskip) { return; }
        if (!sel.length) { toast(skip ? '신규코드발급 · 위펀커머스 전산발주는 일괄승인 불가 — 건별로 승인하세요' : '체크된 건이 없습니다', '#c0392b'); return; }
        if (skip) { toast('신규코드발급 · 위펀커머스 전산발주 ' + skip + '건은 빼고 일괄승인합니다 (건별 승인)', '#b45309'); }
        /* 배송VOC — 방문 기록·기사 소속(기사마스터)으로 협력사를 정해, 승인 뒤 협력사 채널에도 확인 요청 */
        var vocs = sel.filter(function(it) { return it.action === '배송VOC'; });
        var o0b = self.textContent, vx = {};
        self.disabled = true;
        (vocs.length ? mapLimit(vocs, 2, function(it) {
          return vocPrep(it).then(function(X) { vx[it.id] = X; }, function() {});
        }, function(dn, tot) { self.textContent = 'VOC 방문기록 ' + dn + '/' + tot; }) : Promise.resolve()).then(function() {
          self.disabled = false; self.textContent = o0b;
          var vc = {};
          vocs.forEach(function(it) {
            var r = (vx[it.id] || {}).R || { k: '' };
            var key = vocPartner(r.k) ? r.k : (r.k === '-' ? '안 보냄(협력사 아닌 소속)' : '안 보냄(기사 미확인)');
            vc[key] = (vc[key] || 0) + 1;
          });
          var byAct = {};
          sel.forEach(function(it) { byAct[it.action] = (byAct[it.action] || 0) + 1; });
          var msg = '[일괄승인] ' + sel.length + '건\n' +
            Object.keys(byAct).map(function(k) { return ' · ' + k + ' ' + byAct[k] + '건'; }).join('\n') +
            (vocs.length ? '\n\n배송VOC 협력사 확인 요청: ' + Object.keys(vc).map(function(k) { return k + ' ' + vc[k] + '건'; }).join(' · ') : '') +
            (skip ? '\n\n※ 신규코드발급 ' + skip + '건 제외 (우린담당 입력이 필요해 건별 승인)' : '') +
            '\n\n배송 계열은 위펀 오피스에 바로 반영되고, 건별로 슬랙 회신이 나갑니다.\n진행할까요?';
          if (!confirm(msg)) { return; }
          var _nb = sel.filter(function(it) { return canBook(it) && dayGap(bookApplyDate(d1Of(it), it.action)) > 0 && !bookedDate(it); }).length;
          if (_nb && !confirm('반영 희망일이 아직 남은 ' + _nb + '건(배송주기변경 · 배송메모)은 지금 반영하지 않고 예약으로 둡니다.\n(배송주기변경은 희망일 2영업일 전, 배송메모는 희망일 전 영업일 10시 자동 반영)\n\n계속할까요?')) { return; }
          var vFail = {};
          bulkRun(sel, function(it) {
            if (canBook(it) && dayGap(bookApplyDate(d1Of(it), it.action)) > 0 && !bookedDate(it)) {
              it._bookedNow = true;
              return editDetail(it.id, withBooking(it.detail, bookApplyDate(d1Of(it), it.action), REQ.name), REQ.name || '');
            }
            var VX = it.action === '배송VOC' ? vx[it.id] : null;
            var VP = VX ? vocPartner(VX.R.k) : null;
            return runActionCore(it).then(function(note) {
              return decideReq(it.id, '완료', (note || '') + (VP ? ' · 협력사 확인요청: ' + VP.k : ''), it.slackTs);
            }).then(function(r) {
              autoSentIfNotTarget(it);
              if (!VP) { return r; }
              var tx = VX.text(VP);
              return vocSend(VP, it, tx).then(function() { return r; }, function() {
                (vFail[VP.k] = vFail[VP.k] || []).push(tx);   /* 승인은 끝났다 — 협력사 전송만 실패 → 끝나고 복사창 */
                return r;
              });
            });
          }, '일괄승인', self, function() {
            if (_nb) { load(); }
            Object.keys(vFail).forEach(function(k) { vocPartnerFallback(vocPartner(k), vFail[k].join('\n\n──────────\n\n'), '일괄승인 중 ' + vFail[k].length + '건 자동 전송 실패'); });
          });
        });
      };
    }
    var _bRj = document.getElementById('__wpBulkRj');
    if (_bRj) {
      _bRj.onclick = function() {
        var ids = bulkSelIds();
        var sel = cache.filter(function(it) { return ids[it.id] && it.status === '대기'; });
        if (!sel.length) { toast('체크된 건이 없습니다', '#c0392b'); return; }
        var note = prompt('[일괄반려] ' + sel.length + '건에 적용할 반려 사유를 입력하세요.', '');
        if (note === null) { return; }
        if (!note.trim()) { toast('반려 사유는 필수입니다', '#c0392b'); return; }
        if (!confirm('[일괄반려] ' + sel.length + '건\n사유: ' + note + '\n\n건별로 요청자에게 슬랙 회신이 나갑니다.\n진행할까요?')) { return; }
        bulkRun(sel, function(it) {
          return decideReq(it.id, '반려', note, it.slackTs);
        }, '일괄반려', this);
      };
    }
    document.getElementById('__wpRCsv').onclick = function() {
      reqCsv(cache, '배송요청_' + REV_STATUS + '_' + REV_DR.from + '~' + REV_DR.to + '.csv');
    };
    /* 미전달 화면에서 체크된 건들의 id — 하나도 안 찍었으면 null(=전체) */
    function selPick() {
      var bx = document.getElementById('__wpRevList');
      if (!bx) { return null; }
      var cbs = bx.querySelectorAll('.__wpSel:checked');
      if (!cbs.length) { return null; }
      var m = {};
      [].forEach.call(cbs, function(c) { m[c.getAttribute('data-id')] = 1; });
      return m;
    }
    document.getElementById('__wpRCode').onclick = function() {
      var selM = selPick();
      var pool = selM ? cache.filter(function(it) { return selM[it.id]; }) : cache;
      /* 담당자변경은 '코스가 택배인가'로 대상 여부가 갈린다.
         요청에 코스가 안 담겨 있으면 여기서 거래처를 조회해 채운 뒤 다시 판정한다. */
      var _need = pool.filter(needCourse);
      if (_need.length) {
        var _b = this, _t0 = _b.textContent;
        _b.disabled = true;
        _b.textContent = '코스 확인 중… ' + _need.length + '건';
        fillCourse(_need).then(function() {
          _b.disabled = false; _b.textContent = _t0;
          _b.onclick();
        }).catch(function() {
          _b.disabled = false; _b.textContent = _t0;
          _b.onclick();
        });
        return;
      }
      /* 승인 완료된 건만 내보낸다 — 예전엔 '대기' 건까지 섞여 나갔다 */
      var ok = pool.filter(function(it) { return codeTarget(it) && it.status === '완료'; });
      var notYet = pool.filter(function(it) { return codeTarget(it) && it.status !== '완료'; }).length;
      /* 안전망 — 목록 로드 때 이미 치웠지만 혹시 남아 있으면 조용히 정리한다 */
      var _skip = pool.filter(notTargetPend);
      if (_skip.length) { clearNotTarget(_skip); }
      if (!ok.length) { toast(selM ? '선택한 건 중 코드전달 대상(완료)이 없습니다' : '코드전달 대상(승인 완료된 건)이 없습니다', '#c0392b'); return; }
      if (selM) { toast('선택한 ' + ok.length + '건만 담습니다', '#1f4e78'); }
      if (notYet && !confirm('아직 승인되지 않은 ' + notYet + '건은 빼고 뽑습니다.\n\n계속할까요?')) return;
      buildCodeXlsx(ok, '코드전달_' + todayStr() + '.xlsx', true, load);
    };
    document.getElementById('__wpRPick').onclick = function() {
      var selP = selPick();
      var poolP = selP ? cache.filter(function(it) { return selP[it.id]; }) : cache;
      /* 코드전달과 같은 원칙 — 승인 완료된 건만 담고, 담은 건 전달완료로 표시해 미전달 큐에서 뺀다 */
      var okp = poolP.filter(function(it) { return it.action === '수기피킹' && it.status === '완료'; });
      var notYetP = poolP.filter(function(it) { return it.action === '수기피킹' && it.status !== '완료'; }).length;
      if (!okp.length) { toast(selP ? '선택한 건 중 수기피킹 대상(완료)이 없습니다' : '수기피킹 대상(승인 완료된 건)이 없습니다', '#c0392b'); return; }
      if (selP) { toast('선택한 ' + okp.length + '건만 담습니다', '#1f4e78'); }
      if (notYetP && !confirm('아직 승인되지 않은 ' + notYetP + '건은 빼고 뽑습니다.\n\n계속할까요?')) return;
      buildPickingXlsx(okp, '수기피킹_' + todayStr() + '.xlsx', true, load);
    };
    load();
  }

  function codeGubun(action) {
    return action === '신규코드발급' ? '신규' : action === '주소변경' ? '주소변경' : action === '거래처명변경' ? '거래처명변경' : action === '담당자변경' ? '담당자변경' : action === '코스변경' ? '코스변경' : action === '피킹방법변경' ? '피킹방법변경' : '';
  }
  /* 택배 건인가 — 서비스구분·배송형태·담당코스 어디에든 '택배'가 있으면 */
  /* 배송코스(=우린배송담당) 관련 값만 모은다. 담당자변경의 택배 판정은 '코스가 스낵택배인가'다. */
  function courseOf(it) {
    var d = it && it.detail || '';
    return [detailGet(d, '담당코스'), detailGet(d, '기존코스'), detailGet(d, '변경코스'), detailGet(d, '배송방법'), detailGet(d, '배송형태'),
      (it && it._course) || ''].join(' ').replace(/-/g, ' ').trim();
  }
  /* 요청에 코스 정보가 아예 없으면 택배인지 판정할 수 없다 → 오피스에서 채워야 한다 */
  function courseKnown(it) { return !!courseOf(it); }
  /* 코스를 모르는 담당자변경 건 — 엑셀을 뽑기 전에 오피스에서 채워야 한다 */
  function needCourse(it) {
    return it && it.action === '담당자변경' && it.status === '완료' && !courseKnown(it) && !it._courseTried;
  }

  function isParcel(it) {
    var d = it && it.detail || '';
    var s = [courseOf(it), detailGet(d, '서비스구분'),
      (/코스변경=([^·]+)/.exec(it && it.adminNote || '') || [])[1] || ''].join(' ');
    return /택배/.test(s);
  }
  /* 코스 정보가 빠진 담당자변경 건을 거래처 조회로 메운다 (보통 0~2건) */
  function fillCourse(list) {
    return mapLimit(list, 3, function(it) {
      it._courseTried = 1;                       /* 한 번 조회하면 다시 돌지 않는다 */
      var kw = it.hot || it.branchName || '';
      if (!kw) { return Promise.resolve(null); }
      return searchRich(kw).then(function(rs) {
        rs = rs || [];
        /* 엉뚱한 거래처를 잡지 않게 코드·ID가 정확히 맞는 건만 쓴다 (fallback 없음) */
        var hit = rs.filter(function(r) {
          return (it.hot && String(r.hot) === String(it.hot)) ||
            (it.cold && String(r.cold) === String(it.cold)) ||
            (it.branchId && String(r.id) === String(it.branchId));
        })[0];
        if (hit) { it._course = (hit.course || '') + ' ' + (hit.method || ''); }
        return null;
      }).catch(function() { return null; });
    });
  }
  /* 코드전달 엑셀에 실제로 담을 건인가.
     - 피킹방법변경: 자회사가 받아야 한다(5열 보냉백/빵박스) → 담음. 일괄입력 업로드 때는 오피스 반영 없이 스킵.
     - 담당자변경: 택배 건만 (택배사 수령인 변경). 방문 배송의 담당자변경은 코드전달과 무관 → 제외 */
  /* 코드전달 계열이지만 실제 전달 대상이 아닌 건(방문 담당자변경 등)은
     자회사에 보낼 게 없는데도 미전달 큐에 남아 화면을 어지럽힌다 → 전달완료로 정리한다 */
  function notTargetPend(it) {
    return !!it && it.status === '완료' && !!codeGubun(it.action) && !codeTarget(it);
  }
  function clearNotTarget(list, onDone) {
    return api({ e: 'sent', ids: list.map(function(x) { return x.id; }).join(','), val: todayStr() }).then(function() {
      _pendCache = { n: 0, t: 0 };
      toast('✓ 전달 대상이 아닌 ' + list.length + '건 정리', '#64748b');
      if (onDone) { onDone(); }
    }).catch(function(e) {
      alert('정리 실패: ' + ((e && e.message) || e));
    });
  }
  /* 승인 직후 호출 — 애초에 미전달 큐에 쌓이지 않게 한다 */
  function autoSentIfNotTarget(it) {
    try {
      if (!it || !it.id || !codeGubun(it.action) || codeTarget(it)) { return; }
      api({ e: 'sent', ids: it.id, val: todayStr() }).catch(function() {});
    } catch (_as) {}
  }

  function codeTarget(it) {
    if (!it || !codeGubun(it.action)) return false;
    if (it.action === '담당자변경') return isParcel(it);
    return true;
  }

  function codeRow(it) {
    var cm = /코스변경=([^·]+)/.exec(it.adminNote || '');
    var course = cm ? cm[1].trim() : '기존';
    var gubun = codeGubun(it.action);
    var phone = '';
    if (/택배/.test((detailGet(it.detail, '서비스구분') || '') + ' ' + (detailGet(it.detail, '배송형태') || ''))) {
      phone = detailGet(it.detail, '담당자연락처') || '';
    }
    if (it.action === '주소변경') {
      var m = detailGet(it.detail, '변경주소'),
        d2 = detailGet(it.detail, '변경상세주소');
      var addr = (m || '') + (d2 ? (m ? ' ' : '') + d2 : '');
      if (!addr) addr = '기존';
      if (cm) gubun = '코스변경,주소변경';
      return Promise.resolve([it.branchName || '', addr, course, gubun, phone, it.hot || '', it.cold || '']);
    }
    if (it.action === '신규코드발급') {
      /* 5열: 배송형태가 보냉가방 적재면 피킹방법 '보냉백' — 자회사가 보냉백 피킹으로 잡아야 한다 (택배건은 위의 수령인 연락처) (이상진 지적 2026-11) */
      if (!phone && /보냉/.test(detailGet(it.detail, '배송형태') || '')) phone = '보냉백';
      var dm = /우린담당=([^·]+)/.exec(it.adminNote || '');
      var drvCourse = dm ? dm[1].trim() : '';
      if (drvCourse === '-') drvCourse = '';
      var stored = ((detailGet(it.detail, '주소') || '') + ' ' + (detailGet(it.detail, '상세주소') || '')).trim();
      // 주소는 요청 제출 시점에 이미 시트에 저장된다(doSubmit의 '주소:' 항목).
      // 코드전달은 '코드를 발급해달라'는 요청서라 상온/저온코드는 비어 있는 게 정상 →
      // 주소만 있으면 오피스를 볼 이유가 없다. (예전엔 hot·cold 둘 다 있어야 넘어가서 사실상 매번 조회했다)
      if (stored || !it.branchId) {
        return Promise.resolve([it.branchName || '', stored, drvCourse, gubun, phone, it.hot || '', it.cold || '']);
      }
      // 주소가 없는 옛 요청만 오피스에서 보충
      return getForm(it.branchId).then(function(f) {
        var a1 = getVal(f, 'address1') || '';
        var a2 = getVal(f, 'address2') || '';
        var full = stored || (a1 + (a2 ? ' ' + a2 : '')).trim();
        var hot = it.hot || getVal(f, 'woolinClientCode') || '';
        var cold = it.cold || getVal(f, 'eyClientCode') || '';
        return [it.branchName || '', full, drvCourse, gubun, phone, hot, cold];
      }).catch(function() {
        return [it.branchName || '', stored, drvCourse, gubun, phone, it.hot || '', it.cold || ''];
      });
    }
    if (it.action === '코스변경') {
      var nco = detailGet(it.detail, '변경코스') || '기존';
      /* 택배로 넘어가는 코스변경은 요청에 받은 택배 수령인 연락처를 5열에 넣는다 */
      if (!phone && parcelTurn(nco, detailGet(it.detail, '기존코스'))) phone = detailGet(it.detail, '담당자연락처') || '';
      return Promise.resolve([it.branchName || '', '기존', nco, '코스변경', phone, it.hot || '', it.cold || '']);
    }
    if (it.action === '피킹방법변경') {
      /* 5열은 택배건이면 수령인 연락처, 피킹방법변경이면 보냉백/빵박스가 들어간다 */
      var pkw = detailGet(it.detail, '피킹방식') || '';
      return Promise.resolve([it.branchName || '', '기존', '기존', '피킹방법변경', pkw, it.hot || '', it.cold || '']);
    }
    var nmC = it.branchName || '';
    if (it.action === '거래처명변경') { var nnC = detailGet(it.detail, '변경거래처명'); if (nnC) nmC = nnC; }
    // 거래처명변경·담당자변경 등
    return Promise.resolve([nmC, '기존', course, gubun, phone, it.hot || '', it.cold || '']);
  }

  function buildCodeXlsx(items, fname, markSent, onDone) {
    var all0 = (items || []).filter(codeTarget);
    /* 반영예정일이 다음 영업일보다 뒤인 건은 이번 엑셀에서 뺀다.
       자회사는 받은 다음 영업일에 반영하므로, 그때가 반영일인 건까지만 담으면 딱 맞는다.
       빠진 건은 미전달 큐에 그대로 남아 날짜가 되면 저절로 담긴다. */
    var nextWd = workdayD1Str();
    var held = [], targets = [];
    all0.forEach(function(it) {
      var d = d1Of(it);
      if (d && d > nextWd) { held.push(it); } else { targets.push(it); }
    });
    if (!targets.length) {
      if (held.length) {
        alert('지금 담을 건이 없습니다.\n\n예약 ' + held.length + '건은 반영일이 아직 남아 있어 제외했습니다.\n' +
          held.slice(0, 12).map(function(x) { return ' · ' + d1Of(x) + '  ' + (x.branchName || '') + ' (' + x.action + ')'; }).join('\n') +
          (held.length > 12 ? '\n · … 외 ' + (held.length - 12) + '건' : '') +
          '\n\n각 반영일 전 영업일에 다시 눌러주세요. 그때 자동으로 담깁니다.');
        return;
      }
      toast('코드전달 대상(신규·주소·거래처명·코스·피킹방법변경, 택배 담당자변경)이 없습니다', '#c0392b');
      return;
    }
    if (held.length && !confirm('예약 ' + held.length + '건은 반영일이 아직 남아 제외합니다.\n' +
        held.slice(0, 10).map(function(x) { return ' · ' + d1Of(x) + '  ' + (x.branchName || '') + ' (' + x.action + ')'; }).join('\n') +
        (held.length > 10 ? '\n · … 외 ' + (held.length - 10) + '건' : '') +
        '\n\n나머지 ' + targets.length + '건으로 엑셀을 만들까요?')) { return; }
    /* codeRow 는 신규건일 때 오피스 거래처 페이지를 통째로 받아온다.
       전부 동시에 던지면 서로 밀려 더 느려지므로 4개씩 끊어서 돌린다. */
    var btnP = document.getElementById('__wpRCode');
    var btnP0 = btnP ? btnP.textContent : '';
    function prog(d, t) { if (btnP) { btnP.textContent = '조회 중 ' + d + '/' + t; } }
    toast('코드전달 생성 중… (신규 주소 조회)', '#1f4e78');
    ensureExcel().then(function() {
      return mapLimit(targets, 4, codeRow, prog);
    }).then(function(all) {
      if (btnP) { btnP.textContent = btnP0; }
      var changeData = [], newData = [];
      targets.forEach(function(it, i) {
        var row = all[i].concat([d1Of(it) || nextWd]);   /* 8열: 자회사가 언제부터 적용할지 */
        if (it.action === '신규코드발급') { newData.push(row); } else { changeData.push(row); }
      });
      var head1 = ['거래처명', '주소', '코스', '구분', '피킹방법 / 택배수령인', '상온코드', '저온코드', '반영일'];
      var head2 = ['거래처명', '주소', '코스', '구분', '피킹방법 / 택배수령인', '상온코드', '저온코드', '반영일'];
      var rows = [];
      if (changeData.length) {
        rows.push(head1);
        rows = rows.concat(changeData);
      }
      if (newData.length) {
        rows.push(head2); // 신규 섹션 머릿글 재삽입
        rows = rows.concat(newData);
      }
      return xlsxDownload(rows, [{ wch: 40 }, { wch: 52 }, { wch: 10 }, { wch: 14 }, { wch: 16 }, { wch: 11 }, { wch: 11 }, { wch: 12 }], '코드전달', fname).then(function() {
        toast('✓ 코드전달 엑셀 변경 ' + changeData.length + ' · 신규 ' + newData.length + '건 생성' + (held.length ? ' (예약 ' + held.length + '건 제외)' : ''), '#0a7d47');
        if (!markSent) return;
        /* 엑셀에 담긴 건에 전달일을 찍어 미전달 큐에서 뺀다 */
        return api({ e: 'sent', ids: targets.map(function(t) { return t.id; }).join(','), val: todayStr() }).then(function() {
          _pendCache = { n: 0, t: 0 };  /* 배지 캐시 무효화 */
          toast('✓ ' + targets.length + '건 전달완료 표시', '#0a7d47');
          if (onDone) onDone();
        }).catch(function(e) {
          alert('엑셀은 받았는데 전달완료 표시에 실패했습니다.\n' + ((e && e.message) || e) + '\n\n해당 건들이 미전달 목록에 그대로 남아 있습니다.\n이미 자회사에 보내셨다면 중복 전달되지 않게 확인해주세요.');
        });
      });
    }).catch(function(e) {
      if (btnP) { btnP.textContent = btnP0; }
      alert('코드전달 생성 실패: ' + (e && e.message || e));
    });
  }

  function pkNum(s) {
    return Number(String(s || '').replace(/[^\d.]/g, '')) || 0;
  }

  function buildPickingXlsx(items, fname, markSent, onDone) {
    var targets = (items || []).filter(function(it) {
      return it.action === '수기피킹';
    });
    if (!targets.length) {
      toast('수기피킹 요청이 없습니다', '#c0392b');
      return;
    }
    ensureExcel().then(function() {   /* ExcelJS 경로 */
      var head = ['신청일', '작성자', '거래처명', '상온코드', '저온코드', '배송일', '바코드', '품목명', '출고기준', '용량', '단가', '입수박스', '박스수량', '주문단위', '주문수량(EA)', '합계', '비고', '피킹구분'];
      var rows = [head];
      targets.forEach(function(it) {
        var lines = String(it.detail || '').split('\n');
        var deliv = '',
          gubun = '',
          bigo = '';
        lines.forEach(function(l) {
          l = l.trim();
          if (l.indexOf('배송일:') === 0) deliv = l.slice(l.indexOf(':') + 1).trim();
          else if (l.indexOf('피킹구분:') === 0) gubun = l.slice(l.indexOf(':') + 1).trim();
          else if (l.indexOf('비고:') === 0) bigo = l.slice(l.indexOf(':') + 1).trim();
        });
        var applyDate = String(it.ts || '').slice(0, 10);
        lines.forEach(function(l) {
          l = l.trim();
          if (l.charAt(0) !== '▸') return;
          var parts = l.replace(/^▸\s*/, '').split('|').map(function(s) {
            return s.trim();
          });

          function pick(prefix) {
            for (var i = 0; i < parts.length; i++) {
              if (parts[i].indexOf(prefix) === 0) return parts[i].slice(prefix.length).trim();
            }
            return '';
          }
          var name = parts[0] || '';
          var storage = parts[2] || '';
          var volume = parts[3] || '';
          var inbox = pick('입수 ');
          if (inbox === '-') inbox = '';
          var boxes = pick('박스 ');
          if (boxes === '-') boxes = '';
          rows.push([applyDate, it.name || '', it.branchName || '', it.hot || '', it.cold || '', deliv, pick('바코드 '), name, storage, volume, pkNum(pick('단가 ')), inbox ? pkNum(inbox) : '', boxes ? pkNum(boxes) : '', pick('주문단위 '), pkNum(pick('주문 ')), pkNum(pick('합계 ')), bigo, gubun]);
        });
      });
      if (rows.length < 2) {
        toast('수기피킹 품목이 없습니다', '#c0392b');
        return;
      }
      return xlsxDownload(rows, [{ wch: 12 }, { wch: 10 }, { wch: 34 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 15 }, { wch: 34 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 12 }, { wch: 11 }, { wch: 20 }, { wch: 12 }], '수기피킹', fname).then(function() {
        toast('✓ 수기피킹 엑셀 ' + (rows.length - 1) + '건 생성', '#0a7d47');
        if (!markSent) return;
        return api({ e: 'sent', ids: targets.map(function(t) { return t.id; }).join(','), val: todayStr() }).then(function() {
          _pendCache = { n: 0, t: 0 };
          toast('✓ ' + targets.length + '건 전달완료 표시', '#0a7d47');
          if (onDone) onDone();
        }).catch(function(e) {
          alert('엑셀은 받았는데 전달완료 표시에 실패했습니다.\n' + ((e && e.message) || e) + '\n\n해당 건들이 미전달 목록에 그대로 남아 있습니다.');
        });
      });
    }).catch(function(e) {
      alert('수기피킹 엑셀 생성 실패: ' + (e && e.message || e));
    });
  } /* 수기피킹 업로드 기본양식(빈 템플릿) */
  function downloadPickingTemplate() {
    ensureXLSX().then(function() {
      var head = ['바코드', '품목명', '출고기준', '용량', '단가', '입수박스', '박스수량', '주문단위', '주문수량(EA)', '합계', '출고구분(위펀커머스만 · 풀필/직송)'];
      var ex = ['8809422043027', '[예시] 컨디션 헛개수_340ml', '상온', '340ml', 1840, 20, 1, 20, 20, 36800, '풀필'];
      var ws = XLSX.utils.aoa_to_sheet([head, ex]);
      ws['!cols'] = [{
        wch: 15
      }, {
        wch: 34
      }, {
        wch: 9
      }, {
        wch: 9
      }, {
        wch: 9
      }, {
        wch: 9
      }, {
        wch: 9
      }, {
        wch: 9
      }, {
        wch: 12
      }, {
        wch: 11
      }, {
        wch: 30
      }];
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '수기피킹');
      XLSX.writeFile(wb, '수기피킹_업로드양식.xlsx');
      toast('✓ 업로드 양식 다운로드', '#0a7d47');
    }).catch(function(e) {
      alert('양식 생성 실패: ' + (e && e.message || e));
    });
  }

    /* 수정한 요청내용은 서버(KV)가 잠깐 옛 값을 돌려줄 수 있어(최대 1분) 로컬에도 들고 있다가 목록·승인에 덮어쓴다.
     → '수정승인으로 요일 넣었는데 반영 안 됨' 재발 방지 */
  var EDITED = {};
  function editedApply(it) { var e = it && EDITED[it.id]; if (e && Date.now() - e.t < 15 * 60000) { it.detail = e.detail; } return it; }
  function editDetail(id, detail, admin) {
    /* 예약 승인(배송주기변경) — 관리자가 누른 이 순간을 승인으로 대조 기록한다. 내용도 같이 고쳤으면 수정승인 */
    var _ai = AIJ_ITEMS[id], _b0 = _ai ? String(_ai.detail || '') : '';
    var _bk = !!_ai && !bookedOf(_ai) && /예약승인:/.test(String(detail || ''));
    return api({ e: 'editdetail', id: id, detail: detail, admin: admin }).then(function(j) {
      EDITED[id] = { detail: detail, t: Date.now() };
      if (_bk && !(j && j.already)) { var _af = aijStripBook(detail), _fx = _af.trim() !== _b0.trim(); aijRecord(id, '승인', { booking: 1, fixed: _fx, before: _b0, after: _af, note: '예약 승인' }); }
      return j;
    });
  }
  function editApprove(id, detail, admin, note, extra) {
    var _ai = AIJ_ITEMS[id], _b0 = _ai ? String(_ai.detail || '') : '';
    var prm = { e: 'editapprove', id: id, detail: detail, admin: admin, note: note || '' };
    if (extra) { Object.keys(extra).forEach(function(k) { prm[k] = extra[k]; }); }
    return api(prm).then(function(j) {
      if (!(j && j.already)) { aijRecord(id, '승인', { fixed: 1, before: _b0, after: detail, note: note || '' }); }   /* 수정승인 = 승인으로 세고 수정 전·후를 남긴다 */
      return j;
    });
  }
  function openReviewEdit(it, pending) {
    if (!it) return;
    var host = document.getElementById('__wpEditHost');
    if (!host) { host = document.createElement('div'); host.id = '__wpEditHost'; host.style.marginTop = '14px'; VIEW.appendChild(host); }
    host.innerHTML = '<div id="__wpQr" style="display:none"></div><div id="__wpForm"></div>';
    /* 기존코스·기존주소를 빈값으로 열면 슬랙 요청내용에 '기존코스: -' 로 나간다 → 원 요청내용에서 되살림 */
    var br = { id: it.branchId, name: it.branchName, hot: it.hot, cold: it.cold, course: detailGet(it.detail, '기존코스'), addr: detailGet(it.detail, '기존주소') };
    openForm(it.action, br, { id: it.id, prefill: it.detail, adminEdit: !pending, adminEditOnly: !!pending });
    try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }
  function openEditForm(it) {
    if (!it) return;
    var host = document.getElementById('__wpEditHost');
    if (!host) { host = document.createElement('div'); host.id = '__wpEditHost'; host.style.marginTop = '14px'; VIEW.appendChild(host); }
    host.innerHTML = '<div id="__wpQr" style="display:none"></div><div id="__wpForm"></div>';
    /* 기존코스·기존주소를 빈값으로 열면 슬랙 요청내용에 '기존코스: -' 로 나간다 → 원 요청내용에서 되살림 */
    var br = { id: it.branchId, name: it.branchName, hot: it.hot, cold: it.cold, course: detailGet(it.detail, '기존코스'), addr: detailGet(it.detail, '기존주소') };
    openForm(it.action, br, { id: it.id, prefill: it.detail });
    try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }
  /* 승인·반려 후 목록 전체를 다시 그리면 '불러오는 중…'으로 한 번 비었다가 돌아와 눈이 아프다.
     처리된 행만 지우고 끝낸다. 서버 캐시는 api() 가 이미 무효화했으므로 다음 조회 때 정상 반영된다. */
  var REV_CACHE = [];
  function dropReqRow(id) {
    var box = document.getElementById('__wpRevList');
    if (!box) { return false; }
    var tr = box.querySelector('tr[data-id="' + id + '"]');
    if (!tr) { return false; }
    /* filter 로 새 배열을 만들면 viewReview 의 cache(엑셀 버튼이 참조)와 갈라진다 → 같은 배열을 제자리에서 지운다 */
    for (var ri = REV_CACHE.length - 1; ri >= 0; ri--) {
      if (String(REV_CACHE[ri].id) === String(id)) { REV_CACHE.splice(ri, 1); }
    }
    tr.style.transition = 'opacity .16s';
    tr.style.opacity = '0';
    setTimeout(function() {
      var tb = tr.parentNode;
      if (tb) { tb.removeChild(tr); }
      if (tb && !tb.querySelectorAll('tr').length) {
        box.innerHTML = '<div style="color:#94a3b8;padding:14px">처리할 요청이 없습니다.</div>';
      }
    }, 170);
    return true;
  }
  /* 행 제거로 끝났으면 재조회를 건너뛴다 */
  function afterDecide(id) {
    revBadges(true);
    if (dropReqRow(id)) { return; }
    try { viewReview(); } catch (_ad) {}
  }

  /* ══════════ AI 판단 표시 · 대조 기록 (배송요청검토 5종) ══════════
     목적: 자동 승인으로 넘어가기 전, 규칙으로 낸 판단과 담당자의 실제 처리를 건별로 대조해 일치율을 쌓는다.
     - 표시만 한다. 승인·반려 동작, 승인 차단(ORDER_CUTOFF_MIN, 승인 시각 15시), 처리 메모(adminNote), 슬랙 회신은 건드리지 않는다.
       (14시 이후 생성 안내 한 줄은 AI 판단이 아니라 cureNote 가 승인 결과에 붙인다)
     - 판단은 접수 시각 기준이다. 다만 배송일정의 승인 마감(2영업일 전 15시)은 처리하는 시점에도 한 번 더 본다(기준 6번 · 7번, 26.12.15).
       14시~15시에 새로 생기는 배송일은 승인으로 보고 사유에 큐레이션팀 전달을 적는다(기준 7번).
     - 대조 기록은 서버 aij_logs 표에 요청 1건당 1줄. 처음 처리한 때(승인·수정승인·반려·예약 승인) 화면에 보이던 판단을 그대로 남긴다.
     - 기준을 고치면 AIJ_RULE_VER 를 올린다. 기록에 같이 남아 기준별 일치율을 나눠 볼 수 있다. */
  var AIJ_RULE_VER = '11';   /* 11 = 배송취소에 AI 판단 추가 (26.12.29) · 10 = 과거 처리 전체 대조(7/23~12/24 4,468건)에서 사람 처리와 달랐던 기준 5개: 담당자변경 방문 고객사 반려 → 승인 · 커피 거래처, 배송일정 중복, 휴무일, 조식 건 반려 → 사람 확인 · 9 = 코스변경: 택배로 바꾸는 건인데 택배 수령인 연락처가 없으면 사람 확인 · 8 = 배송일정삭제: 「삭제 4일 이상」 사람 확인을 없애고 사유에 「~부터 · 이후 · 전체 삭제」 문구가 있으면 사람 확인 · 코스변경: 변경코스가 코스명이 아니면 사람 확인, 「택배」류는 스낵택배로 고쳐 승인 · 7 = 배송일정: 반려는 15시(승인 차단과 같음)부터, 14~15시에 새로 생기는 배송일은 승인 · 큐레이션팀 전달 · 6 = 배송일정: 처리하는 시점에 발주 마감(2영업일 전 14시)이 지났으면 반려, 마감 반려 사유 통일 · 5 = 조식 건도 같은 기준으로 판단(사유 끝에 조식팀 전달) · 2 = 배송메모 기준 D (시간 제한 안내는 승인, 그 밖의 새 시간 표현은 사람 확인) · 3 = 몇 시 이후 요청(하한만)은 시간 제한 안내로 승인 · 4 = 시너지 변경 5종 · 신규코드발급 · 배송시간문의 · 배송VOC 추가 */
  var AIJ_DC = '배송취소';
  var AIJ_ACTS = { '배송일정생성': 1, '배송일정변경': 1, '배송일정삭제': 1, '배송취소': 1, '배송주기변경': 1, '배송메모': 1 };
  var AIJ_SCHED = { '배송일정생성': 1, '배송일정변경': 1, '배송일정삭제': 1 };   /* 발주 마감 반려가 있는 작업 */
  var AIJ_PRIOR = { '배송일정생성': 1, '배송일정변경': 1, '배송일정삭제': 1, '배송취소': 1 };   /* 앞 요청(중복) · 위펀오피스 일정을 같이 보는 작업 */
  var AIJ_ORDER = ['배송일정생성', '배송일정변경', '배송일정삭제', '배송취소', '배송주기변경', '배송메모'];
  var AIJ_CUT = '14:00';          /* 1차 발주 마감 — 대상 배송일 2영업일 전 */
  var AIJ_CUT_WD = 2;
  var AIJ_LOCK = '15:00';         /* 승인 마감 — 승인 차단(ORDER_CUTOFF_MIN)과 같은 시각. 이때부터 반려 (기준 7번) */
  var AIJ_CURE_WHY = '14시 이후 생성 · 승인 후 큐레이션팀 전달';   /* 14~15시에 새로 생기는 배송일 (기준 7번) */
  var AIJ_LATE_WHY = '발주마감으로 인한 반려, 물류팀 문의 요망';   /* 발주 마감 반려의 사유(접수가 늦은 건 · 처리 시점에 마감이 지난 건 공통) */
  /* 기준 8번: 삭제 사유에 「~부터 · 이후 · 전체 삭제」 · 해지 문구가 있으면 사람 확인(주기변경 안내 대상).
     7/23~12/22 삭제 274건: 문구 있음 45건 중 반려 18건(16건이 주기변경 안내) · 문구 없음 229건 중 반려 6건. 날짜 수(4일 이상 24건)는 전부 승인이라 기준에서 뺐다 */
  var AIJ_DEL_ALL = /(부터|이후|전체|전부|모든|모두|이후로)\s*[^.]{0,14}(삭제|중단|종료|해지)|해지|서비스 ?종료|계약 ?종료/;
  /* 기준 8번: 코스변경의 변경코스 값. 코스명 = 주간N · 야간N · 스낵N · 스주N · 야간스낵본사 · 스낵택배 */
  var AIJ_COURSE_OK = /^((주간|야간|스낵|스주)\d+|야간스낵본사|스낵택배)$/;
  function aijCourseKind(v) {
    var t = String(v || '').replace(/\s+/g, '');
    if (!t) return 'none';
    if (AIJ_COURSE_OK.test(t)) return 'ok';
    if (/택배|태배|스낵택/.test(t) && !/방문|진열/.test(t)) return 'parcel';
    return 'bad';
  }
  /* 코스변경이 택배로 넘어가는 건인지 — 변경코스가 스낵택배(「택배」류 포함)이고 기존코스는 택배가 아닐 때 */
  function parcelTurn(nco, oco) {
    var t = String(nco || '').replace(/\s+/g, '');
    var to = t === '스낵택배' || aijCourseKind(t) === 'parcel';
    return to && !/택배/.test(String(oco || ''));
  }
  function telOk(v) { return String(v || '').replace(/[^0-9]/g, '').length >= 9; }
  function aijYmds(v) { return String(v || '').match(/\d{4}-\d{2}-\d{2}/g) || []; }
  function aijMd(ymd) { return String(ymd || '').slice(5).replace('-', '/'); }
  /* all = 건드리는 날짜 전부, make = 새로 생기는 날짜, need = 위펀오피스에 이미 있어야 하는 날짜 */
  function aijDates(it) {
    var d = it.detail, a, o, n;
    if (it.action === '배송일정생성') { a = aijYmds(detailGet(d, '배송일')); return { all: a, make: a, need: [], ok: a.length > 0 }; }
    if (it.action === '배송일정삭제') { a = aijYmds(detailGet(d, '삭제일')); return { all: a, make: [], need: a, ok: a.length > 0 }; }
    if (it.action === AIJ_DC) { a = aijYmds(detailGet(d, '취소배송일')); return { all: a, make: [], need: a, ok: a.length > 0 }; }
    if (it.action === '배송일정변경') {
      o = aijYmds(detailGet(d, '기존배송일')); n = aijYmds(detailGet(d, '변경배송일'));
      return { all: o.concat(n), make: n, need: o, ok: o.length > 0 && n.length > 0 };
    }
    return { all: [], make: [], need: [], ok: false };
  }
  /* 발주 마감 시각 = 건드리는 날짜 중 가장 이른 날의 2영업일 전 14:00. 날짜가 없으면 '' */
  function aijCutOf(it) {
    var dt = aijDates(it);
    if (!dt.ok) return '';
    return subWorkdays(dt.all.slice().sort()[0], AIJ_CUT_WD) + ' ' + AIJ_CUT;
  }
  /* 승인 마감 시각 = 같은 날의 15:00 (승인 차단과 같음). 날짜가 없으면 '' */
  function aijLockOf(it) {
    var c = aijCutOf(it);
    return c ? c.slice(0, 10) + ' ' + AIJ_LOCK : '';
  }
  /* 처리 시각: 대기 건은 지금, 이미 처리된 건(미리 보기)은 처리된 시각. 알 수 없으면 '' (검사 생략) */
  function aijDecideTs(it, ctx) {
    if (ctx && ctx.now) return String(ctx.now).replace('T', ' ').slice(0, 16);
    if (it.status === '대기') return now().slice(0, 16);
    return String(it.decidedTs || '').replace('T', ' ').slice(0, 16);
  }
  function aijDayList(v) {
    return String(v || '').split(',').map(function(x) { return x.trim().replace(/요일$/, ''); })
      .filter(function(x) { return x && x !== '-'; }).sort();
  }
  /* ── 배송메모: 시각 표현 판단 3가지 ──
     A 첫 줄만 / B 새 메모 전체 / C 기존 메모에 없던 시각이 새로 들어간 경우만.
     화면에는 아래 기준 D 를 보여 주고, 기록에는 A·B·C·D 를 모두 남겨 기준별 일치율을 비교한다. */
  var AIJ_TIME = /(\d{1,2}\s*시|\d{1,2}:\d{2})/;
  /* 배송메모 요청 내용 읽기 — 「기존메모: … · (반영예정일: …) · (1회성배송일: … · 1회성요청: …) · 변경메모: …」
     새 메모 끝에 붙는 예약승인 · 자동반영 · 예약보류 표시는 메모가 아니라서 뗀다 (배송메모 예약, 26.12.28) */
  function memoStrip(v) { return String(v == null ? '' : v).replace(/(?:\s·\s(?:예약승인:\s*\d{4}-\d{2}-\d{2}\([^)]*\)|자동반영:[^·]*|예약보류:[^·]*))+\s*$/, ''); }
  function memoNewOf(detail) { var d = String(detail || ''); return memoStrip(d.indexOf('변경메모: ') > -1 ? d.split('변경메모: ').pop() : d); }
  function memoOldOf(detail) {   /* 기존메모 칸이 없으면 null */
    var d = String(detail || '');
    if (d.indexOf('기존메모: ') !== 0) return null;
    return d.split(' · 변경메모: ')[0].split(' · 1회성배송일: ')[0].split(' · 1회성요청: ')[0].split(' · 반영예정일: ')[0].slice(6);
  }
  function aijNewMemo(detail) { return memoNewOf(detail); }
  function aijOldMemo(detail) {
    var o = memoOldOf(detail);
    if (o == null) return '';
    return o === '(없음)' ? '' : o;
  }
  function aijTimeToks(s) {
    return (String(s || '').match(/(\d{1,2}\s*시(?:\s*\d{1,2}\s*분)?|\d{1,2}:\d{2})/g) || []).map(function(x) { return x.replace(/\s+/g, ''); });
  }
  function aijMemoVar(detail) {
    var d = String(detail || ''), nm = aijNewMemo(d);
    var fm = /(?:^| · |\n)변경메모[:：]\s*([^·\n]*)/.exec(d);
    var first = fm ? fm[1].trim() : '';
    var ot = aijTimeToks(aijOldMemo(d));
    var added = aijTimeToks(nm).filter(function(x) { return ot.indexOf(x) < 0; });
    return {
      A: AIJ_TIME.test(first || d) ? '확인' : '승인',
      B: AIJ_TIME.test(nm) ? '확인' : '승인',
      C: added.length ? '확인' : '승인',
      added: added.slice(0, 5).join(', ')
    };
  }
  /* ── 배송메모 기준 D (화면 표시 기준, 26.12.10) ──
     새로 들어간 문장만 본다(기존 메모에 있던 문장은 판단에서 뺀다).
     - 시간 제한 안내(몇 시 이전 금지 · 몇 시 이후 불가 · 점심시간 미진행 · 근무시간 안내 · 몇 시 이후 방문/배송 요청) → 승인
     - 시간 지정 배송 요청으로 보이는 문장(몇 시에 · 오전에 · 오전/오후 배송 희망 · 몇 시까지 배송) → 사람 확인
       (정책은 「시간 지정 배송 불가」지만, 10/15 이후 이력에서 이 유형 41건 중 실제 반려는 6건뿐이라 문구만으로 반려를 단정하지 않는다.
        기록에는 유형(x.memoD = P)을 남겨, 쌓인 실제 처리 결과로 반려 기준을 다듬는다)
     - 둘 중 어느 쪽인지 가를 수 없는 시간 표현 → 사람 확인
     - 1회성 요청에 시간 지정이 있으면 배차 담당자와 소통이 필요한 건이라 사람 확인 */
  var AIJ_T_ANY = /(\d{1,2}\s*시|\d{1,2}\s*:\s*\d{2}|오전|오후|아침|새벽|저녁|야간|점심)/;
  var AIJ_T_LIMIT = /(금지|불가|미진행|안\s?됨|안\s?돼|안\s?됩|제외|피해|자제|삼가|말아|마세요|마십시오|하지\s?마|휴게|점심\s?시간|휴무|부재|근무\s?시간|업무\s?시간|운영\s?시간|영업\s?시간|출입\s?시간|가능\s?시간|(이전|이후|부터|까지|사이|중|에만|만)\s?(출입|방문|배송|수령|진입|주차|하차)?\s?가능|출근|퇴근|오픈|개방|폐쇄|잠금|잠김)/;
  var AIJ_T_PICK = /((배송|납품|도착|방문|수령|배달|입고|진열)\s?(을|를)?\s?(희망|요청|요망|부탁|필요|필수|바랍|바람|원함|원합|해\s?주|해주)|희망|갖다|가져다|맞춰|시간\s?지정|지정\s?배송|지정\s?시간|(오전|오후|아침|새벽|저녁)\s?(중|내)?\s?(에|으로)?\s?(배송|납품|도착|방문|배달)|(오전|오후)\s?(중|에)(?!만)|시\s?(경|쯤|정각)?\s?(에|으로)\s?(배송|납품|도착|방문|배달|와|오)|시\s?(까지|전까지|이전까지)\s?(배송|납품|도착|배달|와|오|꼭|반드시|필))/;
  function aijSegs(s) {
    return String(s || '').split(/\n|\s\/\s|[.。!]\s|\s·\s/).map(function(x) { return x.trim(); }).filter(Boolean);
  }
  function aijSegKey(x) { return String(x).replace(/\s+/g, ''); }
  /* 하한만 있는 문장(몇 시 이후 · 몇 시부터)은 「그 전 방문 금지」와 같은 뜻이라 시간 제한 안내로 본다.
     10/15 이후 이력에서 이 유형은 모두 승인됐다. 범위(~ · 사이) · 상한(이전 · 까지) · 오전/오후 지정 · 고정이 같이 있으면 해당하지 않는다. */
  var AIJ_T_LOWER = /(이후|부터|넘어|지나)/;
  var AIJ_T_UPPER = /(이전|전에|전까지|까지|이내|안에|내로|~|∼|사이|\d\s*-\s*\d|전후|시\s?(경|쯤|정각)|(오전|오후|아침|새벽|저녁)\s?(내|중|에|배송|진열|방문)|고정|지정)/;
  var AIJ_T_HOURS = /(근무|업무|운영|영업)\s?시간/;
  function aijSegClass(seg) {   /* '' 시간 없음 | 'L' 시간 제한 안내 | 'P' 시간 지정 요청 | 'X' 가를 수 없음 */
    if (!AIJ_T_ANY.test(seg)) return '';
    var lim = AIJ_T_LIMIT.test(seg), pick = AIJ_T_PICK.test(seg);
    var lowerOnly = AIJ_T_LOWER.test(seg) && !AIJ_T_UPPER.test(seg);
    if (lowerOnly) return 'L';
    if (pick && !lim) return 'P';
    if (lim && !pick) return 'L';
    if (lim && pick) return AIJ_T_HOURS.test(seg) && !/(고정|지정)/.test(seg) ? 'L' : 'X';
    return 'X';
  }
  function aijOnceText(detail) {
    var s0 = String(detail || '').split(' · 변경메모: ')[0];
    return (s0.split(' · 1회성요청: ')[1] || '').trim();
  }
  function aijMemoD(detail) {
    var d = String(detail || '');
    var old = {};
    aijSegs(aijOldMemo(d)).forEach(function(x) { old[aijSegKey(x)] = 1; });
    var added = aijSegs(aijNewMemo(d)).filter(function(x) { return !old[aijSegKey(x)]; });
    var cls = added.map(aijSegClass);
    var onceSeg = aijSegs(aijOnceText(d)), once = onceSeg.map(aijSegClass);
    function pick(arr, src, c) { var o = []; arr.forEach(function(x, i) { if (x && c.indexOf(x) > -1) o.push(src[i]); }); return o; }
    function out(v, why, k) { return { v: v, why: why, k: k, added: added, P: pick(cls, added, 'P'), X: pick(cls, added, 'X'), L: pick(cls, added, 'L'), O: pick(once, onceSeg, 'PX') }; }
    if (cls.indexOf('P') > -1) return out('확인', '시간 지정 배송 요청으로 보임', 'P');
    if (once.indexOf('P') > -1 || once.indexOf('X') > -1) return out('확인', '1회성 요청에 시간 지정 · 배차 담당자 확인', 'O');
    if (cls.indexOf('X') > -1) return out('확인', '새 시간 표현 · 제한 안내인지 지정 요청인지 확인', 'X');
    if (cls.indexOf('L') > -1) return out('승인', '시간 제한 안내 (배송 시간 지정 아님)', 'L');
    return out('승인', '새 시간 표현 없음', 'N');
  }
  /* 판단 과정에 보여 줄 값 다듬기 */
  var AIJ_JO_TAIL = ' · 조식팀 전달';
  function aijMdW(ymd) { var p = String(ymd || '').split('-'); if (p.length < 3) return String(ymd || ''); return aijMd(ymd) + '(' + '일월화수목금토'.charAt(new Date(+p[0], +p[1] - 1, +p[2]).getDay()) + ')'; }
  function aijTsS(ts) { return String(ts || '').slice(5, 16).replace('-', '/'); }
  function aijQ(arr) { return arr.length ? arr.slice(0, 3).map(function(x) { x = String(x); return '「' + (x.length > 46 ? x.slice(0, 46) + '…' : x) + '」'; }).join(' ') + (arr.length > 3 ? ' 외 ' + (arr.length - 3) + '개' : '') : '없음'; }
  /* ctx.prior = 앞 요청 목록(없으면 중복 검사 생략), ctx.sched = 위펀오피스 일정 날짜 맵 {ymd:1}(없으면 「기존 배송일 없음」 검사 생략)
     돌려주는 값: { v: '승인' | '반려' | '확인', why: 이유 한 줄, ns: 오피스 일정 조회가 더 필요한지, st: 판단 과정 [순서, 기준, 이 건의 값, 결과] } */
  function aijJudge(it, ctx) {
    if (!it) return null;
    ctx = ctx || {};
    if (AIJ_SYN[it.action]) return aijJudgeSyn(it, ctx);
    if (it.action === AIJ_NEW) return aijJudgeNew(it, ctx);
    if (it.action === AIJ_DT) return { v: '답변', why: '회신승인을 누르면 배송일정 조회 결과로 답변', ns: false };
    if (it.action === AIJ_VOCA) return { v: '기록', why: '', ns: false };
    if (!AIJ_ACTS[it.action]) return null;
    var st = [];
    function S(n, rule, val, res) { st.push([n, rule, val, res]); }
    /* 조식 건(거래처명에 「조식」)도 같은 기준으로 판단한다. 승인하면 위펀오피스 반영 없이 조식팀으로 넘어가므로 사유 끝에 「조식팀 전달」만 붙인다 */
    var jo = /조식/.test(String(it.branchName || ''));
    function R(v, why, ns) { if (jo && v === '반려') v = '확인';   /* 기준 10번: 조식 건은 반려로 단정하지 않고 사람 확인 */
      return { v: v, why: why + (jo ? AIJ_JO_TAIL : ''), ns: !!ns, st: st }; }
    S('공통', '조식 건인지 (승인하면 위펀오피스 반영 없이 조식팀으로 전달)', String(it.branchName || ''), jo ? '조식팀 전달' : '-');

    if (it.action === '배송메모') {
      var md = aijMemoD(it.detail);
      S('-', '새로 들어간 문장 (기존 메모에 있던 문장은 빼고 봅니다)', aijQ(md.added), '-');
      S('1', '시간 지정 배송 요청으로 보이는 문장이 있는지', aijQ(md.P), md.P.length ? '사람 확인' : '통과');
      if (md.k === 'P') return R(md.v, md.why);
      S('2', '1회성 요청에 시간 지정이 있는지', aijQ(md.O), md.O.length ? '사람 확인' : '통과');
      if (md.k === 'O') return R(md.v, md.why);
      S('3', '제한 안내인지 지정 요청인지 구분이 안 되는 시간 표현이 있는지', aijQ(md.X), md.X.length ? '사람 확인' : '통과');
      if (md.k === 'X') return R(md.v, md.why);
      S('4', '시간 제한 안내 (몇 시 이전 금지 · 이후 불가 · 점심시간 미진행 · 몇 시 이후 요청)', aijQ(md.L), md.L.length ? '승인' : '-');
      if (md.k === 'L') return R(md.v, md.why);
      S('5', '새 시간 표현이 없음', '해당', '승인');
      return R(md.v, md.why);
    }

    if (it.action === '배송주기변경') {
      var cyc = String(detailGet(it.detail, '변경주기') || '').trim();
      var days = aijDayList(detailGet(it.detail, '변경요일') || detailGet(it.detail, '배송요일'));
      var wk = /^매주\s*(\d)\s*회/.exec(cyc);
      var badN = !!wk && days.length !== +wk[1];
      S('1', '매주 N회이면 요일 수가 N개인지', (cyc || '주기 없음') + ' · 요일 ' + days.length + '개' + (days.length ? '(' + days.join(',') + ')' : ''), badN ? '반려' : (wk ? '통과' : '-'));
      if (badN) return R('반려', cyc + '인데 요일 ' + days.length + '개');
      var oc = String(detailGet(it.detail, '기존주기') || '').trim();
      var od = aijDayList(detailGet(it.detail, '기존요일'));
      var same = !!oc && oc !== '-' && oc === cyc && od.join(',') === days.join(',');
      S('2', '기존과 주기 · 요일이 같은지', '기존 ' + (oc || '-') + (od.length ? '(' + od.join(',') + ')' : '') + ' → 변경 ' + (cyc || '-') + (days.length ? '(' + days.join(',') + ')' : ''), same ? '사람 확인' : '통과');
      if (same) return R('확인', '기존과 주기·요일 같음');
      return R('승인', '주기·요일 확인됨');
    }

    /* 배송취소 (기준 11번 · 26.12.29) — 승인하면 발주 전 날짜만 위펀오피스 일정을 지우고, 발주 후 날짜는 일정을 둔 채 기록만 남는다(dcApply 와 같은 구분).
       11/29~12/29 처리 31건: 완료 29(일정 삭제 13 · 발주 후 일정 유지 16) · 반려 2 → 날짜가 있으면 승인. 반려 기준은 건수가 모이면 정한다 */
    if (it.action === AIJ_DC) {
      var cdt = aijDates(it), cds = cdt.all.slice().sort();
      S('1', '취소할 배송일이 있는지', cds.length ? cds.map(aijMdW).join(', ') : '없음', cds.length ? '통과' : '반려');
      if (!cds.length) return R('반려', '날짜 없음');
      S('2', '조식 건인지 (위펀오피스 일정은 건드리지 않고 조식팀이 처리)', jo ? '조식 건' : '아님', jo ? '사람 확인' : '통과');
      if (jo) return { v: '확인', why: '조식 건 · 조식팀 처리 (위펀오피스 미반영)', ns: false, st: st };
      var cdup = ctx.prior ? aijDup(it, cdt, ctx.prior) : '';
      S('3', '같은 거래처 · 같은 날짜의 앞 배송취소 요청(대기 · 완료)이 있는지', ctx.prior ? (cdup ? '앞 요청 있음 ' + aijMd(cdup) : '없음') : '확인하지 않음', ctx.prior ? (cdup ? '사람 확인' : '통과') : '-');
      if (cdup) return R('확인', '중복 · 앞 요청 ' + aijMd(cdup));
      var cts = aijDecideTs(it, ctx) || String(it.ts || '').slice(0, 16);
      var cLive = it.status === '대기' && !ctx.past, csm = cLive ? ctx.sched : null;
      var cg = { del: [], keep: [], none: [], past: [] };
      cds.forEach(function(d) {
        if (cts && d < cts.slice(0, 10)) { cg.past.push(d); return; }
        if (csm && !csm[d]) { cg.none.push(d); return; }
        if ((csm && csm[d] === 2) || (cts && cts >= subWorkdays(d, AIJ_CUT_WD) + ' ' + AIJ_LOCK)) { cg.keep.push(d); return; }
        cg.del.push(d);
      });
      var cparts = [];
      if (cg.del.length) cparts.push('발주 전 ' + cg.del.map(aijMdW).join(', '));
      if (cg.keep.length) cparts.push('발주 후 ' + cg.keep.map(aijMdW).join(', '));
      if (cg.none.length) cparts.push('일정 없음 ' + cg.none.map(aijMdW).join(', '));
      if (cg.past.length) cparts.push('지난 날짜 ' + cg.past.map(aijMdW).join(', '));
      S('4', '날짜마다 발주 전인지 (2영업일 전 15:00 전이고 발주가 안 들어간 날짜만 위펀오피스 일정을 지움 · 발주 후 날짜는 일정 유지)', cparts.join(' · ') + (cLive && !ctx.sched ? ' (위펀오피스 일정 미확인 · 시각으로만 구분)' : ''), '승인');
      var cwhy = (cg.del.length && cg.keep.length) ? '발주 전 날짜만 일정 삭제 · 발주 후 날짜는 일정 유지 (출고 취소는 직접)' :
        cg.del.length ? '발주 전 · 일정 삭제' : cg.keep.length ? '발주 후 · 일정 유지 (출고 취소는 직접)' : '삭제할 일정 없음 · 취소 기록만';
      var rc = R('승인', cwhy, cLive && !ctx.sched && (cg.del.length + cg.keep.length) > 0);
      rc.x = { dc: { del: cg.del.join(','), keep: cg.keep.join(','), none: cg.none.join(','), past: cg.past.join(',') } };
      return rc;
    }

    /* 배송일정 생성·변경·삭제 */
    var dt = aijDates(it), kind = it.action.slice(4);
    S('1', '날짜가 있는지', dt.all.length ? dt.all.map(aijMdW).join(', ') : '없음', dt.ok ? '통과' : '반려');
    if (!dt.ok) return R('반려', '날짜 없음');
    var first = dt.all.slice().sort()[0];
    var cut = subWorkdays(first, AIJ_CUT_WD) + ' ' + AIJ_CUT;
    var ts = String(it.ts || '').slice(0, 16);
    var lock = cut.slice(0, 10) + ' ' + AIJ_LOCK;
    var late = !!ts && ts >= lock;
    S('2', '승인 마감 (가장 이른 날의 2영업일 전 ' + AIJ_LOCK + ') 전에 접수됐는지', '접수 ' + aijTsS(ts) + ' · 승인 마감 ' + aijTsS(lock), late ? '반려' : '통과');
    if (late) return R('반려', AIJ_LATE_WHY);
    /* 기준 6번 · 7번: 접수는 마감 전이어도 처리하는 시점에 승인 마감(15시)이 지났으면 반려 */
    var dts = aijDecideTs(it, ctx);
    var lateNow = !!dts && dts >= lock;
    S('3', '처리하는 시점이 승인 마감 전인지 (접수는 마감 전이어도 처리할 때 마감이 지났으면 반려)', dts ? ((it.status === '대기' && !ctx.now ? '지금 ' : '처리 ') + aijTsS(dts) + ' · 승인 마감 ' + aijTsS(lock)) : '처리 시각을 알 수 없어 확인하지 않음', dts ? (lateNow ? '반려' : '통과') : '-');
    if (lateNow) { var r6 = R('반려', AIJ_LATE_WHY); r6.x = { lateNow: 1 }; return r6; }
    /* 기준 7번: 14시 발주 뒤에 새로 생기는 배송일 → 승인 · 큐레이션팀 전달 */
    var cAt = dts || ts, after14 = !!cAt && cAt >= cut;
    var cure = jo ? [] : cureLate(dt.make, cAt);
    var off = dt.make.filter(function(x) { return !!offDayLabel(x); });
    S('4', '생성 · 변경하려는 날짜가 휴무일(토 · 일 · 공휴일)인지', dt.make.length ? dt.make.map(aijMdW).join(', ') : (kind + ' 요청이라 해당 없음'), dt.make.length ? (off.length ? '사람 확인' : '통과') : '-');
    if (off.length) return R('확인', '휴무일 ' + off.map(aijMd).join(', '));   /* 기준 10번: 반려 → 사람 확인 */
    var dup = ctx.prior ? aijDup(it, dt, ctx.prior) : '';
    S('5', '같은 거래처 · 같은 작업 · 같은 날짜의 앞 요청(대기 · 완료)이 있는지', ctx.prior ? (dup ? '앞 요청 있음 ' + aijMd(dup) : '없음') : '확인하지 않음', ctx.prior ? (dup ? '사람 확인' : '통과') : '-');
    if (dup) return R('확인', '중복 · 앞 요청 ' + aijMd(dup));   /* 기준 10번: 반려 → 사람 확인 */
    var ns = !jo && !ctx.sched && dt.need.length > 0;
    var miss = (!jo && ctx.sched && dt.need.length) ? dt.need.filter(function(x) { return !ctx.sched[x]; }) : [];
    S('6', '변경 · 삭제할 기존 배송일이 위펀오피스 일정에 있는지', !dt.need.length ? (kind + ' 요청이라 해당 없음') : (jo ? '조식 건이라 확인하지 않음 (조식 일정은 위펀오피스에 반영하지 않음)' : (!ctx.sched ? '위펀오피스 일정 미확인' : (miss.length ? '일정에 없음 ' + miss.map(aijMdW).join(', ') : '일정에 있음 ' + dt.need.map(aijMdW).join(', ')))), !dt.need.length || jo || !ctx.sched ? '-' : (miss.length ? '반려' : '통과'));
    if (miss.length) return R('반려', '기존 배송일 없음 ' + miss.map(aijMd).join(', '));
    var dwhy = it.action === '배송일정삭제' ? String(detailGet(it.detail, '사유') || it.detail || '') : '';
    var dall = it.action === '배송일정삭제' ? AIJ_DEL_ALL.exec(dwhy) : null;
    S('7', '삭제 사유에 「~부터 · 이후 · 전체 삭제」 문구가 있는지 (일정 전체 삭제는 배송주기변경 · 계획일정없음으로 요청)', it.action === '배송일정삭제' ? (dall ? aijQ([dall[0]]) : '없음') : (kind + ' 요청이라 해당 없음'), it.action === '배송일정삭제' ? (dall ? '사람 확인' : '통과') : '-');
    if (dall) return R('확인', '전체 삭제 문구 · 주기변경(계획일정없음) 안내 대상', ns);
    S('8', '새로 생기는 배송일이 14시 발주 뒤에 생성되는지 (승인 후 큐레이션팀 전달)', !dt.make.length ? (kind + ' 요청이라 해당 없음') : (jo ? '조식 건이라 해당 없음' : (cure.length ? '14시 이후 생성 ' + cure.map(aijMdW).join(', ') : (cAt ? '14시 발주 전 (' + aijTsS(cAt) + ')' : '확인하지 않음'))), cure.length ? '큐레이션팀 전달' : (dt.make.length && !jo && cAt ? '통과' : '-'));
    if (cure.length) { var r7 = R('승인', AIJ_CURE_WHY, ns); r7.x = { after14: 1 }; return r7; }
    return R('승인', after14 ? '승인 마감(15시) 전 · 중복 없음' : '마감 전 · 중복 없음', ns);
  }
  /* 중복 = 같은 거래처 · 같은 작업 · 같은 날짜의 앞 요청(대기·완료). 처리 이력 검증(10/15 이후)에 쓴 기준과 같다 */
  function aijKey(it) { return String(it.branchId || it.hot || it.branchName || ''); }
  function aijDup(it, dt, prior) {
    var key = aijKey(it), mine = dt.all.slice().sort().join(',');
    for (var i = 0; i < prior.length; i++) {
      var p = prior[i];
      if (!p || p.id === it.id || p.action !== it.action) continue;
      if (p.status !== '대기' && p.status !== '완료') continue;
      if (aijKey(p) !== key) continue;
      if (String(p.ts || '') >= String(it.ts || '')) continue;
      if (aijDates(p).all.slice().sort().join(',') === mine) return dt.all.slice().sort()[0];
    }
    return '';
  }
  /* 판단 + 기록에 같이 남길 부가 정보 */
  function aijFull(it, ctx) {
    var j = aijJudge(it, ctx);
    if (!j) return null;
    j.x = j.x || {};
    j.x.rule = AIJ_RULE_VER;
    if (it.action === '배송메모') { var mv = aijMemoVar(it.detail); var md = aijMemoD(it.detail); j.x.memo = { A: mv.A, B: mv.B, C: mv.C, D: md.v }; j.x.memoD = md.k; }
    return j;
  }

  /* ══════════ AI 판단 넓히기 — 시너지요청검토 · VOC (기준 4번, 26.12.10) ══════════
     배송요청 5종과 같은 방식(AI 판단 칸 · 처리 순간 대조 기록 · AI 대조 · AI 학습일지)을 아래에 넣는다. 표시와 대조만 하고 자동 승인은 없다.
     - 시너지 변경 5종(코스 · 주소 · 거래처명 · 담당자 · 피킹방법): 위펀오피스 거래처 목록의 서비스 정보 · 배송방법 · 지금 값을 조회해 판단
     - 신규코드발급: 승인/반려 판단 대신 「확인 필요 항목」만 표시(걸려도 대부분 승인되는 항목이라 반려로 보지 않는다)
     - 배송시간문의: 회신승인 · 반려와 답변 내용을 기록
     - 배송VOC: 판단 없이 처리 결과와 원인 · 조치를 기록 */
  var AIJ_SYN = { '코스변경': 1, '주소변경': 1, '거래처명변경': 1, '담당자변경': 1, '피킹방법변경': 1 };
  var AIJ_NEW = '신규코드발급', AIJ_DT = '배송시간문의', AIJ_VOCA = '배송VOC';
  var AIJ_GRP_ACTS = {
    deliv: AIJ_ORDER,
    syn: ['코스변경', '주소변경', '거래처명변경', '담당자변경', '피킹방법변경'],
    newc: [AIJ_NEW], dt: [AIJ_DT], voc: [AIJ_VOCA]
  };
  var AIJ_GRP_NAME = { deliv: '배송요청 6종', syn: '시너지 변경 5종', newc: '신규코드발급', dt: '배송시간문의', voc: '배송VOC' };
  var AIJ_GRP_KEYS = ['deliv', 'syn', 'newc', 'dt', 'voc'];
  var AIJ_SHOW = {}, AIJ_REC = {};   /* AI 판단 칸을 그리는 작업 / 대조 기록을 남기는 작업 */
  AIJ_GRP_KEYS.forEach(function(g) { AIJ_GRP_ACTS[g].forEach(function(a) { AIJ_REC[a] = g; if (g !== 'voc') AIJ_SHOW[a] = g; }); });
  function aijGrpOf(action) { return AIJ_REC[action] || ''; }
  function aijNz(s) { return String(s || '').replace(/\(.*?\)/g, '').replace(/\s+/g, ''); }

  /* ── 위펀오피스 거래처 목록 한 줄(서비스 정보 · 배송방법 · 코스 · 주소 · 거래처명) — 조회만. 3분 캐시 ── */
  var AIJ_OFF = {}, AIJ_OFFP = {};   /* AIJ_OFFP = 조회 중인 것 (같은 거래처를 동시에 두 번 조회하지 않는다) */
  function aijOfficeRow(it) {
    var key = aijKey(it), c = AIJ_OFF[key];
    if (c && Date.now() - c.t < 180000) return Promise.resolve(c.v);
    if (AIJ_OFFP[key]) return AIJ_OFFP[key];
    function find(kw) {
      if (!kw) return Promise.resolve(null);
      return fetch('/office/sales/branch?size=50&page=1&searchYN=Y&searchKeyword=' + encodeURIComponent(kw)).then(function(r) { return r.text(); }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html'), hit = null;
        [].forEach.call(doc.querySelectorAll('table tbody tr'), function(tr) {
          var r = parseRich(tr);
          if (!r || hit) return;
          if (it.branchId ? String(r.id) === String(it.branchId) : aijNz(r.name) === aijNz(it.branchName)) {
            r.svc = cellLines(tr.querySelectorAll('td')[3]).join(' / ');
            hit = r;
          }
        });
        return hit;
      });
    }
    var pr = find(it.hot).then(function(r) { return r || find(it.branchName); }).catch(function() { return null; })
      .then(function(v) { AIJ_OFF[key] = { t: Date.now(), v: v }; delete AIJ_OFFP[key]; return v; });
    AIJ_OFFP[key] = pr;
    return pr;
  }
  /* '스낵24 :활동 / 커피24 :활동' → [{ t: '스낵24', s: '활동' }, …] */
  function aijSvcList(svc) {
    var out = [], re = /([가-힣A-Za-z0-9_]+)\s*:\s*([가-힣A-Za-z_]+)/g, m;
    while ((m = re.exec(String(svc || '')))) out.push({ t: m[1], s: m[2] });
    return out;
  }
  var AIJ_SVC_NOT = /^\s*[\[(（]\s*(커피|선물)\s*[\])）]/;      /* 거래처명 머리말 — 물류가 관리하지 않는 서비스의 거래처 */
  var AIJ_SVC_OURS = /^(스낵24|조식24)$/;                       /* 물류가 배송을 관리하는 서비스 */
  var AIJ_SVC_LIVE = /^(활동|계약대기|온라인신청|중단_재개예정)$/;   /* 이 밖(해지 · 중단)은 미사용 거래처로 본다 */

  /* ── 시너지 변경 5종 ──
     ① 거래처명 머리말이 (커피) · (선물)이거나, 스낵 · 조식 서비스가 없거나(선물 · 커피 등만 있음), 미사용 거래처 → 반려
     ② 담당자변경: 방문 · 택배 모두 진행(기준 10번 — 방문 고객사 반려를 없앰) / 배송형태를 모르면 사람 확인
     ③ 위펀오피스의 지금 값이 요청값과 같음 → 사람 확인(이미 반영된 것으로 보임). 코스 · 주소 · 거래처명만 비교할 수 있다
     ④ 나머지 → 승인
     「기존 코스 = 변경 코스」나 「같은 요청 다시 접수」만으로는 반려하지 않는다(이력에서 대부분 승인).
     ctx.row === undefined 이면 아직 위펀오피스를 조회하지 않은 것(ns) · null 이면 조회가 안 된 것(요청 내용만으로 판단) */
  function aijJudgeSyn(it, ctx) {
    var st = [];
    function S(n, rule, val, res) { st.push([n, rule, val, res]); }
    function R(v, why, ns) { return { v: v, why: why, ns: !!ns, x: {}, st: st }; }
    var row = ctx.row, d = it.detail;
    /* 거래처명 머리말이 (커피) · (선물) 이면 그 서비스의 거래처다 — 회사에 스낵 서비스가 따로 있어도 이 거래처는 물류 관리 대상이 아니다 */
    var pre = AIJ_SVC_NOT.exec(String(it.branchName || '')) || (row ? AIJ_SVC_NOT.exec(String(row.name || '')) : null);
    S('1', '거래처명 머리말이 (커피) · (선물)인지', String(it.branchName || ''), pre ? (pre[1] === '커피' ? '사람 확인' : '반려') : '통과');
    if (pre && pre[1] === '커피') return R('확인', '커피 거래처 · 물류 관리 대상인지 확인 필요');   /* 기준 10번: 반려 → 사람 확인 */
    if (pre) return R('반려', '물류 관리 대상 아님 (' + pre[1] + ' 거래처)');
    if (row === undefined) return R('확인', '위펀오피스 조회 중', true);
    if (row) {
      var sv = aijSvcList(row.svc), ours = sv.filter(function(s) { return AIJ_SVC_OURS.test(s.t); });
      var svTxt = sv.length ? sv.map(function(s) { return s.t + ' ' + s.s; }).join(', ') : '서비스 정보 없음';
      var noOurs = sv.length > 0 && !ours.length;
      var dead = ours.length > 0 && !ours.some(function(s) { return AIJ_SVC_LIVE.test(s.s); });
      S('1', '스낵 · 조식 서비스가 있고 사용 중인지 (위펀오피스 서비스 정보)', svTxt, (noOurs || dead) ? '반려' : '통과');
      if (noOurs) return R('반려', '물류 관리 대상 아님 (서비스: ' + sv.map(function(s) { return s.t; }).join(', ') + ')');
      if (dead) return R('반려', '미사용 거래처 (' + ours.map(function(s) { return s.t + ' ' + s.s; }).join(', ') + ')');
    } else {
      S('1', '스낵 · 조식 서비스가 있고 사용 중인지 (위펀오피스 서비스 정보)', '위펀오피스 미확인', '-');
    }
    if (it.action === '담당자변경') {
      var form = String(detailGet(d, '배송형태') || '');
      var parcel = isParcel(it) || (!!row && (/택배/.test(row.course || '') || row.method === '택배'));
      var visit = !parcel && (/방문/.test(form) || courseKnown(it) || (!!row && (row.method === '방문' || !!row.course)));
      var fTxt = '요청 내용 ' + (form || '칸 없음') + (row ? ' · 위펀오피스 ' + (row.method || '-') + ' / 코스 ' + (row.course || '-') : '');
      /* 기준 10번: 방문 고객사 담당자변경도 반려하지 않고 택배 고객사와 같이 진행한다 */
      S('2', '담당자변경 고객사의 배송형태 (방문 · 택배)를 알 수 있는지', fTxt, (visit || parcel) ? '통과' : '사람 확인');
      if (!parcel && !visit) return R('확인', '배송형태 미확인 (방문 · 택배 확인 필요)');
    }
    var parcelFix = false;
    if (it.action === '코스변경') {
      var cv = String(detailGet(d, '변경코스') || '').trim(), ck = aijCourseKind(cv);
      S('2', '변경코스가 코스명인지 (주간N · 야간N · 야간스낵본사 · 스낵택배)', cv || '없음', ck === 'ok' ? '통과' : (ck === 'parcel' ? '스낵택배로 고쳐 승인' : '사람 확인'));
      if (ck === 'bad' || ck === 'none') return R('확인', '변경코스가 코스명이 아님 · 코스 지정 필요');
      parcelFix = ck === 'parcel';
      /* 기준 9번: 택배로 넘어가는 코스변경인데 택배 수령인 연락처가 없으면 사람 확인 */
      var pturn = parcelTurn(cv, detailGet(d, '기존코스')), ptel = String(detailGet(d, '담당자연락처') || '').trim();
      S('2', '택배로 바꾸는 건이면 택배 수령인 연락처가 있는지', pturn ? (ptel || '연락처 없음') : '택배로 바꾸는 건이 아니라 해당 없음', pturn ? (telOk(ptel) ? '통과' : '사람 확인') : '-');
      if (pturn && !telOk(ptel)) return R('확인', '택배 수령인 연락처 없음 · 요청자에게 확인 필요');
    }
    if (row && !ctx.past) {   /* 이미 처리된 건은 위펀오피스 값이 처리 뒤의 값이라 비교하지 않는다(미리 보기) */
      var same = '', cmp = '';
      if (it.action === '코스변경') { var nc = parcelFix ? '스낵택배' : aijNz(detailGet(d, '변경코스')); cmp = '요청 ' + (detailGet(d, '변경코스') || '-') + ' · 위펀오피스 ' + (row.course || '-'); if (nc && nc === aijNz(row.course)) same = '코스 ' + row.course; }
      if (it.action === '거래처명변경') { var nn2 = aijNz(detailGet(d, '변경거래처명')); cmp = '요청 ' + (detailGet(d, '변경거래처명') || '-') + ' · 위펀오피스 ' + (row.name || '-'); if (nn2 && nn2 === aijNz(row.name)) same = '거래처명 ' + row.name; }
      if (it.action === '주소변경') {
        var na = aijNz(detailGet(d, '변경주소')) + aijNz(detailGet(d, '변경상세주소')), oa = aijNz(row.addr);
        cmp = '요청 ' + (detailGet(d, '변경주소') || '-') + ' ' + (detailGet(d, '변경상세주소') || '') + ' · 위펀오피스 ' + (row.addr || '-');
        if (na.length > 6 && oa && (oa === na || oa.indexOf(na) > -1)) same = '주소';
      }
      S('3', '위펀오피스의 지금 값이 요청값과 같은지', cmp || '비교할 위펀오피스 값이 없는 작업', cmp ? (same ? '사람 확인' : '통과') : '-');
      if (same) return R('확인', '이미 반영된 것으로 보임 (위펀오피스 ' + same + ')');
    } else {
      S('3', '위펀오피스의 지금 값이 요청값과 같은지', row ? '이미 처리된 건이라 비교하지 않음' : '위펀오피스 미확인', '-');
    }
    if (parcelFix) return R('승인', '변경코스 「' + String(detailGet(d, '변경코스') || '').trim() + '」 · 스낵택배로 고쳐 승인');
    return R('승인', row ? '서비스 · 지금 값 확인됨' : '요청 내용 확인됨');
  }

  /* ── 신규코드발급: 확인 필요 항목 ──
     승인 = 코스 배정이라 승인/반려를 판단하지 않는다. 아래 항목이 걸려도 이력에서는 대부분 승인됐다(1회 예산 미달 100건 중 85건 등).
     1회 예산 = 월예산 ÷ 한 달 배송 횟수. 택배 5만원 미만 · 그 밖 10만원 미만이면 표시(처리 이력 분석에 쓴 값. 지역별 기준이 정해지면 바꾼다). */
  var AIJ_NEW_MIN = { parcel: 50000, visit: 100000 };
  var AIJ_NEW_DAYS = 60;   /* 같은 주소 검사에 쓰는 완료 요청 조회 기간(일) */
  function aijNewPer(cyc) {
    cyc = String(cyc || '');
    if (cyc.indexOf('매일') > -1) return 20;
    var m = /매주\s*(\d)\s*회/.exec(cyc);
    if (m) return +m[1] * 4;
    m = /매월\s*(\d)\s*회/.exec(cyc);
    if (m) return +m[1];
    if (cyc.indexOf('격주') > -1) return 2;
    return 0;
  }
  /* 요청 내용의 한 칸 — ' · ' 로만 나눈다(주소 안의 가운뎃점 · 쌍점을 값으로 지킨다) */
  function aijField(detail, key) {
    var ps = String(detail || '').split(' · ');
    for (var i = 0; i < ps.length; i++) { var x = ps[i].indexOf(': '); if (x > 0 && ps[i].slice(0, x).trim() === key) return ps[i].slice(x + 2).trim(); }
    return '';
  }
  function aijNewAddrKey(it) {
    var k = (aijField(it.detail, '주소') + '|' + aijField(it.detail, '상세주소')).replace(/\s+/g, '');
    return k.length > 6 ? k : '';
  }
  function aijNewFlags(it, priorNew, st) {
    var d = it.detail, f = [];
    function S(rule, val, flag) { if (flag) f.push(flag); if (st) st.push(['-', rule, val, flag ? '사람 확인' : '통과']); }
    var braw = String(detailGet(d, '월예산') || '').trim();
    var b = Number(braw.replace(/[^0-9]/g, '')) || 0;
    var form = String(detailGet(d, '배송형태') || ''), cyc = String(detailGet(d, '요청주기') || '');
    S('월예산이 적혀 있는지', braw || '비어 있음', b ? '' : '월예산 없음');
    var p = aijNewPer(cyc), min = form.indexOf('택배') > -1 ? AIJ_NEW_MIN.parcel : AIJ_NEW_MIN.visit;
    if (b && p) S('1회 예산(월예산 ÷ 한 달 배송 횟수)이 기준 이상인지', b.toLocaleString() + '원 ÷ ' + p + '회 = ' + Math.round(b / p).toLocaleString() + '원 · 기준 ' + min.toLocaleString() + '원(' + (form.indexOf('택배') > -1 ? '택배' : '택배 외') + ')', (b / p) < min ? '1회 예산 기준 미달' : '');
    else if (st) st.push(['-', '1회 예산(월예산 ÷ 한 달 배송 횟수)이 기준 이상인지', !b ? '월예산이 없어 계산하지 않음' : ('주기 ' + (cyc || '없음') + ' · 계산 대상 아님'), '-']);
    var days = String(detailGet(d, '정기배송요일') || '').trim();
    var needDay = !!cyc && cyc.indexOf('수기') < 0 && cyc.indexOf('매일') < 0 && cyc.indexOf('계획일정없음') < 0;
    if (needDay) S('주기가 있으면 배송요일이 적혀 있는지', '주기 ' + cyc + ' · 요일 ' + (days || '비어 있음'), days ? '' : '요일 없음');
    else if (st) st.push(['-', '주기가 있으면 배송요일이 적혀 있는지', '주기 ' + (cyc || '없음') + ' · 요일이 필요 없는 주기', '-']);
    var fd = String(detailGet(d, '첫배송희망일') || '').slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(fd)) { var cut = subWorkdays(fd, AIJ_CUT_WD) + ' ' + AIJ_CUT; S('첫배송희망일의 2영업일 전 ' + AIJ_CUT + ' 전에 접수됐는지', '첫배송희망일 ' + aijMdW(fd) + ' · 접수 ' + aijTsS(it.ts) + ' · 마감 ' + aijTsS(cut), String(it.ts || '').slice(0, 16) > cut ? '첫배송희망일 마감 지남' : ''); }
    else if (st) st.push(['-', '첫배송희망일의 2영업일 전 ' + AIJ_CUT + ' 전에 접수됐는지', '첫배송희망일 없음', '-']);
    var ak = aijNewAddrKey(it), dupNew = false;
    if (ak && priorNew) {
      for (var i = 0; i < priorNew.length; i++) {
        var q = priorNew[i];
        if (!q || q.id === it.id || q.action !== AIJ_NEW) continue;
        if (q.status !== '대기' && q.status !== '완료') continue;
        var qt = String(q.ts || ''), mt = String(it.ts || '');
        if (qt > mt || (qt === mt && String(q.id) >= String(it.id))) continue;   /* 같은 분에 들어온 건은 요청 id 순서로 앞뒤를 가린다 */
        if (aijNewAddrKey(q) === ak) { dupNew = true; break; }
      }
    }
    S('같은 주소로 먼저 들어온 신규코드발급 요청(대기 · 완료)이 있는지', !ak ? '주소 없음' : (priorNew ? (dupNew ? '있음' : '없음 (최근 ' + AIJ_NEW_DAYS + '일)') : '확인하지 않음'), dupNew ? '같은 주소의 기존 요청 있음' : '');
    return f;
  }
  function aijJudgeNew(it, ctx) {
    var st = [];
    var f = aijNewFlags(it, ctx.priorNew || null, st);
    return { v: '항목', why: f.length ? f.join(' · ') : '확인 필요 항목 없음', ns: false, x: { flags: f }, st: st };
  }
  /* 반려 사유(자유 문장)를 항목으로 가른다 — 처리 이력 분석에 쓴 분류와 같다 */
  function aijNewRejCat(n) {
    n = String(n || '').trim();
    if (!n || n.indexOf('처리완료') === 0 || n.indexOf('구두소통') === 0) return '사유 없음';
    if (n.indexOf('마감') > -1) return '마감';
    if (/코스변경으로|배송방법변경|주소변경도|주소지이전/.test(n)) return '다른 요청으로 접수';
    if (/중복|기 거래처|기 신청/.test(n)) return '중복';
    if (/미달|최소예산|최저예산/.test(n)) return '예산 미달';
    if (n.indexOf('월예산') > -1) return '월예산 미기재';
    if (n.indexOf('출입가이드') > -1) return '출입가이드';
    if (n.indexOf('설치일') > -1) return '설치일';
    if (/근무시간|불가|방문시간|가능/.test(n)) return '근무 · 불가시간';
    if (n.indexOf('주소') > -1) return '주소';
    if (/주기|요일/.test(n)) return '주기 · 요일';
    if (n.indexOf('설비') > -1) return '설비';
    return '기타';
  }
  var AIJ_NEW_CAT_FLAG = { '마감': '첫배송희망일 마감 지남', '중복': '같은 주소의 기존 요청 있음', '예산 미달': '1회 예산 기준 미달', '월예산 미기재': '월예산 없음', '주기 · 요일': '요일 없음' };
  var AIJ_PRN = { t: 0, items: null, p: null };
  function aijPriorNew() {
    if (AIJ_PRN.items && Date.now() - AIJ_PRN.t < 300000) return Promise.resolve(AIJ_PRN.items);
    if (AIJ_PRN.p) return AIJ_PRN.p;
    AIJ_PRN.p = listReq({ status: '완료', from: aijAgo(AIJ_NEW_DAYS), to: todayStr() }).then(function(items) {
      AIJ_PRN.items = items.filter(function(x) { return x.action === AIJ_NEW; });
      AIJ_PRN.t = Date.now(); AIJ_PRN.p = null;
      return AIJ_PRN.items;
    }).catch(function() { AIJ_PRN.p = null; return []; });
    return AIJ_PRN.p;
  }

  /* ── 배송VOC: 처리할 때 고르는 원인 · 조치 (대조 기록에만 남긴다. 처리 메모 · 슬랙 회신은 그대로) ── */
  var AIJ_VOC_CAUSE = ['아직 모름', '미상차', '피킹누락', '결품', '오배송', '진열', '기사', '기타'];
  var AIJ_VOC_ACT = ['아직 모름', '재배송', '합포', '회수', '기사 전달', '답변만'];
  var AIJ_VOC = {};   /* id → { cause, act } — 승인 창에서 고른 값 */
  function aijVocRowsHtml() {
    function sel(id, arr) { return '<select id="' + id + '" class="wp-inp" style="min-height:34px;height:34px;padding:4px 8px;font-size:13px;min-width:150px">' + arr.map(function(v) { return '<option value="' + esc(v) + '">' + esc(v) + '</option>'; }).join('') + '</select>'; }
    return '<div style="margin-top:12px;font-weight:700;font-size:13px;color:#334155">원인 · 조치 <span style="font-weight:400;color:#94A3B8;font-size:12px">기록용입니다. 슬랙 회신에는 나가지 않습니다</span></div>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;align-items:center;font-size:13px;color:#475569"><span>원인 ' + sel('__wpVocCause', AIJ_VOC_CAUSE) + '</span><span>조치 ' + sel('__wpVocAct', AIJ_VOC_ACT) + '</span></div>';
  }
  function aijVocPick(id) {
    var c = document.getElementById('__wpVocCause'), a = document.getElementById('__wpVocAct');
    AIJ_VOC[id] = { cause: c ? c.value : '', act: a ? a.value : '' };
  }

  /* ── 화면 표시 ── */
  var AIJ_ITEMS = {};   /* id → 요청 (처리 칸에 판단을 그린 대기 건) */
  var AIJ_SHOWN = {};   /* id → 화면에 보여 준 판단 */
  var AIJ_PRI = { t: 0, items: null, p: null };
  var AIJ_SCH = {};
  function aijAgo(n) { var k = kstDate(); k.setDate(k.getDate() - n); return ymdOf(k); }
  /* 중복 검사용 — 최근 30일 완료된 일정 요청. 5분 캐시 */
  function aijPriorDone() {
    if (AIJ_PRI.items && Date.now() - AIJ_PRI.t < 300000) return Promise.resolve(AIJ_PRI.items);
    if (AIJ_PRI.p) return AIJ_PRI.p;
    AIJ_PRI.p = listReq({ status: '완료', from: aijAgo(30), to: todayStr() }).then(function(items) {
      AIJ_PRI.items = items.filter(function(x) { return AIJ_PRIOR[x.action]; });
      AIJ_PRI.t = Date.now(); AIJ_PRI.p = null;
      return AIJ_PRI.items;
    }).catch(function() { AIJ_PRI.p = null; return []; });
    return AIJ_PRI.p;
  }
  /* 위펀오피스 일정 날짜 맵. 조회가 안 되거나 일정이 0건으로 읽히면 null(검사 생략) — 읽기 실패를 「일정 없음」으로 단정하지 않는다. 3분 캐시 */
  function aijSchedOf(it) {
    var key = aijKey(it), c = AIJ_SCH[key];
    if (c && Date.now() - c.t < 180000) return Promise.resolve(c.v);
    if (!it.branchId) return Promise.resolve(null);
    return resolveSid(it.branchId, it.branchName).then(function(ids) {
      if (!ids || !ids.length) return null;
      return getScheduleEvents(ids[0]).then(function(evs) {
        if (!evs || !evs.length) return null;
        var m = {};
        evs.forEach(function(e) { var k = String(e.deliveryDate).slice(0, 10); m[k] = e.orderId ? 2 : (m[k] || 1); });   /* 2 = 발주가 이미 들어간 날짜 */
        return m;
      });
    }).catch(function() { return null; }).then(function(v) { AIJ_SCH[key] = { t: Date.now(), v: v }; return v; });
  }
  /* 신규코드발급 화면 문구 — 기록(flags)에는 앞쪽 이름이 그대로 남고, 화면에는 뒤쪽 문구로 보여 준다 */
  var AIJ_NEW_TXT = { '월예산 없음': '월예산이 비어 있음', '1회 예산 기준 미달': '1회 예산이 기준보다 적음', '요일 없음': '배송요일이 비어 있음', '첫배송희망일 마감 지남': '첫배송희망일 기준 발주 마감이 지남', '같은 주소의 기존 요청 있음': '같은 주소로 먼저 들어온 신규코드 요청이 있음' };
  var AIJ_NEW_OK = '예산 · 요일 · 첫배송희망일 · 주소 확인됨';
  function aijNewTxt(f) { return AIJ_NEW_TXT[f] || f; }
  function aijNewWhy(fl) { return fl.length ? fl.map(aijNewTxt).join(' · ') : AIJ_NEW_OK; }
  function aijBadgeHtml(j) {
    var fl = (j.x && j.x.flags) || [];
    var c = j.v === '승인' ? ['#0a7d47', '승인'] : j.v === '반려' ? ['#c0392b', '반려'] : j.v === '항목' ? (fl.length ? ['#475569', '사람 확인'] : ['#0a7d47', '이상 없음']) : j.v === '답변' ? ['#1f4e78', '조회 답변'] : ['#475569', '사람 확인'];
    var why = j.v === '항목' ? aijNewWhy(fl) : j.why;
    return '<div style="line-height:1.45;font-size:12.5px;word-break:keep-all;white-space:normal"><div style="white-space:nowrap"><span style="color:#64748b">판단 : </span><b style="color:' + c[0] + '">' + c[1] + '</b></div>' +
      (why ? '<div style="color:#334155"><span style="color:#64748b">사유 : </span>' + esc(why) + '</div>' : '') +
      ((j.st && j.st.length) ? '<div style="color:#2563EB;font-size:11.5px;margin-top:1px">판단 과정 ▾</div>' : '') + '</div>';
  }
  /* AI 판단 칸을 누르면 그 줄 바로 아래에 판단 과정(순서 · 기준 · 이 건의 값 · 결과)을 펼친다. 다시 누르면 접는다 */
  function aijStepsHtml(j) {
    var col = { '통과': '#0a7d47', '승인': '#0a7d47', '반려': '#c0392b', '사람 확인': '#475569', '확인 필요': '#b45309', '-': '#94a3b8' };
    var fl = (j.x && j.x.flags) || [];
    var fin = j.v === '승인' ? '승인' : j.v === '반려' ? '반려' : j.v === '항목' ? (fl.length ? '사람 확인' : '이상 없음') : '사람 확인';
    var finC = j.v === '승인' || (j.v === '항목' && !fl.length) ? '#0a7d47' : j.v === '반려' ? '#c0392b' : '#475569';
    var td = 'padding:5px 10px;border-bottom:1px solid #E2E8F0;font-size:12.5px;line-height:1.45;';
    var h = '<table style="border-collapse:collapse;width:100%;max-width:1100px;background:#fff;border:1px solid #E2E8F0;border-radius:6px"><thead><tr>' +
      ['순서', '기준', '이 건의 값', '결과'].map(function(c, i) { return '<th style="' + td + 'text-align:center;white-space:nowrap;background:#EEF2F6;color:#334155;font-weight:700' + (i === 0 ? ';width:54px' : i === 3 ? ';width:96px' : '') + '">' + c + '</th>'; }).join('') + '</tr></thead><tbody>';
    j.st.forEach(function(r) {
      var hit = r[3] === '반려' || r[3] === '사람 확인' || r[3] === '확인 필요' || r[3] === '승인';
      h += '<tr' + (hit ? ' style="background:#FFFBEB"' : '') + '><td style="' + td + 'text-align:center;color:#64748b">' + esc(r[0]) + '</td><td style="' + td + 'word-break:keep-all;white-space:normal">' + esc(r[1]) + '</td><td style="' + td + 'word-break:keep-all;white-space:normal;color:#0F172A">' + esc(r[2]) + '</td><td style="' + td + 'text-align:center;white-space:nowrap;font-weight:700;color:' + (col[r[3]] || '#334155') + '">' + esc(r[3]) + '</td></tr>';
    });
    h += '<tr><td style="' + td + 'text-align:center;font-weight:800;border-bottom:0">판단</td><td colspan="2" style="' + td + 'border-bottom:0;word-break:keep-all;white-space:normal;color:#334155">' + esc(j.v === '항목' ? aijNewWhy(fl) : j.why) + '</td><td style="' + td + 'text-align:center;white-space:nowrap;font-weight:800;border-bottom:0;color:' + finC + '">' + esc(fin) + '</td></tr>';
    return h + '</tbody></table>';
  }
  function aijBindDetail(sp, id, map) {
    map = map || AIJ_SHOWN;
    var j = map[id];
    if (!sp || !j || !j.st || !j.st.length) return;
    sp.style.cursor = 'pointer';
    sp.title = '누르면 판단 과정을 봅니다';
    sp.onclick = function(ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      var tr = sp.parentNode;
      while (tr && tr.tagName !== 'TR') tr = tr.parentNode;
      if (!tr) return;
      var nx = tr.nextSibling;
      if (nx && nx.className === '__wpAijD') { nx.parentNode.removeChild(nx); return; }
      var cur = map[id];
      if (!cur || !cur.st) return;
      var d = document.createElement('tr');
      d.className = '__wpAijD';
      d.innerHTML = '<td colspan="' + tr.children.length + '" style="background:#F8FAFC;padding:10px 16px 12px;border-bottom:1px solid #E2E8F0">' + aijStepsHtml(cur) + '</td>';
      tr.parentNode.insertBefore(d, tr.nextSibling);
    };
  }
  function aijSlot(it) {
    return '<div class="__wpAij" data-id="' + esc(it.id) + '"><div style="font-size:11px;color:#CBD5E1">판단 중…</div></div>';
  }
  /* 미리 보기(테스트용) — window.__wpAijPreview = 1 로 켠 화면에서만. 이미 처리된 건에도 AI 판단 칸을 그리고,
     AI 대조 · AI 학습일지를 과거 처리 이력에 지금 기준을 적용한 결과로 채워 본다. 기록은 남기지 않는다. 평소에는 꺼져 있다. */
  var AIJ_PREVIEW = false, AIJ_PV_ON = false;
  try { AIJ_PREVIEW = window.__wpAijPreview === 1; AIJ_PV_ON = AIJ_PREVIEW; } catch (_pv) {}
  function aijPast(it) { return AIJ_PREVIEW && !!it && (it.status === '완료' || it.status === '반려'); }
  function aijTarget(it) { return !!it && !!AIJ_SHOW[it.action] && ((it.status === '대기' && !bookedDate(it)) || aijPast(it)); }
  /* ── 처리된 건 · 판단이 없는 건의 AI 판단 칸 (26.12.22) ──
     · 실시간 대조 기록이 있으면 처리 당시 AI가 보여 준 판단을 그대로 (「처리 당시」)
     · 기록이 없으면 지금 기준을 처리 시각 기준으로 적용 (「소급」, 저장하지 않음)
     · 판단이 없는 줄은 왜 없는지 사유를 적는다 */
  function aijNoneHtml(why) { return '<div style="line-height:1.45;font-size:12px;color:#94a3b8;word-break:keep-all;white-space:normal"><div style="white-space:nowrap">판단 : 없음</div><div>사유 : ' + esc(why) + '</div></div>'; }
  function aijNoneWhy(it) {
    if (!it) return '';
    if (!AIJ_REC[it.action]) return 'AI 판단 대상이 아닌 작업 (' + it.action + ')';
    if (it.status === '취소') return '요청자가 취소한 건';
    if (it.status === '대기' && bookedDate(it)) return '예약승인된 건 · 반영일 대기';
    return '';
  }
  function aijPastSlot(it) {
    var w = aijNoneWhy(it);
    if (w && !(it.status === '대기' && AIJ_REC[it.action])) return aijNoneHtml(w);   /* 예약승인 건은 처리 당시 기록이 있을 수 있어 조회한다 */
    return '<div class="__wpAijP" data-id="' + esc(it.id) + '"><div style="font-size:11px;color:#CBD5E1">확인 중…</div></div>';
  }
  function aijPastHtml(r, live) {
    var x = aijX(r), fl = x.flags || [], grp = AIJ_REC[r.action];
    var tag = '<span style="color:#94a3b8;font-weight:400;font-size:11px"> (' + (live ? '처리 당시' : '소급') + ')</span>';
    var lab, col, why = r.why || '';
    if (r.ai === '승인') { lab = '승인'; col = '#0a7d47'; }
    else if (r.ai === '반려') { lab = '반려'; col = '#c0392b'; }
    else if (r.ai === '미확인') { lab = '당시 값 없음'; col = '#94a3b8'; why = '위펀오피스 값이 필요한 판단 · 처리 뒤라 확인하지 못함 (값 없이 본 판단: ' + (x.aiRaw || '-') + ' · ' + (r.why || '-') + ')'; }
    else if (r.ai === '항목') { lab = fl.length ? '사람 확인' : '이상 없음'; col = fl.length ? '#475569' : '#0a7d47'; why = aijNewWhy(fl); }
    else if (r.ai === '답변') { lab = '조회 답변'; col = '#1f4e78'; }
    else if (r.ai === '기록') { lab = '없음'; col = '#94a3b8'; why = '배송VOC는 판단하지 않고 원인 · 조치만 기록' + ((x.vocCause || x.vocAct) ? ' (원인: ' + (x.vocCause || '-') + ' · 조치: ' + (x.vocAct || '-') + ')' : ''); }
    else { lab = '사람 확인'; col = '#475569'; }
    var judged = r.ai === '승인' || r.ai === '반려';
    var real = '<div style="color:#64748b">실제 : <b style="color:#334155">' + esc(aijActLabel(r)) + '</b>' + ((judged && !x.direct) ? ' · <b style="color:' + (aijIsHit(r) ? '#0a7d47' : '#c0392b') + '">' + (aijIsHit(r) ? '일치' : '불일치') + '</b>' : '') + '</div>';
    return '<div style="line-height:1.45;font-size:12.5px;word-break:keep-all;white-space:normal"><div style="white-space:nowrap"><span style="color:#64748b">판단 : </span><b style="color:' + col + '">' + lab + '</b>' + tag + '</div>' +
      (why ? '<div style="color:#334155"><span style="color:#64748b">사유 : </span>' + esc(why) + '</div>' : '') + real +
      ((r._st && r._st.length) ? '<div style="color:#2563EB;font-size:11.5px;margin-top:1px">판단 과정 ▾</div>' : '') + '</div>';
  }
  var AIJ_LIVE = { key: '', t: 0, map: null, p: null };   /* 실시간 대조 기록 (기간별 3분 캐시) */
  function aijLiveMap(from, to) {
    var key = from + '|' + to;
    if (AIJ_LIVE.map && AIJ_LIVE.key === key && Date.now() - AIJ_LIVE.t < 180000) return Promise.resolve(AIJ_LIVE.map);
    if (AIJ_LIVE.p && AIJ_LIVE.pkey === key) return AIJ_LIVE.p;
    AIJ_LIVE.pkey = key;
    AIJ_LIVE.p = api({ e: 'aij_list', from: from, to: to }).then(function(j) {
      var m = {};
      ((j && j.logs) || []).forEach(function(r) { m[r.id] = r; });
      AIJ_LIVE.map = m; AIJ_LIVE.key = key; AIJ_LIVE.t = Date.now(); AIJ_LIVE.p = null;
      return m;
    }).catch(function() { AIJ_LIVE.p = null; return null; });
    return AIJ_LIVE.p;
  }
  function aijPastBadges(box, items) {
    var q = items.filter(function(it) { return it && AIJ_REC[it.action] && !aijTarget(it) && it.status !== '취소'; });
    if (!q.length) return;
    function slot(it) { return box.querySelector('.__wpAijP[data-id="' + it.id + '"]'); }
    /* 실시간 기록은 처리한 날에 남는다 — 접수일이 가장 이른 날부터 오늘까지 한 번에 받는다 */
    var from = q.map(function(it) { return String(it.ts || '').slice(0, 10); }).filter(Boolean).sort()[0] || todayStr();
    if (from < '2026-12-10') from = '2026-12-10';   /* 대조 기록은 12/10부터 있다 */
    /* 끝 날짜 = 화면에 있는 건의 가장 늦은 처리일 (예약승인 대기 건이 있으면 오늘) — 필요한 기간만 읽는다 */
    var to = q.some(function(it) { return it.status === '대기'; }) ? todayStr() : (q.map(function(it) { return String(it.decidedTs || '').replace('T', ' ').slice(0, 10); }).filter(Boolean).sort().pop() || todayStr());
    Promise.all([to < from ? Promise.resolve({}) : aijLiveMap(from, to), q.some(function(it) { return AIJ_PRIOR[it.action]; }) ? aijPriorDone() : Promise.resolve([])]).then(function(rs) {
      if (!document.body.contains(box)) return;
      var live = rs[0], seen = {}, all = [];
      items.concat(rs[1] || []).forEach(function(x) { if (x && !seen[x.id]) { seen[x.id] = 1; all.push(x); } });
      all.sort(function(a, b) { return String(a.ts || '').localeCompare(String(b.ts || '')); });
      q.forEach(function(it) {
        var sp = slot(it);
        if (!sp) return;
        var r = live && live[it.id];
        if (r) { sp.innerHTML = aijPastHtml(r, true); return; }
        var grp = AIJ_REC[it.action];
        if (it.status === '대기') { sp.innerHTML = aijNoneHtml(aijNoneWhy(it) || (grp === 'voc' ? '배송VOC는 판단하지 않고 승인할 때 고른 원인 · 조치만 기록' : '판단 전')); return; }
        if (grp === 'voc') { sp.innerHTML = aijNoneHtml('배송VOC는 판단하지 않고 원인 · 조치만 기록 (12/10 전 처리 건은 기록 없음)'); return; }
        if (grp === 'dt') { sp.innerHTML = aijNoneHtml('배송시간문의는 판단하지 않고 조회 결과로 답변'); return; }
        var b = aijBackOne(it, all, true);
        if (!b) { sp.innerHTML = aijNoneHtml(live ? '처리 시각 기록이 없어 판단할 수 없음' : '대조 기록을 불러오지 못함'); return; }
        sp.innerHTML = aijPastHtml(b, false);
        if (b._st && b._st.length) { AIJ_PASTJ[it.id] = { v: b.ai === '미확인' ? '확인' : b.ai, why: b.ai === '미확인' ? '당시 값 없음 (값 없이 본 판단: ' + (aijX(b).aiRaw || '-') + ')' : b.why, x: aijX(b), st: b._st }; aijBindDetail(sp, it.id, AIJ_PASTJ); }
      });
    }).catch(function() {});
  }
  var AIJ_PASTJ = {};
  function aijBadges(box, items) {
    aijPastBadges(box, items);
    /* 대조 기록 대상(배송VOC 포함)은 판단 칸이 없어도 요청 내용을 잡아 둔다 */
    items.forEach(function(it) { if (it && it.status === '대기' && AIJ_REC[it.action] && !bookedDate(it)) AIJ_ITEMS[it.id] = it; });
    var q = items.filter(aijTarget);
    if (!q.length) return;
    function paint(it, j) {
      AIJ_SHOWN[it.id] = j;
      var sp = box.querySelector('.__wpAij[data-id="' + it.id + '"]');
      if (sp) { sp.innerHTML = aijBadgeHtml(j); aijBindDetail(sp, it.id); }
    }
    var needPrior = q.some(function(it) { return AIJ_PRIOR[it.action]; });
    var needNew = q.some(function(it) { return it.action === AIJ_NEW; });
    Promise.all([needPrior ? aijPriorDone() : Promise.resolve([]), needNew ? aijPriorNew() : Promise.resolve([])]).then(function(rs) {
      if (!document.body.contains(box)) return;
      var pend = items.filter(function(x) { return x.status === '대기'; });
      var prior = rs[0].concat(pend), priorNew = rs[1].concat(pend.filter(function(x) { return x.action === AIJ_NEW; }));
      var wait = [];
      q.forEach(function(it) {
        var j;
        try { j = aijFull(it, { prior: prior, priorNew: priorNew }); } catch (e) { j = null; }
        if (!j) return;
        if (j.ns && (it.status === '대기' || AIJ_SYN[it.action])) { wait.push(it); } else { paint(it, j); }
      });
      var idx = 0;
      function next() {
        if (idx >= wait.length) return;
        var it = wait[idx++];
        if (!document.body.contains(box)) return;   /* 화면이 바뀌었으면 중단 */
        var p = AIJ_SYN[it.action] ?
          aijOfficeRow(it).then(function(row) {
            var j = aijFull(it, { row: row || null, past: it.status !== '대기' });
            if (!row) { j.why += ' (위펀오피스 미확인)'; j.x.noOffice = 1; }
            return j;
          }) :
          aijSchedOf(it).then(function(m) {
            var j = aijFull(it, { prior: prior, sched: m || undefined });
            if (!m) { j.why += ' (오피스 일정 미확인)'; j.x.noSched = 1; }
            return j;
          });
        p.then(function(j) { paint(it, j); }).catch(function() {}).then(function() { setTimeout(next, 150); });
      }
      next(); next();   /* 2개 동시 — 오피스 부하 배려 */
    }).catch(function() {});
  }

  /* ── 대조 기록 ──
     act = '승인' | '반려'. 수정승인은 승인으로 세고 fixed=1 과 수정 전·후 내용을 따로 남긴다.
     실패해도 승인·반려 흐름을 막지 않는다(조용히 넘어감). */
  function aijStripBook(detail) { return String(detail || '').replace(/(?:\s·\s)?예약승인:\s*\d{4}-\d{2}-\d{2}\([^)]*\)\s*$/, ''); }
  /* 처리하는 순간의 AI 판단 — 대조 기록(aijRecord)과 「다르게 처리한 사유」 입력(aijAskWhy)이 같은 값을 쓴다 */
  function aijNowJ(id) {
    try {
      var it = AIJ_ITEMS[id];
      if (!it || !AIJ_REC[it.action]) return null;
      var j = AIJ_SHOWN[id] || aijFull(it, { row: null, priorNew: [] });
      if (!j) return null;
      /* 기준 6번 · 7번: 화면을 그린 뒤에 시각이 지났을 수 있어, 처리하는 순간에 한 번 더 본다.
         승인 마감(15시)이 지났으면 반려(화면에 보이던 판단은 x.shown), 14시가 지나 새 배송일이 발주 뒤에 생기면 승인 · 큐레이션팀 전달 */
      if (AIJ_SCHED[it.action] && j.v !== '반려') {
        var c6 = aijLockOf(it), n6 = now().slice(0, 16), jo6 = /조식/.test(String(it.branchName || ''));
        if (c6 && n6 >= c6) {
          var x6 = {};
          try { x6 = JSON.parse(JSON.stringify(j.x || {})); } catch (e6) {}
          x6.lateNow = 1; x6.shown = j.v;
          j = { v: '반려', why: AIJ_LATE_WHY + (jo6 ? AIJ_JO_TAIL : ''), x: x6 };
        } else if (j.v === '승인' && !jo6 && !(j.x && j.x.after14) && cureLate(aijDates(it).make, n6).length) {
          var x7 = {};
          try { x7 = JSON.parse(JSON.stringify(j.x || {})); } catch (e7) {}
          x7.after14 = 1; x7.shownWhy = j.why;
          j = { v: '승인', why: AIJ_CURE_WHY, x: x7 };
        }
      }
      return { it: it, j: j };
    } catch (e) { return null; }
  }
  /* ── AI 판단과 다르게 처리할 때 사유 받기 (26.12.28) ──
     AI 반려인데 승인(예약 승인 · 수정승인 포함), AI 승인인데 내용을 고쳐 승인하면 사유를 꼭 받는다.
     AI 승인인데 반려하는 건은 반려 사유가 곧 그 사유라 따로 묻지 않는다. 「사람 확인」 등 판단을 내지 않은 건은 묻지 않는다.
     받은 사유는 대조 기록(extra.diffWhy)에만 남는다 — 요청자에게 가는 처리 메모 · 슬랙 답글에는 넣지 않는다. */
  var AIJ_DWHY = {};   /* id → { act, why } 처리 직전에 받아 둔 사유 */
  function aijFixedReal(before, after) {   /* 수정승인 창에서 실제로 내용이 바뀌었나 (칸 순서 · 공백 · 예약 표시 차이는 같은 것으로 본다) */
    function norm(d) { return aijStripBook(d).split(' · ').map(function(p) { return p.replace(/\s+/g, ' ').trim(); }).filter(Boolean).sort().join(' · '); }
    return norm(before) !== norm(after);
  }
  function aijDiffOf(id, act, fixed) {
    var r = aijNowJ(id);
    if (!r) return null;
    if (r.j.v === '반려' && act === '승인') return { it: r.it, j: r.j, label: fixed ? '수정승인' : '승인' };
    if (r.j.v === '승인' && act === '승인' && fixed) return { it: r.it, j: r.j, label: '수정승인 (내용을 고쳐 승인)' };
    return null;
  }
  function aijAskWhy(id, act, fixed) {   /* true = 진행, false = 취소 */
    delete AIJ_DWHY[id];
    var d = aijDiffOf(id, act, fixed);
    if (!d) return true;
    var v = prompt('AI 판단과 다르게 처리합니다.\n\n[' + d.it.action + '] ' + (d.it.branchName || '') + '\nAI 판단: ' + d.j.v + ' · ' + d.j.why + '\n지금 처리: ' + d.label +
      '\n\n다르게 처리하는 사유를 적어 주세요.\n(AI 판단 기준을 고치는 데 쓰이며, 요청자에게는 전달되지 않습니다)', '');
    if (v == null) return false;
    v = String(v).replace(/\s+/g, ' ').trim();
    if (!v) { alert('사유를 적어야 처리됩니다.\nAI 판단과 다르게 처리하는 건은 사유가 필수입니다.'); return false; }
    AIJ_DWHY[id] = { act: act, why: v.slice(0, 500) };
    return true;
  }
  function aijDiffWhy(r) {   /* 대조 기록 한 줄에서 「다르게 처리한 사유」 — AI 승인인데 반려한 건은 반려 사유가 그 사유 */
    var x = aijX(r);
    if (x.diffWhy) return String(x.diffWhy);
    return (r.ai === '승인' && r.act !== '승인') ? String(r.note || '') : '';
  }
  /* ── 「바로 반영」 건의 AI 판단 (26.12.28) ──
     물류팀이 요청 없이 직접 반영하는 건도, 위펀오피스에 쓰기 전에 AI 판단을 구해 두었다가 대조 기록에 남긴다(extra.direct = 1).
     화면에는 아무것도 띄우지 않는다. 5초 안에 못 구하면 기록 없이 반영만 한다 — 반영 흐름은 막지 않는다.
     사람이 이미 하기로 정한 건이라 일치율 · 보완 후보에는 넣지 않고 따로 보여 준다. */
  var AIJ_DIRECT = {};   /* id → 반영한 내용 */
  function aijDirectItem(o, id) {
    return { id: id || '', ts: o.ts || '', dept: o.dept || '', name: o.name || '', action: o.action, hot: o.hot || '', cold: o.cold || '', branchId: o.branchId || '', branchName: o.branchName || '', detail: String(o.detail || ''), status: '대기' };
  }
  function aijDirectJ(o) {
    try {
      var g = aijGrpOf(o && o.action);
      if (!o || !AIJ_SHOW[o.action] || (g !== 'deliv' && g !== 'syn')) return Promise.resolve(null);
      var it = aijDirectItem(o), work;
      if (AIJ_SYN[it.action]) {
        work = Promise.resolve().then(function() {
          var j = aijFull(it, { prior: [], priorNew: [] });
          if (!j || !j.ns) return j;
          return aijOfficeRow(it).then(function(row) {
            var j2 = aijFull(it, { row: row || null });
            if (!row) { j2.why += ' (위펀오피스 미확인)'; j2.x.noOffice = 1; }
            return j2;
          });
        });
      } else {
        var sch = !!AIJ_PRIOR[it.action];
        work = Promise.all([sch ? aijPriorDone() : Promise.resolve([]), sch ? listReq({ status: '대기' }).catch(function() { return []; }) : Promise.resolve([])]).then(function(rs) {
          var prior = rs[0].concat(rs[1]);
          var j = aijFull(it, { prior: prior, priorNew: [] });
          if (!j || !j.ns) return j;
          return aijSchedOf(it).then(function(m) {
            var j2 = aijFull(it, { prior: prior, sched: m || undefined });
            if (!m) { j2.why += ' (오피스 일정 미확인)'; j2.x.noSched = 1; }
            return j2;
          });
        });
      }
      return Promise.race([work.catch(function() { return null; }), new Promise(function(rs) { setTimeout(function() { rs(null); }, 5000); })]);
    } catch (e) { return Promise.resolve(null); }
  }
  /* 물류팀이 요청 창을 열 때 판단에 쓸 위펀오피스 값을 미리 읽어 둔다 — 「바로 반영」을 누른 뒤 기다리지 않게 (조회만 · 3분 캐시) */
  function aijDirectWarm(action, br) {
    try {
      var g = aijGrpOf(action);
      if (!br || !AIJ_SHOW[action] || (g !== 'deliv' && g !== 'syn')) return;
      var it = { action: action, hot: br.hot || '', branchId: br.id || '', branchName: br.name || '' };
      if (AIJ_SYN[action]) { aijOfficeRow(it).catch(function() {}); }
      else if (AIJ_PRIOR[action]) { aijPriorDone().catch(function() {}); aijSchedOf(it).catch(function() {}); }
    } catch (e) {}
  }
  function aijDirectSet(id, o, j) {   /* 요청 번호가 나온 뒤 — 미리 구한 판단을 그 번호에 붙여 둔다 (기록은 decideReq 가 한다) */
    try {
      if (!id || !j || !o) return;
      AIJ_ITEMS[id] = aijDirectItem(o, id);
      AIJ_SHOWN[id] = j;
      AIJ_DIRECT[id] = String(o.detail || '').slice(0, 1500);
    } catch (e) {}
  }
  function aijIsDirect(r) { return !!aijX(r).direct; }
  function aijRecord(id, act, o) {
    try {
      o = o || {};
      var nj = aijNowJ(id);
      if (!nj) { delete AIJ_DWHY[id]; delete AIJ_DIRECT[id]; return; }
      var it = nj.it, j = nj.j;
      var x = {};
      try { x = JSON.parse(JSON.stringify(j.x || {})); } catch (e1) {}
      x.reqTs = String(it.ts || '');
      var dw = AIJ_DWHY[id]; delete AIJ_DWHY[id];
      if (dw && dw.act === act && dw.why) x.diffWhy = dw.why;
      if (AIJ_DIRECT[id] != null) { x.direct = 1; x.detail = AIJ_DIRECT[id]; delete AIJ_DIRECT[id]; }
      if (o.booking) x.booking = 1;
      if (o.fixed) { x.before = String(o.before || '').slice(0, 3000); x.after = String(o.after || '').slice(0, 3000); }
      if (AIJ_SCHED[it.action]) {
        var lk = aijDates(it).all.filter(isOrderLocked);
        if (lk.length) x.lockedAtDecide = lk.join(',');
      }
      if (it.action === AIJ_NEW && act !== '승인') {   /* 신규코드발급 반려 — 반려 사유가 표시한 확인 필요 항목과 같은지 */
        x.rejCat = aijNewRejCat(o.note);
        x.flagHit = (AIJ_NEW_CAT_FLAG[x.rejCat] && (x.flags || []).indexOf(AIJ_NEW_CAT_FLAG[x.rejCat]) > -1) ? 1 : 0;
      }
      if (it.action === AIJ_VOCA && AIJ_VOC[id]) { x.vocCause = AIJ_VOC[id].cause; x.vocAct = AIJ_VOC[id].act; delete AIJ_VOC[id]; }
      var hit = (j.v === '승인' || j.v === '반려') ? (((j.v === '승인') === (act === '승인')) ? 1 : 0) : -1;
      delete AIJ_SCH[aijKey(it)];
      delete AIJ_OFF[aijKey(it)];
      api({
        e: 'aij_add', id: id, action: it.action, branch: it.branchName || '', code: it.hot || '',
        ai: j.v, why: j.why, act: act, fixed: o.fixed ? 1 : 0, ok: hit,
        note: String(o.note || '').slice(0, 1000), admin: REQ.name || '', extra: JSON.stringify(x)
      }).catch(function() {});
    } catch (e) {}
  }

  /* ── 「AI 대조」 화면 ── 구분(배송요청 5종 · 시너지 변경 5종 · 신규코드발급 · 배송시간문의 · 배송VOC)마다 표가 다르다 */
  var AIJ_DR = { from: '', to: '' }, AIJ_ACT = '전체', AIJ_ROWS = [], AIJ_GRP = 'deliv';
  function aijPct(a, b) { return b ? (Math.round(a / b * 1000) / 10) + '%' : '-'; }
  function aijX(r) { try { return JSON.parse(r.extra || '{}') || {}; } catch (e) { return {}; } }
  function aijActLabel(r) { return r.act === '승인' ? (aijX(r).direct ? '바로 반영' : (+r.fixed ? '수정승인' : '승인')) : r.act; }
  function aijAiLabel(v) { return v === '미확인' ? '당시 값 없음' : v === '확인' ? '사람 확인' : (v === '항목' ? '사람 확인 항목' : (v === '답변' ? '조회 답변' : (v === '기록' ? '-' : 'AI ' + v))); }
  function aijIsHit(r) { return (r.ai === '승인') === (r.act === '승인'); }
  function aijJudged(r) { return r.ai === '승인' || r.ai === '반려'; }
  function aijGrpRows(rows, grp) { return rows.filter(function(r) { return aijGrpOf(r.action) === grp; }); }
  function aijAgg(rows, keyFn, keys) {
    var m = {}, order = keys ? keys.slice() : [];
    rows.forEach(function(r) {
      var k = keyFn(r);
      if (!m[k]) { m[k] = { k: k, n: 0, judged: 0, hit: 0, human: 0, fixed: 0, na: 0 }; if (order.indexOf(k) < 0) order.push(k); }
      var o = m[k];
      o.n++;
      if (+r.fixed) o.fixed++;
      if (aijJudged(r)) { o.judged++; if (aijIsHit(r)) o.hit++; } else if (r.ai === '미확인') { o.na++; } else { o.human++; }
    });
    var out = order.filter(function(k) { return m[k]; }).map(function(k) { return m[k]; });
    var t = { k: '합계', n: 0, judged: 0, hit: 0, human: 0, fixed: 0, na: 0 };
    out.forEach(function(o) { t.n += o.n; t.judged += o.judged; t.hit += o.hit; t.human += o.human; t.fixed += o.fixed; t.na += o.na; });
    return { rows: out, total: t };
  }
  function aijWhyKey(w) { return String(w || '').replace(/ · 조식팀 전달/, '').replace(/\s*\((오피스 일정|위펀오피스) 미확인\)/, '').replace(/[0-9]{1,2}\/[0-9]{1,2}( [0-9]{2}:[0-9]{2})?(, )?/g, '').replace(/매주\d회인데 요일 \d개/, '매주 N회인데 요일 수 다름').replace(/삭제 \d+일/, '삭제 4일 이상').replace(/\(서비스: [^)]*\)/, '(스낵 · 조식 서비스 없음)').replace(/미사용 거래처 \([^)]*\)/, '미사용 거래처').replace(/이미 반영된 것으로 보임 \(위펀오피스 (코스|거래처명|주소).*$/, '이미 반영된 것으로 보임 (위펀오피스 $1)').trim(); }
  function aijMemoOf(r) { var x = aijX(r), m = []; if (x.pastNoOffice) m.push('소급 · 당시 위펀오피스 값 없음 (값 없이 본 판단: ' + (x.aiRaw || '-') + ')'); if (x.lateNow) m.push('접수는 마감 전 · 처리 시점에 15시 승인 마감 지남'); if (x.after14) m.push('14시 이후 생성 · 큐레이션팀 전달 안내'); if (x.lockedAtDecide) m.push('처리 시점에 승인 차단(15시) 지남'); if (x.booking) m.push('예약 승인'); if (x.noSched) m.push('오피스 일정 미확인'); if (x.noOffice) m.push('위펀오피스 미확인'); return m.join(' · '); }
  function aijDaySort(a, b) { return String(b.k).localeCompare(String(a.k)); }
  /* 승인 · 반려를 판단하는 구분(배송요청 5종 · 시너지 변경 5종) */
  function aijTablesJudge(rows, grp) {
    var T = {}, order = AIJ_GRP_ACTS[grp];
    /* 「바로 반영」 건은 일치율에서 빼고 따로 보여 준다 */
    var all0 = rows, dr = rows.filter(aijIsDirect);
    rows = rows.filter(function(r) { return !aijIsDirect(r); });
    var dm = {}, dt = { k: '합계', n: 0, ap: 0, rj: 0, hu: 0 };
    dr.forEach(function(r) { var o = dm[r.action] || (dm[r.action] = { k: r.action, n: 0, ap: 0, rj: 0, hu: 0 }); [o, dt].forEach(function(z) { z.n++; if (r.ai === '승인') z.ap++; else if (r.ai === '반려') z.rj++; else z.hu++; }); });
    function dline(o) { return [o.k, o.n, o.ap, o.rj, o.hu]; }
    T.dsum = { title: '바로 반영 건', head: ['작업', '바로 반영 건수', 'AI 승인', 'AI 반려', '사람 확인'], rows: !dr.length ? [] : order.filter(function(a) { return dm[a]; }).map(function(a) { return dline(dm[a]); }).concat([dline(dt)]) };
    T.direct = { title: '바로 반영 · AI 승인 아님', head: ['처리 시각', '요청 id', '작업', '점포코드', '거래처', 'AI 판단', '판단 이유', '반영한 내용', '처리자'], rows: dr.filter(function(r) { return r.ai !== '승인'; }).map(function(r) { return [String(r.ts).slice(5), r.id, r.action, r.code || '-', r.branch, aijAiLabel(r.ai), r.why, aijX(r).detail || '', r.admin || '']; }) };
    var H1 = ['대상 건수', 'AI 승인·반려 판단 건수', '일치 건수', '일치율', '사람 확인 건수', '수정승인 건수'];
    var NA = rows.some(function(r) { return r.ai === '미확인'; });   /* 소급에 「당시 값 없음」이 있을 때만 칸을 붙인다 */
    if (NA) H1 = H1.concat(['당시 값 없음 건수']);
    function line(o) { return [o.k, o.n, o.judged, o.hit, aijPct(o.hit, o.judged), o.human, o.fixed].concat(NA ? [o.na] : []); }
    var d = aijAgg(rows, function(r) { return r.day; });
    d.rows.sort(aijDaySort);
    T.day = { title: '일자별', head: ['처리일'].concat(H1), rows: d.rows.map(line).concat(d.rows.length ? [line(d.total)] : []) };
    var a = aijAgg(rows, function(r) { return r.action; }, order);
    T.act = { title: '작업별', head: ['작업'].concat(H1), rows: a.rows.map(line).concat(a.rows.length ? [line(a.total)] : []) };
    var wm = {}, wo = [];
    rows.forEach(function(r) {
      var k = r.action + '|' + r.ai + '|' + aijWhyKey(r.why);
      if (!wm[k]) { wm[k] = { a: r.action, ai: r.ai, why: aijWhyKey(r.why), n: 0, ap: 0, rj: 0 }; wo.push(k); }
      wm[k].n++;
      if (r.act === '승인') wm[k].ap++; else wm[k].rj++;
    });
    wo.sort(function(x, y) { return (order.indexOf(wm[x].a) - order.indexOf(wm[y].a)) || (wm[y].n - wm[x].n); });
    T.why = { title: '판단 이유별', head: ['작업', 'AI 판단', '판단 이유', '건수', '실제 승인', '실제 반려', '일치율'], rows: wo.map(function(k) { var o = wm[k]; return [o.a, aijAiLabel(o.ai), o.why, o.n, o.ap, o.rj, (o.ai === '확인' || o.ai === '미확인') ? '-' : aijPct(o.ai === '승인' ? o.ap : o.rj, o.n)]; }) };
    if (grp === 'deliv') {
      var mr = rows.filter(function(r) { return r.action === '배송메모' && aijX(r).memo; });
      var names = { A: 'A. 첫 줄만', B: 'B. 메모 전체', C: 'C. 새로 들어간 시각만', D: 'D. 시간 제한 안내는 승인 · 그 밖의 새 시간 표현은 사람 확인 (화면 표시 기준)' };
      T.memo = { title: '배송메모 기준별', head: ['기준', '대상 건수', 'AI 승인 판단', '그중 실제 승인', 'AI 반려 판단', '그중 실제 반려', '일치율', '사람 확인'], rows: !mr.length ? [] : ['A', 'B', 'C', 'D'].map(function(v) {
        var n = 0, ok = 0, okAp = 0, no = 0, noRj = 0, hu = 0;
        mr.forEach(function(r) { var m = aijX(r).memo[v]; if (!m) return; n++; if (m === '승인') { ok++; if (r.act === '승인') okAp++; } else if (m === '반려') { no++; if (r.act !== '승인') noRj++; } else { hu++; } });
        return [names[v], n, ok, okAp, no, noRj, aijPct(okAp + noRj, ok + no), hu];
      }) };
    }
    var bad = rows.filter(function(r) { return aijJudged(r) && !aijIsHit(r); });
    T.bad = { title: '불일치 건', head: ['처리 시각', '요청 id', '작업', '점포코드', '거래처', 'AI 판단', '판단 이유', '실제 처리', '다르게 처리한 사유', '처리 메모(반려 사유)', '처리자', '비고'], rows: bad.map(function(r) { return [String(r.ts).slice(5), r.id, r.action, r.code || '-', r.branch, aijAiLabel(r.ai), r.why, aijActLabel(r), aijDiffWhy(r), r.note || '', r.admin || '', aijMemoOf(r)]; }) };
    var fx = rows.filter(function(r) { return +r.fixed; });
    T.fix = { title: '수정승인 건', head: ['처리 시각', '요청 id', '작업', '점포코드', '거래처', 'AI 판단', '판단 이유', '고친 사유', '수정 전', '수정 후', '처리자'], rows: fx.map(function(r) { var x = aijX(r); return [String(r.ts).slice(5), r.id, r.action, r.code || '-', r.branch, aijAiLabel(r.ai), r.why, aijDiffWhy(r), x.before || '', x.after || '', r.admin || '']; }) };
    T.all = { title: '전체 기록', head: ['처리 시각', '접수 시각', '요청 id', '작업', '점포코드', '거래처', 'AI 판단', '판단 이유', '실제 처리', '일치 여부', '다르게 처리한 사유', '처리 메모(반려 사유)', '처리자', '비고', '기준 번호'], rows: all0.map(function(r) { var x = aijX(r); return [r.ts, x.reqTs || '', r.id, r.action, r.code || '-', r.branch, aijAiLabel(r.ai), r.why, aijActLabel(r), x.direct ? '바로 반영 (일치율 제외)' : (!aijJudged(r) ? (r.ai === '미확인' ? '당시 값 없음' : '사람 확인') : (aijIsHit(r) ? '일치' : '불일치')), aijDiffWhy(r), r.note || '', r.admin || '', aijMemoOf(r), x.rule || '']; }) };
    T._order = grp === 'deliv' ? ['day', 'act', 'why', 'memo', 'bad', 'fix', 'dsum', 'direct', 'all'] : ['day', 'act', 'why', 'bad', 'fix', 'dsum', 'direct', 'all'];
    return T;
  }
  /* 신규코드발급 — 확인 필요 항목과 실제 처리 */
  function aijTablesNew(rows) {
    var T = {}, dm = {}, dk = [];
    function flagsOf(r) { return aijX(r).flags || []; }
    rows.forEach(function(r) {
      if (!dm[r.day]) { dm[r.day] = { k: r.day, n: 0, fl: 0, ap: 0, rj: 0, same: 0 }; dk.push(r.day); }
      var o = dm[r.day];
      o.n++;
      if (flagsOf(r).length) o.fl++;
      if (r.act === '승인') o.ap++; else { o.rj++; if (aijX(r).flagHit) o.same++; }
    });
    dk.sort().reverse();
    var tot = { k: '합계', n: 0, fl: 0, ap: 0, rj: 0, same: 0 };
    dk.forEach(function(k) { var o = dm[k]; tot.n += o.n; tot.fl += o.fl; tot.ap += o.ap; tot.rj += o.rj; tot.same += o.same; });
    function line(o) { return [o.k, o.n, o.fl, o.ap, o.rj, o.same]; }
    T.day = { title: '일자별', head: ['처리일', '대상 건수', '사람 확인 표시 건수', '실제 승인', '실제 반려', '반려 사유가 표시 항목과 같은 건수'], rows: dk.map(function(k) { return line(dm[k]); }).concat(dk.length ? [line(tot)] : []) };
    var fm = {}, fo = [];
    rows.forEach(function(r) {
      var f = flagsOf(r);
      (f.length ? f.map(aijNewTxt) : ['이상 없음']).forEach(function(k) {
        if (!fm[k]) { fm[k] = { k: k, n: 0, ap: 0, rj: 0 }; fo.push(k); }
        fm[k].n++;
        if (r.act === '승인') fm[k].ap++; else fm[k].rj++;
      });
    });
    fo.sort(function(a, b) { return fm[b].n - fm[a].n; });
    T.flag = { title: '사람 확인 항목별', head: ['사람 확인 항목', '표시 건수', '실제 승인', '실제 반려'], rows: fo.map(function(k) { var o = fm[k]; return [o.k, o.n, o.ap, o.rj]; }) };
    var rj = rows.filter(function(r) { return r.act !== '승인'; });
    T.rej = { title: '반려 건', head: ['처리 시각', '요청 id', '점포코드', '거래처', '표시한 사람 확인 항목', '반려 사유', '반려 사유 분류', '표시 항목과 같은지', '처리자'], rows: rj.map(function(r) { var x = aijX(r); return [String(r.ts).slice(5), r.id, r.code || '-', r.branch, (x.flags || []).map(aijNewTxt).join(' · ') || '이상 없음', r.note || '', x.rejCat || '', x.flagHit ? '같음' : '다름', r.admin || '']; }) };
    T.all = { title: '전체 기록', head: ['처리 시각', '접수 시각', '요청 id', '점포코드', '거래처', '표시한 사람 확인 항목', '실제 처리', '처리 메모(반려 사유)', '처리자', '기준 번호'], rows: rows.map(function(r) { var x = aijX(r); return [r.ts, x.reqTs || '', r.id, r.code || '-', r.branch, (x.flags || []).map(aijNewTxt).join(' · ') || '이상 없음', aijActLabel(r), r.note || '', r.admin || '', x.rule || '']; }) };
    T._order = ['day', 'flag', 'rej', 'all'];
    return T;
  }
  /* 배송시간문의 · 배송VOC — 처리 결과 기록 */
  function aijTablesLog(rows, grp) {
    var T = {}, dm = {}, dk = [];
    rows.forEach(function(r) {
      if (!dm[r.day]) { dm[r.day] = { k: r.day, n: 0, ap: 0, rj: 0 }; dk.push(r.day); }
      dm[r.day].n++;
      if (r.act === '승인') dm[r.day].ap++; else dm[r.day].rj++;
    });
    dk.sort().reverse();
    var tot = { k: '합계', n: 0, ap: 0, rj: 0 };
    dk.forEach(function(k) { tot.n += dm[k].n; tot.ap += dm[k].ap; tot.rj += dm[k].rj; });
    function line(o) { return [o.k, o.n, o.ap, o.rj]; }
    T.day = { title: '일자별', head: ['처리일', '건수', grp === 'dt' ? '회신승인' : '승인', '반려'], rows: dk.map(function(k) { return line(dm[k]); }).concat(dk.length ? [line(tot)] : []) };
    if (grp === 'voc') {
      var cnt = function(key, title, label) {
        var m = {}, o = [];
        rows.forEach(function(r) { var v = aijX(r)[key] || (r.act === '승인' ? '고르지 않음' : '반려 건'); if (!m[v]) { m[v] = 0; o.push(v); } m[v]++; });
        o.sort(function(a, b) { return m[b] - m[a]; });
        return { title: title, head: [label, '건수'], rows: o.map(function(v) { return [v, m[v]]; }) };
      };
      T.cause = cnt('vocCause', '원인별', '원인');
      T.fixa = cnt('vocAct', '조치별', '조치');
      T.all = { title: '전체 기록', head: ['처리 시각', '접수 시각', '요청 id', '점포코드', '거래처', '실제 처리', '원인', '조치', '처리 메모(반려 사유)', '처리자'], rows: rows.map(function(r) { var x = aijX(r); return [r.ts, x.reqTs || '', r.id, r.code || '-', r.branch, aijActLabel(r), x.vocCause || '', x.vocAct || '', r.note || '', r.admin || '']; }) };
      T._order = ['day', 'cause', 'fixa', 'all'];
    } else {
      T.all = { title: '전체 기록', head: ['처리 시각', '접수 시각', '요청 id', '점포코드', '거래처', '실제 처리', '답변 내용(반려 사유)', '처리자'], rows: rows.map(function(r) { var x = aijX(r); return [r.ts, x.reqTs || '', r.id, r.code || '-', r.branch, r.act === '승인' ? '회신승인' : r.act, r.note || '', r.admin || '']; }) };
      T._order = ['day', 'all'];
    }
    return T;
  }
  function aijTables(rows, grp) {
    grp = grp || 'deliv';
    if (grp === 'newc') return aijMarkSrc(aijTablesNew(rows), rows);
    if (grp === 'dt' || grp === 'voc') return aijTablesLog(rows, grp);
    return aijMarkSrc(aijTablesJudge(rows, grp), rows);
  }
  function aijTableHtml(t, wide, emptyMsg) {
    if (!t || !t.rows.length) return '<div style="color:#94a3b8;padding:12px 4px;font-size:13px">' + esc(emptyMsg || '해당 건이 없습니다.') + '</div>';
    var h = '<div class="wp-scroll" style="max-height:420px;overflow:auto;border-radius:8px"><table class="wp-tbl"><thead><tr>' + t.head.map(function(c) { return '<th style="text-align:center;white-space:nowrap">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
    t.rows.forEach(function(r) {
      var sum = r[0] === '합계';
      h += '<tr' + (sum ? ' style="background:#F8FAFC;font-weight:800"' : '') + '>' + r.map(function(c, i) {
        var long = wide && wide.indexOf(i) > -1;
        return '<td style="text-align:' + (long ? 'left' : 'center') + ';' + (long ? 'white-space:normal;word-break:keep-all;min-width:180px;max-width:360px' : 'white-space:nowrap') + ';padding:7px 10px;border-bottom:1px solid #EEF2F6">' + esc(c) + '</td>';
      }).join('') + '</tr>';
    });
    return h + '</tbody></table></div>';
  }
  function aijSec(title, desc, html) { return '<div style="margin-top:18px"><div style="font-weight:800;font-size:14.5px;color:#0F172A">' + esc(title) + '</div>' + (desc ? '<div style="font-size:12.5px;color:#64748b;margin:3px 0 7px;line-height:1.5;word-break:keep-all">' + esc(desc) + '</div>' : '<div style="height:7px"></div>') + html + '</div>'; }
  function aijPreviewLogs(from, to) {
    return listReq({ from: from, to: to }).then(function(items) {
      var done = items.filter(function(x) { return AIJ_REC[x.action] && (x.status === '완료' || x.status === '반려'); })
        .sort(function(a, b) { return String(a.ts || '').localeCompare(String(b.ts || '')); });
      return done.map(function(it) {
        var j = aijFull(it, { prior: done, priorNew: done, row: null, past: true });
        var act = it.status === '완료' ? '승인' : '반려', x = j.x || {};
        x.reqTs = String(it.ts || ''); x.preview = 1;
        if (it.action === AIJ_NEW && act !== '승인') { x.rejCat = aijNewRejCat(it.adminNote); x.flagHit = (AIJ_NEW_CAT_FLAG[x.rejCat] && (x.flags || []).indexOf(AIJ_NEW_CAT_FLAG[x.rejCat]) > -1) ? 1 : 0; }
        var ts = String(it.decidedTs || it.ts || '').replace('T', ' ').slice(0, 16);
        return { id: it.id, ts: ts, day: ts.slice(0, 10), action: it.action, branch: it.branchName || '', code: it.hot || '', ai: j.v, why: j.why, act: act,
          fixed: /수정반영/.test(String(it.adminNote || '')) ? 1 : 0, ok: 0, note: String(it.adminNote || ''), admin: it.admin || '', extra: JSON.stringify(x) };
      });
    });
  }
  /* ── 소급 대조 (26.12.22) ──
     AI 대조 · 학습일지에서 「처리된 건 포함」을 고르면, 기간 안에 처리된 건 중 실시간 대조 기록이 없는 건에
     지금 기준을 처리 시각 기준으로 적용해 같이 보여 준다. 저장하지 않고 열 때마다 계산한다(기준을 바꾸면 소급 결과도 같이 바뀐다).
     위펀오피스 값(일정 · 서비스 정보)이 있어야 하는 판단은 처리 뒤의 값이라 쓰지 않고, 그 때문에 승인으로 나온 건은
     「당시 값 없음」(ai='미확인')으로 따로 세어 일치율에서 뺀다. 배송시간문의 · 배송VOC는 판단이 없어 소급하지 않는다. */
  var AIJ_SRC = 'live';   /* 'live' = 실시간 기록만 · 'mix' = 처리된 건 포함(소급) */
  var AIJ_BACK_GRP = { deliv: 1, syn: 1, newc: 1 };
  function aijYmdAdd(ymd, n) { var d = new Date(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10) + n); return ymdOf(d); }
  /* 목록 조회는 한 번에 3,000건까지라 접수 월 단위로 나눠 받는다 */
  function aijBackList(from, to) {
    var parts = [], f = from;
    while (f <= to) {
      var me = ymdOf(new Date(+f.slice(0, 4), +f.slice(5, 7), 0));
      var t = me < to ? me : to;
      parts.push([f, t]);
      f = aijYmdAdd(t, 1);
    }
    return Promise.all(parts.map(function(pt) { return listReq({ from: pt[0], to: pt[1] }); })).then(function(rs) {
      var seen = {}, out = [];
      rs.forEach(function(items) { items.forEach(function(it) { if (it && !seen[it.id]) { seen[it.id] = 1; out.push(it); } }); });
      return out;
    });
  }
  /* 처리된 한 건에 지금 기준을 처리 시각 기준으로 적용한 대조 줄(실시간 기록과 같은 모양). 판단할 수 없으면 null. keepSt 면 판단 과정도 같이 돌려준다 */
  function aijBackOne(it, all, keepSt) {
    if (!it || (it.status !== '완료' && it.status !== '반려') || !AIJ_BACK_GRP[AIJ_REC[it.action]]) return null;
    var ts = String(it.decidedTs || '').replace('T', ' ').slice(0, 16);
    var day = ts.slice(0, 10);
    if (!day) return null;
    var j;
    try { j = aijFull(it, { prior: all, priorNew: all, row: null, past: true }); } catch (e) { j = null; }
    if (!j) return null;
    var act = it.status === '완료' ? '승인' : '반려', x = {};
    try { x = JSON.parse(JSON.stringify(j.x || {})); } catch (e2) {}
    var ai = j.v, why = j.why;
    var noOff = ai === '승인' && (j.ns || AIJ_SYN[it.action]);
    if (noOff) { x.pastNoOffice = 1; x.aiRaw = ai; ai = '미확인'; }
    x.reqTs = String(it.ts || ''); x.back = 1;
    if (it.action === AIJ_NEW && act !== '승인') { x.rejCat = aijNewRejCat(it.adminNote); x.flagHit = (AIJ_NEW_CAT_FLAG[x.rejCat] && (x.flags || []).indexOf(AIJ_NEW_CAT_FLAG[x.rejCat]) > -1) ? 1 : 0; }
    var hit = (ai === '승인' || ai === '반려') ? (((ai === '승인') === (act === '승인')) ? 1 : 0) : -1;
    var r = { id: it.id, ts: ts, day: day, action: it.action, branch: it.branchName || '', code: it.hot || '', ai: ai, why: why, act: act,
      fixed: /수정반영/.test(String(it.adminNote || '')) ? 1 : 0, ok: hit, note: String(it.adminNote || ''), admin: it.admin || '', extra: JSON.stringify(x) };
    if (keepSt) r._st = j.st;
    return r;
  }
  function aijBackLogs(from, to, skip) {
    /* 처리일이 기간 안인 건을 찾으려고 접수일은 62일 앞부터 받는다 */
    return aijBackList(aijYmdAdd(from, -62), to).then(function(items) {
      items = items.filter(function(x) { return x && AIJ_BACK_GRP[AIJ_REC[x.action]]; });
      var all = items.slice().sort(function(a, b) { return String(a.ts || '').localeCompare(String(b.ts || '')); });
      var out = [];
      all.forEach(function(it) {
        if (skip && skip[it.id]) return;
        var r = aijBackOne(it, all);
        if (!r || r.day < from || r.day > to) return;
        out.push(r);
      });
      return out;
    });
  }
  function aijLoadLogs(from, to) {
    if (AIJ_PV_ON) return aijPreviewLogs(from, to);
    var live = api({ e: 'aij_list', from: from, to: to }).then(function(j) { return (j && j.logs) || []; });
    if (AIJ_SRC !== 'mix') return live;
    return live.then(function(rows) {
      var skip = {};
      rows.forEach(function(r) { skip[r.id] = 1; });
      return aijBackLogs(from, to, skip).then(function(back) {
        return rows.concat(back).sort(function(a, b) { return String(a.ts || '').localeCompare(String(b.ts || '')) || String(a.id).localeCompare(String(b.id)); });
      });
    });
  }
  function aijIsBack(r) { return !!aijX(r).back; }
  function aijSrcSelHtml(id) {
    return '<select id="' + id + '" class="wp-inp" style="min-height:37px;padding:7px 9px;max-width:210px"><option value="live"' + (AIJ_SRC === 'live' ? ' selected' : '') + '>실시간 기록만</option><option value="mix"' + (AIJ_SRC === 'mix' ? ' selected' : '') + '>처리된 건 포함 (소급)</option></select>';
  }
  function aijSrcNoteHtml() {
    if (AIJ_SRC !== 'mix' || AIJ_PV_ON) return '';
    return '<div style="margin:8px 0 2px;padding:9px 12px;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:7px;font-size:12.5px;color:#14532D;line-height:1.6;word-break:keep-all"><b>처리된 건 포함 (소급)</b> — 실시간 대조 기록이 없는 처리 건에 지금 기준(' + esc(AIJ_RULE_VER) + '번)을 처리 시각 기준으로 적용한 결과를 더했습니다. 저장하지 않고 열 때마다 계산합니다. 위펀오피스 값이 필요한 판단은 처리 뒤의 값이라 쓰지 않고 「당시 값 없음」으로 따로 세며 일치율에서 뺍니다. 배송시간문의 · 배송VOC는 소급하지 않습니다.</div>';
  }
  /* 전체 기록 표에 「구분」(실시간 · 소급) 칸을 맨 끝에 붙인다 — 앞 칸 번호(넓은 칸 지정)는 그대로 */
  function aijMarkSrc(T, rows) {
    if (!rows.some(aijIsBack)) return T;
    var m = {};
    rows.forEach(function(r) { m[r.id] = aijIsBack(r) ? '소급' : '실시간'; });
    Object.keys(T).forEach(function(k) {
      var t = T[k];
      if (!t || !t.head || !t.rows) return;
      var ix = t.head.indexOf('요청 id');
      if (ix < 0) return;
      t.head = t.head.concat(['구분']);
      t.rows = t.rows.map(function(r) { return r.concat([m[r[ix]] || '']); });
    });
    return T;
  }
  function aijPvBarHtml() {
    if (!AIJ_PREVIEW) return '';
    return '<div style="margin:8px 0 2px;padding:9px 12px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:7px;font-size:12.5px;color:#1E3A8A;line-height:1.6;word-break:keep-all"><label style="cursor:pointer;font-weight:700"><input type="checkbox" id="__wpAjPv"' + (AIJ_PV_ON ? ' checked' : '') + ' style="vertical-align:-2px;margin-right:5px">과거 처리 이력으로 미리 보기</label>' +
      '<br>켜면 기간 안에 접수된 처리 건에 지금 기준을 적용한 결과를 보여 줍니다. 실제 대조 기록이 아니고 기록도 남기지 않습니다. 시너지 변경 5종은 요청 내용과 거래처명만으로 판단한 값입니다(위펀오피스 조회 없음).</div>';
  }
  function aijCurRows() {
    return aijGrpRows(AIJ_ROWS, AIJ_GRP).filter(function(r) { return AIJ_ACT === '전체' || r.action === AIJ_ACT; });
  }
  function aijPaint() {
    var body = document.getElementById('__wpAjBody');
    if (!body) return;
    var T = aijTables(aijCurRows(), AIJ_GRP), none = '이 기간에 기록된 처리 건이 없습니다.';
    if (AIJ_GRP === 'newc') {
      body.innerHTML =
        aijSec('일자별 처리', '신규코드발급은 승인이 곧 코스 배정이라 승인·반려를 판단하지 않고, 확인이 필요한 항목만 표시합니다. 담당자가 반려했을 때 반려 사유가 표시한 항목과 같은지 기록합니다.', aijTableHtml(T.day, null, none)) +
        aijSec('사람 확인 항목별 실제 처리', '항목이 표시된 건이 실제로 승인됐는지 반려됐는지 보여 줍니다. 한 건에 항목이 여러 개면 항목마다 셉니다.', aijTableHtml(T.flag, [0])) +
        aijSec('반려 건', '', aijTableHtml(T.rej, [3, 4, 5], '반려 건이 없습니다.'));
    } else if (AIJ_GRP === 'dt') {
      body.innerHTML =
        aijSec('일자별 처리', '배송시간문의는 [회신승인]을 누르면 배송일정 조회 결과가 그대로 답변으로 나갑니다. 회신승인 · 반려와 답변 내용을 기록합니다.', aijTableHtml(T.day, null, none)) +
        aijSec('처리 기록', '', aijTableHtml({ title: '', head: T.all.head.slice(0, 1).concat(T.all.head.slice(2)), rows: T.all.rows.map(function(r) { return [String(r[0]).slice(5)].concat(r.slice(2)); }) }, [3, 5], none));
    } else if (AIJ_GRP === 'voc') {
      body.innerHTML =
        aijSec('일자별 처리', '배송VOC는 판단하지 않고 처리 결과와 승인 창에서 고른 원인 · 조치를 기록합니다.', aijTableHtml(T.day, null, none)) +
        aijSec('원인별', '', aijTableHtml(T.cause, null, none)) +
        aijSec('조치별', '', aijTableHtml(T.fixa, null, none)) +
        aijSec('처리 기록', '', aijTableHtml({ title: '', head: T.all.head.slice(0, 1).concat(T.all.head.slice(2)), rows: T.all.rows.map(function(r) { return [String(r[0]).slice(5)].concat(r.slice(2)); }) }, [3, 7], none));
    } else {
      body.innerHTML =
        aijSec('일자별 일치율', '일치율 = 일치 건수 ÷ AI가 승인 또는 반려로 판단한 건수입니다. 「사람 확인」 건은 일치율에서 빼고 건수만 보여 줍니다. 수정승인은 승인으로 셉니다.', aijTableHtml(T.day, null, none)) +
        aijSec('작업별 일치율', '', aijTableHtml(T.act)) +
        aijSec('판단 이유별 실제 처리', '판단 이유마다 실제로 승인됐는지 반려됐는지 보여 줍니다. 판단 기준을 고칠 때 봅니다.', aijTableHtml(T.why, [2])) +
        (AIJ_GRP === 'deliv' ? aijSec('배송메모 기준별 비교', '같은 메모 건에 네 가지 기준을 모두 적용한 결과입니다. AI 판단 칸에는 D 기준을 표시합니다.', aijTableHtml(T.memo, null, '배송메모 처리 건이 없습니다.')) : '') +
        aijSec('불일치 건', 'AI 판단과 실제 처리가 다른 건입니다.', aijTableHtml(T.bad, [4, 6, 8, 9, 11], '불일치 건이 없습니다.')) +
        aijSec('수정승인 건', '담당자가 내용을 고쳐서 승인한 건입니다. 무엇을 고쳤는지 봅니다.', aijTableHtml(T.fix, [4, 6, 7, 8, 9], '수정승인 건이 없습니다.')) +
        aijSec('바로 반영 건', '물류팀이 요청 없이 직접 반영한 건입니다. 처리 순간의 AI 판단을 기록합니다. 사람이 이미 하기로 정한 건이라 위 일치율에는 넣지 않습니다. 아래 표는 AI가 승인으로 보지 않은 건이며, 판단 기준을 점검할 때 봅니다.', aijTableHtml(T.dsum, null, '바로 반영 건이 없습니다.') + (T.direct.rows.length ? '<div style="margin-top:8px">' + aijTableHtml(T.direct, [4, 6, 7]) + '</div>' : ''));
    }
  }
  function aijExcel() {
    var rows = aijCurRows();
    if (!rows.length) { toast('내려받을 기록이 없습니다', '#c0392b'); return; }
    ensureXLSX().then(function() {
      var T = aijTables(rows, AIJ_GRP), wb = XLSX.utils.book_new();
      T._order.forEach(function(k) {
        if (!T[k]) return;
        var ws = XLSX.utils.aoa_to_sheet([T[k].head].concat(T[k].rows));
        ws['!cols'] = T[k].head.map(function(h) { return { wch: /이유|메모|수정 전|수정 후|거래처|기준$|항목|사유|내용/.test(h) ? 36 : 16 }; });
        XLSX.utils.book_append_sheet(wb, ws, T[k].title);
      });
      XLSX.writeFile(wb, 'AI대조_' + AIJ_GRP_NAME[AIJ_GRP].replace(/\s+/g, '') + '_' + AIJ_DR.from + '_' + AIJ_DR.to + '.xlsx');
    }).catch(function(e) { alert('엑셀 만들기 실패: ' + ((e && e.message) || e)); });
  }
  function aijGrpSelHtml(id, keys, cur) {
    return '<select id="' + id + '" class="wp-inp" style="min-height:37px;padding:7px 9px;max-width:190px">' + keys.map(function(g) { return '<option value="' + g + '"' + (g === cur ? ' selected' : '') + '>' + esc(AIJ_GRP_NAME[g]) + '</option>'; }).join('') + '</select>';
  }
  function aijActSelHtml() {
    var acts = AIJ_GRP_ACTS[AIJ_GRP];
    if (acts.length < 2) return '';
    return '<select id="__wpAjA" class="wp-inp" style="min-height:37px;padding:7px 9px;max-width:190px"><option value="전체">전체 작업</option>' + acts.map(function(a) { return '<option value="' + esc(a) + '"' + (a === AIJ_ACT ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select>';
  }
  function aijNavHtml(cur) {
    function b(id, label, key) { return key === cur ? '<b style="font-size:15.5px;margin:0 8px;color:#0F172A">' + label + '</b>' : '<button class="wp-btn gh" id="' + id + '" style="padding:7px 13px">' + label + '</button>'; }
    return '<button class="wp-btn gh" id="__wpAjBack" style="padding:7px 13px">← 요청검토</button>' + b('__wpNavLogic', '현재 로직', 'logic') + b('__wpNavCmp', 'AI 대조', 'cmp') + b('__wpNavLog', 'AI 학습일지', 'log');
  }
  function aijNavBind() {
    var x = document.getElementById('__wpAjBack'); if (x) x.onclick = function() { viewReview(); };
    x = document.getElementById('__wpNavLogic'); if (x) x.onclick = viewAijLogic;
    x = document.getElementById('__wpNavCmp'); if (x) x.onclick = viewAij;
    x = document.getElementById('__wpNavLog'); if (x) x.onclick = viewAijLog;
  }
  function viewAij() {
    if (!AIJ_DR.from) { AIJ_DR.from = aijAgo(AIJ_PREVIEW ? 29 : 6); AIJ_DR.to = todayStr(); }
    if (AIJ_GRP_ACTS[AIJ_GRP].indexOf(AIJ_ACT) < 0) AIJ_ACT = '전체';
    VIEW.innerHTML = '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">' + aijNavHtml('cmp') +
      aijGrpSelHtml('__wpAjG', AIJ_GRP_KEYS, AIJ_GRP) +
      '<input type="date" id="__wpAjF" class="wp-inp"><span style="color:#94a3b8">~</span><input type="date" id="__wpAjT" class="wp-inp">' +
      '<span id="__wpAjAWrap">' + aijActSelHtml() + '</span>' + (AIJ_PREVIEW ? '' : aijSrcSelHtml('__wpAjS')) +
      '<button class="wp-btn pri" id="__wpAjGo" style="padding:7px 13px">조회</button>' +
      '<button class="wp-btn gh" id="__wpAjX" style="padding:7px 13px">엑셀</button></div>' +
      '<div style="font-size:12.5px;color:#64748b;line-height:1.6;word-break:keep-all">담당자가 승인·수정승인·반려를 누른 순간, AI 판단 칸에 보이던 내용과 실제 처리를 대조한 기록입니다. 처리일 기준으로 조회합니다.</div>' +
      aijPvBarHtml() + '<div id="__wpAjSN">' + aijSrcNoteHtml() + '</div>' +
      '<div id="__wpAjBody"><div style="color:#94a3b8;padding:14px">불러오는 중…</div></div>';
    document.getElementById('__wpAjF').value = AIJ_DR.from;
    document.getElementById('__wpAjT').value = AIJ_DR.to;
    function bindAct() { var a = document.getElementById('__wpAjA'); if (a) a.onchange = function() { AIJ_ACT = this.value; aijPaint(); }; }
    function load() {
      AIJ_DR.from = document.getElementById('__wpAjF').value;
      AIJ_DR.to = document.getElementById('__wpAjT').value;
      var body = document.getElementById('__wpAjBody');
      body.innerHTML = '<div style="color:#94a3b8;padding:14px">불러오는 중…' + (AIJ_SRC === 'mix' ? ' (처리된 건에 지금 기준을 적용하는 중)' : '') + '</div>';
      aijLoadLogs(AIJ_DR.from, AIJ_DR.to).then(function(rows) {
        AIJ_ROWS = rows;
        aijPaint();
      }).catch(function(e) {
        var b2 = document.getElementById('__wpAjBody');
        if (b2) b2.innerHTML = '<div style="color:#b00;padding:12px">대조 기록을 불러오지 못했습니다: ' + esc((e && e.message) || e) + '</div>';
      });
    }
    aijNavBind();
    document.getElementById('__wpAjGo').onclick = load;
    document.getElementById('__wpAjX').onclick = aijExcel;
    document.getElementById('__wpAjG').onchange = function() { AIJ_GRP = this.value; AIJ_ACT = '전체'; document.getElementById('__wpAjAWrap').innerHTML = aijActSelHtml(); bindAct(); aijPaint(); };
    var pv = document.getElementById('__wpAjPv');
    if (pv) pv.onchange = function() { AIJ_PV_ON = this.checked; load(); };
    var sr = document.getElementById('__wpAjS');
    if (sr) sr.onchange = function() { AIJ_SRC = this.value; var sn = document.getElementById('__wpAjSN'); if (sn) sn.innerHTML = aijSrcNoteHtml(); load(); };
    bindAct();
    load();
  }

  /* ── 「AI 학습일지」 ──
     기준을 고칠 때마다 AIJ_JOURNAL 에 한 줄을 추가하고 AIJ_RULE_VER 를 올린다(기록에 기준 번호가 같이 남는다).
     보완 후보는 대조 기록에서 자동으로 뽑는다. 기준을 자동으로 바꾸지는 않는다 — 후보를 보고 확정한 것만 기준에 반영한다. */
  var AIJ_JOURNAL = [
    { ver: '1', day: '2026-12-10', act: '배송요청 5종', what: '최초 기준입니다. 배송일정은 날짜 없음 · 발주 마감(2영업일 전 14시) · 휴무일 · 중복 · 기존 배송일 없음을 반려로, 삭제 4일 이상을 사람 확인으로 봅니다. 배송주기변경은 요일 수가 다르면 반려, 기존과 같으면 사람 확인입니다. 배송메모는 새 시각이 들어가면 사람 확인입니다. 조식 건은 모두 사람 확인입니다.', basis: '10/15 이후 처리 이력 796건', before: '-', after: '배송일정 317건 중 296건 일치(93.4%) · 배송주기변경 206건 중 204건 일치(99.0%) · 배송메모 165건 중 160건 일치(97.0%)' },
    { ver: '2', day: '2026-12-10', act: '배송메모', what: '새로 들어간 문장만 판단합니다. 시간 제한 안내(몇 시 이전 금지 · 몇 시 이후 불가 · 점심시간 미진행 · 근무시간 안내)는 승인입니다. 시간 지정 배송 요청으로 보이는 문장, 구분이 안 되는 시간 표현, 1회성 요청의 시간 지정은 사람 확인입니다.', basis: '물류팀 기준(근무시간 안의 시간 제한 안내는 가능, 시간 지정 배송은 불가) · 10/15 이후 배송메모 239건', before: 'AI 승인 165건 중 160건 일치(97.0%) · 승인으로 판단된 실제 반려 5건', after: 'AI 승인 150건 중 147건 일치(98.0%) · 승인으로 판단된 실제 반려 3건 · 사람 확인 89건' },
    { ver: '3', day: '2026-12-10', act: '배송메모', what: '「몇 시 이후 · 몇 시부터 방문/배송 요청」처럼 하한만 있는 문장은 「그 전 방문 금지」와 같은 뜻이라 시간 제한 안내로 보고 승인합니다. 범위(~ · 사이), 상한(이전 · 까지), 오전 · 오후 지정, 시간 고정 요청은 계속 사람 확인입니다.', basis: '10/15 이후 배송메모 중 시간 표현이 새로 들어간 77건의 문구 확인 · 하한만 있는 유형 22건은 모두 실제 승인', before: 'AI 승인 150건 중 147건 일치(98.0%) · 사람 확인 89건', after: 'AI 승인 173건 중 170건 일치(98.3%) · 승인으로 판단된 실제 반려 3건 · 사람 확인 66건' },
    { ver: '4', day: '2026-12-10', act: '시너지 변경 5종 · 신규코드발급 · 배송시간문의 · 배송VOC', what: '시너지 변경 5종에 판단 순서 4단계를 넣었습니다. 스낵 · 조식 서비스가 없거나 미사용인 거래처는 반려, 담당자변경의 방문 고객사는 반려, 위펀오피스의 지금 값이 요청값과 같으면 사람 확인, 나머지는 승인입니다. 신규코드발급은 승인 · 반려 대신 확인 필요 항목 5가지를 표시합니다. 배송시간문의와 배송VOC는 처리 결과를 기록합니다.', basis: '처리 이력: 시너지 변경 5종 967건(완료 931 · 반려 28 · 취소 8) · 신규코드발급 921건(완료 798 · 반려 71 · 취소 52) · 배송시간문의 40건 · 배송VOC 23건', before: '-', after: '시너지 변경 5종 반려 28건에 적용: AI 반려 12건(물류 관리 대상 아님 5건 · 방문 고객사 담당자변경 7건) · 사람 확인 4건 · AI 승인 12건. 신규코드발급: 1회 예산 기준 미달 100건 중 85건 승인 · 월예산 없음 59건 중 47건 승인' },
    { ver: '5', day: '2026-12-11', act: '배송요청 5종 (조식 건)', what: '조식 건을 모두 사람 확인으로 두던 것을 없앴습니다. 조식 건도 다른 건과 같은 기준으로 승인 · 반려 · 사람 확인을 판단하고, 사유 끝에 「조식팀 전달」을 붙입니다. 조식 일정은 위펀오피스에 반영하지 않으므로 「기존 배송일이 위펀오피스 일정에 있는지」는 조식 건에서 보지 않습니다.', basis: '물류팀 기준(물류는 승인 여부까지 판단하고, 승인하면 조식팀으로 전달) · 10/15~12/11 조식 건 33건(승인 29 · 반려 4)', before: '조식 건 33건 모두 사람 확인', after: 'AI 승인 28건 중 24건 일치 · 나머지 4건은 요청자가 반려를 요청한 건 · 사람 확인 5건(메모 시간 표현 3 · 삭제 4일 이상 1 · 기존과 주기 같음 1)' },
    { ver: '6', day: '2026-12-15', act: '배송일정 생성 · 변경 · 삭제', what: '접수는 발주 마감 전이어도, 처리하는 시점에 발주 마감(가장 이른 날의 2영업일 전 14:00)이 지났으면 반려로 판단합니다. 화면을 그린 뒤 14:00이 지난 경우도 처리하는 순간에 한 번 더 봅니다. 14:00 정각부터 마감으로 봅니다. 발주 마감 반려의 사유는 「발주마감으로 인한 반려, 물류팀 문의 요망」으로 통일했습니다.', basis: '물류팀 기준(발주는 14시 이전, 14시 이후는 반려) · 12/10~12/14 대조 기록의 불일치 3건(접수 12/11 13:55~13:58, 처리 18:06~18:08, 모두 실제 반려) · 10/15~12/14 배송일정 처리 이력 400건', before: 'AI 승인 374건 중 350건 일치(93.6%) · 승인으로 판단된 실제 반려 24건', after: 'AI 승인 361건 중 348건 일치(96.4%) · 승인으로 판단된 실제 반려 13건 · 처리 시점 마감으로 반려 판단 13건 중 실제 반려 11건, 실제 승인 2건(14:07 · 14:52 처리, 승인 차단 15시 전)' },
    { ver: '7', day: '2026-12-15', act: '배송일정 생성 · 변경 · 삭제', what: '반려는 승인 차단과 같은 15:00(가장 이른 날의 2영업일 전)부터로 바꿨습니다. 14:00 ~ 15:00 사이 처리 건은 승인으로 보고, 새로 생기는 배송일이 14시 발주 뒤에 만들어지면 사유에 「14시 이후 생성 · 승인 후 큐레이션팀 전달」을 적습니다. 같은 경우 요청자에게 접수 팝업과 승인 슬랙 회신으로 큐레이션팀 전달을 안내합니다.', basis: '물류팀 기준(15시까지 승인, 14시 이후 생성 건은 큐레이션팀 전달) · 10/15~12/15 배송일정 처리 이력 403건: 14~15시 처리 3건 모두 실제 승인, 15시 이후 처리 13건 모두 실제 반려', before: '14:00부터 반려 (기준 6번)', after: '15:00부터 반려 · 14~15시 처리 3건이 승인으로 일치' },
    { ver: '8', day: '2026-12-22', act: '배송일정삭제 · 코스변경', what: '배송일정삭제는 「삭제할 날짜 4일 이상이면 사람 확인」을 없애고, 삭제 사유에 「~부터 · 이후 · 전체 삭제」 문구가 있으면 사람 확인(주기변경 · 계획일정없음 안내 대상)으로 바꿨습니다. 코스변경은 변경코스가 코스명(주간N · 야간N · 야간스낵본사 · 스낵택배)이 아니면 사람 확인으로, 「택배」류는 스낵택배로 고쳐 승인으로 표시합니다.', basis: '7/23~12/22 처리 이력 · 삭제 4일 이상 24건은 모두 승인 · 전체 삭제 문구가 있는 45건 중 반려 18건(문구 없는 229건 중 반려 6건) · 변경코스가 코스명이 아닌 27건 중 그대로 반영할 수 있었던 건 없음(택배류 13건은 모두 승인 · 4건은 스낵택배로 수정, 그 밖 13건은 수정승인 7 · 승인 4 · 반려 2)', before: '삭제 4일 이상이면 사람 확인 · 변경코스 값은 보지 않음', after: '전체 삭제 문구가 있으면 사람 확인 · 변경코스가 코스명이 아니면 사람 확인, 택배류는 스낵택배로 고쳐 승인' },
    { ver: '9', day: '2026-12-22', act: '코스변경', what: '택배(스낵택배)로 바꾸는 코스변경인데 택배 수령인 연락처가 없으면 사람 확인(요청자에게 확인 필요)으로 표시합니다. 코스변경 요청 화면에 「택배 수령인 연락처」 칸을 넣었고, 변경 코스가 스낵택배(택배)이면 필수입니다. 받은 연락처는 코드전달 엑셀의 택배수령인 칸에 들어갑니다.', basis: '물류팀 기준(스낵택배 전환 시 택배 수령인 연락처 필요) · 7/23~12/22 택배로 바꾸는 코스변경 33건 모두 요청에 연락처가 없었음(요청 화면에 칸이 없었음)', before: '택배로 바꾸는 코스변경에 연락처를 받지 않음', after: '연락처 칸 필수 · 없으면 사람 확인' },
    { ver: '10', day: '2026-12-25', act: '담당자변경 · 시너지 변경 5종 · 배송일정 생성 · 변경 · 삭제 · 조식 건', what: '과거에 처리된 요청 전체에 지금 기준을 넣어 실제 처리와 대조한 결과로, 사람 처리와 달랐던 기준 5개를 고쳤습니다. ① 담당자변경 방문 고객사: 반려 → 택배 고객사와 같이 승인 판단 ② (커피) 거래처: 반려 → 사람 확인 ③ 배송일정 중복(같은 거래처 · 같은 작업 · 같은 날짜의 앞 요청): 반려 → 사람 확인 ④ 생성 · 변경하려는 날짜가 휴무일: 반려 → 사람 확인 ⑤ 조식 건인데 반려 판단이 나오는 경우: 반려 → 사람 확인. 발주 마감 반려는 그대로 둡니다.', basis: '7/23~12/24 처리 4,468건 소급 대조(승인 · 반려 판단 1,630건 중 불일치 118건). 담당자변경 방문 고객사 20건 중 승인 18건(11~12월 8건 모두 승인) · 커피 거래처 9건 중 승인 6건 · 배송일정 중복 16건 중 승인 9건 · 휴무일 8건 중 승인 6건 · 조식 건 반려 판단 5건 중 승인 4건. 발주 마감이 지난 배송일정생성은 10월 이후 13건 모두 반려되어 지금 기준과 같음', before: '담당자변경 방문 고객사 · 커피 거래처 · 중복 · 휴무일 · 조식 건 반려 판단을 모두 반려로 표시', after: '담당자변경 방문 고객사는 승인 판단, 나머지 4개는 사람 확인으로 표시. 더 쌓여 한쪽으로 쏠리면 승인 · 반려로 정합니다' },
    { ver: '11', day: '2026-12-29', act: '배송취소', what: '배송취소 요청에도 AI 판단을 표시하고 대조 기록을 남깁니다. 취소할 날짜가 있으면 승인으로 판단하고, 사유에 발주 전(일정 삭제)인지 발주 후(일정 유지)인지를 적습니다. 조식 건과 같은 날짜의 앞 요청이 있는 건은 사람 확인입니다.', basis: '11/29~12/29 배송취소 처리 31건: 완료 29건(일정 삭제 13건 · 발주 후 일정 유지 16건) · 반려 2건(이미 발주가 들어가 취소 불가 1건 · 고객사 협의 후 다른 날 배송 1건). 반려는 2건뿐이라 기준으로 만들지 않음', before: '배송취소는 AI 판단 대상이 아니어서 「판단 없음」으로 표시', after: '날짜가 있으면 승인 · 조식 건과 중복은 사람 확인. 반려 사례가 쌓이면 반려 기준을 따로 제안' },
  ];
  var AIJ_CAND_MIN = 5;   /* 보완 후보로 올리는 최소 건수 */
  var AIJ_LOG_DR = { from: '', to: '' }, AIJ_LOG_ROWS = [];
  /* ── 사람 사유 분석 (26.12.22) ──
     반려 사유(처리 메모)와 수정승인에서 고친 칸을 묶어 새 기준 후보 · 기존 기준 변경 후보를 뽑는다.
     묶음은 단어 기준이라 단어로 안 잡히는 사유는 「기타」로 모이고 원문을 그대로 보여 준다. 기준은 자동으로 바뀌지 않는다.
     [이름, 단어, 기준이 될 수 있는 사유인지] — 위에서부터 처음 맞는 묶음 하나로 센다 */
  var AIJ_RJ_CAT = [
    ['발주 마감', /마감|D-?2|시한/, 1],
    ['중복 요청', /중복|앞전/, 1],
    ['이미 반영 · 바뀌는 것 없음', /(^|[^주])기반영|이미|기처리|(^|[^주])기 ?변경|반영된|반영완료|변경완료|처리완료|생성된|생성확인|직접반영|동일|변동사항|변경 ?없/, 1],
    ['휴무일', /공휴일|휴무|휴일/, 1],
    ['물류 관리 대상 아님', /커피|선물|미사용|이용하지|관리하고 ?있지/, 1],
    ['시간 지정 불가', /시간 ?지정|시간 ?고정|고정 ?방문|특정 ?시간/, 1],
    ['옛 패널 버전 (새 버전으로 재요청 안내)', /버전/, 0],
    ['요청 방식 다름 (다른 작업으로 재요청)', /계획일정없음|배송주기 ?변경으로|배송주기변경에|배송일정 ?변경으로|수기피킹|위펀오피스에서|방문 ?고객사|큐레이션으로|주기를 먼저/, 1],
    ['배송 불가 (권역 · 포화 · 진열 공간)', /포화|권역|진열공간|불가능/, 1],
    ['날짜 · 요일 확인', /요일|배송일 지정|없는 배송일|반영일 설정|되어있습니다|날짜/, 1],
    ['다른 경로로 처리 (통화 · 전달 · 답변)', /통화|전달 ?완료|답변완료|내용 확인|협의|슬랙|매니저로 변경|코스로 변경/, 0],
    ['오류 · 시험 · 요청 철회', /오류|테스트|반려요청|^[\s\-1]*$/, 0],
    ['내용 확인 요청 (문의)', /\?|확인 ?요청|확인 ?부탁|재확인|사유/, 1]
  ];
  var AIJ_RJ_ETC = '기타';
  function aijRjCat(note) {
    var t = String(note || '').trim();
    for (var i = 0; i < AIJ_RJ_CAT.length; i++) if (AIJ_RJ_CAT[i][1].test(t)) return AIJ_RJ_CAT[i];
    return [AIJ_RJ_ETC, null, 0];
  }
  /* 요청 내용 'k: v · k: v' → {k: v} (주소 안의 가운뎃점은 ' · ' 가 아니라 그대로 남는다) */
  function aijFieldMap(detail) {
    var o = {};
    String(detail || '').split(' · ').forEach(function(p) { var x = p.indexOf(': '); if (x > 0) o[p.slice(0, x).trim()] = p.slice(x + 2).trim(); });
    return o;
  }
  function aijShort(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; }
  function aijWhyTables(rows, order, T) {
    order = order || [];
    function ordA(a, b) { return order.indexOf(a) - order.indexOf(b); }
    /* 반려 사유 묶음 */
    var gm = {}, go = [], etc = [];
    rows.forEach(function(r) {
      if (r.act === '승인') return;
      var c = aijRjCat(r.note), k = r.action + '|' + c[0];
      if (!gm[k]) { gm[k] = { a: r.action, c: c[0], rule: c[2], n: 0, aiRj: 0, aiAp: 0, aiEtc: 0, ex: [] }; go.push(k); }
      var o = gm[k];
      o.n++;
      if (r.ai === '반려') o.aiRj++; else if (r.ai === '승인') o.aiAp++; else o.aiEtc++;
      var e = aijShort(r.note || '(사유 없음)', 40);
      if (o.ex.length < 2 && o.ex.indexOf(e) < 0) o.ex.push(e);
      if (c[0] === AIJ_RJ_ETC) etc.push(r);
    });
    var gs = go.map(function(k) { return gm[k]; });
    gs.sort(function(x, y) { return ordA(x.a, y.a) || (y.n - x.n); });
    T.rjc = { title: '반려 사유 묶음', head: ['작업', '반려 사유 묶음', '건수', 'AI도 반려', 'AI는 승인', 'AI는 사람 확인 · 당시 값 없음', '사유 예시'], rows: gs.map(function(o) { return [o.a, o.c, o.n, o.aiRj, o.aiAp, o.aiEtc, o.ex.join(' / ')]; }) };
    /* 새 기준 후보 — 사람은 같은 사유로 반려했는데 AI는 반려로 못 본 건 */
    var nr = gs.filter(function(o) { return o.rule && (o.n - o.aiRj) > 0; }).map(function(o) {
      var miss = o.n - o.aiRj;
      return { kind: miss >= AIJ_CAND_MIN ? '새 기준 후보' : '기록 쌓는 중', o: o, miss: miss };
    });
    nr.sort(function(x, y) { return (x.kind === y.kind ? 0 : (x.kind === '새 기준 후보' ? -1 : 1)) || (y.miss - x.miss); });
    T.newr = { title: '새 기준 후보', head: ['구분', '작업', '반려 사유 묶음', 'AI가 반려로 못 본 건수', '그중 AI 승인', '그중 AI 사람 확인 · 당시 값 없음', '사유 예시'], rows: nr.map(function(q) { return [q.kind, q.o.a, q.o.c, q.miss, q.o.aiAp, q.o.aiEtc, q.o.ex.join(' / ')]; }) };
    /* 수정승인에서 고친 칸 — 같은 칸을 반복해서 고치면 기존 기준 변경 후보 */
    var fm = {}, fo = [];
    function addF(a, key, ex) {
      var k = a + '|' + key;
      if (!fm[k]) { fm[k] = { a: a, key: key, n: 0, ex: [] }; fo.push(k); }
      fm[k].n++;
      if (ex && fm[k].ex.length < 2) fm[k].ex.push(ex);
    }
    rows.forEach(function(r) {
      if (!+r.fixed) return;
      var x = aijX(r);
      if (!x.before && !x.after) { addF(r.action, '고친 칸 기록 없음 (실시간 기록 전 처리)', ''); return; }
      var b = aijFieldMap(x.before), a = aijFieldMap(x.after), keys = [], seen = {};
      Object.keys(b).concat(Object.keys(a)).forEach(function(k) { if (seen[k]) return; seen[k] = 1; if ((b[k] || '') !== (a[k] || '')) keys.push(k); });
      if (!keys.length) { addF(r.action, '바뀐 칸 없음', ''); return; }
      keys.forEach(function(k) { addF(r.action, k, aijShort(b[k] || '(없음)', 24) + ' → ' + aijShort(a[k] || '(없음)', 24)); });
    });
    var fs = fo.map(function(k) { var o = fm[k]; o.kind = /기록 없음|바뀐 칸 없음/.test(o.key) ? '-' : (o.n >= AIJ_CAND_MIN ? '기존 기준 변경 후보' : '기록 쌓는 중'); return o; });
    fs.sort(function(x, y) { return ordA(x.a, y.a) || (y.n - x.n); });
    T.fixc = { title: '수정승인에서 고친 칸', head: ['구분', '작업', '고친 칸', '건수', '예시 (수정 전 → 수정 후)'], rows: fs.map(function(o) { return [o.kind, o.a, o.key, o.n, o.ex.join(' / ')]; }) };
    /* 기타 — 단어로 안 묶인 반려 사유 원문 */
    /* AI 판단과 다르게 처리한 건의 사유 — 담당자가 처리할 때 적은 것(승인 · 수정승인)과 AI 승인 건의 반려 사유 */
    var dwr = rows.filter(function(r) { return aijJudged(r) && (!aijIsHit(r) || +r.fixed) && aijDiffWhy(r); });
    T.dwhy = { title: '다르게 처리한 사유', head: ['처리 시각', '요청 id', '작업', '거래처', 'AI 판단', '판단 이유', '실제 처리', '다르게 처리한 사유'], rows: dwr.map(function(r) { return [String(r.ts).slice(5), r.id, r.action, r.branch, aijAiLabel(r.ai), r.why, aijActLabel(r), aijDiffWhy(r)]; }) };
    T.rjetc = { title: '기타 반려 사유 원문', head: ['처리 시각', '요청 id', '작업', '거래처', '반려 사유', 'AI 판단'], rows: etc.map(function(r) { return [String(r.ts).slice(5), r.id, r.action, r.branch, r.note || '(사유 없음)', aijAiLabel(r.ai)]; }) };
    return T;
  }
  function aijLogTables(rows, grp) {
    var T = {}, order = AIJ_GRP_ACTS[grp];
    /* 「바로 반영」 건은 늘 승인으로 끝나므로 보완 후보 · 일치율 계산에서 빼고, AI가 승인으로 보지 않은 묶음만 따로 올린다 */
    var dr = rows.filter(aijIsDirect);
    rows = rows.filter(function(r) { return !aijIsDirect(r); });
    var dgm = {}, dgo = [];
    dr.forEach(function(r) {
      if (r.ai === '승인') return;
      var k = r.action + '|' + r.ai + '|' + aijWhyKey(r.why);
      if (!dgm[k]) { dgm[k] = { a: r.action, ai: r.ai, why: aijWhyKey(r.why), n: 0, ex: [] }; dgo.push(k); }
      dgm[k].n++; if (dgm[k].ex.length < 3) dgm[k].ex.push(r.branch);
    });
    dgo.sort(function(x, y) { return dgm[y].n - dgm[x].n; });
    T.dirc = { title: '바로 반영 · AI 승인 아님', head: ['작업', 'AI 판단', '판단 이유', '건수', '거래처 예시'], rows: dgo.map(function(k) { var o = dgm[k]; return [o.a, aijAiLabel(o.ai), o.why, o.n, o.ex.join(', ')]; }) };
    T.dircN = dr.length;
    T.jr = { title: '기준 변경 이력', head: ['기준 번호', '반영일', '대상', '바꾼 내용', '근거', '바꾸기 전', '바꾼 뒤'], rows: AIJ_JOURNAL.slice().reverse().map(function(j) { return [j.ver, j.day, j.act, j.what, j.basis, j.before, j.after]; }) };
    var v = aijAgg(rows, function(r) { return String(aijX(r).rule || '-'); });
    v.rows.sort(function(a, b) { return String(b.k).localeCompare(String(a.k), undefined, { numeric: true }); });
    var NAv = rows.some(function(r) { return r.ai === '미확인'; });
    T.ver = { title: '기준 번호별 일치율', head: ['기준 번호', '대상 건수', 'AI 승인·반려 판단 건수', '일치 건수', '일치율', '사람 확인 건수', '수정승인 건수'].concat(NAv ? ['당시 값 없음 건수'] : []), rows: v.rows.map(function(o) { return [o.k, o.n, o.judged, o.hit, aijPct(o.hit, o.judged), o.human, o.fixed].concat(NAv ? [o.na] : []); }) };
    var m = {}, ord = [];
    rows.forEach(function(r) {
      var k = r.action + '|' + r.ai + '|' + aijWhyKey(r.why);
      if (!m[k]) { m[k] = { a: r.action, ai: r.ai, why: aijWhyKey(r.why), n: 0, ap: 0, rj: 0 }; ord.push(k); }
      m[k].n++;
      if (r.act === '승인') m[k].ap++; else m[k].rj++;
    });
    function kind(o) {
      if (o.ai === '미확인') return '당시 값 없음';
      if (o.ai === '확인') {
        if (o.n < AIJ_CAND_MIN) return '기록 쌓는 중';
        if (!o.rj) return '승인 전환 후보';
        if (!o.ap) return '반려 전환 후보';
        return '사람 확인 유지';
      }
      return (o.ai === '승인' ? o.rj : o.ap) ? '기준 보완 대상' : '유지';
    }
    var rank = { '승인 전환 후보': 0, '반려 전환 후보': 1, '기준 보완 대상': 2, '사람 확인 유지': 3, '기록 쌓는 중': 4, '유지': 5, '당시 값 없음': 6 };
    var cs = ord.map(function(k) { var o = m[k]; o.kind = kind(o); return o; });
    cs.sort(function(x, y) { return (rank[x.kind] - rank[y.kind]) || (order.indexOf(x.a) - order.indexOf(y.a)) || (y.n - x.n); });
    T.cand = { title: '보완 후보', head: ['구분', '작업', 'AI 판단', '판단 이유', '건수', '실제 승인', '실제 반려'], rows: cs.map(function(o) { return [o.kind, o.a, aijAiLabel(o.ai), o.why, o.n, o.ap, o.rj]; }) };
    aijWhyTables(rows, order, T);
    return T;
  }
  var AIJ_LOG_GRP = 'deliv';
  function aijLogPaint() {
    var body = document.getElementById('__wpAlBody');
    if (!body) return;
    var T = aijLogTables(aijGrpRows(AIJ_LOG_ROWS, AIJ_LOG_GRP), AIJ_LOG_GRP);
    body.innerHTML =
      aijSec('보완 후보 · ' + AIJ_GRP_NAME[AIJ_LOG_GRP], '조회 기간의 대조 기록에서 자동으로 뽑습니다. 「사람 확인」인데 ' + AIJ_CAND_MIN + '건 이상 모두 승인된 사유는 승인 전환 후보, AI 판단과 실제 처리가 다른 건이 있는 사유는 기준 보완 대상입니다. 기준은 자동으로 바뀌지 않고, 확정한 것만 반영합니다.', aijTableHtml(T.cand, [3], '이 기간에 기록된 처리 건이 없습니다.')) +
      aijSec('새 기준 후보 · ' + AIJ_GRP_NAME[AIJ_LOG_GRP], '사람이 반려한 사유를 단어로 묶어, AI가 반려로 보지 못한 건이 ' + AIJ_CAND_MIN + '건 이상인 묶음을 새 기준 후보로 올립니다. 후보를 확인한 뒤 정해진 것만 기준에 넣습니다.', aijTableHtml(T.newr, [2, 6], '새 기준 후보가 없습니다.')) +
      aijSec('수정승인에서 고친 칸', '담당자가 수정승인에서 고친 칸입니다. 같은 칸을 ' + AIJ_CAND_MIN + '건 이상 고쳤으면 기존 기준 변경 후보로 올립니다. 고친 내용은 실시간 기록(12/10 이후)에만 남아 있습니다.', aijTableHtml(T.fixc, [2, 4], '수정승인 건이 없습니다.')) +
      aijSec('반려 사유 묶음', '반려 사유를 단어 기준으로 묶은 결과입니다. 단어로 안 묶인 사유는 「기타」로 모으고 아래에 원문을 보여 줍니다.', aijTableHtml(T.rjc, [1, 6], '반려 건이 없습니다.')) +
      aijSec('다르게 처리한 사유', 'AI 판단과 다르게 처리한 건(AI 반려인데 승인 · AI 승인인데 고쳐서 승인 · AI 승인인데 반려)에 담당자가 적은 사유입니다. 기준을 고칠 때 근거로 씁니다. 12/28 이전 건은 반려 사유만 있습니다.', aijTableHtml(T.dwhy, [3, 5, 7], '다르게 처리한 건이 없습니다.')) +
      aijSec('바로 반영 · AI가 승인으로 보지 않은 묶음', '물류팀이 직접 반영한 건(조회 기간 ' + T.dircN + '건) 가운데 AI 판단이 반려 · 사람 확인이었던 건을 판단 이유로 묶었습니다. 같은 이유가 계속 쌓이면 그 기준을 승인으로 바꿀지 검토합니다. 보완 후보 · 일치율 계산에는 넣지 않습니다.', aijTableHtml(T.dirc, [2, 4], '해당 건이 없습니다.')) +
      aijSec('기타 반려 사유 원문', '', aijTableHtml(T.rjetc, [3, 4], '기타로 모인 사유가 없습니다.')) +
      aijSec('기준 변경 이력', '판단 기준을 바꿀 때마다 한 줄씩 남깁니다. 바꾸기 전 · 바꾼 뒤 숫자는 처리 이력에 기준을 적용한 결과입니다.', aijTableHtml(T.jr, [3, 4, 5, 6])) +
      aijSec('기준 번호별 일치율 · ' + AIJ_GRP_NAME[AIJ_LOG_GRP], '조회 기간의 대조 기록을 기준 번호로 나눈 결과입니다. 기준을 바꾼 뒤 일치율이 어떻게 달라졌는지 봅니다.', aijTableHtml(T.ver, null, '이 기간에 기록된 처리 건이 없습니다.'));
  }
  function aijLogExcel() {
    ensureXLSX().then(function() {
      var T = aijLogTables(aijGrpRows(AIJ_LOG_ROWS, AIJ_LOG_GRP), AIJ_LOG_GRP), wb = XLSX.utils.book_new();
      ['cand', 'newr', 'fixc', 'rjc', 'dwhy', 'dirc', 'rjetc', 'jr', 'ver'].forEach(function(k) {
        var ws = XLSX.utils.aoa_to_sheet([T[k].head].concat(T[k].rows));
        ws['!cols'] = T[k].head.map(function(h) { return { wch: /내용|근거|바꾸기 전|바꾼 뒤|이유|사유|예시|고친 칸/.test(h) ? 48 : 16 }; });
        XLSX.utils.book_append_sheet(wb, ws, T[k].title);
      });
      XLSX.writeFile(wb, 'AI학습일지_' + AIJ_LOG_DR.from + '_' + AIJ_LOG_DR.to + '.xlsx');
    }).catch(function(e) { alert('엑셀 만들기 실패: ' + ((e && e.message) || e)); });
  }
  function viewAijLog() {
    if (!AIJ_LOG_DR.from) { AIJ_LOG_DR.from = AIJ_PREVIEW ? aijAgo(29) : AIJ_JOURNAL[0].day; AIJ_LOG_DR.to = todayStr(); }
    if (AIJ_LOG_GRP !== 'deliv' && AIJ_LOG_GRP !== 'syn') AIJ_LOG_GRP = 'deliv';
    VIEW.innerHTML = '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">' + aijNavHtml('log') +
      aijGrpSelHtml('__wpAlG', ['deliv', 'syn'], AIJ_LOG_GRP) +
      '<input type="date" id="__wpAlF" class="wp-inp"><span style="color:#94a3b8">~</span><input type="date" id="__wpAlT" class="wp-inp">' + (AIJ_PREVIEW ? '' : aijSrcSelHtml('__wpAlS')) +
      '<button class="wp-btn pri" id="__wpAlGo" style="padding:7px 13px">조회</button>' +
      '<button class="wp-btn gh" id="__wpAlX" style="padding:7px 13px">엑셀</button></div>' +
      '<div style="font-size:12.5px;color:#64748b;line-height:1.6;word-break:keep-all">대조 기록을 근거로 판단 기준을 고쳐 나간 이력입니다. 지금 적용 중인 기준 번호는 ' + esc(AIJ_RULE_VER) + '번입니다.</div>' +
      (AIJ_PV_ON ? '<div style="margin:8px 0 2px;padding:9px 12px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:7px;font-size:12.5px;color:#1E3A8A;line-height:1.6;word-break:keep-all"><b>과거 처리 이력으로 미리 보기</b> — 보완 후보와 기준 번호별 일치율은 기간 안에 접수된 처리 건에 지금 기준을 적용한 결과입니다. 실제 대조 기록이 아닙니다.</div>' : '') +
      '<div id="__wpAlSN">' + aijSrcNoteHtml() + '</div>' +
      '<div id="__wpAlBody"><div style="color:#94a3b8;padding:14px">불러오는 중…</div></div>';
    document.getElementById('__wpAlF').value = AIJ_LOG_DR.from;
    document.getElementById('__wpAlT').value = AIJ_LOG_DR.to;
    function load() {
      AIJ_LOG_DR.from = document.getElementById('__wpAlF').value;
      AIJ_LOG_DR.to = document.getElementById('__wpAlT').value;
      var lb = document.getElementById('__wpAlBody');
      if (lb) lb.innerHTML = '<div style="color:#94a3b8;padding:14px">불러오는 중…' + (AIJ_SRC === 'mix' ? ' (처리된 건에 지금 기준을 적용하는 중)' : '') + '</div>';
      aijLoadLogs(AIJ_LOG_DR.from, AIJ_LOG_DR.to).then(function(rows) {
        AIJ_LOG_ROWS = rows;
        aijLogPaint();
      }).catch(function() { AIJ_LOG_ROWS = []; aijLogPaint(); });   /* 대조 기록을 못 불러와도 기준 변경 이력은 보여 준다 */
    }
    aijNavBind();
    document.getElementById('__wpAlGo').onclick = load;
    document.getElementById('__wpAlX').onclick = aijLogExcel;
    document.getElementById('__wpAlG').onchange = function() { AIJ_LOG_GRP = this.value; aijLogPaint(); };
    var sr2 = document.getElementById('__wpAlS');
    if (sr2) sr2.onchange = function() { AIJ_SRC = this.value; var sn = document.getElementById('__wpAlSN'); if (sn) sn.innerHTML = aijSrcNoteHtml(); load(); };
    load();
  }

  /* ── 「현재 로직」 ── 지금 AI 판단 칸이 쓰는 기준을 그대로 적는다. 기준을 고치면 여기와 AIJ_JOURNAL 을 같이 고친다 */
  var AIJ_LOGIC = [
    { t: '공통', d: '판단은 접수 시각 기준입니다. 배송일정의 승인 마감(15시)만 처리하는 시점에도 한 번 더 봅니다. 표시와 대조만 하고, 승인 · 반려는 담당자가 누릅니다.', rows: [
      ['-', '거래처명에 「조식」이 있는 배송요청 (배송취소 제외)', '아래 기준 그대로', '사유 끝에 「조식팀 전달」 표시 · 위펀오피스 일정 대조는 하지 않음'],
      ['-', '조식 건인데 아래 기준에서 반려가 나오는 경우', '사람 확인', '날짜 없음 · 조식팀 전달'] ] },
    { t: '배송일정 생성 · 변경 · 삭제', d: '위에서부터 차례로 보고, 처음 해당하는 줄의 판단이 나옵니다.', rows: [
      ['1', '날짜가 없음', '반려', '날짜 없음'],
      ['2', '접수 시각이 대상 배송일(여러 날이면 가장 이른 날)의 2영업일 전 15:00 이후 (승인 차단과 같은 시각)', '반려', '발주마감으로 인한 반려, 물류팀 문의 요망'],
      ['3', '접수는 마감 전이지만, 처리하는 시점이 2영업일 전 15:00 이후', '반려', '발주마감으로 인한 반려, 물류팀 문의 요망'],
      ['4', '생성 · 변경하려는 날짜가 휴무일(토 · 일 · 공휴일)', '사람 확인', '휴무일 12/19'],
      ['5', '같은 거래처 · 같은 작업 · 같은 날짜의 앞 요청(대기 · 완료)이 있음', '사람 확인', '중복 · 앞 요청 12/21'],
      ['6', '변경 · 삭제할 기존 배송일이 위펀오피스 일정에 없음', '반려', '기존 배송일 없음 12/21'],
      ['7', '삭제 사유에 「~부터 · 이후 · 전체 삭제」 문구가 있음', '사람 확인', '전체 삭제 문구 · 주기변경(계획일정없음) 안내 대상'],
      ['8', '새로 생기는 배송일이 2영업일 전 14:00 발주 뒤에 생성됨 (14:00 ~ 15:00 처리)', '승인', '14시 이후 생성 · 승인 후 큐레이션팀 전달'],
      ['9', '나머지', '승인', '마감 전 · 중복 없음 (14:00 ~ 15:00 처리는 「승인 마감(15시) 전 · 중복 없음」)'] ] },
    { t: '배송취소', d: '승인하면 발주 전 날짜만 위펀오피스 일정을 지우고, 발주 후 날짜는 일정을 그대로 둡니다. 반려 기준은 아직 없습니다 (처리 결과가 쌓이면 정합니다).', rows: [
      ['1', '취소할 배송일이 없음', '반려', '날짜 없음'],
      ['2', '거래처명에 「조식」이 있음', '사람 확인', '조식 건 · 조식팀 처리 (위펀오피스 미반영)'],
      ['3', '같은 거래처 · 같은 날짜의 앞 배송취소 요청(대기 · 완료)이 있음', '사람 확인', '중복 · 앞 요청 12/31'],
      ['4', '취소할 날짜가 모두 발주 전 (2영업일 전 15:00 전 · 발주 미생성)', '승인', '발주 전 · 일정 삭제'],
      ['5', '취소할 날짜가 모두 발주 후', '승인', '발주 후 · 일정 유지 (출고 취소는 직접)'],
      ['6', '발주 전 · 발주 후 날짜가 섞여 있음', '승인', '발주 전 날짜만 일정 삭제 · 발주 후 날짜는 일정 유지 (출고 취소는 직접)'],
      ['7', '지난 날짜이거나 위펀오피스에 일정이 없음', '승인', '삭제할 일정 없음 · 취소 기록만'] ] },
    { t: '배송주기변경', d: '', rows: [
      ['1', '매주 N회인데 요일 수가 N개가 아님', '반려', '매주2회인데 요일 1개'],
      ['2', '기존과 주기 · 요일이 같음', '사람 확인', '기존과 주기·요일 같음'],
      ['3', '나머지', '승인', '주기·요일 확인됨'] ] },
    { t: '배송메모', d: '새로 들어간 문장만 봅니다. 기존 메모에 있던 문장은 판단에서 뺍니다.', rows: [
      ['1', '1회성 요청에 시간 지정이 있음', '사람 확인', '1회성 요청에 시간 지정 · 배차 담당자 확인'],
      ['2', '시간 지정 배송 요청으로 보이는 문장 (예: 오전 9시~10시 사이 배송 희망, 오전 내 배송 요청, 8시 이전 진열 희망)', '사람 확인', '시간 지정 배송 요청으로 보임'],
      ['3', '제한 안내인지 지정 요청인지 구분이 안 되는 시간 표현', '사람 확인', '새 시간 표현 · 제한 안내인지 지정 요청인지 확인'],
      ['4', '시간 제한 안내 (예: 10시 이전 방문 금지, 18시 이후 출입 불가, 점심시간 배송 미진행, 9시 이후 방문 요청)', '승인', '시간 제한 안내 (배송 시간 지정 아님)'],
      ['5', '새 시간 표현이 없음', '승인', '새 시간 표현 없음'] ] },
    { t: '시너지 변경 5종 (코스 · 주소 · 거래처명 · 담당자 · 피킹방법)', d: '위펀오피스 거래처 목록에서 서비스 정보, 배송방법, 지금 값을 조회해서 판단합니다. 「기존 코스 = 변경 코스」나 「같은 요청 다시 접수」만으로는 반려하지 않습니다.', rows: [
      ['1', '거래처명 머리말이 (커피)', '사람 확인', '커피 거래처 · 물류 관리 대상인지 확인 필요'],
      ['1', '거래처명 머리말이 (선물)', '반려', '물류 관리 대상 아님 (선물 거래처)'],
      ['1', '스낵 · 조식 서비스가 없는 거래처 (선물 · 커피 등만 있음)', '반려', '물류 관리 대상 아님 (서비스: 커피24)'],
      ['1', '스낵 · 조식 서비스가 해지 또는 중단 상태', '반려', '미사용 거래처 (스낵24 해지)'],
      ['2', '담당자변경인데 방문 · 택배를 알 수 없음', '사람 확인', '배송형태 미확인 (방문 · 택배 확인 필요)'],
      ['2', '코스변경인데 변경코스가 코스명이 아님 (예: 방문, 진열배송)', '사람 확인', '변경코스가 코스명이 아님 · 코스 지정 필요'],
      ['2', '코스변경인데 택배(스낵택배)로 바꾸는 건이고 택배 수령인 연락처가 없음', '사람 확인', '택배 수령인 연락처 없음 · 요청자에게 확인 필요'],
      ['3', '위펀오피스의 지금 코스 · 주소 · 거래처명이 요청값과 같음', '사람 확인', '이미 반영된 것으로 보임 (위펀오피스 코스 주간100)'],
      ['4', '코스변경인데 변경코스가 「택배」류 (예: 택배, 택배배송)', '승인', '변경코스 「택배」 · 스낵택배로 고쳐 승인'],
      ['5', '나머지', '승인', '서비스 · 지금 값 확인됨'] ] },
    { t: '신규코드발급', d: '승인이 곧 코스 배정이라 승인 · 반려를 판단하지 않습니다. 아래 항목에 해당하면 「사람 확인」으로, 해당하는 항목이 없으면 「이상 없음」으로 표시합니다. 이력에서는 항목이 표시된 건도 대부분 승인됐습니다.', rows: [
      ['-', '월예산이 비어 있음', '사람 확인', '월예산이 비어 있음'],
      ['-', '1회 예산(월예산 ÷ 한 달 배송 횟수)이 택배 5만원 · 그 밖 10만원 미만', '사람 확인', '1회 예산이 기준보다 적음'],
      ['-', '주기는 있는데 배송요일이 비어 있음 (매일 · 수기 · 계획일정없음 제외)', '사람 확인', '배송요일이 비어 있음'],
      ['-', '접수 시각이 첫배송희망일의 2영업일 전 14:00을 넘음', '사람 확인', '첫배송희망일 기준 발주 마감이 지남'],
      ['-', '같은 주소로 먼저 들어온 신규코드발급 요청(대기 · 완료)이 있음', '사람 확인', '같은 주소로 먼저 들어온 신규코드 요청이 있음'],
      ['-', '위 항목에 해당하는 것이 없음', '이상 없음', '예산 · 요일 · 첫배송희망일 · 주소 확인됨'] ] },
    { t: '배송시간문의 · 배송VOC', d: '판단하지 않고 처리 결과를 기록합니다.', rows: [
      ['-', '배송시간문의', '조회 답변', '회신승인을 누르면 배송일정 조회 결과로 답변'],
      ['-', '배송VOC', '-', '승인 창에서 고른 원인 · 조치를 기록'] ] }
  ];
  function viewAijLogic() {
    var last = AIJ_JOURNAL[AIJ_JOURNAL.length - 1];
    var h = '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">' + aijNavHtml('logic') + '</div>' +
      '<div style="font-size:12.5px;color:#64748b;line-height:1.6;word-break:keep-all">지금 AI 판단 칸이 쓰는 기준입니다. 적용 중인 기준 번호는 ' + esc(AIJ_RULE_VER) + '번(' + esc(last.day) + ' 반영)입니다. 기준을 바꾼 이력은 「AI 학습일지」에 있습니다.</div>';
    AIJ_LOGIC.forEach(function(s) {
      h += aijSec(s.t, s.d, aijTableHtml({ head: ['순서', '조건', '판단', '화면에 나오는 사유 (예)'], rows: s.rows }, [1, 3]));
    });
    VIEW.innerHTML = h;
    aijNavBind();
  }

  function renderReqTable(elId, items, admin, opt) {
    opt = opt || {};
    var cn = !!opt.custNotice;
    var box = document.getElementById(elId);
    if (!items.length) {
      box.innerHTML = '<div style="color:#94a3b8;padding:14px">해당 기간에 요청이 없습니다.</div>';
      return;
    }
    var sel = !!opt.selectable;   /* 미전달 화면: 맨 왼쪽 체크박스 — 선택한 건만 엑셀에 담기 */
    var cols = [
      ['시각', 80],
      [cn ? '고객사 안내' : '부서', cn ? 90 : 56],
      ['요청자', 70],
      ['작업', 110],
      ['점포코드', 72],
      ['거래처명', 160],
      ['요청내용', 0],
      ['상태', 60],
      [admin ? '처리' : '처리결과', admin ? 178 : 150]
    ];
    var aiCol = !!admin && items.some(function(x) { return x && AIJ_REC[x.action]; });   /* AI 판단 칸 — 판단 · 기록 대상 작업이 한 건이라도 있으면 「상태」 왼쪽에 둔다. 판단이 없는 줄에는 사유를 적는다 (26.12.22) */
    if (aiCol) { cols.splice(cols.length - 2, 0, ['AI 판단', 170]); }
    if (sel) { cols.unshift(['<input type="checkbox" id="__wpSelAll" title="전체 선택/해제" style="cursor:pointer">', 30]); }
    var h = '<table class="wp-tbl" style="table-layout:fixed;width:100%"><thead><tr>' + cols.map(function(c) {
      return '<th style="' + (c[1] ? 'width:' + c[1] + 'px;' : '') + '">' + c[0] + '</th>';
    }).join('') + '</tr></thead><tbody>';
    items.forEach(function(it) {
      var doneInfo = it.admin ? ('<div style="font-size:12px;line-height:1.55"><b style="color:#334155">' + esc(it.admin) + '</b>' + (it.decidedTs ? ' <span style="color:#94a3b8">' + esc(fmtTs(it.decidedTs)) + '</span>' : '') + (it.adminNote ? '<div style="color:#64748b;margin-top:1px">' + addDow(esc(it.adminNote)).split(' · ').join('<br>') + '</div>' : '') + '</div>') : '';
      /* 코드전달 대상(시너지) 완료건은 전달 여부를 눈에 보이게 — 놓친 건이 목록에서 티나게 */
      var sentInfo = '';
      if (admin && opt.codeSent && it.status === '완료' && (codeTarget(it) || it.action === '수기피킹')) {
        sentInfo = it.sent ?
          ('<div style="font-size:11.5px;color:#0a7d47;margin-top:3px">📤 전달 ' + esc(it.sent) + ' <button class="wp-act __wpUnsent" data-id="' + esc(it.id) + '" style="height:21px;font-size:11px;padding:0 6px;margin:0 0 0 3px;border-color:#cbd5e1;color:#94a3b8">취소</button></div>') :
          ((dayGap(d1Of(it)) > 0) ?
            ('<div style="font-size:11.5px;color:#3730A3;margin-top:3px;font-weight:700">🗓 예약 · ' + esc(d1Of(it)) + '부터 (D-' + dayGap(d1Of(it)) + ')</div>') :
            '<div style="font-size:11.5px;color:#b45309;margin-top:3px;font-weight:700">⚠ 코드 미전달</div>');
      }
      var last;
      if (admin) {
        if (it.status === '대기') {
          if (it.action === '신규코드발급') {
            /* 자산승인 단계 폐지 — 물류승인만으로 완료. 설비건은 슬랙에서 자산담당에게 확인 요청만 나감 */
            var d물 = /물류승인/.test(it.adminNote || '');
            var eqm = /요청설비:\s*([^·]*)/.exec(it.detail || '');
            var hasEq = !!(eqm && eqm[1].trim() && eqm[1].trim() !== '없음');
            last = '<td style="white-space:normal;line-height:1.9"><button class="wp-act __wpAp2" data-id="' + esc(it.id) + '" data-stage="물류" ' + (d물 ? 'disabled style="opacity:.45;border-color:#94a3b8;color:#94a3b8"' : 'style="border-color:#1f4e78;color:#1f4e78"') + '>물류승인' + (d물 ? ' ✓' : '') + '</button>' + '<button class="wp-act __wpRj" data-id="' + esc(it.id) + '" style="border-color:#c0392b;color:#c0392b">반려</button><button class="wp-act __wpFix" data-id="' + esc(it.id) + '" style="border-color:#b45309;color:#b45309">수정승인</button>' + (hasEq ? '<div style="font-size:11.5px;color:#7c3aed;margin-top:2px">설비건 · 승인 시 자산담당 확인요청 발송</div>' : '') + (it.adminNote ? '<div style="font-size:11.5px;color:#64748b;margin-top:2px">' + esc(it.adminNote) + '</div>' : '') + '</td>';
          } else if (it.action === '배송시간문의') {
            last = '<td style="white-space:normal;line-height:1.9"><button class="wp-act __wpDtLook" data-id="' + esc(it.id) + '" style="border-color:#1f4e78;color:#1f4e78;font-weight:700">조회</button>' +
              '<button class="wp-act __wpAp" data-id="' + esc(it.id) + '" style="border-color:#0a7d47;color:#0a7d47">회신승인</button>' +
              '<button class="wp-act __wpRj" data-id="' + esc(it.id) + '" style="border-color:#c0392b;color:#c0392b">반려</button></td>';
          } else if (it.action === '배송VOC') {
            /* 배송VOC — 승인 시 기사 소속(대산물류·창호통운) 협력사 채널에 담당자 태그로 확인 요청. 요청 폼이 따로 없어 수정승인은 두지 않는다 */
            last = '<td style="white-space:normal;line-height:2.1"><button class="wp-act __wpAp" data-id="' + esc(it.id) + '" style="border-color:#0a7d47;color:#0a7d47">승인</button><button class="wp-act __wpRj" data-id="' + esc(it.id) + '" style="border-color:#c0392b;color:#c0392b">반려</button><div style="font-size:11px;color:#64748b;line-height:1.4;margin-top:2px">승인 → 기사 소속 협력사 채널에 확인 요청</div></td>';
          } else if (it.action === '재고조사변경') {
            /* 재고조사 월력표 변경 요청 — 승인하면 재고조사 계획(KV)에 바로 반영, 오피스는 건드리지 않는다 */
            last = '<td style="white-space:normal;line-height:2.1"><button class="wp-act __wpAp" data-id="' + esc(it.id) + '" style="border-color:#0a7d47;color:#0a7d47">승인</button><button class="wp-act __wpRj" data-id="' + esc(it.id) + '" style="border-color:#c0392b;color:#c0392b">반려</button><div style="font-size:11px;color:#64748b;line-height:1.4;margin-top:2px">승인 → 재고조사 탭 월력표에 반영</div></td>';
          } else if (it.status === '대기' && bookedDate(it)) {
            /* 예약 건 — 승인은 이미 끝났다. 남은 건 '반영'뿐이라 버튼 이름을 그대로 쓴다.
               희망일 전에 누르면 오피스가 오늘부터 주기를 다시 만들어 그 사이 배송도 바뀐다 → 경고색 */
            var _early = dayGap(bookedDate(it)) > 0, _bm = it.action === '배송메모', _hold = _bm && memoHeld(it);
            last = '<td style="white-space:normal;line-height:2.1"><button class="wp-act __wpAp" data-id="' + esc(it.id) + '" style="border-color:' + (_early ? '#b45309;color:#b45309' : '#0a7d47;color:#0a7d47;font-weight:800') + '">' + (_early ? '⚠ 지금 반영' : '▶ 지금 반영') + '</button><button class="wp-act __wpFix" data-id="' + esc(it.id) + '" style="border-color:#1f4e78;color:#1f4e78">날짜·내용 수정</button><button class="wp-act __wpRj" data-id="' + esc(it.id) + '" style="border-color:#c0392b;color:#c0392b">반려</button>' +
              (_hold ? '<div style="font-size:11px;color:#b91c1c;font-weight:700;line-height:1.4;margin-top:2px">⚠ 자동 반영 보류 · 그 사이 메모가 바뀜 → [날짜·내용 수정]에서 확인 후 저장</div>' :
               _early ? '<div style="font-size:11px;color:#b45309;line-height:1.4;margin-top:2px">' + esc(bookedDate(it).slice(5).replace('-', '/')) + ' 10시 자동 반영 예정 · 지금 누르면 <b>오늘부터</b> 새 ' + (_bm ? '메모' : '주기') + '로 바뀝니다</div>' :
                        '<div style="font-size:11px;color:#0a7d47;line-height:1.4;margin-top:2px">반영일 도래 · 10시에 자동으로 돌아가며 지금 눌러도 됩니다</div>') + '</td>';
          } else {
            last = '<td style="white-space:normal;line-height:2.1"><button class="wp-act __wpAp" data-id="' + esc(it.id) + '" style="border-color:#0a7d47;color:#0a7d47">승인</button><button class="wp-act __wpFix" data-id="' + esc(it.id) + '" style="border-color:#b45309;color:#b45309">수정승인</button><button class="wp-act __wpRj" data-id="' + esc(it.id) + '" style="border-color:#c0392b;color:#c0392b">반려</button></td>';
          }
        } else {
          last = '<td>' + doneInfo + sentInfo + '</td>';
        }
      } else {
        var _mine = (String(it.email || '') === String(REQ.email || ''));
        var _lastInner;
        if (it.status === '대기') { _lastInner = _mine ? ((it.action === '수기피킹' ? '<button class="wp-act __wpEdit" data-id="' + esc(it.id) + '" style="border-color:#1f4e78;color:#1f4e78">수정</button>' : '') + '<button class="wp-act __wpCancel" data-id="' + esc(it.id) + '" style="border-color:#c0392b;color:#c0392b">요청취소</button>') : '<span style="color:#94a3b8;font-size:12px">대기중</span>'; }
        else if (it.status === '수정요청' && _mine && MODE === 'requester') { _lastInner = doneInfo + '<div style="margin-top:5px"><button class="wp-act __wpEdit" data-id="' + esc(it.id) + '" style="border-color:#b45309;color:#b45309">수정해 다시요청</button></div>'; }
        else { _lastInner = doneInfo; }
        last = '<td style="white-space:normal">' + _lastInner + '</td>';
      }
      var bn = it.branchId ? ('<a href="/office/sales/branch/' + esc(it.branchId) + '" target="_blank" style="color:#1f4e78;text-decoration:none">' + esc(it.branchName) + '</a>') : esc(it.branchName);
      h += '<tr data-id="' + esc(it.id) + '">' + (sel ? ('<td><input type="checkbox" class="__wpSel" data-id="' + esc(it.id) + '" style="cursor:pointer"></td>') : '') + '<td style="white-space:nowrap;color:#64748b">' + esc(fmtTs(it.ts)) + '</td>' + (cn ? ('<td style="white-space:nowrap"><select class="__wpNotice" data-id="' + esc(it.id) + '" style="display:inline-block;width:78px;height:30px;line-height:1;font-size:12.5px;padding:2px 6px;border:1px solid #cbd5e1;border-radius:7px;background:#fff;cursor:pointer;vertical-align:top;box-sizing:border-box"><option value=""' + (String(it.custNotice || '') === '완료' ? '' : ' selected') + '></option><option value="완료"' + (String(it.custNotice || '') === '완료' ? ' selected' : '') + '>완료</option></select></td>') : ('<td style="white-space:normal;word-break:keep-all;overflow-wrap:anywhere;line-height:1.3">' + esc(it.dept) + '</td>')) + '<td style="white-space:normal;word-break:keep-all;overflow-wrap:anywhere;line-height:1.3">' + esc(it.name) + '</td>' + '<td style="white-space:normal;word-break:break-word;line-height:1.25;font-weight:600">' + esc(it.action) + ((admin && it.status === '대기' && /^배송(주기변경|일정생성|일정변경|일정삭제|취소)$/.test(it.action)) ? '<br><span class="__wpDvT" data-id="' + esc(it.id) + '" style="font-weight:400;color:#CBD5E1;font-size:10.5px">배송방법…</span>' : '') + ((codeGubun(it.action) || it.action === '배송주기변경') ? d1Badge(it) : '') + ((it.action === '배송메모' && memoOnce(it.detail).t) ? '<div style="margin-top:4px;display:inline-block;padding:2px 8px;border-radius:999px;background:#F59E0B;color:#fff;font-size:11px;font-weight:800;white-space:nowrap">📌 1회성</div>' : '') + (bookedDate(it) ? (memoHeld(it) ? '<div style="margin-top:3px;display:inline-block;padding:1px 7px;border-radius:999px;background:#FEE2E2;color:#991B1B;font-size:11px;font-weight:800">⚠ 예약 · 자동 반영 보류</div>' : ('<div style="margin-top:3px;display:inline-block;padding:1px 7px;border-radius:999px;background:#DCFCE7;color:#166534;font-size:11px;font-weight:800">✓ 예약 · ' + esc(bookedDate(it).slice(5).replace('-', '/')) + ' 10시 자동반영</div>')) : '') + '</td>' + '<td style="white-space:nowrap">' + esc(it.hot || '-') + '</td>' + '<td style="word-break:break-word;line-height:1.35">' + bn + '</td>' + '<td style="color:#334155;white-space:normal;word-break:break-word;line-height:1.5;">' + (cmCellHtml(it, admin) || memoOnceHtml(it) || addDow(esc(it.action === DD_ACTION ? ddPretty(it.detail) : it.detail)).replace(/\n/g, '<br>').split(' · ').map(function(_p, _i, _a) { return (_i > 0 && /^변경/.test(_p) && /^기존/.test(_a[_i - 1]) ? '<div style="height:7px"></div>' : '') + _p; }).join('<br>')) + '</td>' + (aiCol ? ('<td style="white-space:normal;line-height:1.35">' + (aijTarget(it) ? aijSlot(it) : aijPastSlot(it)) + '</td>') : '') + '<td style="white-space:nowrap">' + pill((it.status === '대기' && bookedDate(it)) ? '예약' : it.status) + '</td>' + last + '</tr>';
    });
    h += '</tbody></table>';
    box.innerHTML = h;
    var map = {};
    items.forEach(function(it) {
      map[it.id] = it;
    });
    cmBind(box, map);
    [].forEach.call(box.querySelectorAll('.__wpAp'), function(b) {
      b.onclick = function() {
        approve(map[b.getAttribute('data-id')], b);
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpAp2'), function(b) {
      b.onclick = function() {
        approveStage(map[b.getAttribute('data-id')], b.getAttribute('data-stage'), b);
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpDtLook'), function(b) {
      b.onclick = function() {
        var it = map[b.getAttribute('data-id')];
        if (!it) { return; }
        openDeliveryTime({ id: it.branchId, name: it.branchName, hot: it.hot, cold: it.cold, addr: '', course: '', method: '' }, true);
      };
    });
    var selAll = document.getElementById('__wpSelAll');
    if (selAll) {
      selAll.onclick = function() {
        [].forEach.call(box.querySelectorAll('.__wpSel'), function(c) { c.checked = selAll.checked; });
      };
    }
    [].forEach.call(box.querySelectorAll('.__wpUnsent'), function(b) {
      b.onclick = function() {
        var it = map[b.getAttribute('data-id')];
        if (!it || b.disabled) return;
        if (!confirm('[전달취소] ' + (it.branchName || '') + '\n\n미전달 목록으로 되돌립니다. 다음 코드전달 엑셀에 다시 담깁니다.\n진행할까요?')) return;
        b.disabled = true;
        api({ e: 'sent', ids: it.id, val: '' }).then(function() {
          _pendCache = { n: 0, t: 0 };
          toast('전달취소됨 · 미전달 목록으로 돌아갑니다', '#b45309');
          try { viewReview(); } catch (_ue) {}
        }).catch(function(e) {
          b.disabled = false;
          alert('전달취소 실패: ' + ((e && e.message) || e));
        });
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpRj'), function(b) {
      b.onclick = function() {
        if (b.disabled) return;
        var note = prompt('반려 사유를 입력하세요.', '');
        if (note === null) return;
        b.disabled = true;
        var ov = b.textContent;
        b.textContent = '처리중…';
        var ap = b.parentNode && b.parentNode.querySelector('.__wpAp');
        if (ap) ap.disabled = true;
        decideReq(b.getAttribute('data-id'), '반려', note).then(function() {
          toast('반려 처리됐습니다', '#c0392b');
          afterDecide(b.getAttribute('data-id'));
        }).catch(function(e) {
          b.disabled = false;
          b.textContent = ov;
          if (ap) ap.disabled = false;
          alert(e.message);
        });
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpCancel'), function(b) {
      b.onclick = function() {
        if (b.disabled) return;
        if (!confirm('이 요청을 취소할까요?')) return;
        b.disabled = true;
        b.textContent = '취소중…';
        decideReq(b.getAttribute('data-id'), '취소', '요청자 취소').then(function() {
          toast('요청이 취소됐습니다', '#c0392b');
          viewMine();
        }).catch(function(e) {
          b.disabled = false;
          b.textContent = '요청취소';
          alert(e.message);
        });
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpFix'), function(b) {
      b.onclick = function() {
        var it2 = map[b.getAttribute('data-id')];
        openReviewEdit(it2, it2 && it2.action === '신규코드발급');
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpEdit'), function(b) {
      b.onclick = function() {
        openEditForm(map[b.getAttribute('data-id')]);
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpNotice'), function(sel) {
      sel.onchange = function() {
        var nid = sel.getAttribute('data-id');
        sel.disabled = true;
        setNotice(nid, sel.value).then(function() { toast('고객사 안내 저장됨', '#0a7d47'); if (map[nid]) map[nid].custNotice = sel.value; sel.disabled = false; }).catch(function(e) { sel.disabled = false; alert(e.message); });
      };
    });
    if (admin) dvBadges(box, items); /* 주기변경·일정 건 방문/택배 뱃지 (대기 건만) */
    if (admin) aijBadges(box, items); /* AI 판단 표시 (대기 중인 배송요청 5종) */
  }

  /* ---- 배송방법(방문/택배) 조회 — 서비스 정보수정 페이지에서 읽음. 3일 캐시 ---- */
  var DVT_MEM = {};
  function dvTypeOf(it) {
    var key = String(it.branchId || it.branchName || '');
    if (!key) return Promise.resolve('');
    if (DVT_MEM[key]) return Promise.resolve(DVT_MEM[key]);
    try {
      var c = JSON.parse(localStorage.getItem('__wpDvT') || '{}');
      if (c[key] && Date.now() - c[key].t < 259200000) { DVT_MEM[key] = c[key].v; return Promise.resolve(c[key].v); }
    } catch (e) {}
    /* 1순위: 거래처 상세 페이지의 배송정보 > 배송 방법 (data-field="deliveryType" 옆 셀) */
    return (function() {
      if (!it.branchId) return Promise.resolve('');
      return fetch('/office/sales/branch/' + encodeURIComponent(it.branchId)).then(function(r) { return r.text(); }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var el = doc.querySelector('[data-field="deliveryType"]');
        var td = el && el.closest ? el.closest('td') : null;
        var nx = td && td.nextElementSibling ? td.nextElementSibling.textContent.replace(/\s+/g, ' ').trim() : '';
        return /방문|택배/.test(nx) ? nx : '';
      }).catch(function() { return ''; });
    })().then(function(v) {
      if (v) return v;
      /* 폴백: 서비스 목록 검색 (거래처명 + 배송방법 필터로 존재 여부 확인) */
      if (!it.branchName) return '';
      function cnt(dt) {
        return fetch('/office/sales/service?searchYN=Y&size=5&searchKeyword=' + encodeURIComponent(it.branchName) + '&deliveryType=' + encodeURIComponent(dt))
          .then(function(r) { return r.text(); }).then(function(html) {
            var doc = new DOMParser().parseFromString(html, 'text/html');
            return [].filter.call(doc.querySelectorAll('tr'), function(tr) { return /service\/update\/\d+/.test(tr.innerHTML); }).length;
          }).catch(function() { return 0; });
      }
      return cnt('방문').then(function(nv) {
        return cnt('택배').then(function(nt) {
          var parts = [];
          if (nv) parts.push('방문');
          if (nt) parts.push('택배');
          return parts.join('/');
        });
      });
    }).then(function(out) {
      if (out) {
        DVT_MEM[key] = out;
        try {
          var c2 = JSON.parse(localStorage.getItem('__wpDvT') || '{}');
          c2[key] = { v: out, t: Date.now() };
          var ks = Object.keys(c2);
          if (ks.length > 400) { ks.sort(function(a, b) { return c2[a].t - c2[b].t; }).slice(0, ks.length - 400).forEach(function(k) { delete c2[k]; }); }
          localStorage.setItem('__wpDvT', JSON.stringify(c2));
        } catch (e3) {}
      }
      return out;
    }).catch(function() { return ''; });
  }
  function dvBadges(box, items) {
    var q = items.filter(function(it) { return it.status === '대기' && /^배송(주기변경|일정생성|일정변경|일정삭제|취소)$/.test(it.action); });
    if (!q.length) return;
    var idx = 0;
    function paint(it, v) {
      var sp = box.querySelector('.__wpDvT[data-id="' + it.id + '"]');
      if (!sp) return;
      if (!v) { sp.textContent = ''; return; }
      var both = v.indexOf('방문') > -1 && v.indexOf('택배') > -1;
      var taek = v.indexOf('택배') > -1;
      var col = both ? '#7C3AED' : (taek ? '#B45309' : '#0369A1');
      var bg = both ? '#F5F3FF' : (taek ? '#FFF7ED' : '#EFF6FF');
      sp.innerHTML = '<span style="display:inline-block;margin-top:2px;padding:0 6px;border:1px solid ' + col + '55;background:' + bg + ';color:' + col + ';border-radius:5px;font-size:10.5px;font-weight:700">' + (taek ? '🚚 ' : '') + esc(v) + '</span>';
    }
    function next() {
      if (idx >= q.length) return;
      var it = q[idx++];
      /* 화면이 바뀌었으면 중단 */
      if (!document.body.contains(box)) return;
      dvTypeOf(it).then(function(v) { paint(it, v); }).catch(function() {}).then(function() { setTimeout(next, 150); });
    }
    next(); next(); /* 2개 동시 — 오피스 부하 배려 */
  } /* 실제 위펀 오피스 반영 (확인창 없음) — 요청자(관리자) 직접반영·관리자 승인 공용 */
  /* 첫배송일(begin)이 정기요일이 아닐 때 중복이 되는 정기배송 일정 — 매월1회: begin 달의 begin 이후 전부, 그 외: begin 과 같은 주(월~일)의 begin 이후 */
  function firstSlotDupes(evs, begin, cyc) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(begin || '') || !cyc || /^(매일|수기일정생성|계획일정없음)$/.test(cyc)) return [];
    var b = new Date(+begin.slice(0, 4), +begin.slice(5, 7) - 1, +begin.slice(8, 10));
    var monthly1 = /^매월1회/.test(cyc);
    var dowB = (b.getDay() + 6) % 7;                           /* 월=0 … 일=6 */
    var wkEnd = new Date(b.getTime() + (6 - dowB) * 86400000);
    var wkEndS = ymdOf(wkEnd);
    return (evs || []).filter(function(e) {
      var d = e.deliveryDate; if (!d || d <= begin) return false;
      if (monthly1) return d.slice(0, 7) === begin.slice(0, 7);
      return d <= wkEndS;
    });
  }
  function waitScheduleReady(sid, tries) {
    return new Promise(function(rs) { setTimeout(rs, 600); }).then(function() {
      return getScheduleEvents(sid);
    }).then(function(evs) {
      if ((evs && evs.length) || tries <= 1) { return evs || []; }
      return waitScheduleReady(sid, tries - 1);
    });
  }

  /* 배송일정 생성기간 창 — 정보수정 페이지의 최초계약일(contractDate) + 생성기간(period 개월).
     이 창이 지난 서비스는 주기를 재생성해도 일정이 0건 생성되는데 폼 제출은 성공해서
     '완료'로 넘어가버린다(성공처럼 보이는 실패). 승인 전에 계산해서 막는다. */
  function schedWindow(sid) {
    return fetch('/office/sales/service/update/' + sid).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      function v(n) { var e = doc.querySelector('[name="' + n + '"]'); return e ? (e.value || '') : ''; }
      var per = parseInt(v('period'), 10);
      var cd = v('contractDate');
      if (!per || per <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(cd)) { return null; }   /* 못 읽으면 판단 보류(막지 않음) */
      var d = new Date(cd + 'T00:00:00');
      d.setMonth(d.getMonth() + per);
      var p2 = function(n) { return (n < 10 ? '0' : '') + n; };
      return { period: per, contract: cd, expire: d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) };
    }).catch(function() { return null; });
  }
  function schedWindowGuard(sid) {
    return schedWindow(sid).then(function(w) {
      if (w && w.expire <= todayStr()) {
        throw new Error('배송일정 생성기간 만료 — 최초계약일 ' + w.contract + ' + ' + w.period + '개월 = ' + w.expire + ' 까지만 일정이 생성됩니다.\n[영업 > 서비스 > 정보수정]에서 배송일정 생성기간을 연장한 뒤 다시 승인하세요.');
      }
      return w;
    });
  }

  /* 검토 목록 — 1회성 요청이 붙은 배송메모는 1회성 내용을 맨 위에 노란 상자로, 영구 메모는 바뀌었는지만 분명히 (2026-11 검토 혼선) */
  function memoOnceHtml(it) {
    if (!it || it.action !== '배송메모') return '';
    var o = memoOnce(it.detail);
    if (!o.t) return '';
    var d = String(it.detail || '');
    var nm = d.indexOf('변경메모: ') > -1 ? memoNewOf(d) : '';
    var om = memoOldOf(d) || '';
    if (om === '(없음)') om = '';
    var same = om.trim() === nm.trim();
    function br(x) { return esc(x).replace(/\n/g, '<br>'); }
    /* 상자는 내용 길이만큼만 — 요청내용 칸 전체로 늘어나지 않게 (26.12.22) */
    return '<div style="display:inline-block;max-width:100%;box-sizing:border-box;vertical-align:top;border:2px solid #F59E0B;background:#FFFBEB;border-radius:8px;padding:6px 10px;margin-bottom:5px">' +
      '<div style="font-weight:800;color:#B45309;font-size:13px">📌 1회성 요청 · ' + (o.d ? esc(addDow(o.d)).slice(5).replace('-', '/') + ' 배송분만' : '이번 배송만') + '</div>' +
      '<div style="color:#0F172A;font-weight:600;margin-top:3px">' + br(o.t) + '</div>' +
      '<div style="color:#92400E;font-size:11.5px;margin-top:3px">배송메모(오피스)엔 저장되지 않음 · 배차담당 전달용</div></div>' +
      (same ? '<div style="color:#64748B;font-size:12.5px">배송메모 변경 없음' + (om.trim() ? ' <span style="color:#94A3B8">(기존: ' + br(om.trim()).replace(/<br>/g, ' / ') + ')</span>' : '') + '</div>'
        : '<div style="font-size:12.5px"><b style="color:#1F4E78">배송메모도 변경</b><br><span style="color:#64748B">기존: ' + (br(om.trim()) || '(없음)') + '</span><br>변경: ' + br(nm.trim()) + '</div>');
  }
  /* 배송메모 요청의 1회성 요청사항 { d: 대상 배송일, t: 내용 } */
  function memoOnce(detail) {
    var s0 = String(detail || '').split(' · 변경메모: ')[0];
    var t = (s0.split(' · 1회성요청: ')[1] || '').trim();
    var d = ((s0.split(' · 1회성배송일: ')[1] || '').split(' · ')[0] || '').trim();
    return { d: /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '', t: t };
  }
  function runActionCore(it) {
    /* 배송VOC: 오피스에 반영할 게 없다 — 확인·조치 후 완료하면 요청자에게 슬랙 회신만 나간다 */
    if (it.action === '배송VOC') { return Promise.resolve('VOC 확인·조치 완료'); }
    if (it.action === '배송취소') { return dcApply(it); }
    if (/조식/.test(String(it.branchName || '')) && (it.action === '배송주기변경' || it.action === '배송일정생성' || it.action === '배송일정변경' || it.action === '배송일정삭제')) {
      return Promise.resolve('조식 건 · 위펀오피스 미반영 → 조식팀 일정반영 요청');
    }
    /* 발주 마감 지난 날짜를 건드리는 승인 차단 (요청·관리자 공통) */
    var _lk = [];
    if (it.action === '배송일정생성') { _lk = String(detailGet(it.detail, '배송일') || '').split(',').map(function(x) { return x.trim(); }).filter(isOrderLocked); }
    if (it.action === '배송일정삭제') { _lk = String(detailGet(it.detail, '삭제일') || '').split(',').map(function(x) { return x.trim(); }).filter(isOrderLocked); }
    if (it.action === '배송일정변경') { _lk = [detailGet(it.detail, '기존배송일'), detailGet(it.detail, '변경배송일')].filter(isOrderLocked); }
    if (it.action === '신규코드발급' && !(/조식/.test(String(detailGet(it.detail, '서비스구분') || '')) || /조식/.test(String(it.branchName || '')))) {
      var _fb = String(detailGet(it.detail, '첫배송희망일') || '').slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(_fb) && isOrderLocked(_fb)) _lk = [_fb];
    }
    if (_lk.length) return Promise.reject(new Error(lockMsg(_lk)));
    if (it.action === '배송메모') {
      if (!it.branchId) return Promise.reject(new Error('거래처ID 없음'));
      var _mo = memoOnce(it.detail);
      var _nm = memoNewOf(it.detail);
      var _om = memoOldOf(it.detail);
      var _onceN = _mo.t ? ' · 1회성 요청 전달' + (_mo.d ? '(' + _mo.d.slice(5).replace('-', '/') + ')' : '') : '';
      /* 메모는 그대로고 1회성 요청만 있는 건 — 오피스는 건드리지 않는다 */
      if (_mo.t && _om != null && (_om === '(없음)' ? '' : _om).trim() === String(_nm).trim()) return Promise.resolve('메모 변경 없음' + _onceN);
      var _mNote = '메모 반영';
      return getForm(it.branchId).then(function(f) {
        /* 예약 메모: 예약해 둔 사이 오피스 메모가 요청 당시와 달라졌으면 메모 전체를 덮어쓰지 않는다 (자동 반영 · [지금 반영] 공통).
           ① 줄을 추가만 한 예약 → 지금 메모 끝에 추가한 줄만 붙인다
           ② 기존 줄을 고치거나 지운 예약 → 반영하지 않고 사람에게 넘긴다 */
        var _curM = getVal(f, 'parkingMemo') || '';
        if (bookedOf(it) && _om != null && memoNorm(_curM) !== memoNorm(_om)) {
          var _mg = memoMerge(_om, _nm, _curM);
          if (_mg.delAll) { var _de = new Error(MEMO_DRIFT_MSG); _de.memoDrift = true; throw _de; }
          _nm = _mg.text;
          _mNote = '메모 반영 (그 사이 바뀐 메모 끝에 추가 ' + _mg.add + '줄)';
        }
        setVal(f, 'parkingMemo', _nm);
        return postForm(f);
      }).then(function() {
        return _mNote + _onceN;
      });
    }
    if (it.action === '배송일정생성' || it.action === '배송일정변경' || it.action === '배송일정삭제') {
      if (!it.branchId) return Promise.reject(new Error('거래처ID 없음'));
      return resolveSid(it.branchId, it.branchName).then(function(ids) {
        if (!ids.length) throw new Error('스낵24 서비스 없음 (거래처명 확인 필요)');
        var sid = ids[0];
        if (it.action === '배송일정생성') {
          var gds = String(detailGet(it.detail, '배송일') || '').split(',').map(function(x) { return x.trim(); }).filter(Boolean);
          if (!gds.length) throw new Error('배송일 없음');
          var gch = Promise.resolve();
          gds.forEach(function(dv) { gch = gch.then(function() { return createDelivery(sid, dv); }); });
          return gch.then(function() { return gds.join(', ') + ' 생성' + cureNote(gds); });
        }
        if (it.action === '배송일정변경') {
          var od = detailGet(it.detail, '기존배송일'),
            nd = detailGet(it.detail, '변경배송일');
          return getScheduleEvents(sid).then(function(evs) {
            var ev = evs.filter(function(e) {
              return e.deliveryDate === od;
            });
            if (!ev.length) throw new Error(od + ' 배송 없음');
            var omr = orderedMsg(ev[0], od);
            if (omr) throw new Error('⛔ 발주 생성 후 변경 차단 — ' + omr);
            return moveDelivery(sid, ev[0].orderScheduleId, nd).then(function() {
              return od + '→' + nd + ' 변경' + cureNote([nd]);
            });
          });
        }
        return getScheduleEvents(sid).then(function(evs) {
          var xds = String(detailGet(it.detail, '삭제일') || '').split(',').map(function(x) { return x.trim(); }).filter(Boolean);
          if (!xds.length) throw new Error('삭제일 없음');
          var ch = Promise.resolve();
          var done = [];
          var blocked = [];
          xds.forEach(function(dv) {
            var ev = evs.filter(function(e) { return e.deliveryDate === dv; });
            var bl = ev.filter(function(e) { return !!e.orderId; });
            if (bl.length) { blocked.push(dv + '(' + (bl[0].orderStatus || '발주생성') + ')'); return; }
            ev.forEach(function(e) { ch = ch.then(function() { return deleteDelivery(sid, e.orderScheduleId, dv); }); });
            if (ev.length) done.push(dv);
          });
          if (blocked.length) throw new Error('⛔ 발주 생성 후 삭제 차단 — ' + blocked.join(', ') + ' · 출고 취소는 CS/개발팀 경로로');
          return ch.then(function() { return (done.length ? done.join(', ') : '(대상 없음)') + ' 삭제'; });
        });
      });
    }
    if (it.action === '배송주기변경') {
      if (!it.branchId) return Promise.reject(new Error('거래처ID 없음'));
      return resolveSid(it.branchId, it.branchName).then(function(ids) {
        if (!ids.length) throw new Error('스낵24 서비스 없음 (거래처명 확인 필요)');
        var sid = ids[0];
        var cyc = detailGet(it.detail, '변경주기');
        if (cyc.indexOf('계획일정없음') > -1) cyc = '계획일정없음';
        var daysRaw = detailGet(it.detail, '변경요일') || detailGet(it.detail, '배송요일');
        var days = daysRaw ? daysRaw.split(',').map(function(s) {
          return s.trim().charAt(0);
        }).filter(Boolean) : [];
        if (!cyc) throw new Error('변경주기 없음');
        var noGen = (cyc === '계획일정없음' || cyc === '수기일정생성');
        /* 희망일이 미래면 새 주기는 희망일부터(배송시작일=희망일). 재생성이 지워버린 희망일 전 기존 배송은 다시 만들어 둔다 */
        var d1 = d1Of(it), tNow = todayStr(), begin = (d1 && d1 > tNow) ? d1 : '';
        /* 반영예정일은 '배송일'이 아니라 '이 날부터 새 주기' 기준일이다. 묻지 않고 조용히 처리:
           새 주기 시작 = max(반영예정일, 발주 마감 다음 날). 그 전에 잡혀 있던 기존 배송은 아래 keep 로직으로 그대로 둔다.
           → 발주가 이미 나간(또는 마감된) 날짜는 어떤 경우에도 새 주기로 바뀌지 않는다. */
        var cmin = cutoffMinDate();
        if (!begin || begin < cmin) { begin = cmin; it._cutShift = cmin; }
        var keep = [];
        return (noGen ? Promise.resolve(null) : schedWindowGuard(sid)).then(function() {
          return begin ? getScheduleEvents(sid).then(function(evs) { keep = (evs || []).filter(function(e) { return e.deliveryDate >= tNow && e.deliveryDate < begin; }).map(function(e) { return e.deliveryDate; }); }).catch(function() {}) : null;
        }).then(function() {
          return driveCycle(sid, cyc, days, begin || undefined);
        }).then(function() {
          if (!begin || !keep.length) return;
          return waitScheduleReady(sid, 5).then(function(evs) {
            var have = {}; (evs || []).forEach(function(e) { have[e.deliveryDate] = 1; });
            var ch = Promise.resolve(), back = [];
            keep.forEach(function(d) { if (!have[d]) ch = ch.then(function() { return createDelivery(sid, d).then(function() { back.push(d); }).catch(function() {}); }); });
            return ch.then(function() { if (back.length) it._keptBack = back; });
          });
        }).then(function() {
          if (noGen) { return cyc + ' 재생성'; }
          /* 사후 검증 — 재생성 후 오늘 이후 일정이 실제로 찍혔는지 확인. 0건이면 승인 실패로 남긴다 */
          return waitScheduleReady(sid, 5).then(function(evs) {
            var t = todayStr();
            var fut = (evs || []).filter(function(e) { return e.deliveryDate >= t; });
            if (!fut.length) { throw new Error('주기를 재생성했지만 일정이 0건입니다 — [영업 > 서비스 > 정보수정]의 배송일정 생성기간을 확인하세요.'); }
            var _cn = cureNote(fut.map(function(e) { return e.deliveryDate; }).filter(function(d) { return !begin || d >= begin; }));
            return cyc + (days.length ? '(' + days.join(',') + ')' : '') + ' 재생성 (' + fut.length + '건 확인)' + (begin ? ' · ' + begin + '부터' : '') + (it._keptBack ? ' · 희망일 전 기존배송 유지 ' + it._keptBack.join(',') : '') + _cn;
          });
        });
      });
    }
    if (it.action === '신규코드발급') {
      if (!it.branchId) return Promise.reject(new Error('거래처ID 없음'));
      var driver = it._driver || '';
      var begin = detailGet(it.detail, '첫배송희망일');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(begin)) {
        var mm = String(it.detail).match(/첫배송일[^:]*:\s*(\d{4}-\d{2}-\d{2})/);
        begin = mm ? mm[1] : '';
      }
      var cyc2 = detailGet(it.detail, '요청주기');
      if (cyc2.indexOf('계획일정없음') > -1) cyc2 = '계획일정없음';
      var draw = detailGet(it.detail, '정기배송요일');
      var days2 = draw ? draw.split(',').map(function(s) {
        return s.trim().charAt(0);
      }).filter(Boolean) : [];
      if (/조식/.test(String(detailGet(it.detail, '서비스구분') || '')) || /조식/.test(String(it.branchName || ''))) {
        // 조식: 주기(정기배송)는 조식팀이 별도 입력 → 물류승인은 우린배송담당(코드)만 반영, 서비스매칭·주기생성 생략
        var chainJ = Promise.resolve();
        if (driver) {
          chainJ = chainJ.then(function() {
            return getForm(it.branchId).then(function(f) {
              setVal(f, 'woolinDriver', driver);
              return postForm(f);
            });
          });
        }
        return chainJ.then(function() {
          return '우린담당=' + (driver || '-') + ' · 주기=조식(조식팀 별도입력) · 배송시작일=' + (begin || '-');
        });
      }
      return resolveServiceIds(it.branchId).then(function(ids) {
        // 스케줄이 있으면 그걸로, 없으면(신규) 서비스목록에서 거래처명+활동으로 serviceId 조회
        return ids.length ? ids : resolveServicesByName(it.branchName);
      }).then(function(ids) {
        if (!ids.length) throw new Error('서비스 없음 (스케줄·서비스목록 모두 매칭 실패) — 거래처명 확인 필요');
        var sid = ids[0];
        var chain = Promise.resolve();
        if (driver) {
          chain = chain.then(function() {
            return getForm(it.branchId).then(function(f) {
              setVal(f, 'woolinDriver', driver);
              return postForm(f);
            });
          });
        }
        var okBegin = begin && begin.length === 10;
        var begin1 = okBegin ? (begin.slice(0, 8) + '01') : begin;
        var noGen = (cyc2 === '계획일정없음' || cyc2 === '수기일정생성');
        if (cyc2) {
          if (!noGen) { chain = chain.then(function() { return schedWindowGuard(sid); }); }
          chain = chain.then(function() {
            return driveCycle(sid, cyc2, days2, begin1);
          });
          if (okBegin && noGen) {
            /* 수기/계획없음도 영업이 미리 만든 주기(예: 매일)로 첫배송일 전 일정이 남아 있을 수 있다 → 먼저 지우고 첫배송일 생성 */
            chain = chain.then(function() { return getScheduleEvents(sid); }).then(function(evs0) {
              var t0 = todayStr(), ch0 = Promise.resolve();
              (evs0 || []).filter(function(e) { return e.deliveryDate >= t0 && e.deliveryDate < begin && !e.orderId; }).forEach(function(e) { ch0 = ch0.then(function() { return deleteDelivery(sid, e.orderScheduleId, e.deliveryDate).catch(function() {}); }); });
              return ch0;
            }).then(function() { return createDelivery(sid, begin); });
          } else if (okBegin) {
            chain = chain.then(function() {
              return waitScheduleReady(sid, 7);
            }).then(function(evs) {
              /* 첫배송일 이전 일정 정리.
                 - 과거 날짜: 서버가 삭제를 거부한다(HTTP 500). 주문도 안 붙으니 건너뛴다.
                 - 미래 날짜 중 삭제 실패(거래명세 연결 등): 모아서 날짜까지 알려주고 승인은 대기로 남긴다.
                 예전엔 삭제 하나 실패하면 어떤 날짜인지도 모른 채 승인 전체가 죽었다. */
              /* 방금 driveCycle 로 생성된 행은 서버 후처리가 도는 동안 삭제가 500으로 튕긴다
                 (같은 행을 몇 분 뒤 손으로 지우면 정상 삭제됨 = 타이밍 문제).
                 → 2초 기다렸다 시작하고, 건별로 실패 시 2초 간격 재시도 3회. 순차 실행. */
              var t = todayStr();
              var targets = [], failed = [];
              var hasFirst = false;
              (evs || []).forEach(function(e) {
                if (e.deliveryDate === begin) { hasFirst = true; }
                if (e.deliveryDate >= begin) { return; }
                if (e.deliveryDate < t) { return; }
                targets.push(e);
              });
              function delRetry(e, tries) {
                return deleteDelivery(sid, e.orderScheduleId, e.deliveryDate).catch(function(err) {
                  if (tries <= 0) { failed.push(e.deliveryDate); return; }
                  return new Promise(function(rs) { setTimeout(rs, 2000); }).then(function() { return delRetry(e, tries - 1); });
                });
              }
              var ch = new Promise(function(rs) { setTimeout(rs, targets.length ? 2000 : 0); });
              targets.forEach(function(e) { ch = ch.then(function() { return delRetry(e, 3); }); });
              return ch.then(function() {
                if (failed.length) {
                  failed.sort();
                  throw new Error('첫배송일(' + begin + ') 이전 일정 삭제 실패: ' + failed.join(', ') + '\n재시도까지 실패했습니다. 오피스 배송일정에서 해당 날짜를 직접 삭제한 뒤, 패널에서 다시 승인하세요.\n(다시 승인해도 주기 재생성으로 같은 날짜가 다시 생기니, 승인 → 실패 시 그때 지우는 순서가 맞습니다)');
                }
                if (!hasFirst) { return createDelivery(sid, begin); }
              }).then(function() {
                /* 2차 확인 — 서버 후처리로 뒤늦게 생기는 첫배송일 이전 일정(예: 첫배송 10/22인데 10/19 월요일이 남음)을 한 번 더 지운다 */
                return new Promise(function(rs) { setTimeout(rs, 2500); }).then(function() { return getScheduleEvents(sid); }).then(function(evs2) {
                  var late = (evs2 || []).filter(function(e) { return e.deliveryDate >= t && e.deliveryDate < begin; });
                  /* 첫배송일이 정기요일이 아닌 날이면 그 '슬롯'의 정기배송은 뺀다 — 매월1회는 같은 달의 다른 정기일, 그 외(매월2~4회·매주·격주)는 같은 주(월~일)의 정기일.
                     예) 매월1회_넷째주 금 · 첫배송 10/20(화) → 10/23(금)까지 생성되면 한 달에 두 번 → 10/23 삭제 */
                  var dupes = firstSlotDupes(evs2 || [], begin, cyc2);
                  var ch2 = Promise.resolve(), bad = [], cut = [];
                  late.concat(dupes).forEach(function(e) { ch2 = ch2.then(function() { return deleteDelivery(sid, e.orderScheduleId, e.deliveryDate).then(function() { if (dupes.indexOf(e) > -1) cut.push(e.deliveryDate); }).catch(function() { bad.push(e.deliveryDate); }); }); });
                  return ch2.then(function() {
                    if (bad.length) throw new Error('첫배송일(' + begin + ') 기준 정리 실패: ' + bad.sort().join(', ') + ' — 오피스에서 직접 삭제 후 다시 승인하세요.');
                    if (cut.length) it._slotCut = cut.sort();
                  });
                });
              });
            });
          }
        }
        return chain.then(function() {
          return '우린담당=' + (driver || '-') + ' · 주기=' + (cyc2 ? cyc2 + (days2.length ? '(' + days2.join(',') + ')' : '') : '-') + ' · 첫배송=' + (begin || '-') + ' · 주기시작=' + (okBegin ? begin1 : '-') + (it._slotCut ? ' · 첫배송 대체로 제외=' + it._slotCut.join(',') : '');
        });
      });
    }
    if (it.action === '주소변경' || it.action === '거래처명변경' || it.action === '담당자변경' || it.action === '코스변경' || it.action === '피킹방법변경') {
      var d1 = detailGet(it.detail, '반영예정일') || detailGet(it.detail, 'D1반영예정일') || workdayD1Str();
      var wk = ['일', '월', '화', '수', '목', '금', '토'];
      var dp = d1.split('-');
      var dow = (dp.length === 3) ? (wk[new Date(+dp[0], +dp[1] - 1, +dp[2]).getDay()] + '요일') : '';
      var extra = '';
      if (it.action === '주소변경' && it._newCourse) extra = ' · 코스변경=' + it._newCourse;
      if (it.action === '피킹방법변경') extra = ' · 피킹방식=' + (detailGet(it.detail, '피킹방식') || '-');
      return Promise.resolve(d1 + (dow ? ' ' + dow : '') + ' 위펀오피스 반영예정' + extra);
    }
    if (it.action === '배송시간문의') {
      /* 승인 = 조회해서 회신. 오피스에 쓰는 건 없다. */
      var dday = todayStr();
      return dtSchedules(it.branchName, dday).then(function(rows) {
        var mine = rows.filter(function(r) { return nn(r.branch).indexOf(nn(it.branchName)) > -1; });
        if (!mine.length) { mine = rows; }
        if (!mine.length) { return '금일 배송 배정 없음 (배송일이 아니거나 일정 미등록)'; }
        var r0 = mine.filter(function(x) { return x.status === '완료'; })[0] || mine[0];
        return dtManagerId(r0.driver, dday).then(function(mi) {
          var base = ['상태 ' + (r0.status || '-'), '기사 ' + (r0.driver || '-') + (r0.course ? '(' + r0.course + ')' : '')];
          if (r0.meridiem && r0.meridiem !== '없음') { base.push(r0.meridiem + ' 배송'); }
          if (r0.seq) { base.push('순번 ' + r0.seq); }
          if (!mi.mid) { return base.join(' · '); }
          return dtStop(mi.mid, dday, it.branchName).then(function(st) {
            if (st.start) { base.push('업무시작 ' + st.start); }
            if (st.done) { base.push('완료 ' + st.done); }
            (st.before || []).forEach(function(u) { base.push('진열전 ' + u); });
            (st.after || []).forEach(function(u) { base.push('진열후 ' + u); });
            return base.join(' · ');
          });
        });
      }).catch(function(e) { return '조회 실패: ' + ((e && e.message) || e); });
    }
    if (it.action === '수기피킹') {
      return Promise.resolve('수기피킹 요청 (피킹팀 처리)');
    }
    if (it.action === '재고조사변경') { return invApplyReq(it); }
    return Promise.reject(new Error('알 수 없는 작업'));
  }

  function approve(it, btn) {
    if (!it || btn.disabled) return;
    editedApply(it);
    /* AI 반려인데 승인(예약 승인 포함)하면 사유를 받는다. 이미 예약 승인된 건은 그때 받았으니 다시 묻지 않는다 */
    if (!bookedDate(it) && !aijAskWhy(it.id, '승인', false)) return;
    if (it.action === '배송VOC') { vocApprove(it, btn); return; }   /* 협력사 확인 요청 선택창 */
    var passthru = (it.action === '주소변경' || it.action === '거래처명변경' || it.action === '담당자변경' || it.action === '피킹방법변경');
    if (it.action === '신규코드발급') {
      /* 영업이 요일을 비워 보낸 건 — 그냥 승인하면 주기만 돌고 요일이 없어 일정이 안 찍힌다.
         [수정승인]에서 금→목→화 캐파 순으로 요일(·첫배송일)을 넣고 승인하게 막는다. */
      var cycN = String(detailGet(it.detail, '요청주기') || '');
      var dayN = String(detailGet(it.detail, '정기배송요일') || '').split(',').filter(Boolean);
      var isJ = /조식/.test(String(detailGet(it.detail, '서비스구분') || '')) || /조식/.test(String(it.branchName || ''));
      if (!isJ && cycN && !/^(매일|수기일정생성|계획일정없음)$/.test(cycN) && !dayN.length) {
        alert('배송요일이 지정되지 않은 이관 건입니다.\n\n[수정승인]을 눌러 배송요일(캐파 순: 금 → 목 → 화)과 첫 배송희망일을 넣은 뒤 승인하세요.');
        return;
      }
      var drv = prompt('우린배송담당(코스)을 입력하세요.\n거래처 배송정보의 우린배송담당에 반영됩니다.', '');
      if (drv === null) return;
      it._driver = drv.trim();
    }
    if (it.action === '주소변경') {
      if (confirm('코스를 바꾸시겠습니까?\n(주소 변경으로 배송코스가 달라지면 새 코스를 입력하세요)')) {
        var nc = prompt('새 코스(우린배송담당)를 입력하세요.', it.course || '');
        if (nc !== null && nc.trim()) it._newCourse = nc.trim();
      }
    }
    var pick = (it.action === '수기피킹');
    var cmP = pick && cmIs(it);
    if (cmP) {
      var cmL = cmLines(it.detail), cmNo = cmL.filter(function(x) { return !x.mode; });
      if (cmNo.length) { alert('출고 구분이 없는 품목이 있습니다 — 요청내용 칸에서 풀필 출고 / 직송을 먼저 골라 주세요.\n\n· ' + cmNo.map(function(x) { return x.name; }).join('\n· ')); return; }
      var cmD = cmDateOf(it.detail);
      if (cmLate(cmD) && !confirm('⛔ 발주 마감이 지난 요청입니다.\n\n배송일 ' + cmD + ' · 발주 마감 ' + cmDeadline(cmD) + ' (2영업일 전 14시)\n매입처가 배송일 전에 입고하지 못할 수 있습니다.\n\n물류팀 판단으로 그래도 승인할까요?')) { return; }
    }
    var dtq = (it.action === '배송시간문의');
    /* 배송주기변경은 승인하는 순간 오피스에 반영된다 → 반영 희망일이 남았으면 그날 승인해야 한다 */
    /* 반영일이 아직 남은 주기변경 → 오피스는 그대로 두고 '예약승인'만 기록한다 */
    if (canBook(it) && !it._runBooked && dayGap(bookApplyDate(d1Of(it), it.action)) > 0 && !bookedDate(it)) {
      var bd = bookApplyDate(d1Of(it), it.action);
      var _bm = it.action === '배송메모';
      if (!confirm('[' + it.action + '] 예약 승인\n' + (it.branchName || '') + '\n' + (_bm ? '새 메모: ' + memoNewOf(it.detail) : addDow(it.detail || '')) +
          '\n\n' + bookMsg(d1Of(it), bd, it.action) + '\n희망일 전 배송은 기존 ' + (_bm ? '메모' : '주기') + ' 그대로 유지됩니다. [예약] 탭에서 볼 수 있습니다.\n\n진행할까요?')) { return; }
      btn.disabled = true;
      var ob = btn.textContent;
      btn.textContent = '예약 중…';
      var nd = String(it.detail || '');
      nd = (nd ? nd + ' · ' : '') + '예약승인: ' + bd + '(' + (REQ.name || '물류') + ')';
      editDetail(it.id, nd, REQ.name || '').then(function() {
        toast('✓ 예약 승인 · ' + bd + ' 반영 예정', '#0a7d47');
        try { viewReview(); } catch (_bk) { afterDecide(it.id); }
      }).catch(function(e) {
        btn.disabled = false;
        btn.textContent = ob;
        alert('예약 등록 실패: ' + (e && e.message || e));
      });
      return;
    }
    /* 예약된 건을 예약일 전에 수동 승인 → 앞당겨 반영되는 것이니 한 번 더 확인 */
    if (canBook(it) && !it._runBooked && it.action === '배송메모' && bookedDate(it) && dayGap(bookedDate(it)) > 0) {
      if (!confirm('⚠ 예약 건 조기 반영\n' + (it.branchName || '') + '\n\n이 메모는 ' + bookedDate(it) + '(D-' + dayGap(bookedDate(it)) + ') 10시 자동 반영으로 예약돼 있습니다.\n' +
          '지금 반영하면 희망일(' + d1Of(it) + ') 전 배송에도 새 메모가 나갑니다.\n\n그래도 지금 반영할까요?')) { return; }
      it._runBooked = true;
    }
    if (canBook(it) && !it._runBooked && bookedDate(it) && dayGap(bookedDate(it)) > 0) {
      if (!confirm('⚠ 예약 건 조기 반영\n' + (it.branchName || '') + '\n\n이 건은 ' + bookedDate(it) + '(D-' + dayGap(bookedDate(it)) + ') 10시 자동 반영으로 예약돼 있습니다.\n' +
          '지금 반영해도 희망일(' + d1Of(it) + ') 전 배송은 되살려 두지만, 발주가 안 붙은 날짜는 빠질 수 있습니다.\n\n' +
          '요청자가 "지금부터 바꿔달라"고 한 게 확실할 때만 진행하세요.\n(날짜만 당기려면 [날짜·내용 수정]에서 희망일을 고치는 게 안전합니다)\n\n그래도 지금 반영할까요?')) { return; }
      it._runBooked = true;
    }
    var cfmMsg = (it.action === '배송취소') ? dcApproveMsg(it) : dtq ? ('[배송시간문의] 확인 회신\n' + (it.branchName || '') + '\n\n금일 배송 배정·완료시각·진열사진을 조회해 요청자에게 회신합니다.\n(오피스에 반영되는 것은 없습니다)\n\n진행할까요?') : cmP ? ('[위펀커머스 전산발주] 승인\n' + (it.branchName || '') + '\n배송일 ' + ((/배송일:\s*(\d{4}-\d{2}-\d{2})/.exec(it.detail || '') || [])[1] || '') + '\n\n' + cmLines(it.detail).map(function(x) { return '· ' + x.name + ' ' + x.ea + 'EA — ' + (x.mode === '풀필' ? '풀필 출고' : '직송'); }).join('\n') + '\n\n승인하면 시너지 상온 발주가 매입처별로 한 번 등록됩니다.\n(풀필 비고 「위펀커머스-루트원」 · 직송 비고 「위펀커머스-직송」)\n진행할까요?') : pick ? ('[수기피킹] 완료 처리\n' + (it.branchName || '') + '\n\n피킹팀 처리 완료로 표시하고 요청자에게 알립니다.\n진행할까요?') : passthru ? ('[' + it.action + '] 검토 승인(접수)\n' + (it.branchName || '') + '\n' + addDow(it.detail || '') + (it._newCourse ? '\n코스변경 → ' + it._newCourse : '') + '\n\n승인하면 자회사 코드전달로 접수됩니다.\n반영예정일: ' + (d1Of(it) || workdayD1Str()) + (dayGap(d1Of(it)) > 0 ? ' (D-' + dayGap(d1Of(it)) + ' · 그날 전날까지 코드전달 엑셀에 안 담깁니다)' : '') + '\n진행할까요?') : ('[' + it.action + '] 승인 · 위펀 오피스에 반영\n' + (it.branchName || '') + '\n' + addDow(it.detail || '') + '\n\n진행할까요?');
    if (!confirm(cfmMsg)) return;
    btn.disabled = true;
    var orig = btn.textContent;
    btn.textContent = '처리중…';
    var rj = btn.parentNode && btn.parentNode.querySelector('.__wpRj');
    if (rj) rj.disabled = true;
    (cmP ? cmPriceParam(it.detail) : Promise.resolve(null)).then(function(pp) {
      return runActionCore(it).then(function(note) {
        return decideReq(it.id, '완료', note || '', it.slackTs, pp || undefined);
      });
    }).then(function(dj) {
      if (cmP && dj && dj.po && dj.po.st === 'done' && dj.po.so && !dj.po.so.ok) { setTimeout(function() { alert('승인 · 시너지 발주는 됐지만 매출 전표 · 주문이 안 만들어졌습니다.\n\n' + (dj.po.text || '') + '\n\n완료 목록에서 [시너지 발주 다시 보내기]를 눌러 주세요.'); }, 50); }
      if (cmP && dj && dj.po && dj.po.st !== 'done') { setTimeout(function() { alert('승인은 됐지만 시너지 발주는 들어가지 않았습니다.\n\n' + (dj.po.text || '') + '\n\n완료 목록에서 [시너지 발주 다시 보내기]를 누르거나 시너지에 직접 발주해 주세요.'); }, 50); }
      autoSentIfNotTarget(it);
      toast(dtq ? '✓ 배송시간 확인 회신됐습니다' : pick ? '✓ 수기피킹 완료 처리됐습니다' : (passthru ? ('✓ ' + it.action + ' 접수 · ' + (d1Of(it) || workdayD1Str()) + ' 반영 예정') : ('✓ ' + it.action + ' 완료 처리됐습니다')), '#0a7d47');
      afterDecide(it.id);
    }).catch(function(e) {
      if (e && e.cmPrice) { btn.disabled = false; btn.textContent = orig; if (rj) rj.disabled = false; alert(e.message); return; }
      btn.textContent = '확인 중…';
      afterWriteFail(e, it.id, '✓ ' + it.action + ' 완료 (응답 지연 → 서버에서 확인됨)', it.action + ' 반영 실패', function(msg) {
        toast(msg, '#0a7d47');
        afterDecide(it.id);
      }, function(msg) {
        btn.disabled = false;
        btn.textContent = orig;
        if (rj) rj.disabled = false;
        alert(msg);
      });
    });
  } /* 신규코드발급 승인 — 물류승인 1단계로 완료. 설비 요청건은 슬랙에서 자산담당 확인요청이 함께 나감 */
  function approveStage(it, stage, btn) {
    if (!it || btn.disabled) return;
    stage = '물류';
    editedApply(it);
    /* 요일 없는 신규코드발급은 승인 차단 — 주기만 돌고 일정이 안 찍힌다. [수정승인]에서 요일(금→목→화)·첫배송일 넣고 승인 */
    var cycS = String(detailGet(it.detail, '요청주기') || '');
    var dayS = String(detailGet(it.detail, '정기배송요일') || '').split(',').filter(Boolean);
    var isJS = /조식/.test(String(detailGet(it.detail, '서비스구분') || '')) || /조식/.test(String(it.branchName || ''));
    if (!isJS && cycS && !/^(매일|수기일정생성|계획일정없음)$/.test(cycS) && !dayS.length) {
      alert('⛔ 배송요일이 없는 신규코드발급입니다.\n\n주기 ' + cycS + '만 있고 요일이 없어 승인하면 일정이 안 찍힙니다.\n[수정승인]을 눌러 배송요일(캐파 순: 금 → 목 → 화)과 첫 배송희망일을 넣은 뒤 승인하세요.');
      return;
    }
    if (!isJS && cycS && !/^(매일|수기일정생성|계획일정없음)$/.test(cycS)) {
      var bgS = String(detailGet(it.detail, '첫배송희망일') || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(bgS)) { alert('⛔ 첫 배송희망일이 없는 신규코드발급입니다.\n[수정승인]에서 첫 배송희망일을 넣은 뒤 승인하세요.'); return; }
    }
    var drv = prompt('우린배송담당(코스)을 입력하세요.\n거래처 배송정보의 우린배송담당에 반영됩니다.', '');
    if (drv === null) return;
    it._driver = drv.trim();
    var _eqm = /요청설비:\s*([^·]*)/.exec(it.detail || '');
    var _eq = (_eqm && _eqm[1].trim() !== '없음') ? _eqm[1].trim() : '';
    if (!confirm('[물류승인] ' + (it.branchName || '') + '\n우린담당·주기·배송시작일을 오피스에 반영하고 요청을 완료 처리합니다.' + (_eq ? '\n\n설비 요청건 → 슬랙에 @자산관리 확인요청이 함께 발송됩니다.\n · ' + _eq : '') + '\n\n진행할까요?')) return;
    btn.disabled = true;
    var o = btn.textContent;
    btn.textContent = '처리중…';
    var chain = runActionCore(it);
    chain.then(function(note) {
      return decideStage(it.id, stage, note || '', it.slackTs);
    }).then(function() {
      toast(stage + '승인 처리됐습니다', '#0a7d47');
      afterDecide(it.id);
    }).catch(function(e) {
      btn.textContent = '확인 중…';
      /* 물류승인은 완료 처리되지만, 응답이 깨진 경우 처리메모의 '물류승인:' 표시로도 판정 */
      if (e && e.badResponse) {
        reqStatus(it.id).then(function(r) {
          if (r && (String(r.memo || '').indexOf(stage + '승인:') > -1 || (r.status && r.status !== '대기'))) {
            toast(stage + '승인 처리됐습니다 (응답 지연 → 서버에서 확인됨)', '#0a7d47');
            afterDecide(it.id);
            return;
          }
          btn.disabled = false; btn.textContent = o;
          alert(stage + '승인 실패: ' + (e.message || e) + '\n\n서버 확인 결과 아직 반영 안 됐습니다. 다시 시도하세요.');
        }).catch(function() {
          btn.disabled = false; btn.textContent = o;
          alert(stage + '승인 실패: ' + (e.message || e) + '\n\n반영 여부를 확인하지 못했습니다. 목록을 새로고침해 상태를 먼저 확인하세요.');
        });
        return;
      }
      btn.disabled = false;
      btn.textContent = o;
      alert(stage + '승인 실패: ' + (e && e.message || e));
    });
  } /* ---------- 프로필 ---------- */
  function loadProfile() {
    return fetch('/office/common/popup/profile').then(function(r) {
      return r.text();
    }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      REQ.name = (doc.querySelector('[name="name"]') || {}).value || '';
      REQ.email = (doc.querySelector('[name="email"]') || {}).value || '';
      doc.querySelectorAll('th,td,label,dt,div,span').forEach(function(el) {
        if (el.children.length === 0 && el.innerText && el.innerText.replace(/\s+/g, '') === '시스템상부서') {
          var n = el.nextElementSibling;
          if (n) REQ.dept = n.innerText.replace(/\s+/g, ' ').trim();
        }
      });
      document.getElementById('__wpWho').innerHTML = '요청자 · <b>' + esc(REQ.dept) + '</b> / <b>' + esc(REQ.name) + '</b> (' + esc(REQ.email) + ')';
      try { if (REQ.email) localStorage.setItem('__wpProfile', JSON.stringify({ name: REQ.name, email: REQ.email, dept: REQ.dept })); } catch (e) {}
    }).catch(function() {
      document.getElementById('__wpWho').textContent = '요청자 정보를 불러오지 못했습니다(로그인 확인).';
    });
  }

  function ensureProfile() {
    return REQ.email ? Promise.resolve() : loadProfile();
  } /* ================= 배송정보 일괄입력(관리자) ================= */
  function loadScript(src) {
    return new Promise(function(res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = function() {
        rej(new Error('스크립트 로드 실패: ' + src));
      };
      document.head.appendChild(s);
    });
  }

  function ensureXLSX() {
    return window.XLSX ? Promise.resolve() : loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
  }
  function ensureExcel() {
    return window.ExcelJS ? Promise.resolve() : loadScript('https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js');
  }
  function xlsxDownload(rows, cols, sheetName, filename) {
    return ensureExcel().then(function() {
      var wb = new ExcelJS.Workbook();
      var ws = wb.addWorksheet(sheetName);
      var head = rows[0] || [];
      function sameAsHead(r) {
        if (!r || r.length !== head.length) return false;
        for (var i = 0; i < head.length; i++) { if (String(r[i] == null ? '' : r[i]) !== String(head[i] == null ? '' : head[i])) return false; }
        return true;
      }
      rows.forEach(function(r, ri) {
        var row = ws.addRow(r);
        if (ri === 0 || sameAsHead(r)) {
          row.eachCell({ includeEmpty: true }, function(cell) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
            cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
          });
        }
      });
      var ncol = head.length;
      rows.forEach(function(r) { if (r && r.length > ncol) ncol = r.length; });
      for (var c = 0; c < ncol; c++) {
        var w = 6;
        rows.forEach(function(r) { var v = String(r && r[c] != null ? r[c] : ''); var len = 0; for (var x = 0; x < v.length; x++) { len += v.charCodeAt(x) > 127 ? 2 : 1; } if (len > w) w = len; });
        ws.getColumn(c + 1).width = Math.min(60, w + 2);
      }
      return wb.xlsx.writeBuffer();
    }).then(function(buf) {
      var blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function() { if (a.parentNode) a.remove(); URL.revokeObjectURL(a.href); }, 1200);
    });
  }

  function ensurePostcode() {
    return (window.daum && window.daum.Postcode) ? Promise.resolve() : loadScript('https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js')   /* t1.daumcdn.net 2026-11-30 종료 → kakaocdn (카카오 안내) */;
  }

  function getForm(id, _retry) {
    return fetch('/office/sales/branch/update/' + id).then(function(r) {
      return r.text();
    }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var form = doc.querySelector('form');
      if (!form) throw new Error('수정 폼을 열 수 없음(권한/로그인 확인)');
      return form;
    }).catch(function(e) {
      if (!_retry) { return new Promise(function(rs) { setTimeout(rs, 700); }).then(function() { return getForm(id, true); }); }
      throw e;
    });
  }

    function fixAgreementDoc(root, jq) {
    try {
      var radios = [].slice.call(root.querySelectorAll('input[type=radio]'));
      var yak = null, muyak = null;
      radios.forEach(function(rr) {
        var lt = '';
        if (rr.id) { var lb = root.querySelector('label[for="' + rr.id + '"]'); if (lb) lt = lb.textContent || ''; }
        if (!lt && rr.parentNode && rr.parentNode.tagName === 'LABEL') lt = rr.parentNode.textContent || '';
        if (!lt) { var nx = rr.nextSibling, acc = ''; while (nx && acc.length < 8) { acc += (nx.textContent || nx.nodeValue || ''); nx = nx.nextSibling; } lt = acc; }
        if (lt.indexOf('무약정') > -1) muyak = rr;
        else if (lt.indexOf('약정') > -1) yak = rr;
      });
      if (!(yak && muyak && yak.checked)) return false;
      var per = null;
      [].slice.call(root.querySelectorAll('input')).forEach(function(inp) {
        var nx = inp.nextSibling, acc = ''; while (nx && acc.length < 8) { acc += (nx.textContent || nx.nodeValue || ''); nx = nx.nextSibling; }
        if (acc.indexOf('개월') > -1) per = inp;
      });
      var pv = per ? parseInt(String(per.value).replace(/[^0-9]/g, ''), 10) : NaN;
      if (per && (!pv || pv <= 0)) {
        yak.checked = false;
        muyak.checked = true;
        if (jq) { try { jq(muyak).trigger('click'); jq(muyak).trigger('change'); } catch (_) {} }
        return true;
      }
    } catch (e) {}
    return false;
  }
  function postForm(form) {
    fixAgreementDoc(form, null);
    var fd = new FormData(form);
    form.querySelectorAll('select').forEach(function(s) {
      if (s.name && !fd.has(s.name)) {
        var o = s.querySelector('option[selected]');
        if (o) fd.set(s.name, o.value);
        else if (s.value) fd.set(s.name, s.value);
      }
    });
    return fetch('/office/sales/branch/update', {
      method: 'POST',
      body: new URLSearchParams(fd)
    }).then(function(r) {
      if (!r.ok) throw new Error('저장 실패 HTTP ' + r.status);
    });
  }

  function setVal(form, name, val) {
    var el = form.querySelector('[name="' + name + '"]');
    if (el) el.value = val;
  }

  function getVal(form, name) {
    var el = form.querySelector('[name="' + name + '"]');
    return el ? el.value : '';
  }

  function parseFile(file) {
    return file.arrayBuffer().then(function(buf) {
      var wb = XLSX.read(buf, {
        type: 'array'
      });
      var ws = wb.Sheets['코드전달'];
      if (!ws) throw new Error("'코드전달' 시트가 없습니다.");
      var arr = XLSX.utils.sheet_to_json(ws, {
        header: 1,
        defval: ''
      });
      var out = [];
      arr.forEach(function(r, i) {
        if (i === 0) return; // 헤더행
        var a = norm(r[0]),
          b = norm(r[1]),
          c = norm(r[2]),
          d = norm(r[3]),
          f = norm(r[5]),
          g = norm(r[6]);
        if (d === '구분') return; // 혹시 남은 헤더
        var raw = d.split(/[,/·]/).map(function(p) {
          return p.trim();
        }).filter(Boolean);
        if (!raw.length && !a && !f) return; // 완전 빈 행만 무시
        var parts = [],
          bad = [];
        raw.forEach(function(p) {
          var n = normPart(p);
          if (VALID[n]) {
            if (parts.indexOf(n) < 0) parts.push(n);
          } else {
            bad.push(p);
          }
        });
        var invalid = (bad.length > 0) || (parts.length === 0);
        out.push({
          row: i + 1,
          name: a,
          addr: b,
          course: c,
          parts: parts,
          raw: d,
          hot: f,
          cold: g,
          kind: parts.indexOf('신규') > -1 ? '신규' : '변경',
          invalid: invalid,
          err: bad.length ? ('인식 불가 구분: ' + bad.join(',') + (raw.length ? ' (원본: ' + d + ')' : '')) : (parts.length === 0 ? '구분 값이 비어 있음' : '')
        });
      });
      return out;
    });
  }

  function splitAddr(b) {
    var main = b,
      detail = '';
    if (b.indexOf('\n') > -1) {
      var p = b.split('\n');
      main = p[0].trim();
      detail = p.slice(1).join(' ').trim();
    } else if (b.indexOf(')') > -1) {
      var i = b.indexOf(')');
      main = b.slice(0, i + 1).trim();
      detail = b.slice(i + 1).replace(/^[,\s]+/, '').trim();
    } else if (b.indexOf(',') > -1) {
      var q = b.split(',');
      main = q[0].trim();
      detail = q.slice(1).join(',').trim();
    } else {
      // 도로명(로/길 + 번호) → 뒤는 상세
      var rm = b.match(/^(.*?(?:로|길)\s?\d+(?:-\d+)?)\s+(\S.*)$/);
      // 지번(동/가/리/읍/면 + 번지) → 뒤는 상세 (예: "논현동 232-3 4층")
      if (!rm) rm = b.match(/^(.*?(?:동|가|리|읍|면|번지)\s*\d+(?:-\d+)?)\s+(\S.*)$/);
      // 최후: 첫 숫자블록(번지/번호) 뒤 공백+나머지
      if (!rm) rm = b.match(/^(.*?\d+(?:-\d+)?)\s+(\S.*)$/);
      if (rm) {
        main = rm[1].trim();
        detail = (rm[2] || '').trim();
      }
    }
    return {
      query: main.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(),
      detail: detail || '-'
    };
  }
  var SIDO = {
    '서울특별시': '서울',
    '부산광역시': '부산',
    '대구광역시': '대구',
    '인천광역시': '인천',
    '광주광역시': '광주',
    '대전광역시': '대전',
    '울산광역시': '울산',
    '세종특별자치시': '세종',
    '경기도': '경기',
    '강원특별자치도': '강원',
    '강원도': '강원',
    '충청북도': '충북',
    '충청남도': '충남',
    '전북특별자치도': '전북',
    '전라북도': '전북',
    '전라남도': '전남',
    '경상북도': '경북',
    '경상남도': '경남',
    '제주특별자치도': '제주'
  };

  function abbrevSido(a) {
    for (var k in SIDO) {
      if (a.indexOf(k) === 0) return SIDO[k] + a.slice(k.length);
    }
    return a;
  }

  function jusoLookup(query) {
    var key = localStorage.getItem('__wdbJusoKey');
    if (!key) return Promise.resolve(null);
    return new Promise(function(resolve) {
      var cb = '__wpJ' + Date.now();
      var to = setTimeout(function() {
        cleanup();
        resolve(null);
      }, 8000);

      function cleanup() {
        clearTimeout(to);
        delete window[cb];
        if (s.parentNode) s.parentNode.removeChild(s);
      }
      window[cb] = function(data) {
        cleanup();
        try {
          var c = data.results && data.results.common;
          if (c && String(c.errorCode) !== '0') {
            blog('⚠️ 주소API 오류(' + c.errorCode + '): ' + esc(c.errorMessage));
            return resolve(null);
          }
          var list = (data.results && data.results.juso) || [];
          if (!list.length) {
            blog('⚠️ 주소API 결과 없음: ' + esc(query));
            return resolve(null);
          }
          var qn = query.replace(/\s+/g, '');
          var m = list.filter(function(j) {
            return (j.roadAddrPart1 || '').replace(/\s+/g, '').indexOf(qn) > -1 || qn.indexOf((j.roadAddrPart1 || '').replace(/\s+/g, '')) > -1;
          });
          if (m.length !== 1) {
            if (list.length === 1) m = list;
            else return resolve(null);
          }
          var j = m[0];
          resolve({
            zonecode: j.zipNo,
            addr: abbrevSido(j.roadAddrPart1 + (j.roadAddrPart2 ? ' ' + j.roadAddrPart2.trim() : '')),
            bcode: j.admCd
          });
        } catch (e) {
          resolve(null);
        }
      };
      var s = document.createElement('script');
      s.src = 'https://business.juso.go.kr/addrlink/addrLinkApiJsonp.do?confmKey=' + encodeURIComponent(key) + '&currentPage=1&countPerPage=10&resultType=json&keyword=' + encodeURIComponent(query) + '&callback=' + cb;
      s.onerror = function() {
        cleanup();
        resolve(null);
      };
      document.head.appendChild(s);
    });
  }

  function widgetPick(query, label) {
    return ensurePostcode().then(function() {
      return new Promise(function(resolve) {
        var box = document.getElementById('__wpAddr');
        box.innerHTML = '<div style="border:2px solid #f0c000;border-radius:8px;padding:8px;margin:8px 0"><b>주소 선택</b> — ' + esc(label) + ' → <code>' + esc(query) + '</code> 맞는 결과 클릭.<div id="__wpPC" style="height:360px;margin-top:6px"></div></div>';
        new daum.Postcode({
          oncomplete: function(d) {
            box.innerHTML = '';
            resolve({
              zonecode: String(d.zonecode),
              addr: d.roadAddress || d.address,
              bcode: String(d.bcode)
            });
          }
        }).embed(document.getElementById('__wpPC'), {
          q: query,
          autoClose: false
        });
      });
    });
  }

  function pickAddress(query, label) {
    return jusoLookup(query).then(function(r) {
      return r || widgetPick(query, label);
    });
  }
  var BLOG = null;

  function blog(html) {
    if (BLOG) {
      BLOG.insertAdjacentHTML('beforeend', '<div>' + html + '</div>');
      BLOG.scrollTop = BLOG.scrollHeight;
    }
  }

  function badge(t, c) {
    return '<b style="color:' + c + '">' + t + '</b>';
  }

  function fail(r, why) {
    results.push([r.row, r.parts.join(','), r.name, '실패', why]);
    blog('❌ ' + esc(r.name) + ' — ' + badge('실패', '#b00') + ' · ' + esc(why));
  }

  function okk(r, msg) {
    results.push([r.row, r.parts.join(','), r.name, '성공', msg]);
    blog('✅ ' + esc(r.name) + ' — ' + badge('성공', '#0a7') + ' · ' + esc(msg));
  }

  function skip(r, msg) {
    results.push([r.row, r.parts.join(','), r.name, '스킵', msg]);
    blog('⏭️ ' + esc(r.name) + ' — ' + badge('스킵', '#888') + ' · ' + esc(msg));
  }

  function processRow(r) {
    if (r.invalid) return Promise.resolve(fail(r, r.err || '구분 인식 실패'));
    if (!r.parts.some(function(x) { return APPLY_PARTS[x]; })) {
      return Promise.resolve(skip(r, '오피스 반영 항목 없음 (' + r.parts.join(',') + '은 자회사/택배사 측 처리)'));
    }
    if (r.kind === '신규') {
      return searchBranch(r.name).then(function(list) {
        var m = list.filter(function(x) {
          return nn(x.name) === nn(r.name);
        });
        if (!m.length) return fail(r, '거래처 검색 결과 없음');
        if (m.length > 1) return fail(r, '동일 거래처명 ' + m.length + '건 — 수동 확인');
        var t = m[0];
        if (t.cc) {
          if (t.cc === r.hot + r.cold || t.cc === r.hot) return skip(r, '이미 등록됨 (점포코드 일치)');
          return fail(r, '점포코드가 이미 있음(' + t.cc + ') — 수동 확인');
        }
        return getForm(t.id).then(function(form) {
          setVal(form, 'woolinDriver', r.course);
          setVal(form, 'woolinClientCode', r.hot);
          setVal(form, 'eyClientCode', r.cold);
          setVal(form, 'deliveryType', r.course === '스낵택배' ? '택배' : '방문');
          return postForm(form).then(function() {
            okk(r, '배송담당 ' + r.course + ' · ' + r.hot + '/' + r.cold + ' · ' + (r.course === '스낵택배' ? '택배' : '방문'));
          });
        });
      });
    }
    return searchBranch(r.hot).then(function(list) {
      var m = list.filter(function(x) {
        return x.cc === r.hot + r.cold || x.cc === r.hot || (r.cold && x.cc.indexOf(r.hot) === 0 && x.cc.slice(-r.cold.length) === r.cold);
      });
      if (!m.length) return fail(r, '점포코드 ' + r.hot + ' 매칭 없음');
      var sp = null,
        ap = Promise.resolve(null);
      if (r.parts.indexOf('주소변경') > -1) {
        sp = splitAddr(r.addr);
        ap = pickAddress(sp.query, r.name);
      }
      return ap.then(function(ad) {
        var pt = [],
          chain = Promise.resolve();
        m.forEach(function(t) {
          chain = chain.then(function() {
            return getForm(t.id).then(function(form) {
              var msgs = [];
              if (r.parts.indexOf('코스변경') > -1) {
                var cur = getVal(form, 'woolinDriver');
                setVal(form, 'woolinDriver', r.course);
                msgs.push('코스 ' + cur + '→' + r.course);
                /* 배송방법은 조건 없이 항상 같이 맞춘다 (신규 일괄과 동일한 규칙).
                   예전엔 '스낵택배로/에서' 바뀔 때만 손대서, 택배 아닌 코스끼리 옮기면 옛 값이 남았다. */
                var dt = (r.course === '스낵택배') ? '택배' : '방문';
                setVal(form, 'deliveryType', dt);
                msgs.push('배송방법=' + dt);
              }
              if (r.parts.indexOf('거래처명') > -1) {
                setVal(form, 'name', r.name);
                msgs.push('거래처명 변경');
              }
              if (ad) {
                var det2 = (sp.detail && sp.detail !== '-') ? sp.detail : '';
                setVal(form, 'zonecode', ad.zonecode);
                setVal(form, 'address1', ad.addr);
                setVal(form, 'standardRegionCd', ad.bcode);
                setVal(form, 'address2', det2);
                msgs.push('주소 ' + ad.addr + ' (' + ad.zonecode + ')' + (det2 ? ' 상세:' + det2 : ' 상세:(없음)'));
              }
              return postForm(form).then(function() {
                pt.push('#' + t.id + ' ' + (msgs.join(', ') || '변경없음'));
              });
            });
          });
        });
        return chain.then(function() {
          okk(r, (m.length > 1 ? (m.length + '건 매칭 — 모두 반영 · ') : '') + pt.join(' | '));
        });
      });
    });
  }

  /* ---------- 배송일정 일괄 업로드 (주기변경·생성·변경·삭제) ----------
     300건 이상을 패널로 한 건씩 넣는 건 불가능하다. 엑셀로 받아서 순차 반영한다.
     요청큐/슬랙은 타지 않는다 — 물류팀 직접 반영이라 건별 알림이 오히려 소음이 된다. */
  var SB_ACTS = ['배송주기변경', '배송일정생성', '배송일정변경', '배송일정삭제'];

  /* 엑셀 날짜는 serial(숫자) 그대로 받아 XLSX.SSF 로 푼다.
     cellDates:true + Date.getDate() 조합은 KST(+9)에서 하루 당겨진다
     (SheetJS 가 만든 Date 가 로컬 자정 직전이라 날짜가 하나 내려감) → 쓰지 말 것. */
  function sbP2(n) { return (n < 10 ? '0' : '') + n; }
  function sbD(v) {
    if (typeof v === 'number' && isFinite(v) && v > 0) {
      var dc = (window.XLSX && XLSX.SSF && XLSX.SSF.parse_date_code) ? XLSX.SSF.parse_date_code(v) : null;
      if (dc && dc.y) { return dc.y + '-' + sbP2(dc.m) + '-' + sbP2(dc.d); }
    }
    if (v instanceof Date) { return v.getFullYear() + '-' + sbP2(v.getMonth() + 1) + '-' + sbP2(v.getDate()); }
    var m = String(v == null ? '' : v).match(/(\d{4})[-.\/ ]+(\d{1,2})[-.\/ ]+(\d{1,2})/);
    return m ? (m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2)) : '';
  }
  function sbDates(v) {
    /* 숫자(엑셀 serial)와 Date 는 String() 으로 바꾸면 안 된다 — sbD 의 숫자 분기를 못 타고 전부 빈 값이 된다 */
    if (typeof v === 'number' || v instanceof Date) { var one = sbD(v); return one ? [one] : []; }
    return String(v == null ? '' : v).split(/[,\n;]+/).map(function(x) { return sbD(x); }).filter(Boolean);
  }

  function sbTemplate() {
    return ensureXLSX().then(function() {
      var head = ['작업', '점포코드(상온)', '거래처명', '주기', '요일', '날짜1', '날짜2', '비고'];
      var ex = [
        ['배송주기변경', '40677', '', '매주2회', '월,수', '', '', '주기/요일만 채우면 됨'],
        ['배송일정생성', '40677', '', '', '', '2026-08-13,2026-08-20', '', '날짜1에 쉼표로 여러 개'],
        ['배송일정변경', '40677', '', '', '', '2026-08-13', '2026-08-14', '날짜1=기존, 날짜2=변경'],
        ['배송일정삭제', '40677', '', '', '', '2026-08-13,2026-08-20', '', '날짜1에 쉼표로 여러 개']
      ];
      var ws = XLSX.utils.aoa_to_sheet([head].concat(ex));
      ws['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 34 }, { wch: 18 }, { wch: 12 }, { wch: 26 }, { wch: 14 }, { wch: 26 }];
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '배송일정일괄');
      XLSX.writeFile(wb, '배송일정_일괄업로드_양식.xlsx');
    });
  }

  function sbParse(file) {
    return ensureXLSX().then(function() { return file.arrayBuffer(); }).then(function(buf) {
      var wb = XLSX.read(buf, { type: 'array' });   /* cellDates 쓰지 않는다 — sbD 주석 참고 */
      var arr = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
      var out = [];
      for (var i = 1; i < arr.length; i++) {
        var r = arr[i] || [];
        var act = norm(r[0]).replace(/\s+/g, '');
        if (!act && !norm(r[1]) && !norm(r[2])) continue;
        out.push({ _row: i + 1, action: act, code: norm(r[1]), name: norm(r[2]), cyc: norm(r[3]).replace(/\s+/g, ''), days: norm(r[4]), d1: sbDates(r[5]), d2: sbD(r[6]), memo: norm(r[7]) });
      }
      return out;
    });
  }

  /* 실행 없이 형식만 본다 — 오피스 조회는 실행 단계에서 한다(300건 사전조회는 너무 느림) */
  function sbCheck(r) {
    if (SB_ACTS.indexOf(r.action) < 0) return '작업명이 올바르지 않음 (' + SB_ACTS.join('/') + ')';
    if (!r.code && !r.name) return '점포코드 또는 거래처명 필요';
    if (r.action === '배송주기변경') {
      if (!r.cyc) return '주기 없음';
      if (CYCLES.indexOf(r.cyc) < 0) return '주기값이 목록에 없음: ' + r.cyc;
      if (/^매주/.test(r.cyc) && !r.days) return '매주 계열은 요일 필요';
      return '';
    }
    if (r.action === '배송일정변경') {
      if (r.d1.length !== 1) return '날짜1(기존배송일) 1개 필요';
      if (!r.d2) return '날짜2(변경배송일) 필요';
      if (r.d1[0] === r.d2) return '기존/변경 날짜가 같음';
      return '';
    }
    if (!r.d1.length) return '날짜1 1개 이상 필요';
    return '';
  }

  function sbDetail(r) {
    if (r.action === '배송주기변경') { var p = ['변경주기: ' + r.cyc]; if (r.days) p.push('변경요일: ' + r.days); return p.join(' · '); }
    if (r.action === '배송일정생성') return '배송일: ' + r.d1.join(',');
    if (r.action === '배송일정삭제') return '삭제일: ' + r.d1.join(',');
    return '기존배송일: ' + r.d1[0] + ' · 변경배송일: ' + r.d2;
  }

  function sbFind(r) {
    var kw = r.code || r.name;
    return searchBranch(kw).then(function(list) {
      if (!list.length) return null;
      if (r.code) {
        var byCode = list.filter(function(x) { return x.cc === r.code || String(x.cc).indexOf(r.code) === 0; });
        if (byCode.length === 1) return byCode[0];
        if (byCode.length > 1) return { _many: byCode.length };
      }
      if (r.name) {
        var byName = list.filter(function(x) { return nn(x.name) === nn(r.name); });
        if (byName.length === 1) return byName[0];
        if (byName.length > 1) return { _many: byName.length };
      }
      return list.length === 1 ? list[0] : { _many: list.length };
    });
  }

  /* 요약 1건 + 상세는 스레드 답글로만 — 채널에 300줄이 쏟아지는 것 방지
     title 생략 시 '배송일정 일괄 반영' — 배송정보 일괄입력에서도 같이 쓴다 */
  function sbSlack(total, ok, ng, res, sblog, title) {
    var kinds = {};
    res.forEach(function(x) { kinds[x[1]] = (kinds[x[1]] || 0) + 1; });
    var fails = res.filter(function(x) { return x[3] === '실패'; })
      .map(function(x) { return x[0] + '행 ' + x[2] + ' — ' + x[4]; }).join('\n');
    sblog('슬랙 기록 올리는 중…');
    return bulkLogStart({
      title: title || '배송일정 일괄 반영', name: REQ.name || '', email: REQ.email || '',
      total: total, ok: ok, ng: ng,
      kinds: Object.keys(kinds).map(function(k) { return k + ' ' + kinds[k]; }).join(' · '),
      fails: fails
    }).then(function(ts) {
      if (!ts) { sblog('<span style="color:#b45309">슬랙 기록 실패(요약) — 결과 복사로 대신 남겨주세요.</span>'); return; }
      /* 상세는 3000자 단위로 잘라 스레드에만. 순차로 보내 순서를 지킨다. */
      var lines = res.map(function(x) { return x[0] + '행 | ' + x[1] + ' | ' + x[2] + ' | ' + x[3] + ' | ' + x[4]; });
      var chunks = [], cur = '';
      lines.forEach(function(l) {
        if ((cur + l).length > 3000) { chunks.push(cur); cur = ''; }
        cur += l + '\n';
      });
      if (cur) { chunks.push(cur); }
      var ch = Promise.resolve();
      chunks.slice(0, 12).forEach(function(c, ci) {
        ch = ch.then(function() { return bulkLogReply(ts, '[' + (ci + 1) + '/' + Math.min(chunks.length, 12) + ']\n' + c); });
      });
      return ch.then(function() { sblog('<span style="color:#0a7d47">✓ 슬랙 기록 완료 (요약 1건 + 상세 ' + Math.min(chunks.length, 12) + '개 답글)</span>'); });
    }).catch(function(e) {
      sblog('<span style="color:#b45309">슬랙 기록 실패: ' + esc((e && e.message) || e) + ' — 반영 자체는 끝났습니다.</span>');
    });
  }

  /* ---------- 당일 배송시간 문의 조회 ----------
     슬랙으로 들어온 문구를 그대로 붙여넣으면 오피스 네 화면을 한 번에 훑는다.
       1) 거래처        : 담당코스·점포코드·주소
       2) 배송일정      : 오늘이 배송일인가 / 아니면 다음 배송일
       3) 기사업무현황  : 거래처명으로 역검색 → 담당 기사 후보 (코스가 1:N 이라 코스로는 못 좁힌다)
       4) 기사업무상세  : 그 거래처 블록의 완료시간 / 배송추적: 기사 연락처 */
  var DT_PHONE = null;

  /* 서비스 관리 > 배송기사 관리 — 이름 → 휴대전화. 재직자를 우선한다. 한 번 받으면 캐싱. */
  function dtPhones() {
    if (DT_PHONE) { return Promise.resolve(DT_PHONE); }
    return fetch('/office/delivery-manager/v2/driver?size=500&page=1&searchYN=Y').then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var map = {};
      [].slice.call(doc.querySelectorAll('table tbody tr')).forEach(function(tr) {
        var td = [].slice.call(tr.querySelectorAll('td'));
        if (td.length < 7) { return; }
        function t(i) { return (td[i] ? (td[i].innerText || '') : '').replace(/\s+/g, ' ').trim(); }
        var nm = t(2), ph = t(3).replace(/[^0-9]/g, ''), live = /재직/.test(t(6));
        if (!nm || !ph) { return; }
        if (!map[nm] || live) { map[nm] = ph; }   /* 동명이인이면 재직자로 덮어쓴다 */
      });
      DT_PHONE = map;
      return map;
    }).catch(function() { DT_PHONE = {}; return DT_PHONE; });
  }



  /* 배송일정 등록 화면 — 거래처명으로 오늘 배정을 바로 준다.
     (manager-tasks 의 키워드는 거래처가 아니라 기사명만 검색된다. 여기가 맞는 화면이다.) */
  function dtSchedules(name, day) {
    var u = '/office/delivery-manager/v2/schedules?searchYN=Y&size=50&page=1&startDate=' + day + '&endDate=' + day +
      '&searchKeyword=' + encodeURIComponent(name);
    return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var out = [];
      [].slice.call(doc.querySelectorAll('table tbody tr')).forEach(function(tr) {
        var td = [].slice.call(tr.querySelectorAll('td'));
        if (td.length < 14) { return; }   /* 검색폼 안의 표를 걸러낸다 */
        function t(i) { return (td[i] ? (td[i].innerText || '') : '').replace(/\s+/g, ' ').trim(); }
        out.push({ course: t(2), driver: t(3), seq: t(4), branch: t(5), addr: t(7), status: t(12), meridiem: t(13) });
      });
      return out;
    }).catch(function() { return []; });
  }

  /* 기사명 → deliveryManagerId (완료시각을 보려면 상세 페이지가 필요하다) */
  function dtManagerId(driver, day) {
    if (!driver) { return Promise.resolve(''); }
    var u = '/office/delivery-manager/v2/manager-tasks?searchYN=Y&size=50&page=1&startDate=' + day + '&endDate=' + day +
      '&searchKeyword=' + encodeURIComponent(driver);
    return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var rows = [].slice.call(doc.querySelectorAll('table tbody tr')).filter(function(tr) { return tr.querySelectorAll('td').length >= 11; });
      for (var i = 0; i < rows.length; i++) {
        var td = rows[i].querySelectorAll('td');
        var nm = (td[2].innerText || '').replace(/\s+/g, ' ').trim();
        if (nn(nm) !== nn(driver)) { continue; }
        var a = rows[i].querySelector('a[href*="deliveryManagerId="]');
        var mid = a ? ((a.getAttribute('href') || '').match(/deliveryManagerId=(\d+)/) || [])[1] : '';
        return { mid: mid || '', rate: (td[7].innerText || '').trim(), start: (td[9].innerText || '').trim() };
      }
      return { mid: '', rate: '', start: '' };
    }).catch(function() { return { mid: '', rate: '', start: '' }; });
  }

  /* 기사업무 상세 — 스톱 하나당 <table> 하나다. 그 거래처 테이블에서 완료시각과 진열 전/후 사진을 뽑는다. */
  function dtStop(mid, day, branchName) {
    var u = '/office/delivery-manager/v2/manager-tasks/details?deliveryManagerId=' + encodeURIComponent(mid) +
      '&deliveryDateBegin=' + day + '&deliveryDateEnd=' + day;
    return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var want = nn(branchName);
      var tbs = [].slice.call(doc.querySelectorAll('table')).filter(function(tb) {
        return nn(tb.innerText || tb.textContent || '').indexOf(want) > -1;
      });
      if (!tbs.length) { return { found: false, done: '', start: '', before: [], after: [] }; }
      var tb = tbs[tbs.length - 1];
      var txt = (tb.innerText || tb.textContent || '');
      var done = (txt.match(/완료\s*시간\s*[:\s]*([0-2]?\d:[0-5]\d(?::[0-5]\d)?)/) || [])[1] || '';
      var st = (txt.match(/업무시작\s*시간\s*[:\s]*([0-2]?\d:[0-5]\d(?::[0-5]\d)?)/) || [])[1] || '';
      /* 한 라벨에 사진이 여러 장일 수 있다. 행 전체에서 순서대로 집으면 진열전 2번째가 진열후로 밀린다.
         → 라벨 셀을 만나면 현재 라벨을 바꾸고, 그 뒤 셀의 이미지를 해당 라벨에 담는다. */
      var before = [], after = [];
      [].slice.call(tb.querySelectorAll('tr')).forEach(function(tr) {
        if (!/진열/.test(tr.innerText || '')) { return; }
        var cur = '';
        [].slice.call(tr.querySelectorAll('td,th')).forEach(function(c) {
          var lab = (c.innerText || '').replace(/\s+/g, '');
          if (lab.indexOf('진열전') > -1) { cur = 'b'; }
          else if (lab.indexOf('진열후') > -1) { cur = 'a'; }
          if (!cur) { return; }
          var ims = [].slice.call(c.querySelectorAll('img')).map(function(x) { return x.getAttribute('src') || ''; }).filter(Boolean);
          if (!ims.length) { return; }
          var tgt = (cur === 'b') ? before : after;
          ims.forEach(function(u) { if (tgt.indexOf(u) < 0) { tgt.push(u); } });
        });
      });
      return { found: true, done: done, start: st, before: before, after: after };
    }).catch(function() { return { found: false, done: '', start: '', before: [], after: [] }; });
  }

  function dtNextDay(br) {
    return resolveSid(br.id, br.name).then(function(ids) {
      if (!ids.length) { return { today: false, next: '', none: true }; }
      return getScheduleEvents(ids[0]).then(function(evs) {
        var t = todayStr();
        var ds = (evs || []).map(function(e) { return e.deliveryDate; }).filter(Boolean).sort();
        var next = ds.filter(function(d) { return d > t; })[0] || '';
        return { today: ds.indexOf(t) > -1, next: next, none: false };
      });
    }).catch(function() { return { today: false, next: '', none: true }; });
  }

  /* 거래처 단건 배송시간 조회 — [작업 요청] 드롭다운에서 호출. 요청 제출이 아니라 조회만 한다. */
  function openDeliveryTime(br, inReview) {
    if (!br) { toast('거래처 정보를 찾을 수 없습니다', '#c0392b'); return; }
    var box = document.getElementById('__wpForm');
    var qr = document.getElementById('__wpQr');
    if (inReview || !box) {
      /* 검토 화면에는 폼 영역이 없다 → 화면 위에 겹쳐 띄운다 */
      var old = document.getElementById('__wpDtOv');
      if (old) { old.remove(); }
      var ov2 = document.createElement('div');
      ov2.id = '__wpDtOv';
      ov2.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(4,12,20,.5);overflow:auto;padding:36px 18px';
      ov2.innerHTML = '<div style="max-width:940px;margin:0 auto;background:#fff;border-radius:12px;padding:16px 18px" id="__wpDtHost"></div>';
      ov2.addEventListener('mousedown', function(e) { if (e.target === ov2) { ov2.remove(); } });
      document.body.appendChild(ov2);
      box = document.getElementById('__wpDtHost');
      qr = null;
    }
    if (qr) { qr.style.display = 'none'; }
    box.innerHTML = '<div class="wp-form"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
      '<b style="font-size:15px">배송시간 문의 · ' + esc(br.name || '') + '</b>' +
      '<button id="__wpDtX" class="wp-btn gh">닫기</button></div>' +
      '<div id="__wpDtR"><div style="color:#94a3b8;padding:12px">조회 중… (배송배정 → 담당기사 → 완료시각 순으로 확인합니다)</div></div></div>';
    document.getElementById('__wpDtX').onclick = function() {
      var ovx = document.getElementById('__wpDtOv');
      if (ovx) { ovx.remove(); return; }
      box.innerHTML = '';
      if (qr) { qr.style.display = 'block'; }
    };
    var day = todayStr();
    dtSchedules(br.name, day).then(function(rows) {
      /* 키워드로 여러 거래처가 걸릴 수 있으니 이 거래처만 남긴다 */
      var mine = rows.filter(function(r) { return nn(r.branch).indexOf(nn(br.name)) > -1; });
      if (!mine.length && rows.length) { mine = rows; }
      if (!mine.length) {
        return dtNextDay(br).then(function(sc) { return dtRender(br, sc, [], {}, inReview); });
      }
      return Promise.all([
        mapLimit(mine, 3, function(r) {
          return dtManagerId(r.driver, day).then(function(mi) {
            r.mid = mi.mid; r.rate = mi.rate; r.wstart = mi.start;
            if (!mi.mid) { return r; }
            return dtStop(mi.mid, day, br.name).then(function(st) { r.stop = st; return r; });
          });
        }),
        dtPhones()
      ]).then(function(res) { return dtRender(br, { today: true, next: '', none: false }, res[0], res[1], inReview); });
    }).catch(function(e) {
      var R = document.getElementById('__wpDtR');
      if (R) { R.innerHTML = '<div style="color:#b00;padding:12px">' + esc((e && e.message) || e) + '</div>'; }
    });
  }

  function dtRender(br, sched, rows, ph, inReview) {
    var R = document.getElementById('__wpDtR');
    if (!R) { return; }
    var doneRow = rows.filter(function(r) { return r.status === '완료'; })[0] || null;
    var goRow = rows.filter(function(r) { return r.status === '출발'; })[0] || null;
    var mer = (rows[0] && rows[0].meridiem && rows[0].meridiem !== '없음') ? rows[0].meridiem : '';
    var state, color, reply;
    if (doneRow) {
      var t = (doneRow.stop && (doneRow.stop.done || doneRow.stop.start)) || '';
      var hm = t ? t.slice(0, 5) : '';
      state = '\u2705 배송 완료' + (t ? ' · ' + t : '');
      color = '#0a7d47';
      reply = '금일 ' + (hm ? hm + ' ' : '') + '배송 완료되었습니다. 확인 부탁드립니다.';
    } else if (goRow) {
      state = '\ud83d\ude9a 배송 중 (기사 출발)'; color = '#1f4e78';
      reply = '담당 기사가 배송 중입니다.' + (mer ? ' 금일 ' + mer + ' 배송 예정 건입니다.' : '') + ' 곧 도착 예정이며 확인 후 회신드리겠습니다.';
    } else if (rows.length) {
      state = '\u23f3 배송 예정 (아직 미출발)'; color = '#b45309';
      reply = '확인 결과 금일 ' + (mer ? mer + ' ' : '') + '배송 예정 건입니다. 담당 기사 확인 후 예정 시간 회신드리겠습니다.';
    } else if (sched.none) {
      state = '\u2754 배송일정(서비스) 확인 필요'; color = '#64748b';
      reply = '확인 후 회신드리겠습니다.';
    } else {
      state = '\u26d4 금일은 배송일이 아닙니다'; color = '#c0392b';
      reply = '확인 결과 금일은 배송일이 아닙니다.' + (sched.next ? ' 다음 배송일은 ' + addDow(sched.next) + ' 입니다.' : '');
    }
    var h = '<div class="wp-meta" style="margin-top:0">' + esc(br.hot || '-') + (br.cold ? '/' + esc(br.cold) : '') +
      (br.course ? ' · 담당코스 <b>' + esc(br.course) + '</b>' : '') + (br.method ? ' · ' + esc(br.method) : '') +
      '<br><span style="color:#94a3b8">' + esc(br.addr || '') + '</span></div>' +
      '<div style="padding:9px 2px;font-size:16px;font-weight:800;color:' + color + '">' + state +
      (mer ? '<span style="font-size:12.5px;font-weight:600;color:#64748b;margin-left:10px">' + esc(mer) + ' 배송</span>' : '') +
      (sched.next && !doneRow ? '<span style="font-size:12.5px;font-weight:600;color:#64748b;margin-left:10px">다음 배송일 ' + esc(addDow(sched.next)) + '</span>' : '') + '</div>';
    if (rows.length) {
      h += '<table class="wp-tbl" style="width:100%"><thead><tr><th style="width:110px">배송코스</th><th style="width:80px">기사</th>' + (IS_ADMIN ? '<th style="width:135px">연락처</th>' : '') + '<th style="width:60px">순번</th><th style="width:70px">상태</th><th style="width:80px">업무시작</th><th style="width:80px">완료</th><th style="width:70px">진행률</th></tr></thead><tbody>';
      rows.forEach(function(r) {
        var pn = IS_ADMIN ? (ph[r.driver] || '') : '';   /* 연락처는 물류팀만 */
        var stStart = (r.stop && r.stop.start) || '';
        var stDone = (r.stop && r.stop.done) || '';
        var sc = r.status === '완료' ? '#0a7d47' : (r.status === '출발' ? '#1f4e78' : '#b45309');
        h += '<tr><td>' + esc(r.course) + '</td><td><b>' + esc(r.driver) + '</b></td>' +
          (IS_ADMIN ? ('<td>' + (pn ? ('<a href="tel:' + esc(pn) + '" style="color:#1f4e78;font-weight:700;text-decoration:none">' + esc(pn) + '</a> <button class="wp-act __wpDtCp" data-p="' + esc(pn) + '" style="height:22px;font-size:11px;padding:0 6px">복사</button>') : '<span style="color:#94a3b8">-</span>') + '</td>') : '') +
          '<td>' + esc(r.seq || '-') + '</td>' +
          '<td><b style="color:' + sc + '">' + esc(r.status || '-') + '</b></td>' +
          '<td>' + (stStart ? esc(stStart) : '<span style="color:#94a3b8">-</span>') + '</td>' +
          '<td>' + (stDone ? '<b style="color:#0a7d47">' + esc(stDone) + '</b>' : '<span style="color:#94a3b8">-</span>') + '</td>' +
          '<td>' + esc(r.rate || '-') + '</td></tr>';
      });
      h += '</tbody></table>';
      /* 진열 전/후 사진 — 완료 건이면 여기서 바로 눈으로 확인된다 */
      var pic = rows.filter(function(r) { return r.stop && ((r.stop.before || []).length || (r.stop.after || []).length); })[0];
      if (pic) {
        var group = function(lab, arr) {
          arr = arr || [];
          var imgs = arr.length
            ? arr.map(function(src) { return '<a href="' + esc(src) + '" target="_blank" rel="noopener"><img src="' + esc(src) + '" style="max-width:190px;max-height:190px;border:1px solid #E2E8F0;border-radius:8px;display:block"></a>'; }).join('')
            : '<div style="width:150px;height:110px;border:1px dashed #CBD5E1;border-radius:8px;color:#94a3b8;font-size:12px;display:flex;align-items:center;justify-content:center">사진 없음</div>';
          return '<div><div style="font-size:12px;color:#475569;font-weight:700;margin-bottom:4px">' + lab + (arr.length > 1 ? ' <span style="color:#94a3b8;font-weight:600">' + arr.length + '장</span>' : '') + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' + imgs + '</div></div>';
        };
        h += '<div style="display:flex;gap:20px;margin-top:12px;flex-wrap:wrap">' + group('진열 전', pic.stop.before) + group('진열 후', pic.stop.after) + '</div>';
      }
    } else {
      h += '<div style="padding:10px 2px;color:#64748b;font-size:13px">금일 이 거래처의 배송 배정이 없습니다.</div>';
    }
    /* 완료면 여기서 끝. 미완료면 물류팀에 확인 요청을 넣는다. */
    if (!doneRow && !inReview) {
      h += '<div style="margin-top:12px;padding-top:11px;border-top:1px solid #E2E8F0">' +
        '<div style="font-size:12.5px;color:#475569;line-height:1.7;margin-bottom:8px">아직 배송이 완료되지 않았습니다. 물류팀에 확인을 요청하면 담당 기사에게 확인 후 회신드립니다.</div>' +
        '<button id="__wpDtReq" class="wp-btn pri">물류팀에 확인 요청</button></div>';
    }
    R.innerHTML = h;
    [].forEach.call(R.querySelectorAll('.__wpDtCp'), function(b) {
      b.onclick = function() { navigator.clipboard.writeText(b.getAttribute('data-p')).then(function() { toast('연락처 복사됨', '#0a7d47'); }); };
    });
    var rq = document.getElementById('__wpDtReq');
    if (rq) {
      rq.onclick = function() {
        var ovx = document.getElementById('__wpDtOv');
        if (ovx) { ovx.remove(); }
        openForm('배송시간문의', br);
      };
    }
  }

  /* 배송통계 · 대시보드 · 기사통계는 안 써서 코드째 삭제 (2026-11-24). 기사마스터(cfg driver_master) 저장분은 그대로 — 배송VOC 협력사 자동 매칭이 계속 읽는다 */

  /* ---------- 배차 (관리자) — 배송동선 라우팅 ---------- */
  function viewDispatch() {
    var DEXC = ['주간15', '주간19', '주간20', '주간21', '주간22', '주간100']; /* 위펀본사 코스 제외 */
    var DDRV0 = [["주간01","강민석","대산물류","강남/서초"],["주간02","최우진","대산물류","강남/서초"],["주간03","손백수","대산물류","강남/서초"],["주간04","최대규","대산물류","광주/용인/수원/화성"],["주간05","김동혁","대산물류","안양/과천/의왕/군포"],["주간06","최호식","대산물류","인천"],["주간07","원유빈","대산물류","성동/중랑/성북/노원/남양주"],["주간08","이번우","대산물류","마포/고양/파주"],["주간09","신정근","대산물류","하남/강동/송파"],["주간10","이종범","대산물류","영등포/양천"],["주간11","차인오","대산물류","강남/서초"],["주간12","손태민","대산물류","성남"],["주간13","조영진","대산물류","중구/종로"],["주간14","엄민용","대산물류","강남/서초"],["주간16","김민수","대산물류","성동/광진/송파"],["주간17","진수완","대산물류","영등포/강서"],["주간18","김재영","대산물류","강남/서초"],["주간23","장승환","대산물류","중구/종로"],["주간24","여형석","대산물류","강남/서초"],["주간25","홍현욱","대산물류","성남/송파"],["주간26","박준수","대산물류","강남/서초"],["주간27","정관홍","대산물류","강남/서초"],["주간28","황윤영","창호통운","성남"],["주간29","권대장","대산물류","금천"],["주간30","이수현","대산물류","마포/서대문"],["주간31","홍재선","대산물류","용산/중구/종로"],["주간32","용환명","대산물류","강남/서초"],["주간33","강정훈","대산물류","강남/서초"],["주간34","차병준","대산물류","금천/구로/동작/관악"],["주간35","심재욱","창호통운","강남/서초"],["주간36","김경중","대산물류","강남/서초"],["주간37","안정선","대산물류","용산/중구/종로"],["주간38","손동석","대산물류","부천/강서/영등포"],["주간39","김동한","대산물류","동작/관악/구로"],["주간40","윤세호","대산물류","광주/용인/수원/화성/평택"],["주간41","권규섭","대산물류","마포/서대문/고양/은평/파주"],["주간42","이광영","대산물류","강남/서초"],["주간43","김경식","대산물류","마포/영등포"],["주간44","심상은","대산물류","성남"],["주간45","김우규","대산물류","강남/서초"],["주간46","김남헌","창호통운","강남/서초"]]; /* [코스, 기사, 소속, 권역] */
    var DCAP = 3000000; /* 코스당 금액 상한 */
    var DCENTER = { x: 127.34088020267, y: 37.3138971988571 }; /* 출발지: 경기 광주시 도척면 진우리 1009-1 */
    var DLOOK = 14; /* 고정 자동감지 lookback 일수 */
    var DTGT = null, DRES = null, DFIX_AUTO = null, DFIX_OVR = {}, DRT_OVR = {}, DLRN = null, DSUB = {}, DOFF = {};
    /* 코스별 기사 교체 — { '주간01': {n:'홍길동', b:'대산물류'} } · 이름을 비우면 그 코스는 그날 배차에서 제외 */
    var DDRV_OVR = {}, DDRV = [], DBASE = {};
    DDRV0.forEach(function(r) { DBASE[r[0]] = r; });
    function dDrvApply() {
      DDRV = DDRV0.map(function(r) {
        var o = DDRV_OVR[r[0]];
        if (!o) return r.slice();
        return [r[0], (o.n === undefined ? r[1] : o.n), o.b || r[2], r[3]];
      }).filter(function(r) { return r[1]; });
      return DDRV;
    }
    dDrvApply();
    function dnn(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
    function dBase(a) { var i = a.indexOf(')'); return i > -1 ? a.slice(0, i + 1) : a; }
    function dRegion(addr) {
      var p = String(addr).split(' ');
      if (p[0] === '서울') { var g = p[1] || ''; return g === '중구' ? '중구' : g.replace(/구$/, ''); }
      if (p[0] === '인천') return '인천';
      if (p[0] === '경기') return (p[1] || '').replace(/시$/, '');
      return p[0];
    }
    function dDist(a, b) { if (!a || !b) return 999; var dx = (a.x - b.x) * 88, dy = (a.y - b.y) * 111; return Math.sqrt(dx * dx + dy * dy); }
    function dKey(br) { var i = br.indexOf(' - '); return dnn(i > -1 ? br.slice(i + 3) : br); }
    /* 현재 코스(엑셀 A열 주간NN) → 기사: 고정 스팟의 1순위 담당 (오피스에 저장된 현재 배정이 진실)
       오피스 표기가 '주간1'/'주간01' 혼재라 번호 기준으로 정규화해 매칭 */
    function dCourseNorm(c) {
      var m = String(c || '').trim().match(/^주간\s*0*(\d+)$/);
      if (!m) return String(c || '').trim();
      return '주간' + (m[1].length < 2 ? '0' + m[1] : m[1]);
    }
    function dCourseDrv(course) {
      var cn = dCourseNorm(course);
      if (!cn) return '';
      for (var i = 0; i < DDRV.length; i++) { if (DDRV[i][0] === cn) return DDRV[i][1]; }
      return '';
    }

    VIEW.innerHTML = '<div style="padding:9px 12px;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:7px;font-size:12.5px;color:#334155;line-height:1.7;margin-bottom:10px">' +
      '<b>배송동선 엑셀 → 타 운수사 코스 자동 배차</b><br>' +
      '위펀오피스 [판매/정산 > 우린 발주양식 > 배송동선] 엑셀을 올리면: 주간 코스(위펀본사 ' + DEXC.join('·') + ' 제외)를 ' +
      '<b>고정담당 최우선</b> → 권역 → 코스당 300만원 이하 → 같은 건물 같은 기사(일반만) 순으로 배차하고 동선 순서까지 정렬합니다.</div>' +
      '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:6px;padding:12px 14px;background:#fff;border:1px solid #E2E8F0;border-radius:9px">' +
      '<label style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;color:#0F172A">배송일 ' +
      '<input type="date" id="__wpDpDate" style="padding:9px 12px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:15px;font-weight:600;color:#0F172A;height:42px;cursor:pointer"></label>' +
      '<button id="__wpDpRun" class="wp-btn pri" style="padding:11px 22px;font-size:14px">🚚 배차 실행</button>' +
      '<button id="__wpDpXls" class="wp-btn ok" style="padding:11px 18px;font-size:13.5px">⬇ 라우팅 엑셀</button>' +
      '<button id="__wpDpFix" class="wp-btn gh" style="padding:11px 18px;font-size:13.5px">고정 스팟 관리</button>' +
      '<button id="__wpDpRt" class="wp-btn gh" style="padding:11px 18px;font-size:13.5px">기사·권역 관리</button>' +
      '<button id="__wpDpLrn" class="wp-btn gh" style="padding:11px 18px;font-size:13.5px">📥 수정본 러닝</button>' +
      '<button id="__wpDpSim" class="wp-btn gh" style="padding:11px 18px;font-size:13.5px">🚛 증차 시뮬</button>' +
      '<span id="__wpDpProg" style="font-size:13px;color:#0369A1;font-weight:600"></span>' +
      '<span style="flex:1"></span>' +
      '<span style="font-size:11.5px;color:#94A3B8">파일로 직접 실행 →</span><input type="file" id="__wpDpF" accept=".xlsx,.xls" style="font-size:11px;max-width:190px"></div>' +
      '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:6px;padding:9px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:9px;font-size:12.5px;color:#334155">' +
      '<label style="display:flex;align-items:center;gap:5px;font-weight:700;cursor:pointer"><input type="checkbox" id="__wpDp2nd" checked> 2차 완화 배차 (미배정 구제)</label>' +
      '<span>완화 상한 <input id="__wpDpCap2" type="number" value="330" style="width:56px;padding:4px 6px;border:1px solid #CBD5E1;border-radius:5px">만원</span>' +
      '<span style="color:#CBD5E1">|</span>' +
      '<span>용차 용량 <input id="__wpDpVcap" type="number" value="300" style="width:56px;padding:4px 6px;border:1px solid #CBD5E1;border-radius:5px">만원</span>' +
      '<span>용차 최대 주소지 <input id="__wpDpVstop" type="number" value="9" style="width:44px;padding:4px 6px;border:1px solid #CBD5E1;border-radius:5px">곳</span>' +
      '<span style="color:#CBD5E1">|</span>' +
      '<button id="__wpDpOff" class="wp-btn gh" style="padding:6px 14px">😴 휴무/대체</button>' +
      '<span id="__wpDpOffN" style="color:#DC2626;font-weight:700"></span></div>' +
      '<div id="__wpDpOffBox" style="display:none;margin-bottom:8px"></div>' +
      '<div id="__wpDpFixBox" style="display:none;margin-bottom:8px"></div>' +
      '<div id="__wpDpRtBox" style="display:none;margin-bottom:8px"></div>' +
      '<div id="__wpDpLrnBox" style="display:none;margin-bottom:8px"></div>' +
      '<div id="__wpDpSimBox" style="display:none;margin-bottom:8px"></div>' +
      '<div id="__wpDpOut"></div>';
    var LOG = document.getElementById('__wpDpProg');
    (function() { var d = new Date(); d.setDate(d.getDate() + 1); document.getElementById('__wpDpDate').value = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })();
    function dlog(m) { if (LOG) LOG.textContent = m; }

    /* 서버 고정/권역 오버라이드 로드 */
    fetch(apiUrl() + '?e=cfg_get&k=fix_master').then(function(r) { return r.json(); }).then(function(j) {
      if (j && j.ok && j.v) { try { DFIX_OVR = JSON.parse(j.v) || {}; } catch (e) {} }
    }).catch(function() {});
    fetch(apiUrl() + '?e=cfg_get&k=route_master').then(function(r) { return r.json(); }).then(function(j) {
      if (j && j.ok && j.v) { try { DRT_OVR = JSON.parse(j.v) || {}; } catch (e) {} }
    }).catch(function() {});
    fetch(apiUrl() + '?e=cfg_get&k=drv_master').then(function(r) { return r.json(); }).then(function(j) {
      if (j && j.ok && j.v) { try { DDRV_OVR = JSON.parse(j.v) || {}; } catch (e) {} }
      dDrvApply();
    }).catch(function() {});
    function dRegions(name, def) { return String(DRT_OVR[name] || def).split('/').map(function(x) { return x.trim(); }).filter(Boolean); }
    fetch(apiUrl() + '?e=cfg_get&k=sub_master').then(function(r) { return r.json(); }).then(function(j) {
      if (j && j.ok && j.v) { try { DSUB = JSON.parse(j.v) || {}; } catch (e) {} }
    }).catch(function() {});
    /* 휴무면 대체기사로 치환, 대체도 휴무/없음이면 '' */
    function dActv(name) {
      if (!name) return '';
      if (!DOFF[name]) return name;
      var s = DSUB[name];
      if (s && !DOFF[s]) return s;
      return '';
    }
    function dOffN() { var el = document.getElementById('__wpDpOffN'); var n = Object.keys(DOFF).length; if (el) el.textContent = n ? '오늘 휴무 ' + n + '명' : ''; }

    /* ── 휴무/대체기사 관리 ── */
    document.getElementById('__wpDpOff').onclick = function() {
      var box = document.getElementById('__wpDpOffBox');
      if (box.style.display !== 'none') { box.style.display = 'none'; box.innerHTML = ''; return; }
      box.style.display = '';
      dOffUI();
    };
    function dOffUI() {
      var box = document.getElementById('__wpDpOffBox');
      if (!box) return;
      var h = '<div style="padding:12px 14px;background:#fff;border:1px solid #E2E8F0;border-radius:9px;font-size:12.5px;color:#334155">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><b>오늘 휴무 기사</b>' +
        '<span style="font-size:11.5px;color:#94A3B8">체크한 기사는 배차에서 제외 · 그 기사의 고정 스팟은 아래 대체기사에게 감 (배차 실행 시 적용, 저장 안 됨)</span>' +
        '<span style="flex:1"></span><button id="__wpDpOffClr" class="wp-btn gh" style="padding:4px 12px">전체 해제</button></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:2px;max-height:200px;overflow:auto;margin-bottom:10px">';
      DDRV.forEach(function(r) {
        h += '<label style="display:flex;gap:5px;align-items:center;padding:2px 4px;cursor:pointer;border-radius:5px;' + (DOFF[r[1]] ? 'background:#FEF2F2' : '') + '">' +
          '<input type="checkbox" class="__wpDpOffC" data-n="' + esc(r[1]) + '"' + (DOFF[r[1]] ? ' checked' : '') + '><span style="font-size:12px;' + (DOFF[r[1]] ? 'color:#DC2626;font-weight:700' : '') + '">' + esc(r[1]) + '</span></label>';
      });
      h += '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;border-top:1px solid #F1F5F9;padding-top:8px"><b>대체기사 표</b>' +
        '<span style="font-size:11.5px;color:#94A3B8">기사가 휴무면 이 대체기사가 고정 스팟을 이어받음 · 서버 저장(팀 공유)</span>' +
        '<span style="flex:1"></span><button id="__wpDpSubSave" class="wp-btn ok" style="padding:5px 14px">대체표 저장</button></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:3px;max-height:240px;overflow:auto">';
      var names = DDRV.map(function(r) { return r[1]; });
      DDRV.forEach(function(r) {
        var o = '<option value="">(대체 없음)</option>';
        names.forEach(function(n) { if (n !== r[1]) o += '<option value="' + esc(n) + '"' + (DSUB[r[1]] === n ? ' selected' : '') + '>' + esc(n) + '</option>'; });
        h += '<div style="display:flex;gap:6px;align-items:center;padding:1px 4px"><span style="width:64px;font-size:11.5px;font-weight:600">' + esc(r[1]) + '</span><span style="color:#94A3B8;font-size:11px">→</span>' +
          '<select data-subn="' + esc(r[1]) + '" style="flex:1;padding:2px 5px;border:1px solid ' + (DSUB[r[1]] ? '#0EA5E9' : '#E2E8F0') + ';border-radius:5px;font-size:11.5px">' + o + '</select></div>';
      });
      h += '</div></div>';
      box.innerHTML = h;
      [].forEach.call(box.querySelectorAll('.__wpDpOffC'), function(c) {
        c.onchange = function() {
          var n = c.getAttribute('data-n');
          if (c.checked) DOFF[n] = 1; else delete DOFF[n];
          dOffN();
        };
      });
      document.getElementById('__wpDpOffClr').onclick = function() { DOFF = {}; dOffN(); dOffUI(); };
      document.getElementById('__wpDpSubSave').onclick = function() {
        var self = this, ovr = {};
        [].forEach.call(box.querySelectorAll('select[data-subn]'), function(sl) {
          if (sl.value) ovr[sl.getAttribute('data-subn')] = sl.value;
        });
        self.disabled = true; self.textContent = '저장 중…';
        fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=cfg_set&k=sub_master&v=' + encodeURIComponent(JSON.stringify(ovr)) })
          .then(function(r) { return r.json(); }).then(function(j) {
            if (!j || !j.ok) throw new Error('저장 실패');
            DSUB = ovr;
            self.disabled = false; self.textContent = '대체표 저장';
            toast('✓ 대체기사 표 저장', '#0a7d47');
          }).catch(function(e) { self.disabled = false; self.textContent = '대체표 저장'; alert('저장 실패: ' + ((e && e.message) || e)); });
      };
    }

    /* 수정본 러닝 로그 (서버 누적, 60일 보관) */
    function dLrnLoad() {
      if (DLRN) return Promise.resolve(DLRN);
      return fetch(apiUrl() + '?e=cfg_get&k=learn_log').then(function(r) { return r.json(); }).then(function(j) {
        DLRN = [];
        if (j && j.ok && j.v) { try { DLRN = JSON.parse(j.v) || []; } catch (e) {} }
        return DLRN;
      }).catch(function() { DLRN = DLRN || []; return DLRN; });
    }
    dLrnLoad();
    /* 러닝 집계: 거래처(k)별 최다 수정 기사 + 횟수 */
    function dLrnAgg() {
      var by = {};
      (DLRN || []).forEach(function(e) {
        if (!e || !e.k || !e.to) return;
        if (!by[e.k]) by[e.k] = { br: e.br, to: {}, last: '', f: 0 };
        by[e.k].to[e.to] = (by[e.k].to[e.to] || 0) + 1;
        if (e.f) by[e.k].f = 1;
        if ((e.d || '') > by[e.k].last) { by[e.k].last = e.d; if (e.br) by[e.k].br = e.br; }
      });
      return Object.keys(by).map(function(k) {
        var v = by[k], best = '', bn = 0;
        Object.keys(v.to).forEach(function(t) { if (v.to[t] > bn) { bn = v.to[t]; best = t; } });
        return { k: k, br: v.br || k, to: best, n: bn, last: v.last, f: v.f, cur: DFIX_OVR[k] || '' };
      }).sort(function(a, b) { return b.n - a.n || (a.last < b.last ? 1 : -1); });
    }

    /* 고정 자동감지: 최근 N일 배송일정에서 스팟별 최다 기사 (하루 1회 localStorage 캐시) */
    function dFixAuto() {
      if (DFIX_AUTO) return Promise.resolve(DFIX_AUTO);
      var today = now().slice(0, 10);
      try {
        var c = JSON.parse(localStorage.getItem('__wpFixAuto'));
        if (c && c.d === today && c.m) { DFIX_AUTO = c.m; return Promise.resolve(DFIX_AUTO); }
      } catch (e) {}
      var days = [];
      for (var i = 1; i <= DLOOK; i++) { var d = new Date(); d.setDate(d.getDate() - i); days.push(d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2)); }
      var freq = {}; /* key → { drv: n } */
      var idx = 0;
      function one() {
        if (idx >= days.length * 2) {
          var m = {};
          Object.keys(freq).forEach(function(k) {
            var best = '', bn = 0;
            Object.keys(freq[k]).forEach(function(dv) { if (freq[k][dv] > bn) { bn = freq[k][dv]; best = dv; } });
            m[k] = best;
          });
          DFIX_AUTO = m;
          try { localStorage.setItem('__wpFixAuto', JSON.stringify({ d: today, m: m })); } catch (e) {}
          return Promise.resolve(m);
        }
        var day = days[Math.floor(idx / 2)];
        var sv = idx % 2 === 0 ? '스낵24' : '조식24';
        idx++;
        dlog('고정담당 분석 중… ' + Math.ceil(idx / 2) + '/' + DLOOK + '일');
        return fetch('/office/delivery-manager/v2/schedules?searchYN=Y&size=1000&page=1&startDate=' + day + '&endDate=' + day + '&serviceTypes=' + encodeURIComponent(sv))
          .then(function(r) { return r.text(); }).then(function(t) {
            var doc = new DOMParser().parseFromString(t, 'text/html');
            [].slice.call(doc.querySelectorAll('table tbody tr')).forEach(function(tr) {
              var td = tr.querySelectorAll('td');
              if (td.length < 14) return;
              var drv = (td[3].innerText || '').replace(/\s+/g, ' ').trim();
              var raw = (td[5].innerText || '').replace(/\s+/g, ' ').trim();
              var i2 = raw.indexOf(' - ');
              var k = dnn(i2 > -1 ? raw.slice(i2 + 3) : raw);
              if (!drv || !k) return;
              if (!freq[k]) freq[k] = {};
              freq[k][drv] = (freq[k][drv] || 0) + 1;
            });
          }).catch(function() {}).then(one);
      }
      return one();
    }

    /* 지오코딩 (워커 경유, D1 캐시) */
    function dGeo(addrs) {
      var out = {}, idx = 0;
      function chunk() {
        if (idx >= addrs.length) return Promise.resolve(out);
        var part = addrs.slice(idx, idx + 20);
        idx += 20;
        dlog('좌표 변환 중… ' + Math.min(idx, addrs.length) + '/' + addrs.length);
        return fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=geo&addrs=' + encodeURIComponent(JSON.stringify(part)) })
          .then(function(r) { return r.json(); }).then(function(j) {
            if (j && j.ok) { Object.keys(j.geo || {}).forEach(function(k) { out[k] = j.geo[k]; }); if (!j.key) throw new Error('워커에 KAKAO_REST_KEY 미설정'); }
            return chunk();
          });
      }
      return chunk();
    }

    document.getElementById('__wpDpRun').onclick = function() {
      var f = document.getElementById('__wpDpF').files[0];
      var day = document.getElementById('__wpDpDate').value;
      if (!f && !/^\d{4}-\d{2}-\d{2}$/.test(day)) { alert('배송일을 선택해주세요.'); return; }
      var self = this; self.disabled = true;
      var bufP = f ? f.arrayBuffer() : (function() {
        dlog('배송동선 다운로드 중… (' + day + ')');
        var fd = 'deliveryDate=' + encodeURIComponent(day) + '&logisType=';
        return fetch('/office/order/woolin/delivery/excel', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: fd })
          .then(function(r) { if (!r.ok) throw new Error('배송동선 다운로드 실패 HTTP ' + r.status); return r.arrayBuffer(); })
          .then(function(b) { var u8 = new Uint8Array(b.slice(0, 2)); if (u8[0] !== 0x50 || u8[1] !== 0x4B) throw new Error('배송동선 응답이 엑셀이 아닙니다 (배송일 확인)'); return b; });
      })();
      ensureXLSX().then(function() { return bufP; }).then(function(buf) {
        var wb2 = XLSX.read(buf, { type: 'array' });
        var sn = wb2.SheetNames.filter(function(n) { return n.indexOf('커피') < 0; })[0];
        var rows2 = XLSX.utils.sheet_to_json(wb2.Sheets[sn], { header: 1, defval: '' }).slice(1);
        DTGT = rows2.filter(function(r) { var c = String(r[0]).trim(); return c.indexOf('주간') === 0 && DEXC.indexOf(c) < 0; })
          .map(function(r) { return { course: String(r[0]).trim(), br: String(r[1]).trim(), addr: String(r[2]).trim(), memo: String(r[3] || ''), stmt: String(r[4]), amt: Number(r[5]) || 0, fixed: /고정|카드키|이관/.test(String(r[3] || '')) }; });
        if (!DTGT.length) throw new Error('라우팅 대상(주간 코스)이 없습니다. 파일을 확인하세요.');
        dlog('대상 ' + DTGT.length + '착지');
        return dFixAuto();
      }).then(function(fixAuto) {
        return dLrnLoad().then(function() { return fixAuto; });
      }).then(function(fixAuto) {
        var uniq = {};
        DTGT.forEach(function(t) { uniq[dBase(t.addr)] = 1; });
        return dGeo(Object.keys(uniq)).then(function(geo) { return { geo: geo, fixAuto: fixAuto }; });
      }).then(function(ctx) {
        dRun(ctx.geo, ctx.fixAuto);
        self.disabled = false;
      }).catch(function(e) {
        self.disabled = false;
        dlog('');
        alert('배차 실패: ' + ((e && e.message) || e));
      });
    };

    function dRun(geo, fixAuto) {
      /* 휴무 기사 제외 (그 기사 고정 스팟은 대체기사 표를 따라감) */
      var drivers = DDRV.filter(function(r) { return !DOFF[r[1]]; }).map(function(r) { return { course: r[0], name: r[1], belong: r[2], regions: dRegions(r[1], r[3]), load: 0, stops: [] }; });
      var byName = {}; drivers.forEach(function(d) { byName[d.name] = d; });
      /* 수정본 러닝 반영: 같은 수정 2회 이상 → 일반 스팟은 우선배정(LPREF), 고정 스팟은 자동감지보다 우선(LFIX) */
      var LPREF = {}, LFIX = {};
      dLrnAgg().forEach(function(x) {
        if (x.n < 2 || !x.to) return;
        var to2 = dActv(x.to);
        if (!to2 || !byName[to2]) return;
        if (x.f) LFIX[x.k] = to2; else LPREF[x.k] = to2;
      });
      /* ── 1차: 고정 확정 (선행조건) ──
         고정 스팟은 다수결 없이 각자 담당기사에게 무조건 배정.
         같은 건물이라도 고정 담당이 다르면 각자에게 간다 (건물 동반 없음). */
      var FIXQ = [];
      var groups = {}; /* 일반(비고정) 전용 — 같은 주소끼리만 묶음 */
      DTGT.forEach(function(t) {
        var ba = dBase(t.addr);
        var gk = dnn(ba);
        var k = dKey(t.br);
        if (t.fixed) {
          /* 우선순위: 수동지정 > 현재 코스 기사(엑셀 A열) > 러닝 > 14일 자동감지 */
          var fd = dActv(DFIX_OVR[k] || dCourseDrv(t.course) || LFIX[k] || fixAuto[k] || '');
          if (fd && byName[fd]) { FIXQ.push({ s: t, d: fd, ba: ba }); return; }
          /* 담당기사를 못 찾은 고정 → 일반 배정으로 흘림 */
          t.flag = '고정담당없음';
        }
        if (!groups[gk]) groups[gk] = { stops: [], amt: 0, region: dRegion(t.addr), xy: geo[ba], prefVotes: {} };
        groups[gk].stops.push(t);
        groups[gk].amt += t.amt;
        if (LPREF[k]) groups[gk].prefVotes[LPREF[k]] = (groups[gk].prefVotes[LPREF[k]] || 0) + 1;
      });
      /* 고정 확정 배정 — 용량(DCAP) 무시. 고정이 선행조건이므로 무조건 먼저 자리 차지 */
      FIXQ.forEach(function(f) {
        var d = byName[f.d];
        f.s.xy = geo[f.ba];
        d.stops.push(f.s);
        d.load += f.s.amt;
      });
      Object.keys(groups).forEach(function(gk) {
        var g = groups[gk];
        var bp = '', bpn = 0;
        Object.keys(g.prefVotes).forEach(function(fd) { if (g.prefVotes[fd] > bpn) { bpn = g.prefVotes[fd]; bp = fd; } });
        g.pref = bp; /* 러닝 우선배정 후보 (다수결) */
      });
      var glist = Object.keys(groups).map(function(k) { return groups[k]; });
      function centroid(d) { if (!d.stops.length) return null; var x = 0, y = 0, n = 0; d.stops.forEach(function(s) { if (s.xy) { x += s.xy.x; y += s.xy.y; n++; } }); return n ? { x: x / n, y: y / n } : null; }
      /* 2차: 일반 (금액 큰 순) — 권역 절대 유지 */
      var DUNAS = [];
      var pool = glist;
      /* 조각 배정기: 권역 내 + 300만 이하 필수. preferred(같은 건물 먼저 받은 기사) 우선 */
      function assignPiece(stops2, amt2, g, preferred, extraFlag) {
        var inRegion = drivers.filter(function(d) { return d.regions.indexOf(g.region) > -1; });
        if (!inRegion.length) { stops2.forEach(function(s2) { s2.flag = '미배정(권역없음:' + g.region + ')'; DUNAS.push(s2); }); return null; }
        var cands = inRegion.filter(function(d) { return d.load + amt2 <= DCAP; });
        if (!cands.length) return false; /* 이 크기로는 못 들어감 → 더 쪼개기 */
        var best = null, via = '';
        if (preferred && preferred.regions.indexOf(g.region) > -1 && preferred.load + amt2 <= DCAP) { best = preferred; }
        else if (g.pref && byName[g.pref] && byName[g.pref].regions.indexOf(g.region) > -1 && byName[g.pref].load + amt2 <= DCAP) { best = byName[g.pref]; via = '러닝'; }
        else {
          var bs = 1e18;
          cands.forEach(function(d) {
            var c = centroid(d);
            var dd = c ? dDist(c, g.xy) : 3;
            var score = dd + (d.load / DCAP) * 6;
            if (score < bs) { bs = score; best = d; }
          });
        }
        stops2.forEach(function(s2) { s2.xy = g.xy; s2.flag = [s2.flag || '', extraFlag || '', via].filter(Boolean).join('/'); best.stops.push(s2); });
        best.load += amt2;
        return best;
      }
      pool.sort(function(a, b) { return b.amt - a.amt; }).forEach(function(g) {
        var base = '';
        /* ① 건물 통째로 시도 (같은 주소 같은 기사 우선) */
        var r1 = assignPiece(g.stops, g.amt, g, null, base);
        if (r1 !== false) return; /* 배정됐거나 권역없음 처리됨 */
        /* ② 300만 상한 우선 — 회사 단위로 분할 */
        var subs = {};
        g.stops.forEach(function(s2) { var ck = dnn(s2.br.split(' - ')[0]); if (!subs[ck]) subs[ck] = { stops: [], amt: 0 }; subs[ck].stops.push(s2); subs[ck].amt += s2.amt; });
        var subArr = Object.keys(subs).map(function(k) { return subs[k]; }).sort(function(x, y) { return y.amt - x.amt; });
        var bldDrv = null, split = subArr.length > 1;
        subArr.forEach(function(sub) {
          var fl = (base ? base + '/' : '') + (split ? '주소분리(300만)' : '');
          var r2 = assignPiece(sub.stops, sub.amt, g, bldDrv, fl || '주소분리(300만)');
          if (r2 && r2 !== false) { if (!bldDrv) bldDrv = r2; return; }
          if (r2 === null) return; /* 권역없음 처리됨 */
          /* ③ 회사 묶음도 안 들어가면 착지 단위 분할 */
          sub.stops.sort(function(x, y) { return y.amt - x.amt; }).forEach(function(s2) {
            var r3 = assignPiece([s2], s2.amt, g, bldDrv, (base ? base + '/' : '') + '주소분리(300만)');
            if (r3 && r3 !== false) { if (!bldDrv) bldDrv = r3; return; }
            if (r3 === false) { s2.flag = '미배정(권역만차:' + g.region + ')'; DUNAS.push(s2); }
          });
        });
      });
      /* ── 2차 완화 배차: 미배정 구제 ──
         건물(주소지)=1착 취급, 상한을 DCAP2(기본 330만)로 완화해 권역 기사에 끼워넣기.
         그래도 남는 덩어리는 용차 자동 편성(용량 VCAP·주소지 VSTOP곳), 흩어진 소액 건은 권역 기사 강제 배정. */
      var vans = [];
      var relieved = 0, forced = 0;
      var USE2 = (document.getElementById('__wpDp2nd') || { checked: true }).checked;
      if (USE2 && DUNAS.length) {
        var DCAP2 = (parseInt((document.getElementById('__wpDpCap2') || {}).value, 10) || 330) * 10000;
        var VCAP = (parseInt((document.getElementById('__wpDpVcap') || {}).value, 10) || 300) * 10000;
        var VSTOP = parseInt((document.getElementById('__wpDpVstop') || {}).value, 10) || 9;
        /* 미배정을 건물 단위로 재그룹 */
        var ug = {};
        DUNAS.forEach(function(s) {
          var ba = dBase(s.addr), gk2 = dnn(ba);
          if (!ug[gk2]) ug[gk2] = { stops: [], amt: 0, region: dRegion(s.addr), xy: s.xy || geo[ba] };
          ug[gk2].stops.push(s); ug[gk2].amt += s.amt;
        });
        var ulist = Object.keys(ug).map(function(k2) { return ug[k2]; }).sort(function(a, b) { return b.amt - a.amt; });
        var left = [];
        /* ① 완화 상한으로 권역 기사에 건물 통째 끼워넣기 */
        ulist.forEach(function(g) {
          var inR = drivers.filter(function(d) { return d.regions.indexOf(g.region) > -1 && d.load + g.amt <= DCAP2; });
          if (!inR.length) { left.push(g); return; }
          var best = null, bs = 1e18;
          inR.forEach(function(d) {
            var c = centroid(d);
            var dd = c ? dDist(c, g.xy) : 3;
            var sc = dd + (d.load / DCAP2) * 6;
            if (sc < bs) { bs = sc; best = d; }
          });
          g.stops.forEach(function(s2) { s2.xy = g.xy; s2.flag = [s2.flag || '', '2차완화'].filter(Boolean).join('/'); best.stops.push(s2); });
          best.load += g.amt;
          relieved += g.stops.length;
        });
        /* ② 흩어진 소액 지역(주소지 1~2곳 + 권역 기사 있음) → 기존 기사 강제 배정 (상한 초과 허용) */
        DUNAS = [];
        var byRg0 = {};
        left.forEach(function(g) { if (!byRg0[g.region]) byRg0[g.region] = []; byRg0[g.region].push(g); });
        var vanPool = [];
        Object.keys(byRg0).forEach(function(rg) {
          var gs = byRg0[rg];
          var hasDrv = drivers.some(function(d) { return d.regions.indexOf(rg) > -1; });
          if (hasDrv && gs.length <= 2) {
            gs.forEach(function(g) {
              var inR2 = drivers.filter(function(d) { return d.regions.indexOf(rg) > -1; });
              var best2 = inR2[0];
              inR2.forEach(function(d) { if (d.load < best2.load) best2 = d; });
              g.stops.forEach(function(s2) { s2.xy = g.xy; s2.flag = '2차강제(상한초과)'; best2.stops.push(s2); });
              best2.load += g.amt;
              forced += g.stops.length;
            });
          } else {
            gs.forEach(function(g) { vanPool.push(g); });
          }
        });
        /* ③ 덩어리 → 용차 편성 (무게중심 8km 이내 건물끼리, 용량·주소지 제한) */
        vanPool.sort(function(a, b) { return b.amt - a.amt; });
        while (vanPool.length) {
          var seed = vanPool.shift();
          var van = { course: '', name: '', belong: '용차', regions: [], load: 0, stops: [], bld: 0, xys: [] };
          var addG = function(g2) {
            g2.stops.forEach(function(s2) { s2.xy = g2.xy; s2.flag = '용차'; van.stops.push(s2); });
            van.load += g2.amt; van.bld++;
            if (van.regions.indexOf(g2.region) < 0) van.regions.push(g2.region);
            if (g2.xy) van.xys.push(g2.xy);
          };
          var vcen = function() {
            if (!van.xys.length) return null;
            var x = 0, y = 0;
            van.xys.forEach(function(p) { x += p.x; y += p.y; });
            return { x: x / van.xys.length, y: y / van.xys.length };
          };
          addG(seed);
          for (;;) {
            var c0 = vcen();
            var bi2 = -1, bd2 = 8; /* 무게중심에서 8km 이내만 동승 */
            vanPool.forEach(function(g2, i2) {
              if (van.load + g2.amt > VCAP || van.bld >= VSTOP) return;
              var dd2 = c0 ? dDist(c0, g2.xy) : 999;
              if (dd2 < bd2) { bd2 = dd2; bi2 = i2; }
            });
            if (bi2 < 0) break;
            addG(vanPool.splice(bi2, 1)[0]);
          }
          vans.push(van);
        }
        vans.forEach(function(v2, i2) { v2.course = '용차' + (i2 + 1); v2.name = '용차' + (i2 + 1); });
      }
      var allDrv = drivers.concat(vans);
      /* 동선 순서: 센터(광주 진우리) 출발 → 가까운 순 최근접 이웃 (km는 확정본 러닝 때 실주행으로만 계산) */
      allDrv.forEach(function(d) {
        if (!d.stops.length) return;
        var rest = d.stops.slice();
        var path = [];
        var cur = { xy: DCENTER };
        while (rest.length) {
          var bi = 0, bd = 1e18;
          rest.forEach(function(s, i) { var dd = dDist(cur.xy, s.xy); if (dd < bd) { bd = dd; bi = i; } });
          var nx = rest.splice(bi, 1)[0];
          path.push(nx);
          cur = nx;
        }
        d.path = path;
      });
      DRES = allDrv;
      DRES._unassigned = DUNAS;
      DRES._relief = relieved; DRES._forced = forced; DRES._vans = vans.length;
      /* 수정본 러닝용 자동배차 스냅샷 (명세번호→기사, 브라우저 보관 14개) */
      try {
        var snapDay = (document.getElementById('__wpDpDate') || {}).value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(snapDay || '')) snapDay = now().slice(0, 10);
        var sm = {};
        allDrv.forEach(function(d) { d.stops.forEach(function(s) { sm[String(s.stmt)] = { v: d.name, b: s.br, f: s.fixed ? 1 : 0 }; }); });
        DUNAS.forEach(function(s) { sm[String(s.stmt)] = { v: '', b: s.br, f: s.fixed ? 1 : 0 }; });
        var snaps = {}; try { snaps = JSON.parse(localStorage.getItem('__wpAutoSnap')) || {}; } catch (e4) {}
        snaps[snapDay] = { m: sm };
        var sks = Object.keys(snaps).sort();
        while (sks.length > 14) delete snaps[sks.shift()];
        localStorage.setItem('__wpAutoSnap', JSON.stringify(snaps));
      } catch (e5) {}
      dRender();
      document.getElementById('__wpDpXls').disabled = false;
      document.getElementById('__wpDpFix').disabled = false;
      /* 실주행거리는 첫 배차에선 계산하지 않음 — 수정본 러닝 때 확정 배정 기준으로 계산 */
    }

    /* 카카오모빌리티 실주행 구간 조회 (15개씩 배치) — 실패/키없음이면 null */
    function dRouteFetch(legList, label) {
      var idx = 0, res = [], ok = true;
      function chunk() {
        if (idx >= legList.length || !ok) return Promise.resolve(ok ? res : null);
        var part = legList.slice(idx, idx + 15);
        idx += 15;
        dlog((label || '실주행거리 계산 중…') + ' ' + Math.min(idx, legList.length) + '/' + legList.length);
        return fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=route&legs=' + encodeURIComponent(JSON.stringify(part)) })
          .then(function(r) { return r.json(); }).then(function(j) {
            if (!j || !j.ok || !j.key) { ok = false; return null; }
            res = res.concat(j.m || []);
            return chunk();
          }).catch(function() { ok = false; return null; });
      }
      return chunk();
    }
    function dRender() {
      var out = document.getElementById('__wpDpOut');
      var used = DRES.filter(function(d) { return d.path && d.path.length; });
      var tot = 0, stops = 0, over = 0;
      used.forEach(function(d) { tot += d.load; stops += d.path.length; if (d.load > DCAP) over++; });
      var unas = (DRES._unassigned || []).length;
      var offN = Object.keys(DOFF).length;
      var h = '<div style="padding:9px 12px;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:7px;font-size:13px;color:#334155;margin-bottom:8px">' +
        '<b>배차 완료</b> · 코스 <b>' + used.length + '</b> · 착지 <b>' + stops + '</b> · 총액 <b style="color:#0a7d47">₩' + tot.toLocaleString() + '</b>' +
        ' · 상한 초과 <b style="color:' + (over ? '#DC2626' : '#0a7d47') + '">' + over + '</b>' +
        (DRES._relief ? ' · <b style="color:#0369A1">2차 구제 ' + DRES._relief + '착</b>' : '') +
        (DRES._forced ? ' · <b style="color:#B45309">강제 배정 ' + DRES._forced + '착</b>' : '') +
        (DRES._vans ? ' · <b style="color:#7C3AED">용차 ' + DRES._vans + '대</b>' : '') +
        (offN ? ' · <b style="color:#DC2626">휴무 ' + offN + '명 제외</b>' : '') +
        ' · <b style="color:' + (unas ? '#DC2626' : '#0a7d47') + '">미배정 ' + unas + '</b>' + (unas ? ' <span style="font-size:11.5px;color:#DC2626">(용차도 못 묶는 잔여 — 엑셀 확인)</span>' : '') + '</div>';
      h += '<div style="border:1px solid #E2E8F0;border-radius:7px;overflow:auto;background:#fff"><table style="width:100%;border-collapse:collapse;font-size:12px">' +
        '<tr style="background:#F8FAFC;color:#475569"><th style="text-align:left;padding:5px 10px;border-bottom:1px solid #E2E8F0">코스</th><th style="text-align:left;padding:5px 10px;border-bottom:1px solid #E2E8F0">기사</th><th style="text-align:left;padding:5px 10px;border-bottom:1px solid #E2E8F0">소속</th><th style="text-align:right;padding:5px 10px;border-bottom:1px solid #E2E8F0">착지</th><th style="text-align:right;padding:5px 10px;border-bottom:1px solid #E2E8F0">금액</th><th style="text-align:right;padding:5px 10px;border-bottom:1px solid #E2E8F0">고정</th><th style="text-align:left;padding:5px 10px;border-bottom:1px solid #E2E8F0">권역</th></tr>';
      used.sort(function(a, b) { return a.course.localeCompare(b.course); }).forEach(function(d, i) {
        h += '<tr style="border-bottom:1px solid #F1F5F9;background:' + (i % 2 ? '#FCFDFE' : '#fff') + '">' +
          '<td style="padding:4px 10px;font-weight:700">' + esc(d.course) + '</td>' +
          '<td style="padding:4px 10px;font-weight:600">' + esc(d.name) + '</td>' +
          '<td style="padding:4px 10px">' + esc(d.belong) + '</td>' +
          '<td style="padding:4px 10px;text-align:right">' + d.path.length + '</td>' +
          '<td style="padding:4px 10px;text-align:right;' + (d.load > DCAP ? 'color:#DC2626;font-weight:700' : 'color:#0a7d47') + '">₩' + d.load.toLocaleString() + '</td>' +
          '<td style="padding:4px 10px;text-align:right">' + d.path.filter(function(s) { return s.fixed; }).length + '</td>' +
          '<td style="padding:4px 10px;color:#64748B">' + esc(d.regions.join('/')) + '</td></tr>';
      });
      h += '</table></div>';
      out.innerHTML = h;
    }

    document.getElementById('__wpDpXls').onclick = function() {
      if (!DRES) { alert('배차를 먼저 실행하세요.\n(배송일 선택 → 🚚 배차 실행 → 완료 후 엑셀 다운로드)'); return; }
      ensureXLSX().then(function() {
        var rows = [['명세번호', '우린배송', '드라이버', '소속', '고객명', '주소', '비고 1', '예상 용적량(금액VAT)', '담당 드라이버', '표시']];
        DRES.filter(function(d) { return d.path && d.path.length; }).sort(function(a, b) { return a.course.localeCompare(b.course); }).forEach(function(d) {
          d.path.forEach(function(s) {
            rows.push([s.stmt, d.course, d.name, d.belong, s.br, s.addr, s.memo, s.amt, d.name, [s.fixed ? '고정' : '', s.flag || ''].filter(Boolean).join('/')]);
          });
        });
        var sum = [['코스', '기사', '소속', '착지', '금액합(VAT)', '고정착지', '권역']];
        DRES.filter(function(d) { return d.path && d.path.length; }).sort(function(a, b) { return a.course.localeCompare(b.course); }).forEach(function(d) {
          sum.push([d.course, d.name, d.belong, d.path.length, d.load, d.path.filter(function(s) { return s.fixed; }).length, d.regions.join('/')]);
        });
        (DRES._unassigned || []).forEach(function(s) {
          rows.push([s.stmt, '미배정', '', '', s.br, s.addr, s.memo, s.amt, '', s.flag || '미배정']);
        });
        var wb3 = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb3, XLSX.utils.aoa_to_sheet(rows), '라우팅');
        XLSX.utils.book_append_sheet(wb3, XLSX.utils.aoa_to_sheet(sum), '코스요약');
        XLSX.writeFile(wb3, '배송동선_라우팅_' + now().slice(0, 10) + '.xlsx');
        toast('✓ 라우팅 엑셀 다운로드', '#0a7d47');
      }).catch(function(e) { alert('엑셀 생성 실패: ' + ((e && e.message) || e)); });
    };

    /* 권역 관리 */
    document.getElementById('__wpDpRt').onclick = function() {
      var box = document.getElementById('__wpDpRtBox');
      if (box.style.display !== 'none') { box.style.display = 'none'; box.innerHTML = ''; return; }
      box.style.display = '';
      dRtUI();
    };
    function dRtUI() {
      var box = document.getElementById('__wpDpRtBox');
      if (!box) return;
      var h = '<div style="padding:12px 14px;background:#fff;border:1px solid #E2E8F0;border-radius:9px;font-size:12.5px;color:#334155">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><b>기사·권역 관리</b>' +
        '<span style="font-size:11.5px;color:#94A3B8">코스의 기사를 바꾸면 그 코스 배차가 새 기사에게 갑니다 · 이름을 비우면 그 코스는 배차에서 빠집니다 · 권역은 슬래시(/)로 구분 (서울=구 이름, 경기=시 이름, 인천=인천)</span>' +
        '<span style="flex:1"></span><button id="__wpDpRtSave" class="wp-btn ok" style="padding:5px 14px">저장</button></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(370px,1fr));gap:4px;max-height:340px;overflow:auto">';
      DDRV0.forEach(function(r) {
        var o = DDRV_OVR[r[0]];
        var nm = (o && o.n !== undefined) ? o.n : r[1];
        var nchg = nm !== r[1];
        var cur = DRT_OVR[nm] || r[3];
        var rchg = !!DRT_OVR[nm] && DRT_OVR[nm] !== r[3];
        h += '<div style="display:flex;gap:6px;align-items:center;padding:2px 4px' + (nm ? '' : ';opacity:.45') + '">' +
          '<span style="width:52px;font-weight:700;font-size:11.5px">' + esc(r[0]) + '</span>' +
          '<input data-drv="' + esc(r[0]) + '" value="' + esc(nm) + '" placeholder="(미운행)" title="' + (nchg ? '원래: ' + esc(r[1]) : esc(r[1])) + '" ' +
            'style="width:78px;padding:4px 6px;border:1px solid ' + (nchg ? '#F59E0B' : '#E2E8F0') + ';border-radius:5px;font-size:11.5px;font-weight:600' + (nchg ? ';background:#FFFBEB' : '') + '">' +
          '<input data-rt="' + esc(r[0]) + '" value="' + esc(cur) + '" style="flex:1;padding:4px 8px;border:1px solid ' + (rchg ? '#0EA5E9' : '#E2E8F0') + ';border-radius:5px;font-size:11.5px"></div>';
      });
      h += '</div><div id="__wpDpRtWarn" style="font-size:11.5px;color:#B45309;margin-top:6px"></div></div>';
      box.innerHTML = h;
      document.getElementById('__wpDpRtSave').onclick = function() {
        var self = this, dovr = {}, rovr = {}, gone = [], names = [], dup = '';
        [].forEach.call(box.querySelectorAll('input[data-drv]'), function(inp) {
          var c = inp.getAttribute('data-drv'), base = DBASE[c];
          if (!base) return;
          var nm = inp.value.replace(/\s+/g, '');
          if (nm !== base[1]) {
            dovr[c] = { n: nm, b: base[2] };
            if (base[1]) gone.push(base[1]);
          }
          if (nm) {
            if (names.indexOf(nm) > -1) dup = nm;
            names.push(nm);
          }
          var re = box.querySelector('input[data-rt="' + c + '"]');
          var v = (re ? re.value : '').replace(/\s+/g, '').split('/').filter(Boolean).join('/');
          if (nm && v && v !== base[3]) rovr[nm] = v;
        });
        if (dup) { alert('기사 이름이 중복됩니다: ' + dup + '\n한 사람이 두 코스를 뛰면 이름을 다르게 적어주세요 (예: 홍길동A / 홍길동B)'); return; }
        self.disabled = true; self.textContent = '저장 중…';
        function post(k, v) {
          return fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=cfg_set&k=' + k + '&v=' + encodeURIComponent(JSON.stringify(v)) })
            .then(function(r) { return r.json(); }).then(function(j) { if (!j || !j.ok) throw new Error(k + ' 저장 실패'); });
        }
        post('drv_master', dovr).then(function() { return post('route_master', rovr); }).then(function() {
          DDRV_OVR = dovr; DRT_OVR = rovr; dDrvApply();
          /* 사라진 이름으로 DOFF(오늘 휴무) 가 남아 있으면 정리 */
          gone.forEach(function(n) { if (names.indexOf(n) < 0) delete DOFF[n]; });
          dOffN();
          self.disabled = false; self.textContent = '저장';
          toast('✓ 기사·권역 저장 — 다음 배차부터 적용', '#0a7d47');
          dRtUI();
          /* 고정 스팟·대체표가 빠진 이름을 가리키면 알려준다 */
          var stale = [];
          gone.forEach(function(n) {
            if (names.indexOf(n) > -1) return;
            var hit = 0;
            Object.keys(DFIX_OVR).forEach(function(k) { if (DFIX_OVR[k] === n) hit++; });
            Object.keys(DSUB).forEach(function(k) { if (k === n || DSUB[k] === n) hit++; });
            if (hit) stale.push(n + '(' + hit + ')');
          });
          var w = document.getElementById('__wpDpRtWarn');
          if (w && stale.length) w.innerHTML = '⚠ 빠진 기사를 아직 가리키는 항목이 있습니다 — ' + esc(stale.join(', ')) +
            ' · [고정 스팟 관리] / [휴무·대체기사] 에서 새 기사로 바꿔주세요';
        }).catch(function(e) { self.disabled = false; self.textContent = '저장'; alert('저장 실패: ' + ((e && e.message) || e)); });
      };
    }
    /* 고정 스팟 관리 */
    document.getElementById('__wpDpFix').onclick = function() {
      var box = document.getElementById('__wpDpFixBox');
      if (box.style.display !== 'none') { box.style.display = 'none'; box.innerHTML = ''; return; }
      box.style.display = '';
      dFixUI();
    };
    function dFixUI() {
      var box = document.getElementById('__wpDpFixBox');
      if (!box) return;
      if (!DTGT) {
        var keys = Object.keys(DFIX_OVR);
        var h0 = '<div style="padding:12px 14px;background:#fff;border:1px solid #E2E8F0;border-radius:9px;font-size:12.5px;color:#334155">' +
          '<b>고정 스팟 담당 (저장된 지정 ' + keys.length + '건)</b>' +
          '<div style="font-size:11.5px;color:#94A3B8;margin:4px 0 8px">배차를 한 번 실행하면 그날 고정 스팟 전체 목록이 떠서 지정/수정할 수 있습니다. 아래는 이미 저장된 지정만 표시.</div>';
        if (keys.length) {
          h0 += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:4px;max-height:260px;overflow:auto">';
          keys.sort().forEach(function(k) { h0 += '<div style="display:flex;gap:6px;align-items:center;padding:2px 4px"><span style="flex:1;font-size:11.5px">' + esc(k) + '</span><b>' + esc(DFIX_OVR[k]) + '</b> <span class="__wpDpFixDel" data-k="' + esc(k) + '" style="color:#DC2626;cursor:pointer;font-size:11px;text-decoration:underline">삭제</span></div>'; });
          h0 += '</div>';
        } else { h0 += '<div style="color:#94A3B8">저장된 지정이 아직 없습니다.</div>'; }
        h0 += '</div>';
        box.innerHTML = h0;
        [].forEach.call(box.querySelectorAll('.__wpDpFixDel'), function(el) {
          el.onclick = function() {
            delete DFIX_OVR[el.getAttribute('data-k')];
            fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=cfg_set&k=fix_master&v=' + encodeURIComponent(JSON.stringify(DFIX_OVR)) })
              .then(function(r) { return r.json(); }).then(function() { toast('삭제됨', '#0a7d47'); dFixUI(); });
          };
        });
        return;
      }
      var seen = {}, list = [];
      DTGT.filter(function(t) { return t.fixed; }).forEach(function(t) {
        var k = dKey(t.br);
        if (seen[k]) return; seen[k] = 1;
        list.push({ k: k, br: t.br, auto: dCourseDrv(t.course) || (DFIX_AUTO && DFIX_AUTO[k]) || '', ovr: DFIX_OVR[k] || '' });
      });
      list.sort(function(a, b) { return (a.ovr || a.auto ? 1 : 0) - (b.ovr || b.auto ? 1 : 0); });
      var names = DDRV.map(function(r) { return r[1]; });
      var h = '<div style="padding:10px 12px;background:#fff;border:1px solid #E2E8F0;border-radius:7px;font-size:12.5px;color:#334155">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><b>고정 스팟 담당 (' + list.length + ')</b>' +
        '<span style="font-size:11.5px;color:#94A3B8">(자동) = 현재 코스 기사(배송동선 A열) · 코스 매칭 안 되면 최근 ' + DLOOK + '일 최다 · 드롭다운 지정 시 항상 우선</span>' +
        '<span style="flex:1"></span><button id="__wpDpFixSave" class="wp-btn ok" style="padding:5px 14px">저장</button></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:4px;max-height:340px;overflow:auto">';
      list.forEach(function(x) {
        var o = '<option value="">(자동' + (x.auto ? ': ' + esc(x.auto) : ' 감지실패') + ')</option>';
        names.forEach(function(n) { o += '<option value="' + esc(n) + '"' + (x.ovr === n ? ' selected' : '') + '>' + esc(n) + '</option>'; });
        h += '<div style="display:flex;gap:6px;align-items:center;padding:2px 4px;' + (!x.auto && !x.ovr ? 'background:#FEF2F2;border-radius:5px' : '') + '">' +
          '<span style="flex:1;font-size:11.5px">' + esc(x.br.slice(0, 44)) + '</span>' +
          '<select data-fixk="' + esc(x.k) + '" style="padding:2px 5px;border:1px solid #E2E8F0;border-radius:5px;font-size:11.5px;max-width:150px">' + o + '</select></div>';
      });
      h += '</div></div>';
      box.innerHTML = h;
      document.getElementById('__wpDpFixSave').onclick = function() {
        var self = this;
        [].forEach.call(box.querySelectorAll('select[data-fixk]'), function(sl) {
          var k = sl.getAttribute('data-fixk');
          if (sl.value) DFIX_OVR[k] = sl.value; else delete DFIX_OVR[k];
        });
        self.disabled = true; self.textContent = '저장 중…';
        fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=cfg_set&k=fix_master&v=' + encodeURIComponent(JSON.stringify(DFIX_OVR)) })
          .then(function(r) { return r.json(); }).then(function(j) {
            if (!j || !j.ok) throw new Error('저장 실패');
            self.disabled = false; self.textContent = '저장';
            toast('✓ 고정 스팟 저장 — 다음 배차부터 적용', '#0a7d47');
          }).catch(function(e) { self.disabled = false; self.textContent = '저장'; alert('저장 실패: ' + ((e && e.message) || e)); });
      };
    }

    /* ── 증차 시뮬레이터: 미배정(권역만차/권역없음) 기반 "1대 추가 시 해소량" ── */
    document.getElementById('__wpDpSim').onclick = function() {
      var box = document.getElementById('__wpDpSimBox');
      if (box.style.display !== 'none') { box.style.display = 'none'; box.innerHTML = ''; return; }
      if (!DRES) { alert('배차를 먼저 실행하세요.\n(배차 결과의 미배정 건으로 증차 효과를 계산합니다)'); return; }
      box.style.display = '';
      dSimUI();
    };
    function dSimUI() {
      var box = document.getElementById('__wpDpSimBox');
      if (!box) return;
      var day = (document.getElementById('__wpDpDate') || {}).value || '';
      var unas = DRES._unassigned || [];
      /* 권역별 미배정 묶기 */
      var byRg = {};
      unas.forEach(function(s) {
        var m = String(s.flag || '').match(/미배정\((권역만차|권역없음):([^)]+)\)/);
        var why = m ? m[1] : '기타', rg = m ? m[2] : '?';
        if (!byRg[rg]) byRg[rg] = { stops: [], amt: 0, full: 0, none: 0 };
        byRg[rg].stops.push(s); byRg[rg].amt += s.amt || 0;
        if (why === '권역만차') byRg[rg].full++; else byRg[rg].none++;
      });
      /* 권역별 기존 기사 수 / 적재율 */
      var rgDrv = {};
      DRES.forEach(function(d) {
        if (!d.regions) return;
        d.regions.forEach(function(rg) {
          if (!rgDrv[rg]) rgDrv[rg] = { n: 0, act: 0, load: 0 };
          rgDrv[rg].n++;
          if (d.path && d.path.length) { rgDrv[rg].act++; rgDrv[rg].load += d.load; }
        });
      });
      var list = Object.keys(byRg).map(function(rg) {
        var g = byRg[rg];
        /* 가상 1대(용량 300만) 투입: 금액 큰 착지부터 흡수 */
        var sorted = g.stops.slice().sort(function(a, b) { return (b.amt || 0) - (a.amt || 0); });
        var take = 0, takeAmt = 0;
        sorted.forEach(function(s) { if (takeAmt + (s.amt || 0) <= DCAP) { takeAmt += s.amt || 0; take++; } });
        var rd = rgDrv[rg] || { n: 0, act: 0, load: 0 };
        return { rg: rg, n: g.stops.length, amt: g.amt, full: g.full, none: g.none, drvN: rd.n,
          util: rd.act ? Math.round(rd.load / (rd.act * DCAP) * 100) : 0,
          take: take, takeAmt: takeAmt, left: g.stops.length - take };
      }).sort(function(a, b) { return b.amt - a.amt; });
      var totAmt = 0, totN = 0;
      list.forEach(function(x) { totAmt += x.amt; totN += x.n; });
      var h = '<div style="padding:12px 14px;background:#fff;border:1.5px solid #CBD5E1;border-radius:11px;font-size:12.5px;color:#334155">' +
        '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><b style="font-size:14px">🚛 증차 시뮬레이터</b>' +
        '<span style="font-size:11.5px;color:#94A3B8">' + esc(day) + ' 배차 기준 · 차량 1대 = 300만원 용량 가정 · 미배정 = 타 운수사가 못 태워 본사/수동 처리로 넘어가는 물량</span></div>';
      if (!list.length) {
        h += '<div style="padding:10px;color:#0a7d47;font-weight:600">✓ 이 날은 미배정 0건 — 현재 권역·차량 구성으로 전량 소화됩니다.</div>';
      } else {
        h += '<div style="padding:8px 11px;background:#FEF2F2;border:1px solid #FECACA;border-radius:7px;margin-bottom:8px">' +
          '총 미배정 <b style="color:#DC2626">' + totN + '착 · ₩' + totAmt.toLocaleString() + '/일</b>' +
          ' · 월 환산(×22영업일) <b style="color:#DC2626">₩' + (totAmt * 22).toLocaleString() + '</b>' +
          ' · 증차 우선순위: <b>' + list.slice(0, 3).map(function(x) { return x.rg; }).join(' → ') + '</b></div>' +
          '<div style="border:1px solid #E2E8F0;border-radius:7px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:12px">' +
          '<tr style="background:#F8FAFC;color:#475569"><th style="text-align:left;padding:5px 10px">권역</th><th style="text-align:right;padding:5px 10px">담당 기사</th><th style="text-align:right;padding:5px 10px">평균 적재율</th><th style="text-align:right;padding:5px 10px">미배정 착지</th><th style="text-align:right;padding:5px 10px">미배정 금액/일</th><th style="text-align:left;padding:5px 10px">사유</th><th style="text-align:right;padding:5px 10px;background:#F0FDF4">+1대 시 해소</th><th style="text-align:right;padding:5px 10px;background:#F0FDF4">월 환산 해소액</th></tr>';
        list.forEach(function(x, i) {
          var why = [];
          if (x.full) why.push('만차 ' + x.full);
          if (x.none) why.push('담당없음 ' + x.none);
          h += '<tr style="border-top:1px solid #F1F5F9;background:' + (i % 2 ? '#FCFDFE' : '#fff') + '">' +
            '<td style="padding:4px 10px;font-weight:700">' + (i < 3 ? (i + 1) + '순위 ' : '') + esc(x.rg) + '</td>' +
            '<td style="padding:4px 10px;text-align:right">' + x.drvN + '</td>' +
            '<td style="padding:4px 10px;text-align:right;' + (x.util >= 90 ? 'color:#DC2626;font-weight:700' : '') + '">' + (x.drvN ? x.util + '%' : '-') + '</td>' +
            '<td style="padding:4px 10px;text-align:right;font-weight:700;color:#DC2626">' + x.n + '</td>' +
            '<td style="padding:4px 10px;text-align:right;color:#DC2626">₩' + x.amt.toLocaleString() + '</td>' +
            '<td style="padding:4px 10px;color:#64748B">' + why.join(' · ') + '</td>' +
            '<td style="padding:4px 10px;text-align:right;font-weight:800;color:#0a7d47;background:#FAFDF9">' + x.take + '착 ₩' + x.takeAmt.toLocaleString() + (x.left ? ' <span style="font-size:10.5px;color:#B45309">(+잔여 ' + x.left + ')</span>' : '') + '</td>' +
            '<td style="padding:4px 10px;text-align:right;font-weight:700;color:#0a7d47;background:#FAFDF9">₩' + (x.takeAmt * 22).toLocaleString() + '</td></tr>';
        });
        h += '</table></div>' +
          '<div style="font-size:11px;color:#94A3B8;margin-top:5px">* 하루치 배차 결과 기준이라 요일에 따라 다를 수 있음 — 여러 날짜로 돌려서 반복 상위 권역이 진짜 증차 후보 · "만차"는 기존 기사 300만 상한 초과분, "담당없음"은 권역표에 기사 자체가 없는 지역(권역 관리에서 추가 가능)</div>';
      }
      h += '</div>';
      box.innerHTML = h;
    }

    /* ── 수정본 러닝: 배차담당 확정본 업로드 → 자동배차와 diff → 반복 수정 학습 ── */
    document.getElementById('__wpDpLrn').onclick = function() {
      var box = document.getElementById('__wpDpLrnBox');
      if (box.style.display !== 'none') { box.style.display = 'none'; box.innerHTML = ''; return; }
      box.style.display = '';
      box.innerHTML = '<div style="padding:12px;color:#94A3B8;font-size:12px">불러오는 중…</div>';
      dLrnLoad().then(function() { dLrnUI(''); });
    };
    function dLrnUI(rep) {
      var box = document.getElementById('__wpDpLrnBox');
      if (!box || box.style.display === 'none') return;
      var day = (document.getElementById('__wpDpDate') || {}).value || '';
      var h = '<div style="padding:12px 14px;background:#fff;border:1px solid #E2E8F0;border-radius:9px;font-size:12.5px;color:#334155">' +
        '<b>수정본 러닝</b><div style="font-size:11.5px;color:#94A3B8;margin:3px 0 8px;line-height:1.6">' +
        '배차 실행 후 배차담당이 <b>수정한 최종 라우팅 엑셀</b>을 올리면 자동배차와 비교해 바뀐 부분을 학습합니다.<br>' +
        '같은 거래처가 같은 기사로 <b>2회 이상</b> 수정되면 → 일반 스팟은 다음 배차부터 <b>자동 우선배정</b>(권역·300만 상한 안에서), 고정 스팟은 아래 [고정 등록] 버튼으로 확정. 기록은 서버에 60일 보관.<br>' +
        '학습이 끝나면 확정 배정 기준으로 동선을 재정렬하고 <b>실주행 누적km를 계산해 확정km 엑셀</b>이 자동 다운로드됩니다.</div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">' +
        '<label style="font-size:12px;font-weight:600">배송일 <input type="date" id="__wpLrnD" value="' + esc(day) + '" style="padding:5px 8px;border:1px solid #CBD5E1;border-radius:6px"></label>' +
        '<input type="file" id="__wpLrnF" accept=".xlsx,.xls" style="font-size:11.5px;max-width:220px">' +
        '<button id="__wpLrnGo" class="wp-btn pri" style="padding:7px 16px">비교·학습 실행</button></div>' +
        '<div id="__wpLrnRep">' + (rep || '') + '</div>';
      var agg = dLrnAgg();
      if (agg.length) {
        h += '<div style="margin-top:8px"><b style="font-size:12px">학습 현황 (' + agg.length + '건)</b>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:4px;max-height:300px;overflow:auto;margin-top:5px">';
        agg.forEach(function(x) {
          var st;
          if (x.n >= 2) {
            if (x.f) st = (x.cur === x.to) ? '<b style="color:#0a7d47;font-size:11px;white-space:nowrap">✓ 고정 등록됨</b>' : '<button class="__wpLrnFix wp-btn ok" data-k="' + esc(x.k) + '" data-to="' + esc(x.to) + '" style="padding:2px 10px;font-size:11px;white-space:nowrap">고정 등록</button>';
            else st = '<b style="color:#0369A1;font-size:11px;white-space:nowrap">자동 적용 중</b>';
          } else st = '<span style="color:#94A3B8;font-size:11px;white-space:nowrap">관찰 중 (1회)</span>';
          h += '<div style="display:flex;gap:6px;align-items:center;padding:2px 4px;border-bottom:1px solid #F8FAFC">' +
            '<span style="flex:1;font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(String(x.br)) + '</span>' +
            '<span style="font-size:11px;color:#64748B;white-space:nowrap">→ <b style="color:#0F172A">' + esc(x.to) + '</b> ×' + x.n + '</span>' + st + '</div>';
        });
        h += '</div><div style="font-size:11px;color:#94A3B8;margin-top:4px">* 자동 적용 = 권역·300만 상한을 지키는 선에서 그 기사에게 우선 배정 (엑셀 표시열에 "러닝") · 고정 스팟(D열 고정/카드키/이관)은 [고정 등록]을 눌러야 반영</div></div>';
      } else {
        h += '<div style="margin-top:6px;color:#94A3B8;font-size:11.5px">아직 학습된 수정이 없습니다. 자동배차를 돌린 날짜의 수정본을 올려보세요.</div>';
      }
      h += '</div>';
      box.innerHTML = h;
      document.getElementById('__wpLrnGo').onclick = function() {
        var f = document.getElementById('__wpLrnF').files[0];
        var d2 = document.getElementById('__wpLrnD').value;
        if (!f) { alert('수정본 엑셀 파일을 선택해주세요.'); return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d2)) { alert('배송일을 선택해주세요. (자동배차를 돌렸던 날짜)'); return; }
        var self = this; self.disabled = true; self.textContent = '비교 중…';
        dLrnCompare(f, d2).then(function(out) {
          self.disabled = false; self.textContent = '비교·학습 실행';
          dLrnUI(out.html);
          /* 확정 배정 기준 실주행km 계산 + 확정km 엑셀 자동 다운로드 */
          if (out.hasAddr && out.rowsF.length) {
            dLrnKm(out.rowsF, d2).then(function(r) {
              dlog('');
              if (r) toast(r.road ? '✓ 확정km 엑셀 다운로드 (실주행 · 코스 ' + r.n + ')' : '⚠ 실주행 계산 실패 — km 빈칸으로 출력 (워커 KAKAO_MOBILITY_KEY 확인)', r.road ? '#0a7d47' : '#B45309');
            }).catch(function(e2) { dlog(''); toast('km 계산 실패: ' + ((e2 && e2.message) || e2), '#DC2626'); });
          } else if (!out.hasAddr) {
            toast('주소 열이 없어 km 계산은 건너뜀 (학습은 완료)', '#B45309');
          }
        }).catch(function(e) {
          self.disabled = false; self.textContent = '비교·학습 실행';
          alert('러닝 실패: ' + ((e && e.message) || e));
        });
      };
      [].forEach.call(box.querySelectorAll('.__wpLrnFix'), function(bt) {
        bt.onclick = function() {
          var k = bt.getAttribute('data-k'), to = bt.getAttribute('data-to');
          DFIX_OVR[k] = to;
          bt.disabled = true;
          fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=cfg_set&k=fix_master&v=' + encodeURIComponent(JSON.stringify(DFIX_OVR)) })
            .then(function(r) { return r.json(); }).then(function(j) {
              if (!j || !j.ok) throw new Error('저장 실패');
              toast('✓ 고정 등록 — 다음 배차부터 적용', '#0a7d47');
              dLrnUI(document.getElementById('__wpLrnRep') ? document.getElementById('__wpLrnRep').innerHTML : '');
            }).catch(function(e) { bt.disabled = false; alert('저장 실패: ' + ((e && e.message) || e)); });
        };
      });
    }
    function dLrnCompare(f, day) {
      return ensureXLSX().then(function() { return f.arrayBuffer(); }).then(function(buf) {
        var wb = XLSX.read(buf, { type: 'array' });
        var sn = wb.SheetNames.indexOf('라우팅') > -1 ? '라우팅' : wb.SheetNames[0];
        var arr = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' });
        /* 헤더 탐색 (앞 8행): 명세번호/고객명 + 드라이버 열 (+주소/금액/비고는 km 계산용) */
        var hi = -1, cs = -1, cd = -1, cd2 = -1, cb = -1, ca = -1, cm = -1, cme = -1;
        for (var i = 0; i < Math.min(8, arr.length); i++) {
          var low = arr[i].map(function(x) { return String(x).replace(/\s+/g, ''); });
          var hasDrv = low.indexOf('담당드라이버') > -1 || low.indexOf('드라이버') > -1 || low.indexOf('기사') > -1;
          if (hasDrv && (low.indexOf('명세번호') > -1 || low.indexOf('고객명') > -1 || low.indexOf('거래처') > -1)) {
            hi = i; cs = low.indexOf('명세번호');
            cd = low.indexOf('담당드라이버'); cd2 = low.indexOf('드라이버');
            if (cd < 0) { cd = cd2 > -1 ? cd2 : low.indexOf('기사'); cd2 = -1; }
            cb = low.indexOf('고객명'); if (cb < 0) cb = low.indexOf('거래처');
            ca = low.indexOf('주소');
            for (var c2 = 0; c2 < low.length; c2++) { if (low[c2].indexOf('용적량') > -1 || low[c2].indexOf('금액') > -1) { cm = c2; break; } }
            for (var c3 = 0; c3 < low.length; c3++) { if (low[c3].indexOf('비고') > -1) { cme = c3; break; } }
            break;
          }
        }
        if (hi < 0 || cd < 0) throw new Error('엑셀에서 [명세번호/고객명] + [담당 드라이버] 열을 찾지 못했습니다.\n이 패널에서 받은 라우팅 엑셀을 수정한 파일인지 확인하세요.');
        var snaps = {}; try { snaps = JSON.parse(localStorage.getItem('__wpAutoSnap')) || {}; } catch (e) {}
        var snap = snaps[day];
        if (!snap) throw new Error(day + ' 자동배차 기록이 이 브라우저에 없습니다.\n그 날짜로 [배차 실행]을 돌렸던 브라우저에서 올려야 합니다.\n저장된 날짜: ' + (Object.keys(snaps).sort().join(', ') || '없음'));
        function normDrv(v) { v = String(v).trim(); return v === '미배정' ? '' : v; }
        var fin = {}, finBr = {}, rawRows = [];
        arr.slice(hi + 1).forEach(function(r) {
          var rec = { v: normDrv(r[cd]), v2: cd2 > -1 ? normDrv(r[cd2]) : '', b: cb > -1 ? String(r[cb]).trim() : '',
            stmt: cs > -1 ? String(r[cs]).trim() : '', addr: ca > -1 ? String(r[ca]).trim() : '', amt: cm > -1 ? (Number(r[cm]) || 0) : 0, memo: cme > -1 ? String(r[cme]) : '' };
          if (rec.stmt) fin[rec.stmt] = rec;
          if (rec.b) finBr[dnn(rec.b)] = rec;
          if (rec.stmt || rec.b) rawRows.push(rec);
        });
        var match = 0, miss = 0, diffs = [];
        Object.keys(snap.m).forEach(function(st) {
          var a = snap.m[st];
          var f2 = fin[st] || finBr[dnn(a.b || '')];
          if (!f2) { miss++; return; }
          var av = a.v || '';
          var fv = f2.v || '';
          /* 담당드라이버 열은 안 고치고 드라이버 열만 고친 경우 대비 */
          if (fv === av && f2.v2 && f2.v2 !== av) fv = f2.v2;
          if (fv === av) { match++; return; }
          diffs.push({ br: a.b || f2.b, from: av || '미배정', to: fv || '미배정', f: a.f ? 1 : 0, k: dKey(a.b || f2.b) });
        });
        /* 저장: 같은 날짜 기존 기록은 통째로 교체, 60일 초과 정리 */
        var cut = new Date(); cut.setDate(cut.getDate() - 60);
        var cutS = cut.getFullYear() + '-' + ('0' + (cut.getMonth() + 1)).slice(-2) + '-' + ('0' + cut.getDate()).slice(-2);
        DLRN = (DLRN || []).filter(function(e) { return e && e.d >= cutS && e.d !== day; });
        diffs.forEach(function(x) { if (x.to !== '미배정') DLRN.push({ d: day, k: x.k, br: x.br, from: x.from, to: x.to, f: x.f }); });
        return fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=cfg_set&k=learn_log&v=' + encodeURIComponent(JSON.stringify(DLRN)) })
          .then(function(r) { return r.json(); }).then(function(j) {
            if (!j || !j.ok) throw new Error('학습 저장 실패 (워커 버전 확인 — cfg 엔드포인트 필요)');
            var tot = match + diffs.length;
            var rate = tot ? Math.round(match / tot * 1000) / 10 : 0;
            var h = '<div style="padding:8px 10px;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:7px;font-size:12px;color:#166534;margin-bottom:6px">' +
              '<b>' + esc(day) + ' 비교 완료</b> · 일치 <b>' + match + '</b> / 수정 <b>' + diffs.length + '</b> (일치율 ' + rate + '%)' + (miss ? ' · 수정본에서 못 찾은 행 ' + miss : '') + '</div>';
            if (diffs.length) {
              h += '<div style="border:1px solid #E2E8F0;border-radius:7px;overflow:auto;max-height:220px;background:#fff;margin-bottom:6px"><table style="width:100%;border-collapse:collapse;font-size:11.5px">' +
                '<tr style="background:#F8FAFC;color:#475569"><th style="text-align:left;padding:4px 8px">거래처</th><th style="text-align:left;padding:4px 8px">자동배차</th><th style="text-align:left;padding:4px 8px">수정 →</th><th style="padding:4px 8px">고정</th></tr>';
              diffs.forEach(function(x) {
                h += '<tr style="border-top:1px solid #F1F5F9"><td style="padding:3px 8px">' + esc(String(x.br).slice(0, 40)) + '</td><td style="padding:3px 8px;color:#94A3B8">' + esc(x.from) + '</td><td style="padding:3px 8px;font-weight:700;color:#0369A1">' + esc(x.to) + '</td><td style="padding:3px 8px;text-align:center">' + (x.f ? '고정' : '') + '</td></tr>';
              });
              h += '</table></div>';
            }
            /* 확정 배정(수정 반영된 최종 기사) 목록 — km 계산용 */
            var snapBr = {};
            Object.keys(snap.m).forEach(function(st) { var b = snap.m[st].b; if (b) snapBr[dnn(b)] = snap.m[st]; });
            var rowsF = rawRows.map(function(rec) {
              var a = (rec.stmt && snap.m[rec.stmt]) || snapBr[dnn(rec.b)];
              var fv = rec.v || '';
              if (a) { var av2 = a.v || ''; if (fv === av2 && rec.v2 && rec.v2 !== av2) fv = rec.v2; }
              else if (!fv && rec.v2) fv = rec.v2;
              return { stmt: rec.stmt, br: rec.b, addr: rec.addr, amt: rec.amt, memo: rec.memo, drv: fv };
            });
            return { html: h, rowsF: rowsF, hasAddr: ca > -1 };
          });
      });
    }

    /* 확정본 기준 동선 재정렬 + 실주행 누적km → 확정km 엑셀 */
    function dLrnKm(rowsF, day) {
      var byName2 = {}; DDRV.forEach(function(r) { byName2[r[1]] = { course: r[0], belong: r[2] }; });
      var asg = rowsF.filter(function(t) { return t.drv && t.addr; });
      var noAddr = rowsF.filter(function(t) { return t.drv && !t.addr; });
      var unas = rowsF.filter(function(t) { return !t.drv; });
      if (!asg.length) return Promise.resolve(null);
      var uniq = {};
      asg.forEach(function(t) { uniq[dBase(t.addr)] = 1; });
      return ensureXLSX().then(function() { return dGeo(Object.keys(uniq)); }).then(function(geo) {
        var ds = {};
        asg.forEach(function(t) {
          if (!ds[t.drv]) ds[t.drv] = { name: t.drv, stops: [], load: 0 };
          ds[t.drv].stops.push({ stmt: t.stmt, br: t.br, addr: t.addr, amt: t.amt, memo: t.memo, xy: geo[dBase(t.addr)] });
          ds[t.drv].load += t.amt;
        });
        var list = Object.keys(ds).map(function(k) { return ds[k]; });
        /* NN 순서 (직선은 정렬용으로만 사용, km 표기는 실주행만), 구간 목록 수집 */
        var legs = [];
        list.forEach(function(d) {
          var rest = d.stops.slice(), path = [], cur = { xy: DCENTER };
          while (rest.length) {
            var bi = 0, bd = 1e18;
            rest.forEach(function(s, i) { var dd = dDist(cur.xy, s.xy); if (dd < bd) { bd = dd; bi = i; } });
            var nx = rest.splice(bi, 1)[0];
            path.push(nx); cur = nx;
          }
          d.path = path; d.km = '';
          var prev = DCENTER;
          path.forEach(function(s) {
            s._km = '';
            legs.push({ d: d, s: s, l: (s.xy && prev) ? [prev.x, prev.y, s.xy.x, s.xy.y] : null });
            if (s.xy) prev = s.xy;
          });
        });
        var real = legs.filter(function(x) { return x.l; }).map(function(x) { return x.l; });
        return dRouteFetch(real, '확정본 실주행거리 계산 중…').then(function(res) {
          var road = !!(res && res.length);
          if (road) {
            var ri = 0, curD = null, cum2 = 0, prev2 = DCENTER;
            legs.forEach(function(x) {
              if (x.d !== curD) { curD = x.d; cum2 = 0; prev2 = DCENTER; }
              if (x.l) {
                var m = ri < res.length ? res[ri] : -1; ri++;
                if (m >= 0) cum2 += m / 1000;
                else if (x.s.xy && prev2) cum2 += dDist(prev2, x.s.xy) * 1.3;
              }
              if (x.s.xy) prev2 = x.s.xy;
              x.s._km = Math.round(cum2 * 10) / 10;
              curD.km = Math.round(cum2 * 10) / 10;
            });
          }
          dlog('');
          var rows = [['명세번호', '우린배송', '드라이버', '소속', '고객명', '주소', '비고 1', '예상 용적량(금액VAT)', '담당 드라이버', '누적km(실주행)', '표시']];
          list.sort(function(a, b) { return (((byName2[a.name] || {}).course) || 'zz').localeCompare((((byName2[b.name] || {}).course) || 'zz')); }).forEach(function(d) {
            var mt = byName2[d.name] || { course: '', belong: '' };
            d.path.forEach(function(s) { rows.push([s.stmt, mt.course, d.name, mt.belong, s.br, s.addr, s.memo, s.amt, d.name, (typeof s._km === 'number' ? s._km : ''), '확정']); });
          });
          noAddr.forEach(function(s) { var mt2 = byName2[s.drv] || { course: '', belong: '' }; rows.push([s.stmt, mt2.course, s.drv, mt2.belong, s.br, '', s.memo, s.amt, s.drv, '', '주소없음']); });
          unas.forEach(function(s) { rows.push([s.stmt, '미배정', '', '', s.br, s.addr, s.memo, s.amt, '', '', '미배정']); });
          var sum = [['코스', '기사', '소속', '착지', '금액합(VAT)', '총거리km(실주행)']];
          list.forEach(function(d) {
            var mt = byName2[d.name] || { course: '', belong: '' };
            sum.push([mt.course, d.name, mt.belong, d.path.length, d.load, d.km || '']);
          });
          var wb4 = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb4, XLSX.utils.aoa_to_sheet(rows), '확정라우팅');
          XLSX.utils.book_append_sheet(wb4, XLSX.utils.aoa_to_sheet(sum), '코스요약');
          XLSX.writeFile(wb4, '배송동선_확정km_' + day + '.xlsx');
          return { road: road, n: list.length };
        });
      });
    }
  }

  /* ---------- 배송 온도관제 (WEFUN TRACK 자체관제 + 전환기 LOGISALL 비교) ---------- */
  /* 자동새로고침 타이머는 window 에 둔다.
     패널은 페이지를 새로고침하지 않아도 새 코드가 덧씌워지는 구조라, 함수 안에 타이머를 두면
     '옛날 버전이 만든 타이머'가 페이지에 살아남아 30초마다 새 화면을 옛날 모양으로 덮어쓴다.
     window 키로 잡아두면 어느 버전이 올라와도 이전 타이머를 확실히 죽일 수 있다. */
  /* 요소 id 를 __wpTc* 로 바꿨다.
     옛 버전(22:30 이하)의 30초 타이머는 살아남아 있어도 __wpTpAuto 를 못 찾으면
     스스로 clearInterval 하고 죽는다 — 페이지를 새로고침하지 않아도 화면이 섞이지 않는다. */
  function viewTemp() {
    try { if (window.__wpTcTimer) clearInterval(window.__wpTcTimer); } catch (e) {}
    window.__wpTcTimer = null;
    window.__wpTcGen = (window.__wpTcGen || 0) + 1;
    var GEN = window.__wpTcGen;
    var LIM = { '냉동': [-25, -12], '냉장': [-2, 10], '상온': [null, null] };
    var TT = { rows: [], at: '', src: 'ours', sel: '', kw: '', map: null, mk: [], key: '' };

    VIEW.innerHTML =
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<div style="display:flex;background:#0B1220;border-radius:9px;padding:3px">' +
      '<button id="__wpTcOurs" class="wp-btn" style="padding:7px 15px;background:#38BDF8;color:#04121F;border-radius:7px">WEFUN TRACK</button>' +
      '<button id="__wpTcLat" class="wp-btn" style="padding:7px 15px;background:transparent;color:#94A3B8;border-radius:7px">LOGISALL 비교</button>' +
      '</div>' +
      '<button id="__wpTcGo" class="wp-btn gh" style="padding:7px 14px">↻ 새로고침</button>' +
      '<label style="font-size:12.5px;color:#475569;display:inline-flex;align-items:center;gap:5px">' +
      '<input type="checkbox" id="__wpTcAuto" checked> 30초 자동</label>' +
      '<span style="color:#cbd5e1">|</span>' +
      '<span style="font-size:12px;color:#64748B">기사웹 <b id="__wpTcUrl" style="font-family:ui-monospace,monospace;color:#1f4e78"></b></span>' +
      '<button id="__wpTcCp" class="wp-act" style="height:26px">주소 복사</button>' +
      '<span style="flex:1"></span><span id="__wpTcAt" style="font-size:12px;color:#64748B"></span></div>' +
      '<div id="__wpTcKpi" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"></div>' +
      '<div style="display:flex;gap:10px;align-items:stretch;min-height:460px">' +
      '<div style="width:330px;flex:none;display:flex;flex-direction:column;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;background:#fff">' +
      '<div style="padding:8px;border-bottom:1px solid #E2E8F0;background:#0B1220">' +
      '<input id="__wpTcKw" class="wp-inp" placeholder="기사 · 차량 · 단말기 검색" style="width:100%;height:32px"></div>' +
      '<div id="__wpTcList" style="flex:1;overflow:auto;max-height:560px">불러오는 중…</div></div>' +
      '<div style="flex:1;min-width:320px;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;position:relative;background:#EEF2F6">' +
      '<div id="__wpTcMap" style="position:absolute;inset:0"></div>' +
      '<div id="__wpTcMapMsg" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:13px;color:#475569"></div>' +
      '</div></div>' +
      '<div id="__wpTcDet" style="margin-top:10px"></div>';

    var base = apiUrl().replace(/\/+$/, '');
    document.getElementById('__wpTcUrl').textContent = base.replace(/^https?:\/\//, '') + '/drv';
    document.getElementById('__wpTcCp').onclick = function() {
      navigator.clipboard.writeText(base + '/drv')
        .then(function() { toast('✓ 기사웹 주소 복사됨', '#0a7d47'); })
        .catch(function() { alert(base + '/drv'); });
    };

    function kpi(v, k, color) {
      return '<div style="background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:10px 15px;min-width:106px">' +
        '<div style="font-size:21px;font-weight:800;color:' + (color || '#0B1220') + '">' + v + '</div>' +
        '<div style="font-size:11.5px;color:#64748B">' + k + '</div></div>';
    }
    function ago(ts) {
      if (!ts) return '';
      var s = Math.floor((Date.now() - ts) / 1000);
      if (s < 60) return s + '초 전';
      if (s < 3600) return Math.floor(s / 60) + '분 전';
      if (s < 86400) return Math.floor(s / 3600) + '시간 전';
      return Math.floor(s / 86400) + '일 전';
    }
    function bandCol(b) { return b === '냉동' ? '#1D4ED8' : b === '냉장' ? '#0F766E' : '#B45309'; }
    function bandPill(b) {
      if (!b) return '<span style="color:#CBD5E1;font-size:11.5px">미분류</span>';
      var bg = b === '냉동' ? '#DBEAFE' : b === '냉장' ? '#CCFBF1' : '#FEF3C7';
      return '<span class="wp-pill" style="background:' + bg + ';color:' + bandCol(b) + '">' + esc(b) + '</span>';
    }
    /* 온도대 상·하한을 벗어나면 이탈. 상온차는 판정하지 않는다.
       10분 넘게 신호가 없으면 이탈이 아니라 '무응답' — 센서 빠진 것과 온도 튄 것은 다른 사건이다. */
    function judge(r) {
      var stale = !r.ts || (Date.now() - r.ts) > 600000;
      if (r.t === null || r.t === undefined || stale) return { k: 'stale', s: '무응답', c: '#94A3B8', m: '#94A3B8' };
      var l = LIM[r.band] || [null, null];
      if (l[1] !== null && r.t > l[1]) return { k: 'out', s: '이탈 · 상한 ' + l[1] + '℃ 초과', c: '#DC2626', m: '#EF4444' };
      if (l[0] !== null && r.t < l[0]) return { k: 'out', s: '이탈 · 하한 ' + l[0] + '℃ 미만', c: '#DC2626', m: '#EF4444' };
      return { k: 'ok', s: '정상', c: '#0a7d47', m: '#16A34A' };
    }
    function shown() {
      var kw = TT.kw.trim().toLowerCase();
      if (!kw) return TT.rows;
      return TT.rows.filter(function(r) {
        return (String(r.name || '') + String(r.car || '') + String(r.dev || '') + String(r.tel || '')).toLowerCase().indexOf(kw) > -1;
      });
    }

    /* ── 오늘 배송동선 (위펀오피스 배송일정) ──
       기사 이름으로 묶어둔다. 순번·거래처·주소·완료여부가 들어 있어
       "지금 몇 번째 하차지에 가고 있나"를 그릴 수 있다. */
    var TCSCHED = null, TCGEO = null;
    function tcDay() {
      var d = new Date(Date.now() + 9 * 36e5);
      return d.toISOString().slice(0, 10);
    }
    function tcSched() {
      if (TCSCHED) return Promise.resolve(TCSCHED);
      var day = tcDay(), by = {};
      function page(n) {
        if (n > 6) return Promise.resolve();
        var u = '/office/delivery-manager/v2/schedules?searchYN=Y&size=500&page=' + n +
                '&startDate=' + day + '&endDate=' + day + '&searchKeyword=';
        return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var trs = [].slice.call(doc.querySelectorAll('table tbody tr'));
          var got = 0;
          trs.forEach(function(tr) {
            var td = [].slice.call(tr.querySelectorAll('td'));
            if (td.length < 14) return;
            function tx(k) { return (td[k] ? (td[k].innerText || '') : '').replace(/\s+/g, ' ').trim(); }
            var drv = tx(3);
            if (!drv) return;
            got++;
            (by[drv] = by[drv] || []).push({
              course: tx(2), seq: Number(tx(4)) || 0, br: tx(5), svc: tx(6),
              addr: tx(7).replace(/^\(\d{5}\)\s*/, ''), stmt: tx(8),
              status: tx(12), meridiem: tx(13)
            });
          });
          if (got >= 500) return page(n + 1);
        });
      }
      return page(1).then(function() {
        Object.keys(by).forEach(function(k) { by[k].sort(function(a, b) { return a.seq - b.seq; }); });
        TCSCHED = by;
        return by;
      }).catch(function() { TCSCHED = by; return by; });
    }
    /* 주소 → 좌표. 차량고지서 탭과 같은 브라우저 캐시를 쓴다(한 번 찍은 주소는 두 번 안 찍는다). */
    function tcGeo(addrs) {
      var C;
      try { C = JSON.parse(localStorage.getItem('__wpTkGeo') || '{}'); } catch (e) { C = {}; }
      var out = {}, miss = [];
      addrs.forEach(function(a) {
        var v = C[a];
        if (v === undefined) { if (miss.indexOf(a) < 0) miss.push(a); return; }
        out[a] = v ? { x: v[0], y: v[1] } : null;
      });
      if (!miss.length) return Promise.resolve(out);
      var idx = 0;
      function lane() {
        if (idx >= miss.length) return Promise.resolve();
        var part = miss.slice(idx, idx + 25); idx += 25;
        return api({ e: 'geo', addrs: JSON.stringify(part) }).then(function(j) {
          Object.keys(j.geo || {}).forEach(function(k) {
            var v = j.geo[k]; out[k] = v; C[k] = v ? [v.x, v.y] : 0;
          });
        }).catch(function() {}).then(lane);
      }
      var lanes = [];
      for (var w = 0; w < 6; w++) lanes.push(lane());
      return Promise.all(lanes).then(function() {
        try { localStorage.setItem('__wpTkGeo', JSON.stringify(C)); } catch (e) {}
        return out;
      });
    }

    /* ── 카카오 지도 ── */
    function mapKey() {
      if (TT.key) return Promise.resolve(TT.key);
      return api({ e: 'cfg_get', k: 'kakao_js_key' }).then(function(j) { TT.key = (j.v || '').trim(); return TT.key; })
        .catch(function() { return ''; });
    }
    function askKey() {
      document.getElementById('__wpTcMapMsg').innerHTML =
        '<div style="max-width:340px;line-height:1.8">지도를 켜려면 <b>카카오 JavaScript 앱키</b>가 한 번 필요합니다.<br>' +
        '<span style="color:#64748B;font-size:12px">카카오디벨로퍼스 → 내 앱 → 앱 키 → JavaScript 키.<br>' +
        '플랫폼 > Web 에 <b>' + esc(location.origin) + '</b> 등록해야 동작합니다.</span><br><br>' +
        '<input id="__wpTcKey" class="wp-inp" placeholder="JavaScript 앱키" style="width:100%">' +
        '<button id="__wpTcKeySave" class="wp-btn pri" style="margin-top:8px;padding:7px 16px">저장하고 지도 켜기</button></div>';
      document.getElementById('__wpTcKeySave').onclick = function() {
        var v = document.getElementById('__wpTcKey').value.trim();
        if (!v) return;
        api({ e: 'cfg_set', k: 'kakao_js_key', v: v }).then(function() {
          TT.key = v; toast('✓ 지도 키 저장', '#0a7d47'); initMap();
        }).catch(function(e) { alert('저장 실패: ' + ((e && e.message) || e)); });
      };
    }
    function initMap() {
      var msg = document.getElementById('__wpTcMapMsg');
      if (!msg) return;
      mapKey().then(function(k) {
        if (!k) { askKey(); return; }
        msg.textContent = '지도 불러오는 중…';
        var p = (window.kakao && window.kakao.maps && window.kakao.maps.LatLng)
          ? Promise.resolve()
          : loadScript('https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=' + encodeURIComponent(k))
            .then(function() { return new Promise(function(rs) { kakao.maps.load(rs); }); });
        return p.then(function() {
          var el = document.getElementById('__wpTcMap');
          if (!el) return;
          msg.style.display = 'none';
          TT.map = new kakao.maps.Map(el, { center: new kakao.maps.LatLng(37.5100, 126.9820), level: 9 });
          TT.map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
          drawMarks();
        });
      }).catch(function(e) {
        msg.style.display = 'flex';
        msg.innerHTML = '<div style="max-width:330px;line-height:1.8;color:#B45309">지도를 못 불러왔습니다.<br>' +
          '<span style="font-size:12px">카카오 앱키의 <b>Web 플랫폼</b>에 ' + esc(location.origin) + ' 이 등록됐는지 확인하세요.</span><br>' +
          '<span style="font-size:11.5px;color:#94A3B8">' + esc((e && e.message) || e) + '</span></div>';
      });
    }
    /* 선택한 기사의 실제 이동 경로와 오늘 방문지를 지도에 겹친다.
       완료한 곳은 회색, 남은 곳은 파랑, 다음 갈 곳은 크게. */
    var TCLAY = [];
    function clearLayer() { TCLAY.forEach(function(o) { o.setMap(null); }); TCLAY = []; }
    function drawRoute(pts, stops, geo, nextSeq) {
      if (!TT.map || !window.kakao) return;
      clearLayer();
      var path = (pts || []).filter(function(p) { return p.x && p.y; })
        .map(function(p) { return new kakao.maps.LatLng(p.y, p.x); });
      if (path.length > 1) {
        var pl = new kakao.maps.Polyline({
          path: path, strokeWeight: 4, strokeColor: '#1f4e78',
          strokeOpacity: 0.75, strokeStyle: 'solid'
        });
        pl.setMap(TT.map); TCLAY.push(pl);
      }
      var bounds = new kakao.maps.LatLngBounds();
      path.forEach(function(ll) { bounds.extend(ll); });
      (stops || []).forEach(function(st) {
        var xy = geo[st.addr];
        if (!xy) return;
        var pos = new kakao.maps.LatLng(xy.y, xy.x);
        bounds.extend(pos);
        var done = st.status === '완료';
        var nxt = st.seq === nextSeq;
        var bg = done ? '#94A3B8' : nxt ? '#1D4ED8' : '#fff';
        var fg = done || nxt ? '#fff' : '#1D4ED8';
        var sz = nxt ? 30 : 22;
        var html = '<div title="' + esc(st.br) + '" style="transform:translate(-50%,-50%);width:' + sz + 'px;height:' + sz + 'px;' +
          'border-radius:50%;background:' + bg + ';color:' + fg + ';border:2px solid #1D4ED8;' +
          'display:flex;align-items:center;justify-content:center;font-size:' + (nxt ? 13 : 11) + 'px;' +
          'font-weight:800;font-family:system-ui,sans-serif;box-shadow:0 2px 8px rgba(2,8,20,.3)">' + (st.seq || '') + '</div>';
        var ov = new kakao.maps.CustomOverlay({ position: pos, content: html, zIndex: nxt ? 15 : 5 });
        ov.setMap(TT.map); TCLAY.push(ov);
      });
      if (!bounds.isEmpty()) TT.map.setBounds(bounds, 50, 50, 50, 50);
    }

    function drawMarks() {
      if (!TT.map || !window.kakao) return;
      TT.mk.forEach(function(m) { m.setMap(null); });
      TT.mk = [];
      var rows = shown().filter(function(r) { return r.x && r.y; });
      if (!rows.length) return;
      var bounds = new kakao.maps.LatLngBounds();
      rows.forEach(function(r) {
        var j = judge(r);
        var pos = new kakao.maps.LatLng(r.y, r.x);
        bounds.extend(pos);
        var on = String(r.tel) === String(TT.sel);
        var html = '<div class="__wpTcMk" data-tel="' + esc(r.tel) + '" style="transform:translate(-50%,-100%);cursor:pointer;white-space:nowrap;' +
          'background:' + (on ? '#0B1220' : '#fff') + ';color:' + (on ? '#fff' : '#0B1220') + ';border:2px solid ' + j.m + ';' +
          'border-radius:9px;padding:3px 8px;font-size:12px;font-weight:800;box-shadow:0 4px 12px rgba(2,8,20,.25);font-family:system-ui,-apple-system,\'Malgun Gothic\',sans-serif">' +
          esc(r.name || r.tel) +
          (r.t === null || r.t === undefined ? '' : ' <span style="color:' + j.m + '">' + Number(r.t).toFixed(1) + '℃</span>') +
          '<div style="width:8px;height:8px;background:' + j.m + ';border-radius:50%;position:absolute;left:50%;bottom:-5px;transform:translateX(-50%)"></div></div>';
        var ov = new kakao.maps.CustomOverlay({ position: pos, content: html, yAnchor: 1, zIndex: on ? 20 : 1 });
        ov.setMap(TT.map);
        TT.mk.push(ov);
      });
      if (!TT.sel) TT.map.setBounds(bounds, 40, 40, 40, 40);
      setTimeout(function() {
        [].forEach.call(document.querySelectorAll('.__wpTcMk'), function(el) {
          el.onclick = function() { pick(el.getAttribute('data-tel')); };
        });
      }, 30);
    }

    function render() {
      if (window.__wpTcGen !== GEN) return;   /* 더 새 화면이 떠 있으면 그리지 않는다 */
      var rows = TT.rows;
      var out = 0, stale = 0, sen = 0;
      rows.forEach(function(r) {
        var j = judge(r);
        if (j.k === 'out') out++; else if (j.k === 'stale') stale++;
        if (r.t !== null && r.t !== undefined) sen++;
      });
      document.getElementById('__wpTcKpi').innerHTML =
        kpi(rows.length, TT.src === 'ours' ? '접속 기사' : '센서 차량') + kpi(sen, '온도 수신 중') +
        kpi(out, '온도 이탈', out ? '#DC2626' : '#0B1220') +
        kpi(stale, '무응답', stale ? '#B45309' : '#0B1220');
      document.getElementById('__wpTcAt').textContent = TT.at ? '기준 ' + TT.at : '';

      var list = document.getElementById('__wpTcList');
      var vs = shown().slice();
      if (!TT.rows.length) {
        list.innerHTML = '<div style="padding:26px 14px;text-align:center;color:#64748B;font-size:12.5px;line-height:1.9">' +
          (TT.src === 'ours'
            ? '아직 접속한 기사가 없습니다.<br><br>기사분 휴대폰에서<br><b>' + esc(base.replace(/^https?:\/\//, '')) + '/drv</b><br>를 열고 번호를 넣은 뒤<br><b>운행 시작</b>을 누르면 여기 뜹니다.'
            : '로지스올 조회 결과가 없습니다.') + '</div>';
        drawMarks(); return;
      }
      var w = { out: 0, ok: 1, stale: 2 };
      vs.sort(function(a, b) {
        var d = w[judge(a).k] - w[judge(b).k];
        return d || String(a.name || '').localeCompare(String(b.name || ''));
      });
      var h = '';
      vs.forEach(function(r) {
        var j = judge(r);
        var on = String(r.tel) === String(TT.sel);
        h += '<div class="__wpTcRow" data-tel="' + esc(r.tel) + '" style="display:flex;gap:9px;align-items:center;padding:9px 11px;border-bottom:1px solid #F1F5F9;cursor:pointer;background:' + (on ? '#EFF6FF' : '#fff') + '">' +
          '<span style="width:6px;height:34px;border-radius:3px;background:' + j.m + ';flex:none"></span>' +
          '<div style="flex:1;min-width:0">' +
          '<div style="font-size:13.5px;font-weight:800;color:#0B1220">' + esc(r.name || r.tel) + ' ' + bandPill(r.band) + '</div>' +
          '<div style="font-size:11px;color:#94A3B8;overflow:hidden;text-overflow:ellipsis">' + esc(r.dev || r.car || '') + ' · ' + esc(ago(r.ts) || '기록 없음') + '</div></div>' +
          '<div style="text-align:right;flex:none">' +
          '<div style="font-size:17px;font-weight:800;color:' + j.c + ';font-variant-numeric:tabular-nums">' +
          (r.t === null || r.t === undefined ? '-' : Number(r.t).toFixed(1) + '℃') + '</div>' +
          '<div style="font-size:10.5px;font-weight:700;color:' + j.c + '">' + esc(j.k === 'out' ? '이탈' : j.s) + '</div>' +
          '</div></div>';
      });
      list.innerHTML = h;
      [].forEach.call(list.querySelectorAll('.__wpTcRow'), function(el) {
        el.onclick = function() { pick(el.getAttribute('data-tel')); };
      });
      drawMarks();
    }

    function pick(tel) {
      TT.sel = tel;
      clearLayer();
      var oc = document.getElementById('__wpTcCourse');
      if (oc) oc.remove();
      var r = TT.rows.filter(function(x) { return String(x.tel) === String(tel); })[0];
      if (r && r.x && r.y && TT.map) { TT.map.setLevel(5); TT.map.panTo(new kakao.maps.LatLng(r.y, r.x)); }
      render();
      if (TT.src === 'ours') detail(tel);
      else document.getElementById('__wpTcDet').innerHTML =
        '<div class="wp-meta">LOGISALL 비교 화면에서는 이력 그래프를 제공하지 않습니다. WEFUN TRACK 으로 전환해 보세요.</div>';
    }

    /* 하루치 온도 그래프 — 그대로 캡처해 콜드체인 증빙으로 쓸 수 있게 SVG 로 그린다 */
    function detail(tel) {
      var box = document.getElementById('__wpTcDet');
      var me = TT.rows.filter(function(r) { return String(r.tel) === String(tel); })[0] || {};
      box.innerHTML = '<div style="font-size:12px;color:#0369A1">이력 불러오는 중…</div>';
      api({ e: 'trk_hist', tel: tel }).then(function(j) {
        var pts = (j.rows || []).filter(function(p) { return p.t !== null && p.t !== undefined; });
        if (!pts.length) { box.innerHTML = '<div class="wp-meta">' + esc(me.name || tel) + ' — 오늘 온도 기록이 없습니다.</div>'; return; }
        var vs = pts.map(function(p) { return Number(p.t); });
        var mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs);
        var l = LIM[me.band] || [null, null];
        if (l[1] !== null) { mn = Math.min(mn, l[1] - 1); mx = Math.max(mx, l[1] + 1); }
        if (mx - mn < 4) { var c = (mx + mn) / 2; mn = c - 2; mx = c + 2; }
        var W = 900, H = 210, PL = 46, PR = 12, PT = 12, PB = 26;
        function X(i) { return PL + (W - PL - PR) * i / Math.max(1, pts.length - 1); }
        function Y(v) { return PT + (H - PT - PB) * (1 - (v - mn) / (mx - mn)); }
        var d = pts.map(function(p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(Number(p.t)).toFixed(1); }).join(' ');
        var g = '';
        for (var k = 0; k <= 4; k++) {
          var vv = mn + (mx - mn) * k / 4, yy = Y(vv);
          g += '<line x1="' + PL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - PR) + '" y2="' + yy.toFixed(1) + '" stroke="#E2E8F0"/>' +
            '<text x="' + (PL - 6) + '" y="' + (yy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#94A3B8">' + vv.toFixed(1) + '</text>';
        }
        if (l[1] !== null && l[1] >= mn && l[1] <= mx) {
          g += '<line x1="' + PL + '" y1="' + Y(l[1]).toFixed(1) + '" x2="' + (W - PR) + '" y2="' + Y(l[1]).toFixed(1) +
            '" stroke="#EF4444" stroke-dasharray="5 4"/><text x="' + (W - PR) + '" y="' + (Y(l[1]) - 5).toFixed(1) +
            '" text-anchor="end" font-size="11" fill="#EF4444">기준 상한 ' + l[1] + '℃</text>';
        }
        var lab = '';
        [0, Math.floor(pts.length / 2), pts.length - 1].forEach(function(i) {
          var t = new Date(pts[i].ts);
          lab += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#94A3B8">' +
            ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + '</text>';
        });
        var over = l[1] === null ? 0 : vs.filter(function(v) { return v > l[1]; }).length;
        box.innerHTML = '<div class="wp-form" style="margin-top:0">' +
          '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:8px">' +
          '<b style="font-size:14px">' + esc(me.name || tel) + '</b>' + bandPill(me.band) +
          '<span style="font-size:12.5px;color:#64748B">오늘 ' + pts.length + '건 · 최저 ' + Math.min.apply(null, vs).toFixed(1) +
          '℃ / 최고 ' + Math.max.apply(null, vs).toFixed(1) + '℃</span>' +
          (over ? '<span style="font-size:12.5px;font-weight:700;color:#DC2626">기준 초과 ' + over + '건 (' +
            (over * 100 / pts.length).toFixed(1) + '%)</span>' : '<span style="font-size:12.5px;font-weight:700;color:#0a7d47">기준 내 100%</span>') +
          '</div><svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;background:#fff;border:1px solid #E2E8F0;border-radius:8px">' +
          g + '<path d="' + d + '" fill="none" stroke="#1f4e78" stroke-width="2"/>' + lab + '</svg></div>';
      }).catch(function(e) {
        box.innerHTML = '<div class="wp-meta" style="color:#DC2626">이력 조회 실패: ' + esc((e && e.message) || e) + '</div>';
      }).then(function() { return course(tel, me); });
    }

    /* 오늘 이 기사가 도는 코스 — 위펀오피스 배송일정 + 우리가 받은 실제 위치 */
    function course(tel, me) {
      var box = document.getElementById('__wpTcCourse');
      if (!box) {
        box = document.createElement('div');
        box.id = '__wpTcCourse';
        box.style.marginTop = '10px';
        document.getElementById('__wpTcDet').appendChild(box);
      }
      box.innerHTML = '<div style="font-size:12px;color:#0369A1">오늘 배송동선 불러오는 중…</div>';
      var name = (me && me.name) || '';
      return Promise.all([tcSched(), api({ e: 'trk_hist', tel: tel }).catch(function() { return { rows: [] }; })])
        .then(function(r) {
          var stops = (r[0][name] || []).slice();
          var pts = (r[1].rows || []).filter(function(p) { return p.x && p.y; });
          if (!stops.length) {
            box.innerHTML = '<div class="wp-meta">' + esc(name || tel) + ' — 오늘 배송일정이 없습니다. ' +
              '<span style="color:#94A3B8">(위펀오피스 기사명과 관제 이름이 다르면 안 잡힙니다)</span></div>';
            drawRoute(pts, [], {}, 0);
            return;
          }
          var addrs = [];
          stops.forEach(function(st) { if (st.addr && addrs.indexOf(st.addr) < 0) addrs.push(st.addr); });
          return tcGeo(addrs).then(function(geo) {
            var done = stops.filter(function(s2) { return s2.status === '완료'; }).length;
            var next = stops.filter(function(s2) { return s2.status !== '완료'; })[0];
            var nextSeq = next ? next.seq : 0;
            var h = '<div class="wp-form" style="margin-top:0">' +
              '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:9px">' +
              '<b style="font-size:14px">오늘 배송동선</b>' +
              '<span style="font-size:12.5px;color:#64748B">' + esc(stops[0].course || '') + ' · ' +
              stops.length + '곳 · 완료 ' + done + ' · 남음 ' + (stops.length - done) + '</span>' +
              (next ? '<span style="font-size:12.5px;font-weight:700;color:#1D4ED8">다음 ' + next.seq + '. ' + esc(next.br.split(' - ').pop()) + '</span>'
                    : '<span style="font-size:12.5px;font-weight:700;color:#0a7d47">전량 완료</span>') +
              '</div><div class="wp-scroll" style="max-height:280px">' +
              '<table class="wp-tbl"><thead><tr><th style="width:44px">순번</th><th>거래처</th><th style="width:96px">상태</th></tr></thead><tbody>';
            stops.forEach(function(st) {
              var isNext = st.seq === nextSeq;
              var col = st.status === '완료' ? '#94A3B8' : isNext ? '#1D4ED8' : '#1E293B';
              h += '<tr' + (isNext ? ' style="background:#EFF6FF"' : '') + '>' +
                '<td style="font-weight:800;color:' + col + '">' + (st.seq || '') + '</td>' +
                '<td><span style="color:' + col + ';font-weight:' + (isNext ? 800 : 600) + '">' +
                esc(st.br.split(' - ').pop()) + '</span>' +
                '<div style="font-size:11.5px;color:#94A3B8">' + esc(st.addr) + '</div></td>' +
                '<td style="font-size:12.5px;font-weight:700;color:' + col + '">' +
                esc(st.status || '대기') + (st.meridiem && st.meridiem !== '없음' ? ' · ' + esc(st.meridiem) : '') + '</td></tr>';
            });
            h += '</tbody></table></div></div>';
            box.innerHTML = h;
            drawRoute(pts, stops, geo, nextSeq);
          });
        }).catch(function(e) {
          box.innerHTML = '<div class="wp-meta" style="color:#B45309">배송동선 조회 실패: ' + esc((e && e.message) || e) + '</div>';
        });
    }

    function loadOurs() {
      return api({ e: 'trk_now' }).then(function(j) {
        if (TT.src !== 'ours') return;           /* 응답이 늦게 와도 다른 화면을 덮지 않는다 */
        TT.rows = (j.rows || []).map(function(r) {
          return { tel: r.tel, name: r.name, car: r.car, dev: r.dev, band: r.band || '',
                   t: r.t, x: r.x, y: r.y, ts: r.ts };
        });
        TT.at = j.at || '';
        render();
      }).catch(function(e) {
        if (TT.src !== 'ours') return;
        document.getElementById('__wpTcList').innerHTML =
          '<div style="padding:18px 13px;font-size:12.5px;color:#B45309;line-height:1.8">자체관제 데이터를 못 읽었습니다.<br>' +
          esc(String((e && e.message) || e)) + '<br><br>워커가 온도관제 버전이 아니면 <b>Cloudflare에서 worker.mjs 배포</b>가 필요합니다.</div>';
      });
    }

    /* 전환기 비교 — 로지스올이 보는 값. 우리 수치가 맞는지 대조하는 용도로만 쓴다. */
    function loadLatos() {
      return api({ e: 'latos', path: 'atlan_Data_Srch',
                   body: JSON.stringify({ CARRIER_CD: '10068221', TREMNO: '', STATUS: '', CARCD: '' }) })
        .then(function(j) {
          if (TT.src !== 'latos') return;
          var ds = (j.data && j.data.datas) || [];
          TT.rows = ds.filter(function(c) { return c.TEMP1 !== null && c.TEMP1 !== undefined; }).map(function(c) {
            return { tel: String(c.DRIVER_MOBILE_NO || c.NOW_TERMNO || ''), name: c.NOW_CAR || c.CAR_CD || '',
                     car: c.CAR_BODY_NO || '', dev: String(c.NOW_TERMNO || ''), band: '',
                     t: Number(c.TEMP1), x: Number(c.UTM_X) || null, y: Number(c.UTM_Y) || null,
                     ts: c.NOW_LOCTIME ? new Date(String(c.NOW_LOCTIME).replace(/-/g, '/')).getTime() : 0 };
          });
          TT.at = 'LOGISALL · 전체 ' + ds.length + '대 중 센서 ' + TT.rows.length + '대';
          render();
        }).catch(function(e) {
          if (TT.src !== 'latos') return;
          document.getElementById('__wpTcList').innerHTML =
            '<div style="padding:18px 13px;font-size:12.5px;color:#B45309;line-height:1.8">로지스올 조회 실패<br>' +
            esc(String((e && e.message) || e)) + '</div>';
        });
    }
    function load() { return TT.src === 'ours' ? loadOurs() : loadLatos(); }

    function srcBtn() {
      var a = document.getElementById('__wpTcOurs'), b = document.getElementById('__wpTcLat');
      var ours = TT.src === 'ours';
      a.style.background = ours ? '#38BDF8' : 'transparent'; a.style.color = ours ? '#04121F' : '#94A3B8';
      b.style.background = ours ? 'transparent' : '#38BDF8'; b.style.color = ours ? '#94A3B8' : '#04121F';
    }
    document.getElementById('__wpTcGo').onclick = load;
    document.getElementById('__wpTcKw').oninput = function() { TT.kw = this.value; render(); };
    document.getElementById('__wpTcOurs').onclick = function() {
      TT.src = 'ours'; TT.sel = ''; TT.rows = []; TCSCHED = null; clearLayer(); srcBtn();
      document.getElementById('__wpTcDet').innerHTML = ''; render(); load();
    };
    document.getElementById('__wpTcLat').onclick = function() {
      TT.src = 'latos'; TT.sel = ''; TT.rows = []; clearLayer(); srcBtn();
      document.getElementById('__wpTcDet').innerHTML = ''; render(); load();
    };

    window.__wpTcTimer = setInterval(function() {
      var cb = document.getElementById('__wpTcAuto');
      /* 탭을 떠났거나(요소 없음) 더 새 화면이 뜨면(세대 불일치) 스스로 멈춘다 */
      if (!cb || window.__wpTcGen !== GEN) { clearInterval(window.__wpTcTimer); return; }
      if (cb.checked) load();
    }, 30000);

    initMap();
    load();
  }

  /* ---------- 차량고지서 (주정차위반 소명 자동화) ---------- */
  function viewTicket() {
    var TKD = {}; /* date → 배송동선 rows */
    var TK_ROWS = [];
    var TK_TPL_DEF = '귀관의 노고에 항상 감사드립니다.\n당사 ㈜위펀은 고객사의 니즈에 맞추어 사내 복지 서비스를 제공하는 회사입니다.\n업무 특성상, 고객사가 주로 밀집해있는 도심 지역에서 배송서비스를 제공하다보니\n주차 공간이 마땅히 없어 부득이하게 주차 정차 위반을 하게 되는 경우가 발생합니다.\n{날짜} {장소} 주변 인근에서의 위반 역시 동일한 이유로 발생한 상황입니다.\n\n본의 아니게 교통질서를 지키지 못한점 죄송하게 생각하고 있습니다.\n다만, 당사의 업무 특성을 십분 이해해주시어 선처해주시길 부탁드립니다.';
    var TK_TPL = TK_TPL_DEF;
    function tnn(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
    function tBase(a) { var i = a.indexOf(')'); return i > -1 ? a.slice(0, i + 1) : a; }
    function tDist(a, b) { if (!a || !b) return 9999; var dx = (a.x - b.x) * 88, dy = (a.y - b.y) * 111; return Math.sqrt(dx * dx + dy * dy); }

    VIEW.innerHTML = '<div style="padding:9px 12px;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:7px;font-size:12.5px;color:#334155;line-height:1.7;margin-bottom:10px">' +
      '<b>주정차위반 고지서 → 소명자료 자동 생성</b><br>' +
      '고지서 PDF를 올리면 파일명에서 차량번호·위반일을 읽고, <b>위반장소만 입력</b>하면 그 날짜 <b>전 착지와 직선거리를 비교</b>해 가까운 순으로 찾아 ' +
      '소명 문구와 증빙 이미지를 만들어줍니다. [문구 복사] + [이미지 복사] 후 슬랙 스레드에 붙여넣기(Ctrl+V)만 하면 끝.</div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;padding:10px 12px;background:#fff;border:1px solid #E2E8F0;border-radius:9px">' +
      '<input type="file" id="__wpTkF" accept=".pdf" multiple style="font-size:12px">' +
      '<span style="font-size:11.5px;color:#94A3B8">파일명 예: 주정차위반_824우9037_260803.pdf (여러 개 한 번에)</span>' +
      '<button id="__wpTkAdd" class="wp-btn gh" style="padding:7px 14px">+ 직접 입력</button>' +
      '<span style="flex:1"></span>' +
      '<button id="__wpTkTplBtn" class="wp-btn gh" style="padding:7px 14px">소명 템플릿</button></div>' +
      '<div id="__wpTkTplBox" style="display:none;margin-bottom:8px"></div>' +
      '<div id="__wpTkList"></div>';

    fetch(apiUrl() + '?e=cfg_get&k=ticket_tpl').then(function(r) { return r.json(); }).then(function(j) {
      if (j && j.ok && j.v) TK_TPL = j.v;
    }).catch(function() {});

    document.getElementById('__wpTkTplBtn').onclick = function() {
      var box = document.getElementById('__wpTkTplBox');
      if (box.style.display !== 'none') { box.style.display = 'none'; box.innerHTML = ''; return; }
      box.style.display = '';
      box.innerHTML = '<div style="padding:12px 14px;background:#fff;border:1px solid #E2E8F0;border-radius:9px">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><b style="font-size:12.5px">소명 문구 템플릿</b>' +
        '<span style="font-size:11px;color:#94A3B8">{날짜} {장소} {거래처} 자리에 값이 들어갑니다 · 서버 저장(팀 공유)</span>' +
        '<span style="flex:1"></span><button id="__wpTkTplSave" class="wp-btn ok" style="padding:5px 14px">저장</button></div>' +
        '<textarea id="__wpTkTplTa" style="width:100%;min-height:150px;padding:9px;border:1px solid #CBD5E1;border-radius:7px;font-size:12.5px;line-height:1.6;box-sizing:border-box"></textarea></div>';
      document.getElementById('__wpTkTplTa').value = TK_TPL;
      document.getElementById('__wpTkTplSave').onclick = function() {
        var self = this, v = document.getElementById('__wpTkTplTa').value;
        self.disabled = true;
        fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=cfg_set&k=ticket_tpl&v=' + encodeURIComponent(v) })
          .then(function(r) { return r.json(); }).then(function(j) {
            if (!j || !j.ok) throw new Error('저장 실패');
            TK_TPL = v; self.disabled = false;
            toast('✓ 템플릿 저장', '#0a7d47');
          }).catch(function(e) { self.disabled = false; alert('저장 실패: ' + ((e && e.message) || e)); });
      };
    };

    document.getElementById('__wpTkF').onchange = function() {
      [].forEach.call(this.files, function(f) {
        var m = f.name.match(/_?(\d{2,3}[가-힣]\d{4})_(\d{6})/);
        var veh = m ? m[1] : '', date = '';
        if (m) date = '20' + m[2].slice(0, 2) + '-' + m[2].slice(2, 4) + '-' + m[2].slice(4, 6);
        TK_ROWS.push({ veh: veh, date: date, place: '', url: URL.createObjectURL(f), name: f.name, file: f, pv: '' });
      });
      this.value = '';
      tkRender();
    };
    document.getElementById('__wpTkAdd').onclick = function() {
      TK_ROWS.push({ veh: '', date: '', place: '', url: '', name: '(직접 입력)' });
      tkRender();
    };

    function tkRender() {
      var box = document.getElementById('__wpTkList');
      if (!TK_ROWS.length) { box.innerHTML = '<div style="padding:14px;color:#94A3B8;font-size:12.5px;border:1px solid #E2E8F0;border-radius:7px;background:#fff">고지서 PDF를 올리거나 [+ 직접 입력]을 눌러 시작하세요.</div>'; return; }
      var h = '';
      TK_ROWS.forEach(function(t, i) {
        h += '<div style="background:#fff;border:1px solid #E2E8F0;border-radius:9px;padding:11px 13px;margin-bottom:8px">' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
          '<b style="font-size:12px;color:#64748B">#' + (i + 1) + '</b>' +
          (t.url ? '<a href="' + t.url + '" target="_blank" style="font-size:12px;color:#1f4e78;font-weight:600">📄 ' + esc(t.name.slice(0, 30)) + '</a>' : '<span style="font-size:12px;color:#94A3B8">' + esc(t.name) + '</span>') +
          '<input data-tk="veh" data-i="' + i + '" value="' + esc(t.veh) + '" placeholder="차량번호" style="width:100px;padding:6px 8px;border:1px solid #CBD5E1;border-radius:6px;font-size:12.5px">' +
          '<input type="date" data-tk="date" data-i="' + i + '" value="' + esc(t.date) + '" style="padding:6px 8px;border:1px solid #CBD5E1;border-radius:6px;font-size:12.5px">' +
          '<input data-tk="place" data-i="' + i + '" value="' + esc(t.place) + '" placeholder="위반장소 (예: 삼성동 위워크 빌딩)" style="flex:1;min-width:220px;padding:6px 8px;border:1.5px solid #93C5FD;border-radius:6px;font-size:12.5px">' +
          '<button class="wp-btn pri __wpTkGo" data-i="' + i + '" style="padding:7px 14px">근처 배송 조회</button>' +
          '<span class="__wpTkDel" data-i="' + i + '" style="color:#DC2626;cursor:pointer;font-size:11.5px;text-decoration:underline">삭제</span></div>' +
          (t.file ? '<div id="__wpTkPv' + i + '" style="margin-top:7px;max-height:430px;overflow:auto;border-radius:6px"><span style="font-size:11px;color:#94A3B8">고지서 미리보기 로딩 중…</span></div>' : '') +
          '<div id="__wpTkRes' + i + '" style="margin-top:8px"></div></div>';
      });
      box.innerHTML = h;
      TK_ROWS.forEach(function(t, i) { if (t.file) tkPreview(i); });
      [].forEach.call(box.querySelectorAll('input[data-tk]'), function(inp) {
        inp.oninput = function() { TK_ROWS[Number(inp.getAttribute('data-i'))][inp.getAttribute('data-tk')] = inp.value; };
      });
      [].forEach.call(box.querySelectorAll('.__wpTkGo'), function(b) {
        b.onclick = function() { tkFind(Number(b.getAttribute('data-i')), b); };
      });
      [].forEach.call(box.querySelectorAll('.__wpTkDel'), function(s) {
        s.onclick = function() { TK_ROWS.splice(Number(s.getAttribute('data-i')), 1); tkRender(); };
      });
    }

    function tkDay(day) {
      if (TKD[day]) return Promise.resolve(TKD[day]);
      return ensureXLSX().then(function() {
        return fetch('/office/order/woolin/delivery/excel', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'deliveryDate=' + encodeURIComponent(day) + '&logisType=' });
      }).then(function(r) {
        if (!r.ok) throw new Error('배송동선 다운로드 실패 HTTP ' + r.status);
        return r.arrayBuffer();
      }).then(function(b) {
        var u8 = new Uint8Array(b.slice(0, 2));
        if (u8[0] !== 0x50 || u8[1] !== 0x4B) throw new Error('해당 날짜 배송동선을 받을 수 없습니다 (날짜 확인)');
        var wb = XLSX.read(b, { type: 'array' });
        var out = [];
        wb.SheetNames.forEach(function(sn) {
          XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' }).slice(1).forEach(function(r2) {
            var br = String(r2[1]).trim(), addr = String(r2[2]).trim();
            if (!br || !addr) return;
            out.push({ drv: String(r2[0]).trim(), br: br, addr: addr, stmt: String(r2[4] || '') });
          });
        });
        if (!out.length) throw new Error('해당 날짜 배송 데이터가 없습니다');
        TKD[day] = out;
        return out;
      });
    }
    /* 배송일정(배송일정 등록 화면) — 명세번호로 기사 실명·순번·완료여부를 붙인다.
       착지 목록 자체는 배송동선 엑셀이 더 넓다(커피24 포함, 스낵도 더 많음). 그래서 소스는 엑셀, 사람 정보만 여기서 보강. */
    var TKS = {};
    function tkSched(day) {
      if (TKS[day]) return Promise.resolve(TKS[day]);
      var map = {};
      function page(n) {
        if (n > 6) return Promise.resolve();
        var u = '/office/delivery-manager/v2/schedules?searchYN=Y&size=500&page=' + n + '&startDate=' + day + '&endDate=' + day + '&searchKeyword=';
        return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var trs = [].slice.call(doc.querySelectorAll('table tbody tr'));
          var got = 0;
          trs.forEach(function(tr) {
            var td = [].slice.call(tr.querySelectorAll('td'));
            if (td.length < 14) return;
            function tx(k) { return (td[k] ? (td[k].innerText || '') : '').replace(/\s+/g, ' ').trim(); }
            var stmt = tx(8);
            if (!stmt) return;
            got++;
            map[stmt] = { course: tx(2), driver: tx(3), seq: tx(4), status: tx(12), meridiem: tx(13) };
          });
          if (got >= 500) return page(n + 1);
        });
      }
      return page(1).then(function() { TKS[day] = map; return map; }).catch(function() { TKS[day] = map; return map; });
    }
    function tkWho(sm, r) {
      var v = sm && r.stmt ? sm[String(r.stmt)] : null;
      if (!v) return r.drv;
      return (v.driver || r.drv) + (v.course ? '(' + v.course + ')' : '') + (v.seq ? ' #' + v.seq : '') + (v.status ? ' ' + v.status : '');
    }
    /* 좌표 조회 — 브라우저 영구 캐시(localStorage) 우선, 없는 것만 워커에 물어본다.
       워커는 요청당 25건 · D1을 한 건씩 읽어서 캐시 히트라도 느리다(901곳 = 40초).
       한 번 받아본 주소는 브라우저에 남겨 두 번째부터는 즉시 끝난다. */
    var TKLS = null, TKLST = null;
    function tkLs() {
      if (TKLS) return TKLS;
      try { TKLS = JSON.parse(localStorage.getItem('__wpTkGeo') || '{}'); } catch (e) { TKLS = {}; }
      return TKLS;
    }
    function tkLsSave() {
      if (TKLST) return;
      TKLST = setTimeout(function() {
        TKLST = null;
        try { localStorage.setItem('__wpTkGeo', JSON.stringify(TKLS || {})); } catch (e) {}
      }, 500);
    }
    function tkGeo(addrs, onProg) {
      var C = tkLs(), out = {}, miss = [];
      addrs.forEach(function(a) {
        var v = C[a];
        if (v === undefined) { miss.push(a); return; }
        out[a] = v ? { x: v[0], y: v[1] } : null;
      });
      if (!miss.length) { if (onProg) onProg(addrs.length, addrs.length); return Promise.resolve(out); }
      var idx = 0, done = addrs.length - miss.length, total = addrs.length;
      if (onProg) onProg(done, total);
      function lane() {
        if (idx >= miss.length) return Promise.resolve();
        var part = miss.slice(idx, idx + 25);
        idx += 25;
        return fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'e=geo&addrs=' + encodeURIComponent(JSON.stringify(part)) })
          .then(function(r) { return r.json(); })
          .catch(function() { return null; })
          .then(function(j) {
            if (j && j.ok) Object.keys(j.geo || {}).forEach(function(k) {
              var v = j.geo[k];
              out[k] = v;
              C[k] = v ? [v.x, v.y] : 0;
            });
            done += part.length;
            if (onProg) onProg(Math.min(done, total), total);
            return lane();
          });
      }
      var lanes = [];
      for (var w = 0; w < 10; w++) lanes.push(lane());
      return Promise.all(lanes).then(function() { tkLsSave(); return out; });
    }
    /* 위반장소 문자열 → 좌표. 고지서 장소는 '○○ 주변/앞/인근' 처럼 꼬리가 붙어 그대로는 안 잡힌다.
       꼬리말 제거 → 괄호 제거 → 뒤 어절부터 하나씩 떼기 순으로 시도해 첫 성공을 쓴다. */
    var TK_TAIL = /\s*(주변|인근|근처|일대|부근|앞쪽|맞은편|건너편|반대편|앞|뒤|옆|노상|이면도로|이면|도로변|앞도로|앞노상|사거리|삼거리|교차로|버스정류장|정류장)\s*$/;
    function tkPlaceQueries(place) {
      var q = [], seen = {};
      function add(v) { v = String(v || '').replace(/\s+/g, ' ').trim(); if (v.length >= 2 && !seen[v]) { seen[v] = 1; q.push(v); } }
      var base = place.trim();
      add(base);
      var cut = base, guard = 0;
      while (TK_TAIL.test(cut) && guard++ < 6) { cut = cut.replace(TK_TAIL, '').trim(); add(cut); }
      add(cut.replace(/\([^)]*\)/g, ' '));
      var toks = cut.split(/\s+/).filter(Boolean);
      for (var n = toks.length - 1; n >= 1; n--) add(toks.slice(0, n).join(' '));
      for (var m = 1; m < toks.length; m++) add(toks.slice(m).join(' '));
      return q.slice(0, 8);
    }
    function tkPlaceXY(place) {
      var qs = tkPlaceQueries(place), k = 0;
      function step() {
        if (k >= qs.length) return Promise.resolve({ xy: null, q: '' });
        var q = qs[k++];
        return tkGeo([q]).then(function(g) {
          if (g && g[q]) return { xy: g[q], q: q };
          return step();
        });
      }
      return step();
    }
    /* 장소 토큰 정규화 — '삼성동'과 '삼성로'가 서로 안 걸리는 문제를 없앤다 */
    function tkTok(place) {
      return place.split(/\s+/).map(function(x) { return x.replace(/[()\[\]]/g, '').trim(); })
        .filter(function(x) { return x.length >= 2 && !TK_TAIL.test(' ' + x); })
        .map(function(x) { return x.replace(/(번길|길|동|로|가)$/, ''); })
        .filter(function(x) { return x.length >= 2; });
    }
    /* PDF 1페이지 미리보기 (pdf.js) — 장소 보면서 바로 입력 */
    function ensurePDFJS() {
      if (window.pdfjsLib) return Promise.resolve();
      return loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js').then(function() {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      });
    }
    function tkPreview(i) {
      var t = TK_ROWS[i];
      var el = document.getElementById('__wpTkPv' + i);
      if (!el || !t.file) return;
      if (t.pv) { el.innerHTML = '<img src="' + t.pv + '" style="max-width:100%;border:1px solid #E2E8F0;border-radius:6px;display:block">'; return; }
      ensurePDFJS().then(function() { return t.file.arrayBuffer(); }).then(function(buf) {
        return pdfjsLib.getDocument({ data: buf }).promise;
      }).then(function(doc) { return doc.getPage(1); }).then(function(page) {
        var vp = page.getViewport({ scale: 1 });
        var vp2 = page.getViewport({ scale: Math.min(2, 860 / vp.width) });
        var cv = document.createElement('canvas');
        cv.width = vp2.width; cv.height = vp2.height;
        return page.render({ canvasContext: cv.getContext('2d'), viewport: vp2 }).promise.then(function() {
          t.pv = cv.toDataURL('image/jpeg', 0.85);
          tkPreview(i);
        });
      }).catch(function() {
        var el2 = document.getElementById('__wpTkPv' + i);
        if (el2) el2.innerHTML = '<span style="font-size:11px;color:#94A3B8">미리보기 실패 — 📄 파일명을 눌러 여세요</span>';
      });
    }

    function tkFind(i, btn) {
      var t = TK_ROWS[i];
      var res = document.getElementById('__wpTkRes' + i);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t.date)) { alert('위반일을 선택해주세요.'); return; }
      if (!t.place.trim()) { alert('위반장소를 입력해주세요. (고지서의 위반장소 그대로)'); return; }
      btn.disabled = true; btn.textContent = '조회 중…';
      res.innerHTML = '<div style="font-size:12px;color:#0369A1">배송동선 조회 중…</div>';
      var place = t.place.trim();
      var toks = tkTok(place);
      tkDay(t.date).then(function(rows) {
        res.innerHTML = '<div style="font-size:12px;color:#0369A1">위반장소 좌표 찾는 중…</div>';
        return tkPlaceXY(place).then(function(pr) { return { rows: rows, pxy: pr.xy, pq: pr.q }; });
      }).then(function(ctx) {
        var rows = ctx.rows, pxy = ctx.pxy;
        /* 좌표를 찾았으면 전체 착지와 거리 비교가 정답률이 가장 높다.
           (위반장소는 보통 랜드마크라 거래처 주소와 글자가 안 겹친다 — 이름 토큰으로 좁히면 정답이 빠진다)
           좌표를 못 찾았을 때만 이름 토큰으로 좁힌다. */
        var pool = rows, narrowed = false;
        if (!pxy) {
          var hitRows = rows.filter(function(r2) { return toks.some(function(tk) { return r2.br.indexOf(tk) > -1 || r2.addr.indexOf(tk) > -1; }); });
          if (hitRows.length) { pool = hitRows; narrowed = true; }
        }
        var uniq = {};
        pool.forEach(function(r2) { uniq[tBase(r2.addr)] = 1; });
        var keys = Object.keys(uniq);
        function gkey(a) { var q = a.split(/\s+/); return q.length >= 2 ? q[0] + ' ' + q[1] : a; }
        /* 지역 추리기 — 착지가 많으면 시군구별 대표 3곳만 먼저 찍어 12km 밖(지방 등)을 통째로 제외.
           위반장소 반경 12km 안이면 정답이 빠질 일이 없고, 좌표 조회량이 크게 준다. */
        var prep;
        if (pxy && keys.length > 200) {
          var byG = {};
          keys.forEach(function(k) { var g = gkey(k); if (!byG[g]) byG[g] = []; byG[g].push(k); });
          var reps = [];
          Object.keys(byG).forEach(function(g) { reps = reps.concat(byG[g].slice(0, 3)); });
          prep = tkGeo(reps, function(dn, tt) {
            res.innerHTML = '<div style="font-size:12px;color:#0369A1">지역 추리는 중… ' + dn + '/' + tt + '</div>';
          }).then(function(rg) {
            var keep = {};
            Object.keys(byG).forEach(function(g) {
              var best = 9999;
              byG[g].slice(0, 3).forEach(function(k) { var d = tDist(pxy, rg[k]); if (d < best) best = d; });
              if (best <= 12) keep[g] = 1;
            });
            var ks = keys.filter(function(k) { return keep[gkey(k)]; });
            return ks.length ? ks : keys;
          });
        } else {
          prep = Promise.resolve(keys);
        }
        return prep.then(function(ks) {
          return tkGeo(ks, function(dn, tt) {
            res.innerHTML = '<div style="font-size:12px;color:#0369A1">좌표 매칭 중… ' + dn + '/' + tt +
              (pxy ? ' (기준점 ' + esc(ctx.pq) + ' · 근처 ' + ks.length + '곳)' : ' (장소 좌표 실패 — 이름 일치 기준)') + '</div>';
          });
        }).then(function(geo) {
          return tkSched(t.date).then(function(sm) { return { geo: geo, sm: sm }; });
        }).then(function(gs) {
          var geo = gs.geo, sm = gs.sm;
          var list = pool.map(function(r2) {
            var xy = geo[tBase(r2.addr)];
            var d = pxy ? tDist(pxy, xy) : 9999;
            var hit = toks.some(function(tk) { return r2.br.indexOf(tk) > -1 || r2.addr.indexOf(tk) > -1; });
            return { r: r2, d: d, hit: hit, score: (d < 9000 ? d : 9999) - (hit ? 0.3 : 0) };
          }).sort(function(a2, b2) { return a2.score - b2.score; }).slice(0, 10);
          btn.disabled = false; btn.textContent = '근처 배송 조회';
          if (!pxy && !list.some(function(x) { return x.hit; })) {
            res.innerHTML = '<div style="font-size:12px;color:#DC2626">위반장소 좌표를 못 찾았고 이름 일치도 없습니다.<br>' +
              '시도한 검색어: ' + esc(tkPlaceQueries(place).join(' / ')) + '<br>' +
              '카카오 지도에서 검색되는 이름(건물명·상호)으로 바꿔서 다시 시도해보세요.</div>';
            return;
          }
          var h = '<div style="font-size:12px;color:#334155;margin-bottom:4px"><b>근처 배송 후보</b> — 소명에 쓸 거래처를 선택하세요' +
            (pxy ? ' <span style="color:#0a7d47">(기준점 「' + esc(ctx.pq) + '」 · 당일 ' + rows.length + '착지 전체와 거리 비교)</span>'
                 : ' <span style="color:#B45309">(장소 좌표 실패 — 이름 일치 기준' + (narrowed ? ' · ' + pool.length + '착지' : '') + ')</span>') + '</div>';
          list.forEach(function(x, k) {
            h += '<label style="display:flex;gap:8px;align-items:center;padding:4px 6px;border-radius:6px;cursor:pointer;background:' + (k % 2 ? '#FCFDFE' : '#fff') + '">' +
              '<input type="radio" name="__wpTkC' + i + '" data-k="' + k + '">' +
              '<span style="flex:1;font-size:12px"><b>' + esc(x.r.br) + '</b> <span style="color:#64748B">' + esc(x.r.addr) + '</span></span>' +
              (x.r.stmt ? '<span style="font-size:11px;color:#94A3B8;font-family:ui-monospace,monospace;white-space:nowrap">' + esc(x.r.stmt) + '</span>' : '') +
              (x.hit ? '<span style="background:#DBEAFE;color:#1D4ED8;border-radius:4px;padding:0 6px;font-size:10.5px;font-weight:700">이름일치</span>' : '') +
              '<span style="font-size:11.5px;font-weight:700;color:' + (x.d <= 0.3 ? '#0a7d47' : x.d <= 1 ? '#B45309' : '#94A3B8') + ';white-space:nowrap">' + (x.d < 9000 ? (x.d < 1 ? Math.round(x.d * 1000) + 'm' : x.d.toFixed(1) + 'km') : '-') + '</span>' +
              '<span style="font-size:11.5px;color:#64748B;white-space:nowrap">' + esc(tkWho(sm, x.r)) + '</span></label>';
          });
          h += '<div id="__wpTkOut' + i + '" style="margin-top:8px"></div>';
          res.innerHTML = h;
          [].forEach.call(res.querySelectorAll('input[name="__wpTkC' + i + '"]'), function(rd) {
            rd.onchange = function() { tkPick(i, list[Number(rd.getAttribute('data-k'))].r); };
          });
        });
      }).catch(function(e) {
        btn.disabled = false; btn.textContent = '근처 배송 조회';
        res.innerHTML = '<div style="font-size:12px;color:#DC2626">' + esc((e && e.message) || e) + '</div>';
      });
    }

    function tkPick(i, r) {
      var t = TK_ROWS[i];
      var out = document.getElementById('__wpTkOut' + i);
      if (!out) return;
      var comp = r.br.split(' - ')[0];
      var mmdd = t.date.slice(5).replace('-', '/');
      var dateK = parseInt(t.date.slice(5, 7), 10) + '월 ' + parseInt(t.date.slice(8, 10), 10) + '일';
      var msg = mmdd + ' ' + t.veh + ' ' + comp + '\n' +
        TK_TPL.replace(/\{날짜\}/g, dateK).replace(/\{장소\}/g, t.place.trim()).replace(/\{거래처\}/g, comp);
      var h = '<div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;border-top:1px solid #F1F5F9;padding-top:8px">' +
        '<div style="flex:1.2;min-width:300px"><b style="font-size:12px">소명 문구</b>' +
        '<textarea id="__wpTkMsg' + i + '" style="width:100%;min-height:170px;padding:9px;border:1px solid #CBD5E1;border-radius:7px;font-size:12.5px;line-height:1.6;box-sizing:border-box;margin-top:4px"></textarea>' +
        '<button class="wp-btn ok" id="__wpTkCp' + i + '" style="padding:7px 16px;margin-top:4px">📋 문구 복사</button></div>' +
        '<div style="flex:1.4;min-width:340px"><b style="font-size:12px">증빙 이미지 — 오피스 거래명세 배송정보' + (r.stmt ? ' (명세 ' + esc(r.stmt) + ')' : '') + '</b>' +
        '<div id="__wpTkCard' + i + '" style="background:#fff;border:1px solid #CBD5E1;border-radius:8px;margin-top:4px;max-height:460px;overflow:auto"><div style="padding:12px;font-size:12px;color:#0369A1">오피스 배송정보 불러오는 중…</div></div>' +
        '<div style="margin-top:5px;display:flex;gap:6px;align-items:center">' +
        '<button class="wp-btn ok" id="__wpTkIc' + i + '" style="padding:7px 14px">🖼 이미지 복사</button>' +
        '<button class="wp-btn gh" id="__wpTkId' + i + '" style="padding:7px 14px">⬇ 다운로드</button>' +
        (r.stmt ? '<a href="/office/order/order/' + esc(r.stmt) + '" target="_blank" style="font-size:11.5px;color:#1f4e78;text-decoration:underline">오피스 원본 열기</a>' : '') +
        '</div></div></div>';
      out.innerHTML = h;
      tkEvid(i, r);
      document.getElementById('__wpTkMsg' + i).value = msg;
      document.getElementById('__wpTkCp' + i).onclick = function() {
        var v = document.getElementById('__wpTkMsg' + i).value;
        navigator.clipboard.writeText(v).then(function() { toast('✓ 문구 복사 — 슬랙에 붙여넣기', '#0a7d47'); }).catch(function() { alert('복사 실패 — 직접 선택해 복사하세요.'); });
      };
      function toCanvas() {
        var target = document.getElementById('__wpTkCap' + i) || document.getElementById('__wpTkCard' + i);
        return (window.html2canvas ? Promise.resolve() : loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'))
          .then(function() { return html2canvas(target, { backgroundColor: '#ffffff', scale: 2, useCORS: true }); });
      }
      function dl(blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = '소명_' + (t.veh || '차량') + '_' + t.date + '.png';
        a.click();
        toast('✓ 이미지 다운로드', '#0a7d47');
      }
      document.getElementById('__wpTkIc' + i).onclick = function() {
        toCanvas().then(function(cv) {
          cv.toBlob(function(blob) {
            if (navigator.clipboard && window.ClipboardItem) {
              navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
                .then(function() { toast('✓ 이미지 복사 — 슬랙에 붙여넣기(Ctrl+V)', '#0a7d47'); })
                .catch(function() { dl(blob); });
            } else dl(blob);
          });
        }).catch(function(e) { alert('이미지 생성 실패: ' + ((e && e.message) || e)); });
      };
      document.getElementById('__wpTkId' + i).onclick = function() {
        toCanvas().then(function(cv) { cv.toBlob(dl); }).catch(function(e) { alert('이미지 생성 실패: ' + ((e && e.message) || e)); });
      };
    }

    /* 오피스 거래명세 상세의 [배송정보] 섹션을 그대로 가져와 증빙으로 사용 */
    function tkEvid(i, r) {
      var t = TK_ROWS[i];
      var card = document.getElementById('__wpTkCard' + i);
      if (!card) return;
      function fallback(why) {
        card.innerHTML = '<div id="__wpTkCap' + i + '" style="background:#fff;padding:14px 16px;max-width:420px">' +
          '<div style="font-size:13px;font-weight:800;color:#0F172A;border-bottom:2px solid #1f4e78;padding-bottom:6px;margin-bottom:8px">위펀오피스 배송일정 확인 <span style="float:right;color:#1f4e78">' + esc(t.date) + '</span></div>' +
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;color:#0F172A">' +
          '<tr><td style="padding:4px 0;color:#64748B;width:80px">거래처</td><td style="padding:4px 0;font-weight:700">' + esc(r.br) + '</td></tr>' +
          '<tr><td style="padding:4px 0;color:#64748B">주소</td><td style="padding:4px 0">' + esc(r.addr) + '</td></tr>' +
          '<tr><td style="padding:4px 0;color:#64748B">배송담당</td><td style="padding:4px 0">' + esc(r.drv) + '</td></tr>' +
          (r.stmt ? '<tr><td style="padding:4px 0;color:#64748B">명세번호</td><td style="padding:4px 0">' + esc(r.stmt) + '</td></tr>' : '') +
          '</table>' +
          '<div style="font-size:10.5px;color:#94A3B8;margin-top:8px;border-top:1px solid #F1F5F9;padding-top:5px">위펀 물류패널 · 위펀오피스 배송일정 기준 · 출력 ' + now() + '</div></div>' +
          (why ? '<div style="padding:0 12px 8px;font-size:11px;color:#B45309">⚠ ' + esc(why) + ' — 요약 카드로 대체</div>' : '');
      }
      if (!r.stmt || !/^\d+$/.test(String(r.stmt).trim())) { fallback('명세번호가 없어 오피스 화면을 못 가져옴'); return; }
      fetch('/office/order/order/' + String(r.stmt).trim()).then(function(rs) {
        if (!rs.ok) throw new Error('HTTP ' + rs.status);
        return rs.text();
      }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var cands = [].filter.call(doc.querySelectorAll('div,table,section'), function(el) {
          var tx = el.textContent || '';
          return tx.indexOf('배송정보') > -1 && tx.indexOf('배송증적') > -1;
        });
        if (!cands.length) { fallback('배송정보 섹션을 찾지 못함'); return; }
        var best = cands[0];
        cands.forEach(function(el) { if (el.innerHTML.length < best.innerHTML.length) best = el; });
        /* 필드 추출: 라벨 셀 → 다음 셀이 값 */
        var cells = [].slice.call(best.querySelectorAll('td,th'));
        var got = {};
        var WANT = { '기업': 1, '거래처': 1, '서비스': 1, '배송일': 1, '주문상태': 1, '정산상태': 1 };
        cells.forEach(function(c, ix) {
          var k = (c.textContent || '').replace(/\s+/g, '');
          if (WANT[k] && !(k in got) && cells[ix + 1]) got[k] = (cells[ix + 1].textContent || '').replace(/\s+/g, ' ').trim();
        });
        var addr = '', memoL = [];
        cells.forEach(function(c, ix) {
          var k = (c.textContent || '').replace(/\s+/g, '');
          if (k === '배송정보' && cells[ix + 1] && !addr) {
            var lines = (cells[ix + 1].innerText || cells[ix + 1].textContent || '').split('\n').map(function(s) { return s.trim(); }).filter(Boolean);
            addr = (lines[0] || '').replace(/^\d{5}\]?\s*/, '');
            memoL = lines.slice(1, 3);
          }
        });
        /* 증적 사진 + BEFORE/AFTER 라벨 (문서 순서 추적) */
        var photos = [];
        (function() {
          var evCell = null;
          cells.forEach(function(c, ix) { if ((c.textContent || '').replace(/\s+/g, '') === '배송증적자료' && cells[ix + 1]) evCell = cells[ix + 1]; });
          var scope = evCell || best;
          var cur = '';
          [].forEach.call(scope.querySelectorAll('*'), function(el) {
            if (el.children.length === 0) {
              var tx2 = (el.textContent || '').trim().toUpperCase();
              if (tx2 === 'BEFORE') cur = 'BEFORE';
              else if (tx2 === 'AFTER') cur = 'AFTER';
            }
            if (el.tagName === 'IMG' && el.getAttribute('src')) photos.push({ src: el.getAttribute('src'), label: cur });
          });
          if (photos.length && !photos.some(function(p) { return p.label === 'AFTER'; }) && photos.length % 2 === 0) {
            photos.forEach(function(p, k2) { p.label = k2 < photos.length / 2 ? 'BEFORE' : 'AFTER'; });
          }
          photos = photos.slice(0, 4);
        })();
        /* 깔끔 카드 렌더 (실데이터 + 실사진) */
        card.innerHTML = '';
        var wrap = document.createElement('div');
        wrap.id = '__wpTkCap' + i;
        wrap.style.cssText = 'width:620px;background:#fff;padding:16px 18px;font-family:inherit';
        var brFull = (got['기업'] && got['거래처']) ? (got['기업'] + ' - ' + got['거래처']) : (got['거래처'] || r.br);
        function rowH(k2, v2) { return v2 ? '<tr><td style="padding:5px 0;color:#64748B;width:84px;font-size:12.5px;vertical-align:top;white-space:nowrap">' + k2 + '</td><td style="padding:5px 0;font-size:13px;color:#0F172A">' + esc(v2) + '</td></tr>' : ''; }
        var hh = '<div style="font-size:14px;font-weight:800;color:#0F172A;border-bottom:2.5px solid #1f4e78;padding-bottom:7px;margin-bottom:10px">위펀오피스 거래명세 · 배송정보 <span style="float:right;color:#1f4e78">' + esc(got['배송일'] || t.date) + '</span></div>' +
          '<table style="width:100%;border-collapse:collapse">' +
          '<tr><td style="padding:5px 0;color:#64748B;width:84px;font-size:12.5px;white-space:nowrap">거래처</td><td style="padding:5px 0;font-size:13px;color:#0F172A;font-weight:700">' + esc(brFull) + '</td></tr>' +
          rowH('서비스', (got['서비스'] || '') + (got['주문상태'] ? ' · ' + got['주문상태'] : '')) +
          rowH('배송지', addr || r.addr) +
          (memoL.length ? rowH('배송메모', memoL.join(' / ')) : '') +
          rowH('배송담당', r.drv) +
          rowH('명세번호', r.stmt) +
          '</table>';
        if (photos.length) {
          hh += '<div style="margin-top:10px;padding-top:9px;border-top:1px solid #E2E8F0"><div style="font-size:12px;color:#64748B;margin-bottom:6px;font-weight:700">배송 증적사진</div><div style="display:flex;gap:10px;flex-wrap:wrap">';
          photos.forEach(function(p) {
            hh += '<div style="text-align:center">' + (p.label ? '<div style="font-size:10.5px;font-weight:700;color:#1f4e78;margin-bottom:3px">' + p.label + '</div>' : '') +
              '<img data-tksrc="' + esc(p.src) + '" style="height:170px;border-radius:7px;border:1px solid #E2E8F0;display:block"></div>';
          });
          hh += '</div></div>';
        }
        hh += '<div style="font-size:10.5px;color:#94A3B8;margin-top:10px;border-top:1px solid #F1F5F9;padding-top:6px">위펀오피스 거래명세 상세 (명세번호 ' + esc(r.stmt) + ') 기준 · 출력 ' + now() + '</div>';
        wrap.innerHTML = hh;
        card.appendChild(wrap);
        /* 사진 로드: blob으로 (캔버스 오염 방지). 실패한 사진은 제거 */
        var imgs = [].slice.call(wrap.querySelectorAll('img[data-tksrc]'));
        var fails = 0;
        var jobs = imgs.map(function(im) {
          var src = im.getAttribute('data-tksrc') || '';
          var full = src.charAt(0) === '/' ? (location.origin + src) : src;
          return fetch(full, { mode: 'cors' }).then(function(rs2) {
            if (!rs2.ok) throw 0;
            return rs2.blob();
          }).then(function(bl) {
            return new Promise(function(rsv) { im.onload = rsv; im.onerror = rsv; im.src = URL.createObjectURL(bl); });
          }).catch(function() { fails++; if (im.parentNode && im.parentNode.parentNode) im.parentNode.parentNode.removeChild(im.parentNode); });
        });
        Promise.all(jobs).then(function() {
          if (fails) {
            var nt = document.createElement('div');
            nt.style.cssText = 'font-size:11px;color:#B45309;padding:4px 8px';
            nt.textContent = '⚠ 사진 ' + fails + '장은 보안 정책 때문에 못 담음 ([오피스 원본 열기]로 직접 캡처 가능)';
            card.appendChild(nt);
          }
        });
      }).catch(function(e) { fallback('오피스 조회 실패: ' + ((e && e.message) || e)); });
    }

    tkRender();
  }

  function viewSchedBulk() {
    var SBROWS = [], SBRES = [], sbBusy = false;
    VIEW.innerHTML = '<div style="padding:9px 12px;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:7px;font-size:12.5px;color:#334155;line-height:1.7;margin-bottom:10px">' +
      '<b>배송주기변경 · 일정생성 · 일정변경 · 일정삭제를 엑셀로 한 번에 반영합니다.</b><br>' +
      '요청큐와 슬랙은 타지 않고 <b>위펀 오피스에 바로 반영</b>됩니다. 되돌리기가 없으니 검증 결과를 꼭 확인하세요.<br>' +
      '거래처명에 <b>조식</b>이 들어가면 오피스 반영은 건너뜁니다(조식팀 별도 입력).' +
      '</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<button id="__wpSbTpl" class="wp-btn gh">⬇ 양식 다운로드</button>' +
      '<input type="file" id="__wpSbF" accept=".xlsx,.xls">' +
      '<button id="__wpSbV" class="wp-btn pri">1. 검증</button>' +
      '<button id="__wpSbR" class="wp-btn ok" disabled>2. 실행</button>' +
      '<button id="__wpSbC" class="wp-btn gh" disabled>결과 복사</button>' +
      '<label style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:#334155;margin-left:4px;cursor:pointer"><input type="checkbox" id="__wpSbSlack" checked> #req-물류에 기록 남기기</label>' +
      '</div><div id="__wpSbLog" class="wp-log"></div>';
    var LOG = document.getElementById('__wpSbLog');
    function sblog(h) { var d = document.createElement('div'); d.innerHTML = h; LOG.appendChild(d); LOG.scrollTop = LOG.scrollHeight; }

    document.getElementById('__wpSbTpl').onclick = function() {
      sbTemplate().then(function() { toast('✓ 양식 다운로드', '#0a7d47'); }).catch(function(e) { alert('양식 생성 실패: ' + ((e && e.message) || e)); });
    };

    document.getElementById('__wpSbV').onclick = function() {
      var f = document.getElementById('__wpSbF').files[0];
      if (!f) { alert('엑셀 파일을 선택해주세요.'); return; }
      LOG.innerHTML = ''; SBRES = [];
      sbParse(f).then(function(out) {
        SBROWS = out;
        var bad = 0, cnt = {};
        out.forEach(function(r) {
          r.err = sbCheck(r);
          if (r.err) { bad++; sblog('· ' + badge('실패예정', '#b00') + ' [' + r._row + '행] ' + esc(r.code || r.name) + ' — ' + esc(r.err)); }
          else {
            cnt[r.action] = (cnt[r.action] || 0) + 1;
            /* 해석된 값을 그대로 찍는다 — 날짜가 밀리거나 잘못 읽히면 실행 전에 눈으로 잡힌다 */
            sblog('· ' + badge('확인', '#1f4e78') + ' [' + r._row + '행] ' + esc(r.code || r.name) + ' — ' + esc(r.action) + ' · <b>' + esc(sbDetail(r)) + '</b>');
          }
        });
        sblog('<b>검증 완료 — 총 ' + out.length + '행</b> · 정상 ' + (out.length - bad) + ' / 오류 ' + bad +
          (Object.keys(cnt).length ? ' &nbsp; (' + Object.keys(cnt).map(function(k) { return k + ' ' + cnt[k]; }).join(' · ') + ')' : ''));
        if (bad) { sblog('<span style="color:#b45309">오류 행은 실행에서 제외됩니다.</span>'); }
        document.getElementById('__wpSbR').disabled = !(out.length - bad);
      }).catch(function(e) { sblog(badge('오류', '#b00') + ' ' + esc((e && e.message) || e)); });
    };

    document.getElementById('__wpSbR').onclick = function() {
      if (sbBusy) return;
      var todo = SBROWS.filter(function(r) { return !r.err; });
      if (!todo.length) return;
      if (!confirm('[배송일정 일괄 반영]\n대상 ' + todo.length + '건\n\n위펀 오피스에 바로 반영되고 되돌릴 수 없습니다.\n진행할까요?')) return;
      sbBusy = true; this.disabled = true;
      document.getElementById('__wpSbV').disabled = true;
      sblog('<hr>');
      var i = 0, ok = 0, ng = 0;
      var btn = this, o0 = btn.textContent;
      function step() {
        if (i >= todo.length) {
          sbBusy = false; btn.textContent = o0;
          document.getElementById('__wpSbV').disabled = false;
          document.getElementById('__wpSbC').disabled = false;
          sblog('<hr><b>완료 — 성공 ' + ok + ' / 실패 ' + ng + '</b>');
          toast('일괄 반영 완료 · 성공 ' + ok + ' / 실패 ' + ng, ng ? '#b45309' : '#0a7d47');
          var cb = document.getElementById('__wpSbSlack');
          if (cb && cb.checked) { sbSlack(todo.length, ok, ng, SBRES, sblog); }
          return;
        }
        var r = todo[i++];
        btn.textContent = '실행 중 ' + i + '/' + todo.length;
        sbFind(r).then(function(br) {
          if (!br) throw new Error('거래처 검색 결과 없음');
          if (br._many) throw new Error('거래처 ' + br._many + '건 매칭 — 점포코드로 지정 필요');
          return runActionCore({ action: r.action, branchId: br.id, branchName: br.name, detail: sbDetail(r) }).then(function(note) {
            ok++; SBRES.push([r._row, r.action, br.name, '성공', note || '']);
            sblog('· ' + badge('성공', '#0a7d47') + ' [' + r._row + '행] ' + esc(br.name) + ' — ' + esc(r.action) + ' · ' + esc(note || ''));
          });
        }).catch(function(e) {
          ng++; var m = (e && e.message) || String(e);
          SBRES.push([r._row, r.action, r.code || r.name, '실패', m]);
          sblog('· ' + badge('실패', '#b00') + ' [' + r._row + '행] ' + esc(r.code || r.name) + ' — ' + esc(m));
        }).then(function() { setTimeout(step, 120); });   /* 오피스 부하 완화 */
      }
      step();
    };

    document.getElementById('__wpSbC').onclick = function() {
      var tsv = '행\t작업\t거래처\t결과\t내용\n' + SBRES.map(function(x) { return x.join('\t'); }).join('\n');
      navigator.clipboard.writeText(tsv).then(function() { toast('결과 복사됨', '#0a7d47'); });
    };
  }

  /* ---------- 배송 VOC (요청자용) ----------
     누락·파손·유통기한·배송시간 클레임을 슬랙 수기 대신 정형 접수한다.
     주문번호(명세번호)를 넣으면 오피스 거래명세에서 거래처·품목을 자동으로 불러오고,
     품목을 체크해서 제출하면 기존 요청 흐름(슬랙 접수 + 관리자 검토)에 들어간다. */
  function viewVoc() {
    VIEW.innerHTML = '' +
      '<div class="wp-meta" style="margin-bottom:8px">누락·파손·유통기한·배송시간 VOC를 접수합니다. <b>거래처를 먼저 선택</b>하면 최근 거래명세가 일자별로 나옵니다. 명세를 고르면 품목을 자동으로 불러와요.</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-bottom:8px">' +
      '<label style="font-size:11.5px;color:#475569">VOC 유형<br><select id="__wpVcT" class="wp-inp" style="min-height:38px;padding:7px 9px"><option>누락</option><option>파손</option><option>유통기한</option><option>배송시간</option><option>상품진열</option><option>배송매니저</option><option>오배송</option><option>기타</option></select></label>' +
      '<label style="font-size:11.5px;color:#475569">거래처 검색<br><input id="__wpVcKw" class="wp-inp" placeholder="거래처명 일부 (예: 엔픽셀)" style="width:230px"></label>' +
      '<button id="__wpVcFind" class="wp-btn pri" style="padding:9px 14px">거래처 찾기</button>' +
      '<span style="color:#cbd5e1">|</span>' +
      '<label style="font-size:11.5px;color:#475569">주문번호 직접입력<br><input id="__wpVcNo" class="wp-inp" placeholder="예: 2274453" style="width:130px"></label>' +
      '<button id="__wpVcGo" class="wp-btn gh" style="padding:9px 14px">명세 불러오기</button>' +
      '</div>' +
      '<div id="__wpVcBrList"></div>' +
      '<div id="__wpVcPicked"></div>' +
      '<div id="__wpVcStmts"></div>' +
      '<div id="__wpVcInfo"></div>' +
      '<div id="__wpVcItems"></div>' +
      '<div style="margin-top:8px"><label style="font-size:11.5px;color:#475569">거래처명 (선택하면 자동 입력)<br><input id="__wpVcBr" class="wp-inp" style="width:340px"></label></div>' +
      '<div style="margin-top:8px"><label style="font-size:11.5px;color:#475569">고객 클레임 내용<br><textarea id="__wpVcBody" class="wp-inp" rows="3" style="width:100%;max-width:640px" placeholder="예: 4층 거래처 저지방우유 1개 누락 문의"></textarea></label></div>' +
      '<div style="margin-top:6px"><label style="font-size:11.5px;color:#475569">물류팀 요청사항<br><textarea id="__wpVcAsk" class="wp-inp" rows="2" style="width:100%;max-width:640px" placeholder="예: 누락 여부 확인 후 재배송 가능한지 회신 부탁드립니다"></textarea></label></div>' +
      '<div style="margin-top:10px"><button id="__wpVcSend" class="wp-btn ok" style="padding:10px 18px">VOC 접수</button></div>';
    /* br* = 선택된 거래처(코드까지 들고 간다 → 검토탭에서 거래처 클릭 가능) */
    var VC = { no: '', date: '', items: [], drv: '', brId: '', brName: '', hot: '', cold: '', course: '' };

    /* 배송기사 관리 목록 (코스→기사·연락처) — 패널 세션 동안 1회만 로드 */
    function vocDrvList() {
      if (window.__wpVocDrvP) return window.__wpVocDrvP;
      window.__wpVocDrvP = fetch('/office/delivery-manager/v2/driver?searchYN=Y&size=1000&page=0').then(function(r) { return r.text(); }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var list = [];
        [].forEach.call(doc.querySelectorAll('table tbody tr'), function(tr) {
          var td = tr.querySelectorAll('td');
          if (td.length < 7) return;
          var name = (td[2].textContent || '').trim();
          var phone = (td[3].textContent || '').trim();
          var courses = (td[5].textContent || '').split(',').map(function(s) { return s.replace(/\s+/g, ''); }).filter(Boolean);
          var active = (td[6].textContent || '').indexOf('재직') > -1;
          if (name && active) list.push({ name: name, phone: phone, courses: courses });
        });
        return list;
      }).catch(function() { window.__wpVocDrvP = null; return []; });
      return window.__wpVocDrvP;
    }
    function vocNormCourse(c) { return String(c || '').replace(/\s+/g, '').replace(/^(주간|야간)0+(\d)/, '$1$2'); }

    /* 담당코스 → 기사·연락처 (거래처가 이미 정해진 뒤에 쓴다) */
    function vocDriverByCourse(course) {
      if (!course) return Promise.resolve({ course: '', name: '', phone: '' });
      return vocDrvList().then(function(ds) {
        var cn = vocNormCourse(course), hit = null;
        ds.forEach(function(d) { if (!hit && d.courses.some(function(c) { return vocNormCourse(c) === cn; })) hit = d; });
        return { course: course, name: hit ? hit.name : '', phone: hit ? hit.phone : '' };
      }).catch(function() { return { course: course, name: '', phone: '' }; });
    }
    /* 거래처명만 아는 경우(주문번호 직접입력 경로)의 폴백 */
    function vocFindDriver(brName) {
      var kw = String(brName || '').replace(/^\([^)]*\)/, '').trim();
      if (!kw) return Promise.resolve(null);
      return searchRich(kw).then(function(list) {
        if (!list.length && kw.indexOf(' ') > -1) return searchRich(kw.split(' ').pop());
        return list;
      }).then(function(list) {
        if (!list || !list.length) return null;
        var exact = list.filter(function(x) { return x.name === brName || x.name === kw; });
        var br = exact[0] || list[0];
        if (!VC.brId) { VC.brId = br.id || ''; VC.hot = br.hot || ''; VC.cold = br.cold || ''; VC.course = br.course || ''; }
        return vocDriverByCourse(br.course);
      }).catch(function() { return null; });
    }

    function vcSetDriverBox(box, d) {
      if (!d || (!d.course && !d.name)) { box.innerHTML = '<span style="color:#94a3b8">배송기사: 자동 매핑 실패 — 담당코스를 못 찾았어요</span>'; return; }
      VC.drv = (d.course || '-') + ' / ' + (d.name || '기사 미매핑') + (d.phone ? ' / ' + d.phone : '');
      box.innerHTML = '🚚 <b>배송담당</b> ' + esc(d.course || '-') + ' · ' + esc(d.name || '기사 미확인') + (d.phone ? ' · <a href="tel:' + esc(d.phone) + '" style="color:#1f4e78;font-weight:700">' + esc(d.phone) + '</a>' : '');
    }

    /* ---------- 1) 거래처 찾기 ---------- */
    function vcFindBranches() {
      var kw = (document.getElementById('__wpVcKw').value || '').trim();
      if (!kw) { toast('거래처명을 입력하세요', '#c0392b'); return; }
      var box = document.getElementById('__wpVcBrList');
      box.innerHTML = '<div style="color:#94a3b8;padding:6px 0">거래처 찾는 중…</div>';
      document.getElementById('__wpVcStmts').innerHTML = '';
      document.getElementById('__wpVcPicked').innerHTML = '';
      searchRich(kw).then(function(list) {
        if (!list.length) { box.innerHTML = '<div style="color:#b45309;font-size:12px;padding:4px 0">일치하는 거래처가 없습니다.</div>'; return; }
        window.__wpVcBrCache = list;
        box.innerHTML = '<div style="font-size:12px;color:#475569;margin:6px 0 4px"><b>거래처 선택</b> (' + list.length + '건)</div>' +
          '<div style="max-height:220px;overflow:auto;border:1px solid #e2e8f0;border-radius:8px;max-width:760px">' +
          list.map(function(b, i) {
            return '<div class="__wpVcBrPick" data-i="' + i + '" style="padding:7px 11px;border-bottom:1px solid #f1f5f9;cursor:pointer;font-size:12.5px;display:flex;gap:10px;align-items:center">' +
              '<span style="flex:1"><b>' + esc(b.name) + '</b>' + (b.addr ? ' <span style="color:#94a3b8;font-size:11px">' + esc(b.addr) + '</span>' : '') + '</span>' +
              '<span style="color:#64748b;font-size:11px;white-space:nowrap">' + esc(b.course || '코스-') + '</span>' +
              '<span style="color:#94a3b8;font-size:11px;white-space:nowrap">' + esc(b.cc || '-') + '</span></div>';
          }).join('') + '</div>';
        [].forEach.call(box.querySelectorAll('.__wpVcBrPick'), function(el) {
          el.onmouseenter = function() { el.style.background = '#f8fafc'; };
          el.onmouseleave = function() { el.style.background = ''; };
          el.onclick = function() { vcPickBranch(window.__wpVcBrCache[Number(el.getAttribute('data-i'))]); };
        });
      }).catch(function(e) {
        box.innerHTML = '<div style="color:#b00;padding:6px 0">' + esc((e && e.message) || e) + '</div>';
      });
    }

    /* ---------- 2) 거래처 선택 → 최근 명세 일자별 ---------- */
    function vcPickBranch(b) {
      if (!b) return;
      VC.brId = b.id || ''; VC.brName = b.name || ''; VC.hot = b.hot || ''; VC.cold = b.cold || ''; VC.course = b.course || '';
      VC.no = ''; VC.date = ''; VC.items = []; VC.drv = '';
      document.getElementById('__wpVcBr').value = b.name || '';
      document.getElementById('__wpVcBrList').innerHTML = '';
      document.getElementById('__wpVcInfo').innerHTML = '';
      document.getElementById('__wpVcItems').innerHTML = '';
      var pk = document.getElementById('__wpVcPicked');
      pk.innerHTML = '<div class="wp-meta" style="margin-top:2px">✔ <b>' + esc(b.name) + '</b>' +
        (b.addr ? ' · ' + esc(b.addr) : '') + ' · 코스 ' + esc(b.course || '-') + ' · 코드 ' + esc(b.cc || '-') +
        ' <button id="__wpVcReset" class="wp-btn gh" style="padding:3px 9px;font-size:11px;margin-left:6px">거래처 바꾸기</button></div>' +
        '<div id="__wpVcDrv" class="wp-meta" style="margin-top:4px"><span style="color:#94a3b8">배송기사 확인 중…</span></div>';
      document.getElementById('__wpVcReset').onclick = function() {
        VC.brId = ''; VC.brName = ''; VC.hot = ''; VC.cold = ''; VC.course = '';
        pk.innerHTML = ''; document.getElementById('__wpVcStmts').innerHTML = '';
        document.getElementById('__wpVcInfo').innerHTML = ''; document.getElementById('__wpVcItems').innerHTML = '';
        document.getElementById('__wpVcBr').value = '';
        vcFindBranches();
      };
      vocDriverByCourse(b.course).then(function(d) { vcSetDriverBox(document.getElementById('__wpVcDrv'), d); });
      vcLoadStmts(b.name, 30);
    }

    /* 최근 N일 거래명세 목록 (거래처명 키워드 + 배송일 범위) */
    function vcLoadStmts(brName, days) {
      var box = document.getElementById('__wpVcStmts');
      box.innerHTML = '<div style="color:#94a3b8;padding:6px 0">최근 거래명세 불러오는 중…</div>';
      var e = kstDate(), b0 = new Date(e.getTime() - (days - 1) * 86400000);
      function iso(d) { var p = function(n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
      var kw = String(brName || '').replace(/^\([^)]*\)/, '').trim() || brName;
      var u = '/office/order/order?searchYN=Y&deliveryDateBegin=' + iso(b0) + '&deliveryDateEnd=' + iso(e) +
        '&searchKeyword=' + encodeURIComponent(kw) + '&size=100&page=1';
      fetch(u).then(function(r) { return r.text(); }).then(function(t) {
        var doc = new DOMParser().parseFromString(t, 'text/html');
        var rows = [].slice.call(doc.querySelectorAll('table.orderSearchTable tbody tr'));
        var list = [];
        rows.forEach(function(tr) {
          var td = tr.querySelectorAll('td');
          if (td.length < 15) return;
          var no = (td[1].textContent || '').replace(/[^\d]/g, '');
          var a = td[3].querySelector('a');
          var nm = (a ? a.textContent : (td[3].textContent.split('\n')[0] || '')).replace(/\s+/g, ' ').trim();
          var dt = (td[12].textContent || '').trim();
          var st = (td[14].textContent || '').trim();
          var sku = (td[16] ? td[16].textContent : '').trim();
          var qty = (td[17] ? td[17].textContent : '').trim();
          if (!no) return;
          list.push({ no: no, nm: nm, dt: dt, st: st, sku: sku, qty: qty });
        });
        list.sort(function(x, y) { return x.dt < y.dt ? 1 : x.dt > y.dt ? -1 : 0; });
        window.__wpVcStList = list;
        if (!list.length) {
          box.innerHTML = '<div style="color:#b45309;font-size:12px;padding:4px 0">최근 ' + days + '일 거래명세가 없습니다. 주문번호를 직접 넣거나, 품목 없이 내용만 적어 접수하세요.</div>';
          return;
        }
        box.innerHTML = '<div style="font-size:12px;color:#475569;margin:8px 0 4px"><b>거래명세 선택</b> — 최근 ' + days + '일 · ' + list.length + '건 <span style="color:#94a3b8;font-size:11px">(클릭하면 품목을 불러옵니다)</span></div>' +
          '<div style="max-height:240px;overflow:auto;border:1px solid #e2e8f0;border-radius:8px;max-width:760px">' +
          list.map(function(x, i) {
            return '<div class="__wpVcStPick" data-i="' + i + '" style="padding:7px 11px;border-bottom:1px solid #f1f5f9;cursor:pointer;font-size:12.5px;display:flex;gap:10px;align-items:center">' +
              '<span style="font-weight:700;white-space:nowrap;color:#1f4e78">' + esc(x.dt || '-') + '</span>' +
              '<span style="flex:1">' + esc(x.nm) + '</span>' +
              '<span style="color:#94a3b8;font-size:11px;white-space:nowrap">SKU ' + esc(x.sku || '-') + ' · ' + esc(x.qty || '-') + '개</span>' +
              '<span style="color:#64748b;font-size:11px;white-space:nowrap">' + esc(x.st) + '</span>' +
              '<span style="color:#cbd5e1;font-size:11px;white-space:nowrap">#' + esc(x.no) + '</span></div>';
          }).join('') + '</div>';
        [].forEach.call(box.querySelectorAll('.__wpVcStPick'), function(el) {
          el.onmouseenter = function() { el.style.background = '#f8fafc'; };
          el.onmouseleave = function() { el.style.background = ''; };
          el.onclick = function() {
            var x = window.__wpVcStList[Number(el.getAttribute('data-i'))];
            document.getElementById('__wpVcNo').value = x.no;
            vcLoadOrder(x.no);
          };
        });
      }).catch(function(e2) {
        box.innerHTML = '<div style="color:#b00;padding:6px 0">거래명세 조회 실패: ' + esc((e2 && e2.message) || e2) + '</div>';
      });
    }

    /* ---------- 3) 명세 → 품목 ---------- */
    function vcLoadOrder(no) {
      no = String(no || '').replace(/[^\d]/g, '');
      if (!no) { toast('주문번호를 입력하세요', '#c0392b'); return; }
      var info = document.getElementById('__wpVcInfo');
      var ibox = document.getElementById('__wpVcItems');
      info.innerHTML = '<div style="color:#94a3b8;padding:6px 0">명세 불러오는 중…</div>'; ibox.innerHTML = '';
      fetch('/office/order/order/' + no).then(function(rs) {
        if (!rs.ok) throw new Error('명세를 찾지 못함 (HTTP ' + rs.status + ') — 주문번호 확인');
        return rs.text();
      }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var cells = [].slice.call(doc.querySelectorAll('td,th'));
        var got = {};
        var WANT = { '기업': 1, '거래처': 1, '배송일': 1, '서비스': 1 };
        cells.forEach(function(c, ix) {
          var k = (c.textContent || '').replace(/\s+/g, '');
          if (WANT[k] && !(k in got) && cells[ix + 1]) got[k] = (cells[ix + 1].textContent || '').replace(/\s+/g, ' ').trim();
        });
        var brFull = (got['기업'] && got['거래처']) ? (got['기업'] + ' - ' + got['거래처']) : (got['거래처'] || got['기업'] || '');
        VC.no = no; VC.date = got['배송일'] || '';
        if (!VC.brId && brFull) document.getElementById('__wpVcBr').value = brFull;
        VC.items = [];
        var tables = [].slice.call(doc.querySelectorAll('table'));
        for (var ti = 0; ti < tables.length; ti++) {
          var ths = [].map.call(tables[ti].querySelectorAll('thead th, thead td, tr:first-child th, tr:first-child td'), function(x) { return (x.textContent || '').replace(/\s+/g, ''); });
          var hj = ths.join('|');
          if ((hj.indexOf('품번') < 0 && hj.indexOf('바코드') < 0) || hj.indexOf('상품명') < 0 || hj.indexOf('수량') < 0) continue;
          [].forEach.call(tables[ti].querySelectorAll('tbody tr'), function(tr) {
            var rowTx = (tr.textContent || '');
            var bc = (rowTx.match(/\b\d{13}\b/) || rowTx.match(/\b\d{10,14}\b/) || [''])[0];
            var nm = '';
            var inp = tr.querySelector('input[type=text]');
            if (inp && (inp.value || '').trim()) nm = inp.value.trim();
            if (!nm) {
              var td3 = tr.children[3] || tr.children[2];
              nm = td3 ? (td3.textContent || '').replace(/수정|저장|취소/g, '').replace(/\s+/g, ' ').trim() : '';
            }
            var q = 1;
            var sel = tr.querySelector('select');
            if (sel && sel.value !== '' && !isNaN(Number(sel.value))) q = Number(sel.value);
            if (!bc || !nm) return;
            VC.items.push({ bc: bc, nm: nm, q: q });
          });
          if (VC.items.length) break;
        }
        info.innerHTML = '<div class="wp-meta">✔ <b>' + esc(VC.brName || brFull || '거래처 미확인') + '</b>' + (VC.date ? ' · 배송일 ' + esc(VC.date) : '') + ' · 명세번호 ' + esc(no) + ' · 품목 ' + VC.items.length + '개 <a href="/office/order/order/' + esc(no) + '" target="_blank" style="color:#1f4e78;text-decoration:underline;font-size:11.5px">원본 열기</a></div>';
        /* 거래처를 먼저 고른 경우엔 기사 박스가 이미 위에 있다 → 중복 표시 안 함 */
        if (!VC.brId) {
          var dvBox = document.createElement('div');
          dvBox.className = 'wp-meta'; dvBox.style.marginTop = '4px';
          dvBox.innerHTML = '<span style="color:#94a3b8">배송기사 확인 중…</span>';
          info.appendChild(dvBox);
          vocFindDriver(got['거래처'] || brFull).then(function(d) { vcSetDriverBox(dvBox, d); });
        }
        if (!VC.items.length) {
          ibox.innerHTML = '<div style="color:#b45309;font-size:12px;padding:4px 0">품목 표를 자동으로 읽지 못했어요 — 클레임 내용에 품목·수량을 직접 적어주세요.</div>';
          return;
        }
        ibox.innerHTML = '<div style="font-size:12px;color:#475569;margin:6px 0 4px"><b>문제 품목 체크</b> (수량 = 누락/파손 수량으로 수정)</div>' +
          '<div style="max-height:260px;overflow:auto;border:1px solid #e2e8f0;border-radius:8px;padding:6px 10px;max-width:640px">' +
          VC.items.map(function(it2, k2) {
            return '<label style="display:flex;gap:8px;align-items:center;padding:4px 0;font-size:12.5px;border-bottom:1px solid #f8fafc"><input type="checkbox" class="__wpVcCk" data-i="' + k2 + '"><span style="flex:1">' + esc(it2.nm) + ' <span style="color:#94a3b8;font-size:11px">' + esc(it2.bc) + ' · 주문 ' + it2.q + '개</span></span><input type="number" class="__wpVcQ wp-inp" data-i="' + k2 + '" value="' + it2.q + '" min="1" style="width:64px;padding:4px 6px"></label>';
          }).join('') + '</div>';
      }).catch(function(e) {
        info.innerHTML = '<div style="color:#b00;padding:6px 0">' + esc((e && e.message) || e) + '</div>';
      });
    }

    document.getElementById('__wpVcFind').onclick = vcFindBranches;
    document.getElementById('__wpVcKw').onkeydown = function(ev) { if (ev.key === 'Enter') { ev.preventDefault(); vcFindBranches(); } };
    document.getElementById('__wpVcGo').onclick = function() { vcLoadOrder(document.getElementById('__wpVcNo').value); };
    document.getElementById('__wpVcNo').onkeydown = function(ev) { if (ev.key === 'Enter') { ev.preventDefault(); vcLoadOrder(this.value); } };

    document.getElementById('__wpVcSend').onclick = function() {
      if (!REQ.email) { alert('요청자 정보를 아직 못 불러왔어요. 잠시 후 다시 시도하세요.'); return; }
      var typ = document.getElementById('__wpVcT').value;
      var br = (document.getElementById('__wpVcBr').value || '').trim();
      var body = (document.getElementById('__wpVcBody').value || '').trim();
      var ask = (document.getElementById('__wpVcAsk').value || '').trim();
      if (!br) { toast('거래처를 선택하세요', '#c0392b'); return; }
      if (!body) { toast('클레임 내용을 입력하세요', '#c0392b'); return; }
      var picked = [];
      [].forEach.call(document.querySelectorAll('.__wpVcCk:checked'), function(c) {
        var k2 = Number(c.getAttribute('data-i'));
        var qEl = document.querySelector('.__wpVcQ[data-i="' + k2 + '"]');
        var it2 = VC.items[k2];
        if (it2) picked.push(it2.nm + '(' + it2.bc + ') ×' + ((qEl && qEl.value) || it2.q));
      });
      var parts = ['VOC유형: ' + typ];
      if (VC.no) parts.push('주문번호: ' + VC.no);
      if (VC.date) parts.push('배송일: ' + VC.date);
      if (VC.course) parts.push('담당코스: ' + VC.course);
      if (VC.drv) parts.push('배송담당: ' + VC.drv);
      if (picked.length) parts.push('품목: ' + picked.join(', '));
      parts.push('내용: ' + body);
      if (ask) parts.push('요청: ' + ask);
      var btn = this; btn.disabled = true; btn.textContent = '접수 중…';
      submitReq({ ts: now(), dept: REQ.dept, name: REQ.name, email: REQ.email, action: '배송VOC', hot: VC.hot || '', cold: VC.cold || '', branchId: VC.brId || '', branchName: VC.brName || br, detail: parts.join(' · ') })
        .then(function() {
          btn.disabled = false; btn.textContent = 'VOC 접수';
          toast('✓ VOC 접수 완료 — 슬랙 알림 발송 · 관리자 검토 대기', '#0a7d47');
          document.getElementById('__wpVcBody').value = ''; document.getElementById('__wpVcAsk').value = '';
          [].forEach.call(document.querySelectorAll('.__wpVcCk:checked'), function(c) { c.checked = false; });
        }).catch(function(e) {
          btn.disabled = false; btn.textContent = 'VOC 접수';
          alert('접수 실패: ' + ((e && e.message) || e));
        });
    };
  }

  /* ---------- 운송장(택배 송장) 조회 ----------
     "출고됐다는데 아직 안 왔대요, 송장번호 좀" 문의가 반복된다.
     오피스에선 거래명세 → 택배 버튼 → 팝업을 건건이 눌러야 보인다.
     여기서는 기간·거래처로 한 번에 긁어 송장번호까지 붙여 보여준다. 택배사는 롯데 고정. */
  var TRK_DR = { from: '', to: '' };
  var TRK_CACHE = [];

  function trkOrders(kw, from, to) {
    var u = '/office/order/order?searchYN=Y&size=200&page=1&deliveryDateBegin=' + from +
      '&deliveryDateEnd=' + to + '&searchKeyword=' + encodeURIComponent(kw);
    return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var out = [];
      [].forEach.call(doc.querySelectorAll('table.orderSearchTable tbody tr'), function(tr) {
        var td = tr.querySelectorAll('td');
        if (td.length < 15) { return; }
        var btn = td[10] ? td[10].querySelector('button,a') : null;
        var oc = btn ? (btn.getAttribute('onclick') || '') : '';
        var m = /openDeliBoxNumPopup\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/.exec(oc);
        if (!m) { return; }                                  /* 택배 건만 — 방문배송엔 송장이 없다 */
        var codes = td[7].textContent.replace(/\s+/g, ' ').trim().split(' ');
        out.push({
          no: td[1].textContent.trim(),
          company: td[2].textContent.replace(/\s+/g, ' ').trim(),
          branch: td[3].textContent.replace(/\s+/g, ' ').trim(),
          hot: codes[0] || '', cold: codes[1] || '',
          date: m[1], code: m[2],
          deliDate: td[12].textContent.trim(),
          status: td[14].textContent.trim()
        });
      });
      return out;
    });
  }

  function trkBoxNum(date, code) {
    return fetch('/office/order/deliBoxNum/popup/' + encodeURIComponent(date) + '/' + encodeURIComponent(code))
      .then(function(r) { return r.text(); })
      .then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var out = [];
        [].forEach.call(doc.querySelectorAll('tbody tr'), function(tr) {
          var td = tr.querySelectorAll('td');
          if (td.length < 4) { return; }
          var inv = td[3].textContent.replace(/[^0-9]/g, '');
          if (!inv) { return; }
          out.push({ info: td[2].textContent.replace(/\s+/g, ' ').trim(), inv: inv });
        });
        return out;
      }).catch(function() { return []; });
  }

  function trkUrl(inv) {
    return 'https://www.lotteglogis.com/home/reservation/tracking/linkView?InvNo=' + encodeURIComponent(inv);
  }
  /* 롯데택배 조회 페이지를 패널 안 모달에 iframe으로 띄운다.
     X-Frame-Options·CSP가 없어 임베드가 된다(실측). 상단 메뉴·히어로(~540px)는 잘라내고
     '택배조회' 제목부터 보이게 한다. 레이아웃이 바뀌면 [새 창]으로 빠질 수 있게 둔다. */
  function openTrkModal(inv) {
    var old = document.getElementById('__wpTkModal');
    if (old) { old.remove(); }
    /* 롯데 페이지 실측: 본문은 1100px 고정폭으로 가운데 정렬, 제목은 y≈557부터.
       1600px 뷰포트로 띄우면 본문이 x 250~1350 에 오고, 우측 플로팅 버튼(1:1상담 등)은 1410 밖으로 밀려나
       본문과 겹치지 않는다. 그 영역만 잘라 모달 크기에 맞게 통째로 축소한다 → 스크롤 없이 한 화면. */
    var FW = 1600, CX = 250, CY = 530, CW = 1100, CH = 920, HEAD = 48;
    var m = document.createElement('div');
    m.id = '__wpTkModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(4,12,20,.55);display:flex;align-items:center;justify-content:center;padding:14px';
    m.innerHTML =
      '<div id="__wpTkMCard" style="background:#fff;border-radius:12px;box-shadow:0 30px 80px rgba(2,8,20,.5);display:flex;flex-direction:column;overflow:hidden;border:1px solid #0B1220">' +
        '<div style="display:flex;align-items:center;gap:10px;padding:0 14px;height:' + HEAD + 'px;background:#0B1220;color:#F1F5F9;flex:none">' +
          '<b style="font-size:14px">롯데택배 배송조회</b>' +
          '<span style="font-family:ui-monospace,Menlo,monospace;font-weight:800;font-size:15px;color:#38BDF8">' + esc(inv) + '</span>' +
          '<button class="wp-hbtn" id="__wpTkMCp" style="height:28px;font-size:12.5px;margin-left:4px">복사</button>' +
          '<a href="' + trkUrl(inv) + '" target="_blank" rel="noopener" class="wp-hbtn" style="height:28px;font-size:12.5px;text-decoration:none">새 창 ↗</a>' +
          '<span style="flex:1"></span>' +
          '<button class="wp-hbtn wp-ico" id="__wpTkMX" title="닫기" style="height:28px;width:28px">✕</button>' +
        '</div>' +
        '<div id="__wpTkMBody" style="position:relative;overflow:hidden;background:#fff">' +
          '<div id="__wpTkMLd" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px">불러오는 중…</div>' +
          '<iframe src="' + trkUrl(inv) + '" style="position:absolute;left:0;top:0;width:' + FW + 'px;height:' + (CY + CH + 300) + 'px;border:0;background:#fff;transform-origin:0 0" referrerpolicy="no-referrer"></iframe>' +
        '</div>' +
      '</div>';
    (document.getElementById('__wp') || document.body).appendChild(m);
    var card = document.getElementById('__wpTkMCard'), body = document.getElementById('__wpTkMBody'), fr = m.querySelector('iframe');
    function fit() {
      var availW = Math.min(window.innerWidth - 28, 1100), availH = window.innerHeight - 28 - HEAD;
      var k = Math.min(availW / CW, availH / CH, 1);
      var w = Math.round(CW * k), h = Math.round(CH * k);
      card.style.width = (w + 2) + 'px';
      body.style.width = w + 'px';
      body.style.height = h + 'px';
      fr.style.transform = 'scale(' + k + ') translate(-' + CX + 'px,-' + CY + 'px)';
    }
    fit();
    window.addEventListener('resize', fit);
    fr.onload = function() { var ld = document.getElementById('__wpTkMLd'); if (ld) { ld.remove(); } };
    function close() { window.removeEventListener('resize', fit); m.remove(); }
    document.getElementById('__wpTkMX').onclick = close;
    document.getElementById('__wpTkMCp').onclick = function() { trkCopy(inv); };
    m.addEventListener('mousedown', function(e) { if (e.target === m) { close(); } });
    document.addEventListener('keydown', function esc_(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc_, true); } }, true);
  }

  function trkCopy(v) {
    try {
      var ta = document.createElement('textarea');
      ta.value = v;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      (document.getElementById('__wp') || document.body).appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast('✓ 복사됨 · ' + v, '#0a7d47');
    } catch (e) { toast('복사 실패 — 직접 선택해 주세요', '#c0392b'); }
  }

  /* ================= 재고조사 (스타트·밸런스 거래처 현장 재고조사 월력) =================
     대상 = 위펀오피스 서비스 중 관리종류 스타트·밸런스 + 활동 + 스낵24 (수기 기업리스트 없이 자동)
     배송일 = 오피스 배송일정(branchId 필터)에서 해당 월 날짜
     저장 = 큐 워커 게시판(type=inv)을 KV처럼 사용: 'cfg'(거래처별 규칙/제외/메모), 'plan:YYYY-MM'(월별 조사일)
     배치 = 규칙 > 전월 조사일(같은 주차·요일) > 2주차 첫 배송일. 같은 기업은 공통 배송일이 있으면 같은 날. */
  var INV = { targets: null, tAt: 0, dates: {}, cfg: null, plan: null, prev: null, posts: null, ym: '', sub: 'cal', dirty: false, filter: '', fsel: '전체', canEdit: false };
  var INV_MGRS = ['심윤보'];   /* 재고조사 담당 관리자 (사업추진본부) */
  var INV_EXCL_RE = /발주용|정산용|_정산|파쇄기|프리오더|위펀\(|위펀풀필먼트|테스트|TEST/i;
  function invEnc(s) { return encodeURIComponent(s); }
  function invYmAdd(ym, n) { var p = ym.split('-'); var d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function invMonthDays(ym) { var p = ym.split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
  function invDow(ymd) { var p = ymd.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }
  /* 달력 주차(월~금 행 기준). 1일이 들어 있는 행이 1주차 — 시트 월력과 같은 셈법 */
  /* 1일이 토·일이면 그 줄엔 평일이 없으니 다음 줄(첫 월~금)을 1주차로 센다 */
  function invWeekRow(ymd) { var p = ymd.split('-'); var first = new Date(+p[0], +p[1] - 1, 1); var off = (first.getDay() + 6) % 7; var w = Math.floor((+p[2] - 1 + off) / 7) + 1; return off >= 5 ? Math.max(1, w - 1) : w; }
  function invDowKo(ymd) { return ['일', '월', '화', '수', '목', '금', '토'][invDow(ymd)]; }
  function invShort(ymd) { return ymd ? (+ymd.slice(5, 7)) + '/' + (+ymd.slice(8)) + '(' + invDowKo(ymd) + ')' : ''; }

  /* ---- KV (게시판 type=inv). 본문이 길면 key, key#2, key#3 … 로 나눠 저장 ---- */
  function invKvLoad(force) { if (INV.posts && !force) return Promise.resolve(INV.posts); return boardList('inv').then(function(ps) { INV.posts = ps || []; return INV.posts; }); }
  function invKvGet(key) {
    return invKvLoad().then(function(ps) {
      var parts = ps.filter(function(x) { return x.title === key || String(x.title).indexOf(key + '#') === 0; });
      if (!parts.length) return null;
      var out = {};
      parts.forEach(function(p) { try { var o = JSON.parse(p.body || '{}'); Object.keys(o).forEach(function(k) { out[k] = o[k]; }); } catch (e) {} });
      return out;
    });
  }
  function invKvSet(key, obj) {
    var LIM = 40000, chunks = [], cur = {}, curLen = 2;
    Object.keys(obj).forEach(function(k) {
      var s = JSON.stringify(obj[k]); var add = k.length + s.length + 4;
      if (curLen + add > LIM && Object.keys(cur).length) { chunks.push(cur); cur = {}; curLen = 2; }
      cur[k] = obj[k]; curLen += add;
    });
    chunks.push(cur);
    return invKvLoad(true).then(function(ps) {
      var old = ps.filter(function(x) { return x.title === key || String(x.title).indexOf(key + '#') === 0; });
      /* 같은 제목이 여러 개면(과거 버그로 생긴 중복) 하나만 남기고 나머지는 지운다 */
      var byTitle = {}, extra = []; old.forEach(function(p) { if (byTitle[p.title]) extra.push(byTitle[p.title]); byTitle[p.title] = p; });
      var pr = Promise.resolve();
      chunks.forEach(function(c, i) {
        var t = i ? key + '#' + (i + 1) : key; var body = JSON.stringify(c);
        var target = byTitle[t]; delete byTitle[t];   /* then 안에서 참조하면 이미 지워져 있어 매번 새 글이 생겼다 */
        pr = pr.then(function() { return target ? boardEdit(target.id, t, body) : boardAdd('inv', t, body); });
      });
      Object.keys(byTitle).forEach(function(t) { extra.push(byTitle[t]); });
      extra.forEach(function(p) { pr = pr.then(function() { return boardDelete(p.id).catch(function() {}); }); });
      return pr.then(function() { INV.posts = null; });
    });
  }

  /* ---- 오피스: 대상 목록 ---- */
  function invFetchTargets(force) {
    if (INV.targets && !force && Date.now() - INV.tAt < 3600000) return Promise.resolve(INV.targets);
    function grab(m, page, acc) {
      acc = acc || [];
      return fetch('/office/sales/service?searchYN=Y&size=500&page=' + page + '&serviceType=' + invEnc('스낵24') + '&serviceManagement=' + invEnc(m) + '&serviceStatus=' + invEnc('활동')).then(function(r) { return r.text(); }).then(function(h) {
        var d = new DOMParser().parseFromString(h, 'text/html');
        var trs = [].slice.call(d.querySelectorAll('table tbody tr')).filter(function(t) { return /service\/update\/\d+/.test(t.innerHTML); });
        trs.forEach(function(t) {
          var td = t.querySelectorAll('td');
          var bid = (t.innerHTML.match(/\/sales\/branch\/(\d+)/) || [])[1];
          var sid = (t.innerHTML.match(/service\/update\/(\d+)/) || [])[1];
          if (!bid) return;
          var sp = td[2] && td[2].querySelector('span');
          var nm = sp ? sp.textContent.trim() : (cellLines(td[2])[0] || '');
          var comp = cellLines(td[1])[0] || '';
          var c4 = cellLines(td[4]);
          var cyc = (c4.join(' ').match(/(매일|매주\d회|격주|매월\d회_[^\s(]+|계획일정없음|수기일정생성)/) || [])[1] || '';
          acc.push({ bid: bid, sid: sid, name: nm, comp: comp, mgmt: m, cycle: cyc, begin: c4[0] || '' });
        });
        return trs.length >= 500 ? grab(m, page + 1, acc) : acc;
      });
    }
    /* 영남 물류권역 거래처 — 서비스 목록 logisType=영남 필터로 branchId 만 모은다 */
    function grabYn(m) {
      return fetch('/office/sales/service?searchYN=Y&size=500&page=1&serviceType=' + invEnc('스낵24') + '&serviceManagement=' + invEnc(m) + '&serviceStatus=' + invEnc('활동') + '&logisType=' + invEnc('영남')).then(function(r) { return r.text(); }).then(function(h) {
        var ids = {}, re = /\/sales\/branch\/(\d+)/g, mm; while ((mm = re.exec(h))) ids[mm[1]] = 1; return ids;
      }).catch(function() { return {}; });
    }
    return grab('스타트', 1).then(function(a) { return grab('밸런스', 1).then(function(b) { return Promise.all([grabYn('스타트'), grabYn('밸런스')]).then(function(yy) {
      var yn = {}; yy.forEach(function(o) { Object.keys(o).forEach(function(k) { yn[k] = 1; }); });
      a.concat(b).forEach(function(x) { x.yn = !!yn[x.bid]; });
      var all = a.concat(b), seen = {};
      all = all.filter(function(x) { if (seen[x.bid]) return false; seen[x.bid] = 1; return true; });
      all.sort(function(x, y) { return (x.comp + x.name).localeCompare(y.comp + y.name, 'ko'); });
      INV.targets = all; INV.tAt = Date.now();
      return all;
    }); }); });
  }
  /* ---- 오피스: 거래처의 해당 월 배송일 ---- */
  function invFetchDates(bid, ym) {
    var key = ym + ':' + bid;
    if (INV.dates[key]) return Promise.resolve(INV.dates[key]);
    var last = ('0' + invMonthDays(ym)).slice(-2);
    return fetch('/office/order/schedule?searchYN=Y&size=100&page=1&branchId=' + bid + '&serviceType=' + invEnc('스낵24') + '&deliveryDateBegin=' + ym + '-01&deliveryDateEnd=' + ym + '-' + last).then(function(r) { return r.text(); }).then(function(h) {
      var re = /<tr[\s\S]*?<\/tr>/g, m, ds = [];
      while ((m = re.exec(h))) {
        var s = m[0]; if (!/\/schedule\/service\/\d+/.test(s)) continue;
        var dt = (s.match(/(\d{4}-\d{2}-\d{2})/) || [])[1];
        if (dt && dt.slice(0, 7) === ym && ds.indexOf(dt) < 0) ds.push(dt);
      }
      ds.sort(); INV.dates[key] = ds; return ds;
    });
  }
  /* 배송일 목록에서 휴무일(주말·공휴일)은 다음 영업일(대체 배송일)로 바꿔 쓴다 — 빨간 날엔 조사일을 잡지 않는다 */
  function invDs(bid, ym) {
    ym = ym || INV.ym;
    var raw = INV.dates[ym + ':' + bid] || [], out = [];
    raw.forEach(function(d) { var x = HOLIDAYS[d] || offDayLabel(d) ? pushOffDay(d) : d; if (x.slice(0, 7) === ym && out.indexOf(x) < 0) out.push(x); });
    return out.sort();
  }
  function invDatesCacheLoad(ym) { try { var j = JSON.parse(localStorage.getItem('__wpInvD:' + ym) || 'null'); if (j && Date.now() - j.at < 6 * 3600000) { Object.keys(j.map).forEach(function(b) { INV.dates[ym + ':' + b] = j.map[b]; }); return true; } } catch (e) {} return false; }
  function invDatesCacheSave(ym) { try { var map = {}; Object.keys(INV.dates).forEach(function(k) { if (k.indexOf(ym + ':') === 0) map[k.slice(ym.length + 1)] = INV.dates[k]; }); localStorage.setItem('__wpInvD:' + ym, JSON.stringify({ at: Date.now(), map: map })); } catch (e) {} }

  /* ---- 규칙 ---- 거래처별 자유 텍스트에서 읽는다. 예) "3주차" "마지막 주" "25일 전" "첫 배송" "마지막 배송" "10~15일" "묶음:게스" */
  function invRule(txt) {
    var t = String(txt || ''), r = {}, m;
    if ((m = /([1-5])\s*(?:째|번째)?\s*주/.exec(t))) r.week = +m[1];
    if (/마지막\s*주|말\s*주/.test(t)) r.week = 'last';
    if ((m = /([월화수목금])\s*요일/.exec(t))) r.dow = '일월화수목금토'.indexOf(m[1]);
    if (/첫\s*배송|월초|매월\s*초|첫\s*번째\s*배송/.test(t)) r.pos = 'first';
    if (/마지막\s*배송|월말|말일/.test(t)) r.pos = 'last';
    if (/마지막\s*전주/.test(t)) r.pos = 'last2';
    if (/마지막\s*[월화수목금]\s*요일/.test(t)) { r.pos = 'last'; delete r.week; }
    if ((m = /(\d{1,2})\s*일\s*(전|이전|까지)/.exec(t))) { r.before = +m[1]; r.incl = m[2] === '까지'; }
    if ((m = /(\d{1,2})\s*일\s*(이후|부터)/.exec(t))) r.after = +m[1];
    if ((m = /(\d{1,2})\s*~\s*(\d{1,2})\s*일/.exec(t))) { r.from = +m[1]; r.to = +m[2]; }
    /* "21일 재고조사 고정" "매월 21일 고정" — 날짜 자체가 고정(배송일이 아니어도 그날) */
    if (!r.before && !r.after && !r.from && (m = /(\d{1,2})\s*일\s*(재고조사\s*)?고정/.exec(t))) r.on = +m[1];
    /* "21일 근처" "21일쯤" — 그 날짜에 가장 가까운 배송일(배송일이 없으면 그 날짜 자체) */
    if (!r.on && !r.before && !r.after && !r.from && (m = /(\d{1,2})\s*일\s*(근처|근방|쯤|전후|가까운)/.exec(t))) r.near = +m[1];
    /* "마지막 영업일 D-3" "말일 기준 3번째 영업일" "끝에서 3번째 영업일" — 말일부터 거꾸로 센 영업일(마지막 영업일 = 1번째).
       날짜 고정(배송일이 아니어도 그날). 윤보 요청 2026-10: 와이지플러스_밸런스 = D-3 → 10/28·11/26·12/29 */
    if ((m = /영업일\s*D\s*-\s*(\d)/i.exec(t)) || (m = /(?:말일|끝)\s*(?:기준|에서|부터)?\s*(\d)\s*번째\s*영업일/.exec(t))) { r.bizEnd = +m[1]; delete r.pos; delete r.week; }
    if ((m = /묶음\s*[:：]\s*([^\s,·]+)/.exec(t))) r.grp = m[1];
    if (/영남\s*예외/.test(t)) r.noYn = true;
    return r;
  }
  function invHasRule(r) { return !!(r.week || r.wmin || r.pos || r.before || r.after || r.from || r.on || r.near || r.bizEnd || r.dow != null); }
  /* 그달 말일부터 거꾸로 n번째 영업일 (주말·공휴일 건너뜀) */
  function invBizEnd(ym, n) {
    var p = ym.split('-'), d = new Date(+p[0], +p[1], 0), c = 0, g = 0;
    while (g++ < 40) { if (!isOffDay(d)) { c++; if (c >= n) break; } d.setDate(d.getDate() - 1); }
    return ymdOf(d);
  }
  /* 조사일 고르기: ds = 이달 배송일(정렬), rule = 규칙, ref = 전월 조사일 */
  function invPick(ds, rule, ref, ctx) {
    ctx = ctx || {};
    var r = rule || {}, c, all = ds;
    function dom(x) { return +x.slice(8); }
    /* 말일 기준 n번째 영업일 — 날짜 고정(배송일이 아니어도 그날) */
    if (r.bizEnd) {
      var bd = invBizEnd((ds[0] || '').slice(0, 7) || INV.ym, r.bizEnd);
      return { d: bd, info: '말일부터 ' + r.bizEnd + '번째 영업일 고정' + (ds.indexOf(bd) < 0 ? ' · 배송일 아님' : '') };
    }
    /* 날짜 고정 규칙은 배송일이 없어도(수기일정 거래처) 그 날짜로 잡는다 */
    if (r.on || (r.near && !ds.length)) {
      var onN = r.on || r.near, ymOn = (ds[0] || '').slice(0, 7) || INV.ym, od = ymOn + '-' + ('0' + onN).slice(-2), od2 = pushOffDay(od);
      return { d: od2, info: onN + (r.on ? '일 고정' : '일 근처') + (od2 !== od ? ' (휴무 → ' + invShort(od2) + ')' : '') + (ds.indexOf(od2) < 0 ? ' · 배송일 아님' : '') };
    }
    if (!ds.length) return { d: '', why: '이달 배송 없음' };
    if (r.near) { var nd0 = invNearest(ds, r.near); return { d: nd0, info: r.near + '일 근처 → ' + invShort(nd0) }; }
    /* 요일 지정이 있으면 그 요일 배송일 안에서만 고른다 */
    if (r.dow != null) { c = ds.filter(function(x) { return invDow(x) === r.dow; }); if (c.length) ds = c; else return { d: all[all.length - 1], why: '그 요일 배송일 없음' }; }
    if (r.wmin) { c = ds.filter(function(x) { return invWeekRow(x) >= r.wmin; }); if (c.length) ds = c; }
    if (r.week === 'last') return { d: ds.filter(function(x) { return invWeekRow(x) === invWeekRow(ds[ds.length - 1]); })[0] };
    if (typeof r.week === 'number') { c = ds.filter(function(x) { return invWeekRow(x) === r.week; }); if (c.length) return { d: c[0] }; return { d: invNearest(ds, r.week * 7 - 3), why: r.week + '주차에 배송일 없음' }; }
    if (r.pos === 'first') return { d: ds[0] };
    if (r.pos === 'last') return { d: ds[ds.length - 1] };
    if (r.pos === 'last2') return { d: ds.length > 1 ? ds[ds.length - 2] : ds[0] };
    if (r.before) { c = ds.filter(function(x) { return dom(x) < r.before || (r.incl && dom(x) === r.before); }); if (c.length) return { d: c[c.length - 1] }; return { d: ds[0], why: r.before + '일 전 배송일 없음' }; }
    if (r.after) { c = ds.filter(function(x) { return dom(x) >= r.after; }); if (c.length) return { d: c[0] }; return { d: ds[ds.length - 1], why: r.after + '일 이후 배송일 없음' }; }
    if (r.from) { c = ds.filter(function(x) { return dom(x) >= r.from && dom(x) <= r.to; }); if (c.length) return { d: c[0] }; return { d: invNearest(ds, r.from), why: r.from + '~' + r.to + '일 배송일 없음' }; }
    if (!r.wmin && r.dow == null) ds = all;
    var load = ctx.load || {};
    function light(arr) { var b = arr[0]; arr.forEach(function(x) { if ((load[x] || 0) < (load[b] || 0)) b = x; }); return b; }
    /* 영남 스팟: 3~5주차에 몰아서 (전월 요일이 그 안에 있으면 그대로) */
    if (ctx.yn) {
      c = ds.filter(function(x) { return invWeekRow(x) >= 3; });
      if (!c.length) return { d: ds[ds.length - 1], why: '영남인데 3주차 이후 배송일 없음' };
      if (ref) {
        var yw = invWeekRow(ref), yd = invDow(ref), y1 = c.filter(function(x) { return invWeekRow(x) === yw && invDow(x) === yd; });
        if (y1.length) return { d: y1[0], info: '영남 3~5주차 · 전월 동일' };
        var y2 = c.filter(function(x) { return invDow(x) === yd; });
        if (y2.length) return { d: light(y2), info: '영남 3~5주차 · 전월 요일' };
      }
      return { d: light(c), info: '영남 3~5주차' };
    }
    if (ref) {
      var rw = invWeekRow(ref), rd = invDow(ref);
      c = ds.filter(function(x) { return invWeekRow(x) === rw && invDow(x) === rd; }); if (c.length) return { d: c[0] };
      c = ds.filter(function(x) { return invWeekRow(x) === rw; }); if (c.length) return { d: c[0] };
      return { d: invNearest(ds, dom(ref)) };
    }
    /* 전월 기록 없음(신규): 이달 배송일 중 가장 덜 붐비는 날 — 특정 날에 몰리지 않게 */
    return { d: light(ds), info: '신규 · 전월 기록 없음 → 덜 붐비는 배송일' };
  }
  function invNearest(ds, dom0) { var best = ds[0], bd = 99; ds.forEach(function(x) { var g = Math.abs(+x.slice(8) - dom0); if (g < bd) { bd = g; best = x; } }); return best; }


  /* ===== 마스터 DB: 거래처별 구분값(드롭다운) =====
     cfg[bid].k = { fq: 매월|연1회|제외, rg: 수도권|영남, wk: 1~5|last|35, dow: 1~5, pos: first|last|last2,
                    dc: before|until|after|on, dn: 숫자, grp: 묶음명, att: 참관, call: 사전연락, pic: 사진 }
     값이 있으면 자유 텍스트 규칙보다 우선한다. */
  var INV_K_OPTS = {
    fq: [['', '매월'], ['yr', '연1회(1월)'], ['ex', '제외']],
    rg: [['', '자동'], ['수도권', '수도권'], ['영남', '영남'], ['영남x', '영남(주차예외)']],
    wk: [['', '자동'], ['1', '1주차'], ['2', '2주차'], ['3', '3주차'], ['4', '4주차'], ['last', '마지막주'], ['35', '3~5주차']],
    dow: [['', '자동'], ['1', '월'], ['2', '화'], ['3', '수'], ['4', '목'], ['5', '금']],
    pos: [['', '자동'], ['first', '첫 배송'], ['last', '마지막 배송'], ['last2', '마지막 전 배송']],
    dc: [['', '없음'], ['before', '일 전'], ['until', '일까지'], ['after', '일 이후'], ['on', '일 고정'], ['near', '일 근처(가까운 배송일)'], ['bizEnd', '번째 영업일(말일부터 · 고정)']]
  };
  function invKOf(bid) {
    var cf = (INV.cfg && INV.cfg[bid]) || {};
    if (cf.k) return cf.k;
    /* 아직 마스터로 안 만진 거래처는 기존 텍스트 규칙을 풀어서 보여준다 */
    var r = invRule(cf.rule), k = {};
    if (r.week === 'last') k.wk = 'last'; else if (r.week) k.wk = String(r.week);
    if (r.dow != null) k.dow = String(r.dow);
    if (r.pos) k.pos = r.pos;
    if (r.bizEnd) { k.dc = 'bizEnd'; k.dn = r.bizEnd; } else if (r.on) { k.dc = 'on'; k.dn = r.on; } else if (r.near) { k.dc = 'near'; k.dn = r.near; } else if (r.before) { k.dc = r.incl ? 'until' : 'before'; k.dn = r.before; } else if (r.after) { k.dc = 'after'; k.dn = r.after; }
    if (r.grp) k.grp = r.grp;
    if (r.noYn) k.rg = '영남x';
    if (cf.yr) k.fq = 'yr'; else if (cf.ex === 1) k.fq = 'ex';
    if (/참관/.test(String(cf.rule || '') + String(cf.m || ''))) k.att = 1;
    if (/연락|사전\s*안내/.test(String(cf.rule || '') + String(cf.m || ''))) k.call = 1;
    if (/사진/.test(String(cf.rule || '') + String(cf.m || ''))) k.pic = 1;
    return k;
  }
  function invKText(k) {
    var a = [];
    if (k.wk) a.push(k.wk === 'last' ? '마지막주' : k.wk === '35' ? '3~5주차' : k.wk + '주차');
    if (k.dow) a.push('월화수목금'.charAt(+k.dow - 1) + '요일');
    if (k.pos) a.push({ first: '첫 배송', last: '마지막 배송', last2: '마지막 전 배송' }[k.pos]);
    if (k.dc && k.dn) a.push(k.dc === 'bizEnd' ? '말일부터 ' + k.dn + '번째 영업일' : k.dn + { before: '일 전', until: '일까지', after: '일 이후', on: '일 고정', near: '일 근처' }[k.dc]);
    if (k.rg) a.push(k.rg === '영남x' ? '영남(주차예외)' : k.rg);
    if (k.grp) a.push('묶음:' + k.grp);
    return a.join(' · ');
  }
  /* 배치에 쓰는 최종 규칙 */
  function invRuleOf(bid) {
    var cf = (INV.cfg && INV.cfg[bid]) || {};
    if (!cf.k) return invRule(cf.rule);
    var k = cf.k, r = {};
    if (k.wk === 'last') r.week = 'last'; else if (k.wk === '35') r.wmin = 3; else if (k.wk) r.week = +k.wk;
    if (k.dow) r.dow = +k.dow;
    if (k.pos) r.pos = k.pos;
    var n = +k.dn || 0;
    if (n && k.dc === 'bizEnd') r.bizEnd = n; else if (n && k.dc === 'on') r.on = n; else if (n && k.dc === 'near') r.near = n; else if (n && k.dc === 'before') r.before = n; else if (n && k.dc === 'until') { r.before = n; r.incl = true; } else if (n && k.dc === 'after') r.after = n;
    if (k.grp) r.grp = k.grp;
    if (k.rg) r.rg = k.rg;
    return r;
  }
  /* 영남 3~5주차 규칙 적용 여부 ('영남x' = 영남이지만 주차 예외) */
  function invYnOf(t) { var k = ((INV.cfg && INV.cfg[t.bid]) || {}).k; if (k && k.rg) return k.rg === '영남'; return !!t.yn; }
  function invCfgOf(bid) { if (!INV.cfg) INV.cfg = {}; return INV.cfg[bid] || (INV.cfg[bid] = {}); }
  /* 연1회(1월만) 거래처: 1월이 아니면 제외 */
  function invIsYearly(t) { var c = INV.cfg && INV.cfg[t.bid]; return !!(c && c.yr); }
  function invIsExcl(t) { var c = INV.cfg && INV.cfg[t.bid]; if (c && c.k && c.k.fq === 'yr') return String(INV.ym || '').slice(5) !== '01'; if (c && c.k && c.k.fq === 'ex') return true; if (c && c.yr && String(INV.ym || '').slice(5) !== '01') return true; if (c && c.ex === 1) return true; if (c && c.ex === 0) return false; return INV_EXCL_RE.test(t.name) || /계획일정없음|수기일정생성/.test(t.cycle); }
  function invIsNew(t) { var c = INV.cfg && INV.cfg[t.bid]; return !(c && c.seen); }

  /* 자동 배치 — 수동(a:'m')·완료 건은 건드리지 않는다 */
  function invAutoPlace(onlyEmpty) {
    var ym = INV.ym, plan = INV.plan || (INV.plan = {}), n = 0;
    var live = INV.targets.filter(function(t) { return !invIsExcl(t); });
    /* 날짜별 현재 건수 — 새로 배치할 땐 덜 붐비는 날로 */
    var load = {};
    live.forEach(function(t) { var it = plan[t.bid]; if (!it || !it.d) return; var keep = it.a === 'm' || it.a === 'sheet' || it.s === 'done' || (onlyEmpty && it.d); if (keep) load[it.d] = (load[it.d] || 0) + 1; });
    live.forEach(function(t) {
      var it = plan[t.bid]; if (it && (it.a === 'm' || it.a === 'sheet' || it.s === 'done')) return;
      if (onlyEmpty && it && it.d) return;
      var ds = invDs(t.bid, ym);
      var cf = INV.cfg[t.bid] || {};
      var ref = INV.prev && INV.prev[t.bid] && INV.prev[t.bid].d;
      var rl = invRuleOf(t.bid);
      var pk = invPick(ds, rl, ref, { yn: invYnOf(t) && !rl.noYn && !/^매월1회/.test(t.cycle || ''), load: load });
      if (pk.d) load[pk.d] = (load[pk.d] || 0) + 1;
      plan[t.bid] = { d: pk.d, s: (it && it.s) || '', m: (it && it.m) || '', w: pk.why || '', i: pk.info || '', a: 'auto' };
      n++;
    });
    /* 같은 기업 묶음: 구성원 전부가 공통으로 배송받는 날이 있으면 그날로 통일(수동·완료 제외) */
    var groups = {};
    live.forEach(function(t) { var r = invRuleOf(t.bid); var g = r.grp || t.comp; if (!g) return; (groups[g] = groups[g] || []).push(t); });
    Object.keys(groups).forEach(function(g) {
      var ms = groups[g]; if (ms.length < 2) return;
      var picks = ms.map(function(t) { return plan[t.bid] && plan[t.bid].d; }).filter(Boolean);
      var uniq = picks.filter(function(x, i) { return picks.indexOf(x) === i; });
      if (uniq.length <= 1) return;
      var common = null;
      ms.forEach(function(t) { var ds = invDs(t.bid, ym); common = common === null ? ds.slice() : common.filter(function(x) { return ds.indexOf(x) > -1; }); });
      /* 규칙(특이사항)이 있는 거래처는 기준점 — 절대 옮기지 않고, 나머지가 그 날짜를 따라간다 */
      var anchors = ms.filter(function(t) { var it = plan[t.bid]; return it && it.d && (invHasRule(invRuleOf(t.bid)) || it.a === 'm' || it.a === 'sheet' || it.s === 'done'); });
      var aDates = anchors.map(function(t) { return plan[t.bid].d; }).filter(function(x, i, arr) { return arr.indexOf(x) === i; });
      if (aDates.length > 1) { ms.forEach(function(t) { var it = plan[t.bid]; if (it && anchors.indexOf(t) < 0) it.i = (it.i ? it.i + ' · ' : '') + '같은 기업 지정일이 서로 다름'; }); return; }
      function movable(t) { var it = plan[t.bid]; return it && anchors.indexOf(t) < 0 && it.a !== 'm' && it.a !== 'sheet' && it.s !== 'done'; }
      if (aDates.length === 1) {
        var tg = aDates[0];
        ms.forEach(function(t) { if (!movable(t)) return; var it = plan[t.bid]; if (invDs(t.bid, ym).indexOf(tg) > -1) { if (it.d !== tg) { it.d = tg; it.i = (it.i ? it.i + ' · ' : '') + '같은 기업 지정일(' + invShort(tg) + ')로 맞춤'; } } else { it.i = (it.i ? it.i + ' · ' : '') + '같은 기업 지정일(' + invShort(tg) + ')에 배송 없음'; } });
      } else if (common && common.length) {
        var cnt = {}; picks.forEach(function(d) { cnt[d] = (cnt[d] || 0) + 1; });
        var tgt = common.filter(function(d) { return cnt[d]; }).sort(function(a, b) { return cnt[b] - cnt[a]; })[0] || common[0];
        ms.forEach(function(t) { if (!movable(t)) return; var it = plan[t.bid]; if (it.d !== tgt) { it.d = tgt; it.i = (it.i ? it.i + ' · ' : '') + '기업 묶음(' + g + ')으로 날짜 통일'; } });
      } else {
        ms.forEach(function(t) { if (!movable(t)) return; var it = plan[t.bid]; it.i = (it.i ? it.i + ' · ' : '') + '같은 기업 공통 배송일 없음'; });
      }
    });
    INV.dirty = true;
    return n;
  }

  function invLoadMonth(ym, forceOffice) {
    var box = document.getElementById('__wpInvBody');
    function msg(s) { if (box) box.innerHTML = '<div style="color:#94a3b8;padding:14px">' + s + '</div>'; }
    msg('대상 거래처 불러오는 중… (오피스 서비스 목록)');
    INV.ym = ym;
    if (forceOffice) { Object.keys(INV.dates).forEach(function(k) { if (k.indexOf(ym + ':') === 0) delete INV.dates[k]; }); try { localStorage.removeItem('__wpInvD:' + ym); } catch (e) {} }
    return invFetchTargets(forceOffice).then(function(ts) {
      msg('저장된 설정·일정 불러오는 중…');
      return invKvLoad(true).then(function() { return invKvGet('cfg'); }).then(function(cfg) { INV.cfg = cfg || {}; return invKvGet('plan:' + ym); }).then(function(plan) {
        INV.plan = plan || {}; INV.saved = !!plan; return invKvGet('plan:' + invYmAdd(ym, -1));
      }).then(function(prev) {
        INV.prev = prev || null;
        var live = ts.filter(function(t) { return !invIsExcl(t); });
        invDatesCacheLoad(ym);
        var need = live.filter(function(t) { return !INV.dates[ym + ':' + t.bid]; });
        return mapLimit(need, 6, function(t) { return invFetchDates(t.bid, ym).catch(function() { return []; }); }, function(d, n) { msg('배송일 불러오는 중… ' + d + '/' + n + ' (처음 한 번만 오래 걸립니다)'); }).then(function() { invDatesCacheSave(ym); });
      });
    }).then(function() {
      var hasPlan = Object.keys(INV.plan).filter(function(k) { return k !== '_meta'; }).length > 0;
      if (!hasPlan) { invAutoPlace(false); INV.dirty = true; }
      else {
        /* 빨간 날에 잡힌 건: 자동 배치분은 비워서 다시 배치, 직접 지정한 건은 검토 표시 */
        Object.keys(INV.plan).forEach(function(bid) { var it = INV.plan[bid]; if (!it || !it.d || bid === '_meta' || it.s === 'done') return; if (HOLIDAYS[it.d] || offDayLabel(it.d)) { if (it.a === 'm') { it.w = '휴무일(' + invShort(it.d) + ')에 잡혀 있음'; } else { it.d = ''; it.a = 'auto'; INV.dirty = true; } } });
        /* 저장된 계획에 없는 새 대상만 채운다 */ invAutoPlace(true);
      }
      invRender();
      INV.reqN = 0; invCountReqs();
    });
  }

  function invSave() {
    if (!INV.canEdit) { toast('수정 권한이 없습니다', '#c0392b'); return Promise.resolve(); }
    var btn = document.getElementById('__wpInvSave'); if (btn) { btn.disabled = true; btn.textContent = '저장 중…'; }
    /* 처음 보는 대상(seen) 표시는 [신규·검토]의 '확인 완료' 버튼으로만 지운다 — 저장할 때마다 지우면 검토 전에 사라진다 */
    var plan = {}; Object.keys(INV.plan).forEach(function(k) { if (k === '_meta') return; var it = INV.plan[k]; if (it && (it.d || (it.a === 'm' && it.s === 'skip'))) plan[k] = it; });
    var om = INV.plan._meta || {};
    plan._meta = { by: REQ.name || '', at: now(), fixed: om.fixed || 0, fixedBy: om.fixedBy || '', fixedAt: om.fixedAt || '' };
    INV.plan._meta = plan._meta;
    return invKvSet('cfg', INV.cfg).then(function() { return invKvSet('plan:' + INV.ym, plan); }).then(function() {
      INV.dirty = false; toast('✓ 저장했습니다', '#0a7d47');
    }).catch(function(e) { alert('저장 실패: ' + ((e && e.message) || e)); }).then(function() { if (btn) { btn.disabled = false; btn.textContent = '저장'; } invRenderHead(); });
  }

  function invStats() {
    var ts = INV.targets || [], ym = INV.ym, s = { all: ts.length, ex: 0, live: 0, placed: 0, flag: 0, done: 0, nod: 0, nw: 0 };
    ts.forEach(function(t) {
      if (invIsExcl(t)) { s.ex++; return; }
      s.live++;
      if (invIsNew(t)) s.nw++;
      var it = INV.plan[t.bid];
      if (it && it.d) s.placed++;
      if (it && it.w) s.flag++;
      if (it && it.s === 'done') s.done++;
      if (!invDs(t.bid, ym).length) s.nod++;
    });
    return s;
  }

  /* ---------- 화면 ---------- */
  function viewInventory() {
    /* 재고조사 관리자: 물류 관리자 + 아래 명단. 그 외는 보기만 */
    INV.canEdit = IS_ADMIN || INV_MGRS.indexOf(String(REQ.name || '').trim()) > -1;
    if (!INV.ym) { var k = kstDate(); INV.ym = k.getFullYear() + '-' + ('0' + (k.getMonth() + 1)).slice(-2); }
    VIEW.innerHTML = '<div id="__wpInvHead"></div><div id="__wpInvBody" class="wp-scroll" style="background:#fff"></div>';
    invRenderHead();
    invLoadMonth(INV.ym, false).catch(function(e) { var b = document.getElementById('__wpInvBody'); if (b) b.innerHTML = '<div style="color:#b00;padding:14px">불러오기 실패: ' + esc((e && e.message) || e) + '</div>'; });
  }
  /* ===== 확정·변경 요청 =====
     월력표를 [확정]하면 그 뒤 날짜 추가·변경·삭제는 바로 고치지 않고 '재고조사변경' 요청으로 큐에 올린다(슬랙 알림 동일).
     물류 관리자가 [배송요청검토]에서 승인하면 invApplyReq 가 계획(KV)에 반영한다. 물류 관리자 본인은 확정 후에도 바로 고친다. */
  function invFixed() { return !!(INV.plan && INV.plan._meta && INV.plan._meta.fixed); }
  function invLocked() { return invFixed() && (!IS_ADMIN || MODE === 'requester'); }   /* 관리자도 요청자용 모드에선 요청으로 */
  function invShort2(d) { return d ? invShort(d) : '(없음)'; }
  function invSubmitReq(t, kind, oldD, newD, reason) {
    var detail = ['월: ' + INV.ym, '구분: ' + kind, '기존: ' + (oldD || '없음'), '변경: ' + (newD || '없음'), '사유: ' + (reason || '-')].join(' · ');
    return submitReq({ ts: now(), dept: REQ.dept, name: REQ.name, email: REQ.email, action: '재고조사변경', hot: '', cold: '', branchId: t.bid, branchName: t.name, detail: detail });
  }
  function invCountReqs() {
    return listReq({ status: '대기' }).then(function(items) {
      INV.reqN = (items || []).filter(function(it) { return it.action === '재고조사변경' && it.status === '대기' && detailGet(it.detail, '월') === INV.ym; }).length;
      invRenderHead();
    }).catch(function() {});
  }
  function invApplyReq(it) {
    var ym = detailGet(it.detail, '월'), kind = detailGet(it.detail, '구분'), nd = detailGet(it.detail, '변경'), bid = String(it.branchId || '');
    if (!/^\d{4}-\d{2}$/.test(ym) || !bid) return Promise.reject(new Error('요청 내용에 월/거래처가 없습니다'));
    if (kind !== '삭제' && !/^\d{4}-\d{2}-\d{2}$/.test(nd)) return Promise.reject(new Error('변경 날짜가 없습니다'));
    var plan, cfg, cfgTouched = false;
    return invKvLoad(true).then(function() { return invKvGet('plan:' + ym); }).then(function(p) { plan = p || {}; return invKvGet('cfg'); }).then(function(c) {
      cfg = c || {};
      var cur = plan[bid] || {};
      var tag = kind + ' 요청 승인 (' + (it.name || '') + ')';
      if (kind === '삭제') {
        plan[bid] = { d: '', s: 'skip', m: cur.m || '', w: '', i: tag, a: 'm' };
      } else {
        plan[bid] = { d: nd, s: cur.s === 'done' ? 'done' : '', m: cur.m || '', w: '', i: tag, a: 'm' };
        var cc = cfg[bid] || (cfg[bid] = {});
        if (cc.ex === 1 || (cc.k && cc.k.fq === 'ex') || !cc.seen) { cc.ex = 0; cc.seen = 1; if (cc.k && cc.k.fq === 'ex') cc.k.fq = ''; if (!cc.n) cc.n = it.branchName || ''; cfgTouched = true; }
      }
      plan._meta = plan._meta || {}; plan._meta.by = REQ.name || ''; plan._meta.at = now();
      return invKvSet('plan:' + ym, plan);
    }).then(function() { return cfgTouched ? invKvSet('cfg', cfg) : null; }).then(function() {
      /* 재고조사 탭이 같은 달을 열어 두고 있으면 화면도 맞춘다 */
      if (INV.ym === ym && INV.plan) { INV.plan[bid] = plan[bid]; if (cfgTouched && INV.cfg) INV.cfg[bid] = cfg[bid]; if (document.getElementById('__wpInvBody')) { try { invRender(); } catch (_ir) {} } }
      return '재고조사 ' + ym.slice(5) + '월 ' + kind + ' → ' + (kind === '삭제' ? '이달 미실시' : invShort(nd)) + ' 반영';
    });
  }
  function invRenderHead() {
    var h = document.getElementById('__wpInvHead'); if (!h) return;
    var s = INV.targets ? invStats() : null;
    h.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">' +
      '<button id="__wpInvPrev" class="wp-btn gh" style="padding:0 11px">◀</button><b id="__wpInvYm" style="font-size:17px;min-width:92px;text-align:center">' + esc(INV.ym) + '</b><button id="__wpInvNext" class="wp-btn gh" style="padding:0 11px">▶</button>' +
      '<span style="width:10px"></span>' +
      '<button class="wp-btn gh __wpInvSub" data-s="cal"' + (INV.sub === 'cal' ? ' style="background:#0B1220;color:#fff"' : '') + '>달력</button>' +
      '<button class="wp-btn gh __wpInvSub" data-s="list"' + (INV.sub === 'list' ? ' style="background:#0B1220;color:#fff"' : '') + '>목록</button>' +
      '<button class="wp-btn gh __wpInvSub" data-s="master"' + (INV.sub === 'master' ? ' style="background:#0B1220;color:#fff"' : '') + '>마스터</button>' +
      '<button class="wp-btn gh __wpInvSub" data-s="new"' + (INV.sub === 'new' ? ' style="background:#0B1220;color:#fff"' : '') + '>신규·검토' + (s && (s.nw + s.flag) ? ' <span style="background:#EF4444;color:#fff;border-radius:9px;padding:0 6px;font-size:11px;margin-left:4px">' + (s.nw + s.flag) + '</span>' : '') + '</button>' +
      '<button class="wp-btn gh __wpInvSub" data-s="stmt"' + (INV.sub === 'stmt' ? ' style="background:#0B1220;color:#fff"' : '') + ' title="재고조사 날짜에 거래명세서가 있는지 점검">명세서</button>' +
      '<span style="margin-left:10px;font-size:12.5px;color:#475569;background:#fff;border:1px solid #E2E8F0;border-radius:6px;padding:5px 10px">관리자 <b style="color:#0F172A">' + esc(INV_MGRS.join(', ')) + '</b>' + (INV.canEdit ? '' : ' · <span style="color:#94a3b8">보기 전용</span>') + '</span>' +
      '<span style="flex:1"></span>' +
      (INV.reqN ? '<button id="__wpInvReqs" class="wp-btn gh" style="border-color:#F59E0B;color:#B45309" title="확정 후 들어온 월력표 변경 요청 (물류 승인 대기)">변경요청 대기 <b>' + INV.reqN + '</b></button>' : '') +
      (invFixed() ? '<span style="font-size:12.5px;color:#0a7d47;background:#DCFCE7;border-radius:6px;padding:5px 10px" title="' + esc((INV.plan._meta.fixedBy || '') + ' ' + (INV.plan._meta.fixedAt || '')) + '">✔ 확정됨' + (invLocked() ? ' · 날짜 변경은 요청으로' : '') + '</span>' + (IS_ADMIN && MODE !== 'requester' ? '<button id="__wpInvUnfix" class="wp-btn gh">확정 해제</button>' : '') : (INV.canEdit && INV.saved ? '<button id="__wpInvFix" class="wp-btn gh" style="border-color:#0a7d47;color:#0a7d47" title="확정하면 이후 날짜 변경은 물류팀 승인 요청으로 접수됩니다">확정</button>' : '')) +
      (INV.canEdit ? (invLocked() ? '' : '<button id="__wpInvAuto" class="wp-btn gh">자동 배치</button>') + '<button id="__wpInvSave" class="wp-btn ' + (INV.dirty ? 'ok' : 'gh') + '">저장' + (INV.dirty ? ' ●' : '') + '</button>' : '') +
      '<button id="__wpInvXls" class="wp-btn gh">⬇ 엑셀</button><button id="__wpInvRe" class="wp-btn gh" title="오피스에서 대상·배송일을 다시 읽습니다">↻ 오피스</button></div>' +
      (s ? '<div class="wp-meta" style="margin:0 0 8px;padding:8px 12px;font-size:12.5px">대상 <b>' + s.live + '</b> (스/밸 활동 ' + s.all + ' − 제외 ' + s.ex + ') · 배치 <b>' + s.placed + '</b> · 완료 <b style="color:#16A34A">' + s.done + '</b> · 검토 <b style="color:#DC2626">' + s.flag + '</b> · 이달 배송 없음 ' + s.nod + ' · 처음 보는 대상 <b>' + s.nw + '</b>' +
        (INV.prev || INV.saved ? '' : ' · <span style="color:#b45309">전월 계획 없음 → 신규는 2주차 기준 배치</span>') + '</div>' : '');
    document.getElementById('__wpInvPrev').onclick = function() { invGo(invYmAdd(INV.ym, -1)); };
    document.getElementById('__wpInvNext').onclick = function() { invGo(invYmAdd(INV.ym, 1)); };
    [].forEach.call(h.querySelectorAll('.__wpInvSub'), function(b) { b.onclick = function() { INV.sub = b.getAttribute('data-s'); invRenderHead(); invRender(); }; });
    var a = document.getElementById('__wpInvAuto'); if (a) a.onclick = function() { if (!confirm('규칙·전월 기준으로 다시 배치합니다.\n수동으로 고친 날짜와 완료 건은 그대로 둡니다. 진행할까요?')) return; var n = invAutoPlace(false); toast(n + '건 배치', '#1f4e78'); invRenderHead(); invRender(); };
    var sv = document.getElementById('__wpInvSave'); if (sv) sv.onclick = invSave;
    var fx = document.getElementById('__wpInvFix'); if (fx) fx.onclick = function() {
      if (!confirm(INV.ym + ' 재고조사 일정을 확정합니다.\n\n확정 후에는 날짜 추가·변경·삭제가 "변경 요청"으로 접수되고, 물류팀이 [배송요청검토]에서 승인해야 월력표에 반영됩니다.\n(상태 완료/미실시 · 메모는 계속 바로 수정됩니다)\n\n진행할까요?')) return;
      INV.plan._meta = INV.plan._meta || {}; INV.plan._meta.fixed = 1; INV.plan._meta.fixedBy = REQ.name || ''; INV.plan._meta.fixedAt = now(); INV.dirty = true;
      invSave().then(function() { invRender(); });
    };
    var ufx = document.getElementById('__wpInvUnfix'); if (ufx) ufx.onclick = function() { if (!confirm('확정을 해제합니다. 다시 자유롭게 편집할 수 있게 됩니다.')) return; INV.plan._meta.fixed = 0; INV.dirty = true; invSave().then(function() { invRender(); }); };
    var rq = document.getElementById('__wpInvReqs'); if (rq) rq.onclick = function() { if (IS_ADMIN && MODE !== 'requester') { REV_STATUS = '대기'; REV_ACTION = '재고조사변경'; showTab('review_deliv'); } else { alert('물류팀이 [배송요청검토]에서 승인하면 월력표에 반영됩니다.\n내 요청은 요청자 화면의 요청 내역에서 볼 수 있습니다.'); } };
    document.getElementById('__wpInvXls').onclick = invExcel;
    document.getElementById('__wpInvRe').onclick = function() { invLoadMonth(INV.ym, true); };
  }
  function invGo(ym) {
    if (INV.dirty && !confirm('저장하지 않은 변경이 있습니다. 이동할까요?')) return;
    INV.dirty = false; INV.ym = ym; invRenderHead();
    invLoadMonth(ym, false).catch(function(e) { var b = document.getElementById('__wpInvBody'); if (b) b.innerHTML = '<div style="color:#b00;padding:14px">' + esc((e && e.message) || e) + '</div>'; });
  }
  function invRender() {
    invRenderHead();
    var b = document.getElementById('__wpInvBody'); if (!b) return;
    if (INV.sub === 'cal') invRenderCal(b); else if (INV.sub === 'list') invRenderList(b); else if (INV.sub === 'master') invRenderMaster(b); else if (INV.sub === 'stmt') invRenderStmt(b); else invRenderNew(b);
  }
  function invTargetMap() { var m = {}; (INV.targets || []).forEach(function(t) { m[t.bid] = t; }); return m; }
  /* 이름 앞 유형 표시((벤딩)·[샵인샵]·(아이스크림)…)는 작은 태그로 빼고, 끝의 _스타트/_밸런스는 지운다 — 이름이 바로 읽히게 */
  var INV_TAGS = { '벤딩': ['벤딩', '#6D28D9', '#F3E8FF'], '밴딩': ['벤딩', '#6D28D9', '#F3E8FF'], '샵인샵': ['샵인샵', '#0F766E', '#CCFBF1'] };
  var INV_DROP = /^(스낵|아이스크림|E|SNF|SR|K|발렉스|N카페|예약|정산)$/;
  function invMgmtTag(m) { var b = m === '밸런스'; return '<span style="flex:none;font-size:10.5px;font-weight:700;color:' + (b ? '#B45309' : '#475569') + ';background:' + (b ? '#FEF3C7' : '#F1F5F9') + ';border-radius:3px;padding:0 4px;margin-right:5px;line-height:17px">' + esc(m || '-') + '</span>'; }
  function invSplitName(nm) {
    var s = String(nm || ''), tags = [], m, guard = 0;
    while ((m = /^\s*[\[(]([^\])]{1,6})[\])]\s*/.exec(s)) && guard++ < 6) {
      var k = m[1].trim();
      if (INV_TAGS[k]) { if (tags.indexOf(INV_TAGS[k]) < 0) tags.push(INV_TAGS[k]); }
      else if (!INV_DROP.test(k)) break;
      s = s.slice(m[0].length);
    }
    if (/(벤딩|밴딩)/.test(s) && !tags.length) tags.push(INV_TAGS['벤딩']);
    s = s.replace(/_?(스타트|밸런스)(\(신형\))?(\[[A-Z]+\])?\s*$/, '').replace(/^\s+|\s+$/g, '');
    return { tags: tags, name: s || nm };
  }
  function invChip(t, it) {
    var done = it.s === 'done', flag = !!it.w, man = it.a === 'm', nw = invIsNew(t);
    var bar = done ? '#16A34A' : flag ? '#DC2626' : nw ? '#0EA5E9' : man ? '#2563EB' : '#CBD5E1';
    var sp = invSplitName(t.name);
    var tg = invMgmtTag(t.mgmt) + (t.yn ? '<span style="flex:none;font-size:10.5px;font-weight:700;color:#9F1239;background:#FFE4E6;border-radius:3px;padding:0 4px;margin-right:5px;line-height:17px">영남</span>' : '') + sp.tags.map(function(x) { return '<span style="flex:none;font-size:10.5px;font-weight:700;color:' + x[1] + ';background:' + x[2] + ';border-radius:3px;padding:0 4px;margin-right:5px;line-height:17px">' + x[0] + '</span>'; }).join('');
    var mb = '';
    var cf = INV.cfg[t.bid] || {};
    var tip = t.name + '\n' + t.comp + ' · ' + t.mgmt + ' · ' + (t.cycle || '-') + (it.w ? '\n⚠ ' + it.w : '') + (it.i ? '\n' + it.i : '') + (nw ? '\n처음 보는 대상' : '') + ((cf.k ? invKText(cf.k) : cf.rule) ? '\n규칙: ' + (cf.k ? invKText(cf.k) : cf.rule) : '') + (invKOf(t.bid).att ? '\n참관 필요' : '') + (invKOf(t.bid).call ? '\n사전 연락' : '') + ((it.m || cf.m) ? '\n메모: ' + (it.m || cf.m) : '');
    return '<div class="__wpInvChip" data-b="' + t.bid + '" title="' + esc(tip) + '" style="display:flex;align-items:center;box-sizing:border-box;height:25px;cursor:pointer;padding:0 7px 0 6px;margin:0 0 2px;border-left:3px solid ' + bar + ';background:' + (flag ? '#FEF2F2' : '#fff') + ';border-radius:0 4px 4px 0;font-size:12.5px;line-height:1.4;color:' + (done ? '#94a3b8' : '#0F172A') + ';' + (done ? 'text-decoration:line-through;' : '') + '" onmouseover="this.style.background=\'#EEF2FF\'" onmouseout="this.style.background=\'' + (flag ? '#FEF2F2' : '#fff') + '\'">' +
      tg + '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">' + esc(sp.name) + '</span>' + ((it.m || cf.m || cf.rule) ? '<span style="flex:none;color:#F59E0B;font-size:11px;margin-left:4px" title="메모·규칙 있음">●</span>' : '') + mb + '</div>';
  }
  /* 하루치 목록: 같은 기업이 2곳 이상이면 한 줄로 접어 두고 ▸ 를 누르면 펼친다 */
  INV.open = INV.open || {};
  /* 하루 안 표시 순서: 밸런스 → 스타트 → 샵인샵 → 벤딩 (샵인샵·벤딩은 이름 태그 우선) */
  var INV_CATS = ['밸런스', '스타트', '샵인샵', '벤딩'];
  function invCat(t) {
    var tg = invSplitName(t.name).tags.map(function(x) { return x[0]; });
    if (tg.indexOf('샵인샵') > -1) return 2;
    if (tg.indexOf('벤딩') > -1) return 3;
    return t.mgmt === '밸런스' ? 0 : 1;
  }
  function invSortDay(arr) { return arr.slice().sort(function(x, y) { return (invCat(x) - invCat(y)) || (x.comp + x.name).localeCompare(y.comp + y.name, 'ko'); }); }
  function invDayList(list, ymd) {
    list = invSortDay(list);
    var by = {}, order = [];
    list.forEach(function(t) { var k = invCat(t) + '|' + (t.comp || t.name); if (!by[k]) { by[k] = []; order.push(k); } by[k].push(t); });
    var lastCat = -1;
    return order.map(function(k0) {
      var cat = +k0.split('|')[0], k = k0.slice(k0.indexOf('|') + 1);
      var nCat = list.filter(function(t) { return invCat(t) === cat; }).length;
      var sec = cat !== lastCat ? '<div style="font-size:10.5px;font-weight:700;color:#94a3b8;letter-spacing:.02em;margin:' + (lastCat < 0 ? '0' : '7px') + ' 0 3px 2px">' + INV_CATS[cat] + ' · ' + nCat + '</div>' : '';
      lastCat = cat;
      return sec + (function() {
      var ms = by[k0];
      if (ms.length < 2) return invChip(ms[0], INV.plan[ms[0].bid]);
      var gk = ymd + '|' + k0, open = !!INV.open[gk];
      var its = ms.map(function(t) { return INV.plan[t.bid] || {}; });
      var anyFlag = its.some(function(x) { return x.w; }), allDone = its.every(function(x) { return x.s === 'done'; }), doneN = its.filter(function(x) { return x.s === 'done'; }).length;
      var anyNew = ms.some(invIsNew), anyMan = its.some(function(x) { return x.a === 'm'; });
      var bar = anyFlag ? '#DC2626' : allDone ? '#16A34A' : anyNew ? '#0EA5E9' : anyMan ? '#2563EB' : '#CBD5E1';
      var tags = [];
      ms.forEach(function(t) { invSplitName(t.name).tags.forEach(function(x) { if (tags.indexOf(x) < 0) tags.push(x); }); });
      var mg = []; ms.forEach(function(t) { if (mg.indexOf(t.mgmt) < 0) mg.push(t.mgmt); });
      var tg = mg.map(invMgmtTag).join('') + tags.map(function(x) { return '<span style="flex:none;font-size:10.5px;font-weight:700;color:' + x[1] + ';background:' + x[2] + ';border-radius:3px;padding:0 4px;margin-right:5px;line-height:17px">' + x[0] + '</span>'; }).join('');
      var bal = '';
      var bg = anyFlag ? '#FEF2F2' : '#fff';
      return '<div style="margin:0 0 2px">' +
        '<div class="__wpInvGrp" data-g="' + esc(gk) + '" title="' + esc(ms.map(function(t) { return t.name; }).join('\n')) + '" style="display:flex;align-items:center;box-sizing:border-box;height:25px;cursor:pointer;padding:0 7px 0 4px;border-left:3px solid ' + bar + ';background:' + bg + ';border-radius:0 4px 4px 0;font-size:12.5px;line-height:1.4;color:#0F172A" onmouseover="this.style.background=\'#EEF2FF\'" onmouseout="this.style.background=\'' + bg + '\'">' +
        '<span style="flex:none;width:14px;color:#64748b;font-size:10px;display:inline-block;transform:rotate(' + (open ? '90' : '0') + 'deg);transition:transform .12s">▶</span>' + tg +
        '<span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">' + esc(k) + '</span>' +
        '<span style="flex:none;margin-left:6px;font-size:11px;font-weight:700;color:#475569;background:#E2E8F0;border-radius:9px;padding:0 7px">' + (doneN ? doneN + '/' : '') + ms.length + '곳</span>' +
        '<span style="flex:1"></span>' + bal + '</div>' +
        '<div data-gb="' + esc(gk) + '" style="display:' + (open ? 'block' : 'none') + ';margin:2px 0 4px 12px">' + ms.map(function(t) { return invChip(t, INV.plan[t.bid]); }).join('') + '</div></div>';
      })();
    }).join('');
  }
  function invRenderCal(b) {
    var ym = INV.ym, nd = invMonthDays(ym), tm = invTargetMap();
    var byDay = {};
    Object.keys(INV.plan).forEach(function(bid) { var it = INV.plan[bid]; if (!it || !it.d || !tm[bid] || invIsExcl(tm[bid])) return; (byDay[it.d] = byDay[it.d] || []).push(bid); });
    var weeks = invWeekRow(ym + '-' + ('0' + nd).slice(-2));
    var p = ym.split('-'); var first = new Date(+p[0], +p[1] - 1, 1); var off = (first.getDay() + 6) % 7; if (off >= 5) off -= 7;  /* 1일이 주말이면 첫 월요일 줄부터 */
    function domOf(w, dow) { return w * 7 + dow - off + 1; }
    /* 주 선택: 이번 달이면 오늘이 든 주, 아니면 전체 */
    if (INV.week == null || INV.weekYm !== ym) { INV.weekYm = ym; var td = todayStr(); INV.week = td.slice(0, 7) === ym ? invWeekRow(td) : 0; }
    var wk = '<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid #E2E8F0;background:#F8FAFC">';
    wk += '<button class="wp-btn gh __wpInvWk" data-w="0" style="height:30px;font-size:13px;padding:0 12px;' + (INV.week === 0 ? 'background:#0B1220;color:#fff;border-color:#0B1220' : '') + '">전체</button>';
    for (var w0 = 0; w0 < weeks; w0++) {
      var a = Math.max(1, domOf(w0, 0)), z = Math.min(nd, domOf(w0, 4)); if (a > nd || z < 1 || a > z) continue;
      var cnt = 0; for (var q = a; q <= z; q++) cnt += (byDay[ym + '-' + ('0' + q).slice(-2)] || []).length;
      wk += '<button class="wp-btn gh __wpInvWk" data-w="' + (w0 + 1) + '" style="height:30px;font-size:13px;padding:0 12px;' + (INV.week === w0 + 1 ? 'background:#0B1220;color:#fff;border-color:#0B1220' : '') + '">' + (w0 + 1) + '주 <span style="font-weight:500;opacity:.7;margin-left:4px">' + (+p[1]) + '/' + a + '~' + z + ' · ' + cnt + '곳</span></button>';
    }
    wk += '<span style="flex:1"></span><span style="font-size:11.5px;color:#64748b;display:flex;gap:10px;flex-wrap:wrap">' +
      [['#CBD5E1', '기본'], ['#0EA5E9', '처음 보는 대상'], ['#2563EB', '직접 지정'], ['#DC2626', '검토 필요'], ['#16A34A', '완료']].map(function(x) { return '<span><i style="display:inline-block;width:3px;height:11px;background:' + x[0] + ';vertical-align:-1px;margin-right:4px"></i>' + x[1] + '</span>'; }).join('') +
      '<span><b style="color:#F59E0B">●</b> 메모·규칙</span></span></div>';
    /* 오피스 페이지 CSS가 td 를 세로 가운데 정렬로 덮어써서 표 대신 grid 로 그린다 */
    var h = '<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-left:1px solid #E2E8F0">' + ['월', '화', '수', '목', '금'].map(function(d) { return '<div style="background:#0F172A;color:#CBD5E1;font-size:12.5px;padding:7px;text-align:center;font-weight:700;position:sticky;top:0;z-index:2">' + d + '</div>'; }).join('');
    for (var w = 0; w < weeks; w++) {
      if (INV.week && INV.week !== w + 1) continue;
      for (var dow = 0; dow < 5; dow++) {
        var dom = domOf(w, dow);
        if (dom < 1 || dom > nd) { h += '<div style="background:#F1F5F9;border-right:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0;min-height:60px"></div>'; continue; }
        var ymd = ym + '-' + ('0' + dom).slice(-2);
        var isToday = ymd === todayStr();
        var list = (byDay[ymd] || []).map(function(bid) { return tm[bid]; }).sort(function(x, y) { return (x.comp + x.name).localeCompare(y.comp + y.name, 'ko'); });
        var head = '<div style="display:flex;align-items:center;gap:6px;height:36px;box-sizing:border-box;padding:0 9px;border-bottom:1px solid #E2E8F0;background:' + (isToday ? '#0B1220' : '#F8FAFC') + ';color:' + (isToday ? '#fff' : '#0F172A') + '"><b style="font-size:17px">' + dom + '</b><span style="font-size:12px;opacity:.7">' + ['월', '화', '수', '목', '금'][dow] + (isToday ? ' · 오늘' : '') + '</span>' +
          (list.length ? '<span style="margin-left:auto;font-size:12px;font-weight:700;background:' + (isToday ? '#38BDF8;color:#04121F' : '#E2E8F0;color:#334155') + ';border-radius:10px;padding:0 8px">' + list.length + '곳</span>' : '') + '</div>';
        var body;
        if (HOLIDAYS[ymd]) body = '<div style="padding:18px 8px;text-align:center;color:#DC2626;font-weight:700;font-size:13px">휴무</div>' + (list.length ? '<div style="padding:4px 6px">' + invDayList(list, ymd) + '</div>' : '');
        else body = '<div style="padding:5px 6px">' + (list.length ? invDayList(list, ymd) : '<div style="color:#CBD5E1;font-size:12px;padding:6px 2px">—</div>') + '</div>';
        h += '<div style="min-width:0;border-right:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0;background:' + (HOLIDAYS[ymd] ? 'repeating-linear-gradient(135deg,#FEF2F2 0 8px,#fff 8px 16px)' : '#fff') + '">' + head + body + '</div>';
      }
    }
    h += '</div>';
    b.innerHTML = wk + h;
    [].forEach.call(b.querySelectorAll('.__wpInvWk'), function(x) { x.onclick = function() { INV.week = +x.getAttribute('data-w'); invRenderCal(b); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvGrp'), function(g) { g.onclick = function() { var k = g.getAttribute('data-g'); INV.open[k] = !INV.open[k]; var bx = g.nextSibling; if (bx) bx.style.display = INV.open[k] ? 'block' : 'none'; var ar = g.firstChild; if (ar) ar.style.transform = 'rotate(' + (INV.open[k] ? 90 : 0) + 'deg)'; }; });
    [].forEach.call(b.querySelectorAll('.__wpInvChip'), function(c) { c.onclick = function() { invEditor(c.getAttribute('data-b')); }; });
  }
  function invRowHtml(t) {
    var ym = INV.ym, it = INV.plan[t.bid] || {}, cf = INV.cfg[t.bid] || {}, ds = invDs(t.bid, ym), ex = invIsExcl(t), LK = invLocked();
    var opts = '<option value="">—</option>' + ds.map(function(d) { return '<option value="' + d + '"' + (it.d === d ? ' selected' : '') + '>' + invShort(d) + '</option>'; }).join('') + (it.d && ds.indexOf(it.d) < 0 ? '<option value="' + it.d + '" selected>' + invShort(it.d) + ' (배송일 아님)</option>' : '');
    return '<tr data-b="' + t.bid + '" style="' + (ex ? 'opacity:.45' : '') + '">' +
      '<td style="font-size:12.5px;color:#475569">' + esc(t.comp) + '</td>' +
      '<td><b style="font-size:13px">' + esc(t.name) + '</b>' + (invIsNew(t) ? ' <span style="background:#0EA5E9;color:#fff;border-radius:4px;padding:0 5px;font-size:10.5px">NEW</span>' : '') + '<div style="font-size:11px;color:#94a3b8">' + esc(t.mgmt) + ' · ' + esc(t.cycle || '-') + '</div></td>' +
      '<td style="font-size:12px;color:#475569;white-space:normal">' + (ds.length ? ds.map(function(d) { return '<span class="__wpInvDs" data-b="' + t.bid + '" data-d="' + d + '" style="display:inline-block;cursor:pointer;padding:1px 5px;margin:1px;border-radius:4px;border:1px solid ' + (it.d === d ? '#0B1220;background:#0B1220;color:#fff' : '#CBD5E1') + '">' + invShort(d) + '</span>'; }).join('') : '<span style="color:#b45309">이달 배송 없음</span>') + '</td>' +
      '<td><select class="wp-inp __wpInvD" data-b="' + t.bid + '" style="height:31px;font-size:13px;padding:0 6px"' + (INV.canEdit && !LK ? '' : ' disabled') + (LK ? ' title="확정된 일정 — 거래처명을 눌러 변경 요청"' : '') + '>' + opts + '</select>' + (it.w ? '<div style="color:#DC2626;font-size:11.5px;margin-top:2px">⚠ ' + esc(it.w) + '</div>' : '') + (it.i ? '<div style="color:#94a3b8;font-size:11px;margin-top:2px">' + esc(it.i) + '</div>' : '') + '</td>' +
      '<td><select class="wp-inp __wpInvS" data-b="' + t.bid + '" style="height:31px;font-size:13px;padding:0 6px"' + (INV.canEdit ? '' : ' disabled') + '><option value=""' + (!it.s ? ' selected' : '') + '>예정</option><option value="done"' + (it.s === 'done' ? ' selected' : '') + '>완료</option><option value="skip"' + (it.s === 'skip' ? ' selected' : '') + '>미실시</option></select></td>' +
      '<td><input class="wp-inp __wpInvR" data-b="' + t.bid + '" value="' + esc(cf.rule || '') + '" placeholder="예: 3주차 · 마지막 배송 · 25일 전" style="height:31px;font-size:12.5px;width:100%"' + (INV.canEdit ? '' : ' disabled') + '></td>' +
      '<td><input class="wp-inp __wpInvM" data-b="' + t.bid + '" value="' + esc(it.m || cf.m || '') + '" style="height:31px;font-size:12.5px;width:100%"' + (INV.canEdit ? '' : ' disabled') + '></td>' +
      '<td style="text-align:center"><input type="checkbox" class="__wpInvX" data-b="' + t.bid + '"' + (ex ? ' checked' : '') + (INV.canEdit && !LK ? '' : ' disabled') + '></td></tr>';
  }
  function invBindRows(b) {
    [].forEach.call(b.querySelectorAll('.__wpInvD'), function(s) { s.onchange = function() { var it = INV.plan[s.getAttribute('data-b')] || (INV.plan[s.getAttribute('data-b')] = {}); it.d = s.value; it.a = 'm'; it.w = ''; INV.dirty = true; invRenderHead(); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvDs'), function(s) { s.onclick = function() { if (!INV.canEdit) return; var bid = s.getAttribute('data-b'); if (invLocked()) { invEditor(bid); return; } var it = INV.plan[bid] || (INV.plan[bid] = {}); it.d = s.getAttribute('data-d'); it.a = 'm'; it.w = ''; INV.dirty = true; var tr = s.closest('tr'); var t = invTargetMap()[bid]; if (tr && t) { tr.outerHTML = invRowHtml(t); invBindRows(b); } invRenderHead(); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvS'), function(s) { s.onchange = function() { var it = INV.plan[s.getAttribute('data-b')] || (INV.plan[s.getAttribute('data-b')] = {}); it.s = s.value; INV.dirty = true; invRenderHead(); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvR'), function(s) { s.onchange = function() { invCfgOf(s.getAttribute('data-b')).rule = s.value.trim(); INV.dirty = true; invRenderHead(); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvM'), function(s) { s.onchange = function() { var bid = s.getAttribute('data-b'); var it = INV.plan[bid] || (INV.plan[bid] = {}); it.m = s.value.trim(); invCfgOf(bid).m = s.value.trim(); INV.dirty = true; invRenderHead(); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvX'), function(s) { s.onchange = function() { var bid = s.getAttribute('data-b'); invCfgOf(bid).ex = s.checked ? 1 : 0; if (s.checked) { delete INV.plan[bid]; } INV.dirty = true; var tr = s.closest('tr'); var t = invTargetMap()[bid]; if (tr && t) { tr.outerHTML = invRowHtml(t); invBindRows(b); } invRenderHead(); }; });
  }
  var INV_TH = '<thead><tr><th style="width:130px">기업</th><th>거래처</th><th style="width:240px">이달 배송일</th><th style="width:150px">조사일</th><th style="width:86px">상태</th><th style="width:190px">규칙</th><th style="width:180px">메모</th><th style="width:44px">제외</th></tr></thead>';
  function invRenderList(b) {
    var ts = INV.targets.slice(), f = INV.filter.toLowerCase(), sel = INV.fsel;
    ts = ts.filter(function(t) {
      if (f && (t.name + t.comp).toLowerCase().indexOf(f) < 0) return false;
      var it = INV.plan[t.bid] || {}, ex = invIsExcl(t);
      if (sel === '제외') return ex;
      if (ex) return false;
      if (sel === '검토') return !!it.w;
      if (sel === '완료') return it.s === 'done';
      if (sel === '미배치') return !it.d;
      if (sel === 'NEW') return invIsNew(t);
      return true;
    });
    ts.sort(function(x, y) { var a = (INV.plan[x.bid] || {}).d || '9', c = (INV.plan[y.bid] || {}).d || '9'; return a < c ? -1 : a > c ? 1 : (x.comp + x.name).localeCompare(y.comp + y.name, 'ko'); });
    b.innerHTML = '<div style="display:flex;gap:8px;align-items:center;padding:8px;border-bottom:1px solid #E2E8F0;background:#F8FAFC"><input id="__wpInvF" class="wp-inp" placeholder="거래처·기업 검색" value="' + esc(INV.filter) + '" style="width:260px;height:33px">' +
      '<select id="__wpInvFs" class="wp-inp" style="height:33px;width:120px">' + ['전체', '검토', 'NEW', '미배치', '완료', '제외'].map(function(x) { return '<option' + (x === sel ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select><span style="color:#94a3b8;font-size:12.5px">' + ts.length + '건 · 배송일 칩을 누르면 조사일로 지정됩니다</span></div>' +
      '<table class="wp-tbl">' + INV_TH + '<tbody>' + ts.map(invRowHtml).join('') + '</tbody></table>';
    var fi = document.getElementById('__wpInvF'); fi.oninput = function() { INV.filter = fi.value; clearTimeout(fi._t); fi._t = setTimeout(function() { invRenderList(b); var f2 = document.getElementById('__wpInvF'); if (f2) { f2.focus(); f2.setSelectionRange(f2.value.length, f2.value.length); } }, 250); };
    document.getElementById('__wpInvFs').onchange = function() { INV.fsel = this.value; invRenderList(b); };
    invBindRows(b);
  }

  /* ===== 명세서 점검 — 재고조사 날짜에 거래명세서가 있는지 =====
     심윤보m 루틴(2026-10): 재고조사 일정에 명세서가 없으면 ₩0 가짜 명세서를 만들어 둔다(보통 15시 발주 확정 뒤).
       실제 가짜 명세서 = 상품 1개 '비용청구·기타 W4ZVUAXM(123)' ₩0, 생성 직후 승인대기 → 출고대기 → 출고완료 (오피스 변경이력으로 확인)
       10월 가짜 명세서 20건은 전부 그날 배송일정이 있던 거래처 — 일정은 있는데 자동발주 명세가 안 생긴 날 방문을 잡으려는 용도.
     여기서는 '찾기'까지: 그날 조사 대상 × 거래명세(스타트·밸런스, 주문취소 제외) × 배송일정 × 같은 기업 명세를 한 표로. */
  var INV_ST = { d: '', seq: 0, data: null, err: '', busy: false };
  /* 기본 점검일 — 15시 발주 확정 뒤면 +2영업일(오늘 확정된 날), 전이면 +1영업일 */
  function invStDefault() { var k = kstDate(); return ymdOf(addWorkdays(k, (k.getHours() * 60 + k.getMinutes() >= ORDER_CUTOFF_MIN) ? 2 : 1)); }
  function invStShift(d, n) { var p = d.split('-'), r = new Date(+p[0], +p[1] - 1, +p[2]), a = 0, st = n > 0 ? 1 : -1; while (a < Math.abs(n)) { r.setDate(r.getDate() + st); if (!isOffDay(r)) a++; } return ymdOf(r); }
  function invNn(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
  /* 그날 스타트·밸런스 거래명세 (주문취소 제외) → { 거래처ID: [명세…] } */
  function invStOrders(d) {
    var out = {}, base = '/office/order/order?searchYN=Y&deliveryDateBegin=' + d + '&deliveryDateEnd=' + d + '&serviceManagements=' + invEnc('스타트') + '&serviceManagements=' + invEnc('밸런스') + '&size=1000&page=';
    function page(n) {
      return fetch(base + n).then(function(r) { return r.text(); }).then(function(h) {
        var doc = new DOMParser().parseFromString(h, 'text/html');
        var rows = [].slice.call(doc.querySelectorAll('table.orderSearchTable tbody tr')).filter(function(tr) { return tr.querySelectorAll('td').length > 20; });
        rows.forEach(function(tr) {
          var td = tr.querySelectorAll('td'), g = function(i) { return td[i] ? td[i].textContent.replace(/\s+/g, ' ').trim() : ''; };
          var bid = (td[3].innerHTML.match(/\/sales\/branch\/(\d+)/) || [])[1] || '', st = g(14);
          if (!bid || /주문취소/.test(st)) return;
          var amt = (g(4).match(/-?₩\s*-?[\d,]+/) || [''])[0].replace(/\s+/g, '');
          var nm = (td[3].querySelector('span') || td[3]).textContent.replace(/\s+/g, ' ').trim();
          (out[bid] = out[bid] || []).push({ id: (td[1].innerHTML.match(/\/order\/order\/(\d+)/) || [])[1] || '', name: nm, comp: cellLines(td[2])[0] || '', amt: amt, zero: /^₩0$/.test(amt), st: st, who: g(24).split(' ')[0] || '', cr: g(13).slice(0, 10) });
        });
        return (rows.length >= 1000 && n < 5) ? page(n + 1) : out;
      });
    }
    return page(1);
  }
  function invStRun() {
    var d = INV_ST.d, ym = d.slice(0, 7), seq = ++INV_ST.seq;
    INV_ST.data = null; INV_ST.err = ''; INV_ST.busy = true; invStBody();
    var planP = (ym === INV.ym && INV.plan) ? Promise.resolve(INV.plan) : invKvLoad(true).then(function() { return invKvGet('plan:' + ym); });
    planP.then(function(plan) {
      if (seq !== INV_ST.seq) return;
      if (!plan) { INV_ST.busy = false; INV_ST.err = ym + ' 재고조사 계획이 아직 저장되지 않았습니다. 그 달로 가서 [저장]한 뒤 점검하세요.'; invStBody(); return; }
      var list = Object.keys(plan).filter(function(b) { var it = plan[b]; return b !== '_meta' && it && it.d === d && it.s !== 'skip'; });
      return invStOrders(d).then(function(ords) {
        return mapLimit(list, 6, function(b) { return INV.dates[ym + ':' + b] ? null : invFetchDates(b, ym).catch(function() { return []; }); }).then(function() {
          if (seq !== INV_ST.seq) return;
          var tm = invTargetMap(), byComp = {};
          Object.keys(ords).forEach(function(b) { ords[b].forEach(function(o) { var k = invNn(o.comp); if (k) (byComp[k] = byComp[k] || []).push(o); }); });
          var rows = list.map(function(b) {
            var t = tm[b] || { bid: b, name: ((INV.cfg || {})[b] || {}).n || b, comp: '', mgmt: '' }, it = plan[b] || {};
            var own = ords[b] || [];
            var sch = (INV.dates[ym + ':' + b] || []).indexOf(d) > -1 || invDs(b, ym).indexOf(d) > -1;
            var sib = own.length ? [] : (byComp[invNn(t.comp)] || []).filter(function(o) { return invNn(o.name) !== invNn(t.name); });
            return { t: t, it: it, own: own, sib: sib, sch: sch, ok: own.length > 0 };
          });
          rows.sort(function(a, b) { return (a.ok - b.ok) || ((a.sib.length ? 1 : 0) - (b.sib.length ? 1 : 0)) || String(a.t.name).localeCompare(String(b.t.name), 'ko'); });
          INV_ST.data = { d: d, rows: rows, locked: isOrderLocked(d), at: now() }; INV_ST.busy = false;
          invStBody();
        });
      });
    }).catch(function(e) { if (seq !== INV_ST.seq) return; INV_ST.busy = false; INV_ST.err = '점검 실패: ' + ((e && e.message) || e); invStBody(); });
  }
  function invRenderStmt(b) {
    if (!INV_ST.d) INV_ST.d = invStDefault();
    b.innerHTML = '<div style="padding:10px 12px;border-bottom:1px solid #E2E8F0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#F8FAFC">' +
      '<button id="__wpStP" class="wp-btn gh" style="padding:0 11px" title="이전 영업일">◀</button><input id="__wpStD" type="date" class="wp-inp" value="' + esc(INV_ST.d) + '"><button id="__wpStN" class="wp-btn gh" style="padding:0 11px" title="다음 영업일">▶</button>' +
      '<button id="__wpStGo" class="wp-btn pri">점검</button><button id="__wpStX" class="wp-btn gh">⬇ 엑셀</button>' +
      '<span style="font-size:12px;color:#64748B">재고조사 날짜에 거래명세서가 있는지 봅니다 · 15시 발주 확정 뒤엔 +2영업일이 기본</span></div><div id="__wpStBody"></div>';
    function go(v) { INV_ST.d = v; document.getElementById('__wpStD').value = v; invStRun(); }
    document.getElementById('__wpStP').onclick = function() { go(invStShift(INV_ST.d, -1)); };
    document.getElementById('__wpStN').onclick = function() { go(invStShift(INV_ST.d, 1)); };
    document.getElementById('__wpStGo').onclick = function() { var v = document.getElementById('__wpStD').value; if (/^\d{4}-\d{2}-\d{2}$/.test(v)) go(v); };
    document.getElementById('__wpStD').onchange = function() { var v = this.value; if (/^\d{4}-\d{2}-\d{2}$/.test(v)) go(v); };
    document.getElementById('__wpStX').onclick = invStExcel;
    if (!INV_ST.busy && (!INV_ST.data || INV_ST.data.d !== INV_ST.d)) invStRun(); else invStBody();
  }
  function invStBody() {
    var b = document.getElementById('__wpStBody'); if (!b) return;
    if (INV_ST.busy) { b.innerHTML = '<div style="padding:14px;color:#94a3b8">점검 중… (그날 거래명세·배송일정 확인)</div>'; return; }
    if (INV_ST.err) { b.innerHTML = '<div style="padding:14px;color:#b45309">' + esc(INV_ST.err) + '</div>'; return; }
    var D = INV_ST.data; if (!D) { b.innerHTML = ''; return; }
    var rs = D.rows, miss = rs.filter(function(r) { return !r.ok; }), msib = miss.filter(function(r) { return r.sib.length; }), zero = rs.filter(function(r) { return r.own.some(function(o) { return o.zero; }); });
    var cut = subWorkdays(D.d, 2);
    var h = '<div class="wp-meta" style="margin:0;border-radius:0;border-width:0 0 1px;padding:9px 12px;font-size:12.5px">' +
      '<b>' + esc(invShort(D.d)) + '</b> 재고조사 <b>' + rs.length + '</b>곳 · 명세 있음 <b style="color:#16A34A">' + (rs.length - miss.length) + '</b>' + (zero.length ? ' (₩0 가짜 ' + zero.length + ')' : '') +
      ' · <b style="color:#B45309">명세 없음 ' + miss.length + '</b>' + (msib.length ? ' (그중 같은 기업 다른 거래처 명세 ' + msib.length + ')' : '') +
      ' · 발주 ' + (D.locked ? '<b>확정됨</b> (' + esc(invShort(cut)) + ' 15시)' : '<b style="color:#0369A1">확정 전</b> — ' + esc(invShort(cut)) + ' 15시에 확정되니 그 뒤 다시 점검') + '</div>';
    if (!rs.length) { b.innerHTML = h + '<div style="padding:14px;color:#94a3b8">이날 잡힌 재고조사가 없습니다.</div>'; return; }
    h += '<table class="wp-tbl"><thead><tr><th style="width:108px">판정</th><th>거래처</th><th style="width:72px">관리</th><th>거래명세서</th><th style="width:78px">배송일정</th><th style="width:220px">메모</th></tr></thead><tbody>';
    rs.forEach(function(r) {
      var t = r.t;
      var bn = '<a href="/office/sales/branch/' + esc(t.bid) + '" target="_blank" style="color:#0F172A;text-decoration:none;font-weight:600">' + esc(t.name) + '</a>' + (t.comp ? '<div style="font-size:11px;color:#94a3b8">' + esc(t.comp) + '</div>' : '');
      var st = r.ok ? r.own.map(function(o) { return '<a href="/office/order/order/' + esc(o.id) + '" target="_blank" style="color:#1f4e78">#' + esc(o.id) + '</a> ' + esc(o.amt) + (o.zero ? ' <span style="font-size:10.5px;font-weight:700;color:#64748B;background:#F1F5F9;border-radius:3px;padding:0 4px">가짜(₩0)</span>' : '') + ' <span style="color:#94a3b8;font-size:12px">' + esc(o.st) + ' · ' + esc(o.who) + '</span>'; }).join('<br>') :
        (r.sib.length ? '<span style="color:#64748B;font-size:12.5px">같은 기업: ' + r.sib.slice(0, 2).map(function(o) { return '<a href="/office/order/order/' + esc(o.id) + '" target="_blank" style="color:#64748B">' + esc(o.name) + '</a>'; }).join(', ') + (r.sib.length > 2 ? ' 외 ' + (r.sib.length - 2) : '') + '</span>' : '<span style="color:#CBD5E1">-</span>');
      var memo = r.it.m || ((INV.cfg || {})[t.bid] || {}).m || '';
      h += '<tr><td style="white-space:nowrap">' + (r.ok ? '<span style="color:#16A34A;font-weight:700">명세 있음</span>' : '<span style="color:#B45309;font-weight:800">명세 없음</span>') + '</td><td>' + bn + '</td><td style="white-space:nowrap">' + invMgmtTag(t.mgmt) + '</td><td style="line-height:1.6">' + st + '</td><td style="white-space:nowrap">' + (r.sch ? '있음' : '<span style="color:#94a3b8">없음</span>') + '</td><td style="font-size:12.5px;color:#475569">' + esc(memo) + '</td></tr>';
    });
    h += '</tbody></table>';
    b.innerHTML = h;
  }
  function invStExcel() {
    var D = INV_ST.data; if (!D || !D.rows.length) { toast('먼저 점검하세요', '#c0392b'); return; }
    var rows = [['조사일', '판정', '거래처ID', '거래처', '기업', '관리', '명세서번호', '금액', '주문상태', '작업자', '가짜(₩0)', '같은 기업 명세', '배송일정', '메모']];
    D.rows.forEach(function(r) {
      var o = r.own[0] || {}, t = r.t;
      rows.push([D.d, r.ok ? '명세 있음' : '명세 없음', t.bid, t.name, t.comp || '', t.mgmt || '', r.own.map(function(x) { return x.id; }).join(','), o.amt || '', o.st || '', o.who || '', r.own.some(function(x) { return x.zero; }) ? 'Y' : '', r.sib.map(function(x) { return x.name; }).join(', '), r.sch ? '있음' : '없음', r.it.m || ((INV.cfg || {})[t.bid] || {}).m || '']);
    });
    xlsxDownload(rows, null, '명세서 점검', '재고조사_명세서점검_' + D.d + '.xlsx').then(function() { toast('✓ 엑셀 ' + D.rows.length + '곳', '#0a7d47'); }).catch(function(e) { alert('엑셀 생성 실패: ' + ((e && e.message) || e)); });
  }

  /* ---------- 마스터 DB 화면 ---------- */
  INV.mf = INV.mf || { q: '', sel: '대상', mg: '' };
  function invRenderMaster(b) {
    var f = INV.mf, q = f.q.toLowerCase(), ed = INV.canEdit;
    var ts = INV.targets.filter(function(t) {
      if (q && (t.name + t.comp).toLowerCase().indexOf(q) < 0) return false;
      if (f.mg && t.mgmt !== f.mg) return false;
      var ex = invIsExcl(t), k = invKOf(t.bid);
      if (f.sel === '대상') return !ex || k.fq === 'yr';
      if (f.sel === '규칙 있음') return !!(invKText(k) || k.fq || k.att || k.call);
      if (f.sel === '제외') return ex;
      if (f.sel === '영남') return invYnOf(t) || (invKOf(t.bid).rg === '영남x');
      return true;
    });
    ts.sort(function(x, y) { return (invCat(x) - invCat(y)) || (x.comp + x.name).localeCompare(y.comp + y.name, 'ko'); });
    function sel(bid, key, val) { return '<select class="wp-inp __wpInvK" data-b="' + bid + '" data-k="' + key + '" style="height:30px;font-size:12.5px;padding:0 4px;width:100%"' + (ed ? '' : ' disabled') + '>' + INV_K_OPTS[key].map(function(o) { return '<option value="' + o[0] + '"' + (String(val || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }
    function chk(bid, key, val) { return '<input type="checkbox" class="__wpInvKc" data-b="' + bid + '" data-k="' + key + '"' + (val ? ' checked' : '') + (ed ? '' : ' disabled') + '>'; }
    var h = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid #E2E8F0;background:#F8FAFC">' +
      '<input id="__wpInvMq" class="wp-inp" placeholder="거래처·기업 검색" value="' + esc(f.q) + '" style="width:240px;height:32px">' +
      '<select id="__wpInvMs" class="wp-inp" style="height:32px;width:120px">' + ['대상', '규칙 있음', '영남', '제외', '전체'].map(function(x) { return '<option' + (x === f.sel ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>' +
      '<select id="__wpInvMm" class="wp-inp" style="height:32px;width:110px"><option value="">관리종류 전체</option><option' + (f.mg === '밸런스' ? ' selected' : '') + '>밸런스</option><option' + (f.mg === '스타트' ? ' selected' : '') + '>스타트</option></select>' +
      '<span style="color:#64748b;font-size:12.5px">' + ts.length + '곳 · 값을 바꾸면 바로 반영되고 [저장]으로 확정됩니다. 다음 [자동 배치]부터 적용</span>' +
      '<span style="flex:1"></span><button id="__wpInvMx" class="wp-btn gh" style="height:32px">⬇ 마스터 엑셀</button></div>';
    h += '<table class="wp-tbl" style="table-layout:fixed;font-size:12.5px"><thead><tr>' +
      '<th style="width:12%">기업</th><th style="width:19%">거래처</th><th style="width:6%">종류</th><th style="width:7%">배송주기</th>' +
      '<th style="width:7.5%">조사 빈도</th><th style="width:6%">권역</th><th style="width:7%">주차</th><th style="width:5.5%">요일</th><th style="width:8%">배송 기준</th><th style="width:10%">날짜 조건</th><th style="width:7%">묶음</th>' +
      '<th style="width:3.5%;text-align:center">참관</th><th style="width:3.5%;text-align:center">연락</th><th style="width:3.5%;text-align:center">사진</th></tr></thead><tbody>';
    ts.forEach(function(t) {
      var k = invKOf(t.bid), yn = invYnOf(t), sp = invSplitName(t.name), cf = INV.cfg[t.bid] || {};
      var auto = !cf.k && !(cf.ex === 1) && invIsExcl(t) && !cf.yr;
      h += '<tr data-b="' + t.bid + '"' + (invIsExcl(t) && k.fq !== 'yr' ? ' style="opacity:.55"' : '') + '>' +
        '<td style="color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="' + esc(t.comp) + '">' + esc(t.comp) + '</td>' +
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="' + esc(t.name + (cf.m ? '\n메모: ' + cf.m : '')) + '"><b>' + esc(sp.name) + '</b>' + sp.tags.map(function(x) { return ' <span style="font-size:10.5px;color:' + x[1] + ';background:' + x[2] + ';border-radius:3px;padding:0 4px">' + x[0] + '</span>'; }).join('') + '</td>' +
        '<td>' + invMgmtTag(t.mgmt) + '</td>' +
        '<td style="color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(t.cycle || '-') + '</td>' +
        '<td>' + sel(t.bid, 'fq', k.fq) + (auto ? '<div style="font-size:10.5px;color:#94a3b8">자동 제외</div>' : '') + '</td>' +
        '<td>' + sel(t.bid, 'rg', k.rg) + (!k.rg ? '<div style="font-size:10.5px;color:#94a3b8">오피스: ' + (t.yn ? '영남' : '수도권') + '</div>' : '') + '</td>' +
        '<td>' + sel(t.bid, 'wk', k.wk) + '</td><td>' + sel(t.bid, 'dow', k.dow) + '</td><td>' + sel(t.bid, 'pos', k.pos) + '</td>' +
        '<td><div style="display:flex;gap:3px"><input class="wp-inp __wpInvKn" data-b="' + t.bid + '" type="number" min="1" max="31" value="' + esc(k.dn || '') + '" style="height:30px;width:48px;font-size:12.5px;padding:0 4px"' + (ed ? '' : ' disabled') + '>' + sel(t.bid, 'dc', k.dc) + '</div></td>' +
        '<td><input class="wp-inp __wpInvKg" data-b="' + t.bid + '" value="' + esc(k.grp || '') + '" placeholder="기업" style="height:30px;width:100%;font-size:12px;padding:0 5px"' + (ed ? '' : ' disabled') + '></td>' +
        '<td style="text-align:center">' + chk(t.bid, 'att', k.att) + '</td><td style="text-align:center">' + chk(t.bid, 'call', k.call) + '</td><td style="text-align:center">' + chk(t.bid, 'pic', k.pic) + '</td></tr>';
    });
    h += '</tbody></table>';
    b.innerHTML = h;
    function put(bid, key, v) {
      var c = invCfgOf(bid);
      if (!c.k) c.k = JSON.parse(JSON.stringify(invKOf(bid)));
      if (v === '' || v === 0 || v == null) delete c.k[key]; else c.k[key] = v;
      /* 빈도는 기존 제외/연1회 표시와 같이 맞춘다 */
      if (key === 'fq') { c.ex = v === 'ex' ? 1 : 0; c.yr = v === 'yr' ? 1 : 0; if (v) { var it = INV.plan[bid]; if (it && it.s !== 'done' && (v === 'ex' || INV.ym.slice(5) !== '01')) delete INV.plan[bid]; } }
      c.rule = invKText(c.k); c.seen = 1;
      INV.dirty = true; invRenderHead();
    }
    [].forEach.call(b.querySelectorAll('.__wpInvK'), function(x) { x.onchange = function() { put(x.getAttribute('data-b'), x.getAttribute('data-k'), x.value); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvKc'), function(x) { x.onchange = function() { put(x.getAttribute('data-b'), x.getAttribute('data-k'), x.checked ? 1 : 0); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvKn'), function(x) { x.onchange = function() { var n = parseInt(x.value, 10); put(x.getAttribute('data-b'), 'dn', n > 0 && n < 32 ? n : ''); }; });
    [].forEach.call(b.querySelectorAll('.__wpInvKg'), function(x) { x.onchange = function() { put(x.getAttribute('data-b'), 'grp', x.value.trim()); }; });
    var mq = document.getElementById('__wpInvMq'); mq.oninput = function() { f.q = mq.value; clearTimeout(mq._t); mq._t = setTimeout(function() { invRenderMaster(b); var m2 = document.getElementById('__wpInvMq'); if (m2) { m2.focus(); m2.setSelectionRange(m2.value.length, m2.value.length); } }, 250); };
    document.getElementById('__wpInvMs').onchange = function() { f.sel = this.value; invRenderMaster(b); };
    document.getElementById('__wpInvMm').onchange = function() { f.mg = this.value; invRenderMaster(b); };
    document.getElementById('__wpInvMx').onclick = function() {
      var L = function(key, v) { var o = INV_K_OPTS[key].filter(function(x) { return x[0] === String(v || ''); })[0]; return o ? o[1] : ''; };
      var rows = [['branch_id', '기업', '거래처', '관리종류', '배송주기', '조사 빈도', '권역', '주차', '요일', '배송 기준', '날짜 조건', '묶음', '참관', '사전연락', '사진', '메모']];
      INV.targets.forEach(function(t) { var k = invKOf(t.bid), cf = INV.cfg[t.bid] || {}; rows.push([+t.bid, t.comp, t.name, t.mgmt, t.cycle, invIsExcl(t) && !k.fq ? '제외(자동)' : L('fq', k.fq), (k.rg ? L('rg', k.rg) : (t.yn ? '영남' : '수도권')), L('wk', k.wk), L('dow', k.dow), L('pos', k.pos), k.dc && k.dn ? k.dn + L('dc', k.dc) : '', k.grp || '', k.att ? 'Y' : '', k.call ? 'Y' : '', k.pic ? 'Y' : '', cf.m || '']); });
      xlsxDownload(rows, null, '재고조사 마스터', '재고조사_마스터_' + todayStr() + '.xlsx');
    };
  }
  function invRenderNew(b) {
    var nw = INV.targets.filter(function(t) { return invIsNew(t); });
    var fl = INV.targets.filter(function(t) { return !invIsExcl(t) && INV.plan[t.bid] && INV.plan[t.bid].w; });
    var h = '<div style="padding:10px 12px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:12.5px;color:#475569;line-height:1.6"><b>처음 보는 대상 ' + nw.length + '건</b> — 오피스 관리종류가 스타트·밸런스인데 아직 한 번도 확인하지 않은 거래처입니다. 재고조사 대상이 아니면 <b>제외</b>에 체크하세요. 저장하면 다음부터 안 보입니다.<br>' +
      '자동 제외 규칙: 이름에 발주용 · 정산 · 파쇄기 · 프리오더 · 위펀 · 테스트 가 들어가거나 주기가 계획일정없음·수기일정생성이면 기본 제외(체크 해제로 되살릴 수 있음).</div>';
    h += '<table class="wp-tbl">' + INV_TH + '<tbody>' + nw.map(invRowHtml).join('') + '</tbody></table>';
    if (nw.length && INV.canEdit) h += '<div style="padding:8px 12px;border-bottom:1px solid #E2E8F0"><button id="__wpInvSeen" class="wp-btn gh" style="border-color:#0a7d47;color:#0a7d47">✓ 위 ' + nw.length + '건 확인 완료 (다음부터 처음 보는 대상에서 제외)</button> <span style="font-size:12px;color:#94a3b8">누른 뒤 [저장]해야 반영됩니다</span></div>';
    h += '<div style="padding:10px 12px;background:#FEF2F2;border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0;font-size:12.5px;color:#991B1B"><b>검토 필요 ' + fl.length + '건</b> — 규칙과 배송일이 안 맞거나 같은 기업끼리 날짜를 못 맞춘 건입니다. 조사일을 직접 고르면 표시가 사라집니다.</div>';
    h += '<table class="wp-tbl">' + INV_TH + '<tbody>' + fl.map(invRowHtml).join('') + '</tbody></table>';
    b.innerHTML = h;
    invBindRows(b);
    var sb = document.getElementById('__wpInvSeen'); if (sb) sb.onclick = function() { if (!confirm(nw.length + '건을 확인 완료로 표시합니다. 제외할 곳은 먼저 체크했는지 확인하세요.')) return; nw.forEach(function(t) { var c = invCfgOf(t.bid); c.seen = 1; if (!c.n) c.n = t.name; }); INV.dirty = true; invRender(); };
  }
  /* 달력 칩 클릭 — 작은 편집창 */
  function invEditor(bid) {
    var t = invTargetMap()[bid]; if (!t) return;
    var old = document.getElementById('__wpInvEd'); if (old) old.remove();
    var it = INV.plan[bid] || (INV.plan[bid] = {}), cf = INV.cfg[bid] || {}, ds = invDs(bid);
    var LK = invLocked();
    var box = document.createElement('div'); box.id = '__wpInvEd';
    box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);background:#fff;border:1px solid #CBD5E1;border-radius:10px;box-shadow:0 24px 60px rgba(2,8,20,.35);padding:16px 18px;z-index:2147483647;font-size:13.5px';
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><b style="font-size:15px">' + esc(t.name) + '</b><div style="color:#94a3b8;font-size:12px">' + esc(t.comp) + ' · ' + esc(t.mgmt) + ' · ' + esc(t.cycle || '-') + (INV.prev && INV.prev[bid] && INV.prev[bid].d ? ' · 전월 조사 ' + invShort(INV.prev[bid].d) : '') + '</div></div><button id="__wpInvEdX" class="wp-act">✕</button></div>' +
      (it.w ? '<div style="color:#DC2626;font-size:12.5px;margin-top:6px">⚠ ' + esc(it.w) + '</div>' : '') + (it.i ? '<div style="color:#64748b;font-size:12px;margin-top:4px">' + esc(it.i) + '</div>' : '') +
      (LK ? '<div style="margin-top:8px;padding:8px 10px;background:#FEF3C7;border:1px solid #FCD34D;border-radius:7px;font-size:12.5px;color:#92400E">🔒 확정된 일정입니다. 날짜·제외를 바꾸면 <b>변경 요청</b>으로 접수되고 물류팀 승인 후 월력표에 반영됩니다. 상태·메모는 바로 저장됩니다.</div>' : '') +
      '<div style="margin-top:10px;font-weight:600;font-size:12.5px;color:#475569">조사일 (이달 배송일 중 선택)</div><div style="margin-top:4px">' + (ds.length ? ds.map(function(d) { return '<button class="wp-day __wpInvEdD' + (it.d === d ? ' on' : '') + '" data-d="' + d + '">' + invShort(d) + '</button>'; }).join('') : '<span style="color:#b45309">이달 배송 없음</span>') + ' <input type="date" id="__wpInvEdDI" class="wp-inp" style="height:28px;width:150px;font-size:12.5px;vertical-align:middle" title="배송일이 아닌 날짜를 직접 지정" value="' + esc(it.d && ds.indexOf(it.d) < 0 ? it.d : '') + '">' + (it.d ? ' <button id="__wpInvEdDel" class="wp-day" style="border-color:#DC2626;color:#DC2626" title="이달 조사에서 뺍니다(미실시). 대상에서는 안 빠집니다">✕ 이달 삭제</button>' : '') + '</div>' +
      '<div class="wp-fld"><span style="width:70px">상태</span><select id="__wpInvEdS" class="wp-inp" style="height:35px"><option value=""' + (!it.s ? ' selected' : '') + '>예정</option><option value="done"' + (it.s === 'done' ? ' selected' : '') + '>완료</option><option value="skip"' + (it.s === 'skip' ? ' selected' : '') + '>미실시</option></select></div>' +
      '<div class="wp-fld"><span style="width:70px">규칙</span><input id="__wpInvEdR" class="wp-inp" style="height:35px" value="' + esc(cf.rule || '') + '" placeholder="3주차 · 마지막 배송 · 25일 전 · 21일 고정 · 21일 근처 · 묶음:이름"></div>' +
      '<div class="wp-fld"><span style="width:70px">메모</span><input id="__wpInvEdM" class="wp-inp" style="height:35px" value="' + esc(it.m || cf.m || '') + '" placeholder="참관 필요 · 사전 연락 등"></div>' +
      (LK ? '<div class="wp-fld"><span style="width:70px">요청 사유</span><input id="__wpInvEdWhy" class="wp-inp" style="height:35px" placeholder="예: 고객사 요청으로 날짜 변경"></div>' : '') +
      '<div style="display:flex;justify-content:space-between;margin-top:8px"><span><label style="font-size:12.5px;color:#475569;margin-right:12px"><input type="checkbox" id="__wpInvEdX2"' + ((INV.cfg[bid] || {}).ex === 1 || (!(INV.cfg[bid] || {}).yr && invIsExcl(t)) ? ' checked' : '') + '> 재고조사 대상에서 제외</label><label style="font-size:12.5px;color:#475569"><input type="checkbox" id="__wpInvEdY"' + ((INV.cfg[bid] || {}).yr ? ' checked' : '') + '> 연1회(1월만)</label></span><button id="__wpInvEdOk" class="wp-btn pri">적용</button></div>';
    (document.getElementById('__wp') || document.body).appendChild(box);
    var pick = it.d;
    [].forEach.call(box.querySelectorAll('.__wpInvEdD'), function(bt) { bt.onclick = function() { pick = bt.getAttribute('data-d'); [].forEach.call(box.querySelectorAll('.__wpInvEdD'), function(x) { x.className = 'wp-day __wpInvEdD' + (x === bt ? ' on' : ''); }); }; });
    document.getElementById('__wpInvEdX').onclick = function() { box.remove(); };
    var delB = document.getElementById('__wpInvEdDel'); if (delB) delB.onclick = function() { pick = ''; [].forEach.call(box.querySelectorAll('.__wpInvEdD'), function(x) { x.className = 'wp-day __wpInvEdD'; }); delB.className = 'wp-day on'; delB.style.background = '#DC2626'; delB.style.borderColor = '#DC2626'; delB.style.color = '#fff'; };
    document.getElementById('__wpInvEdDI').onchange = function() { var v = this.value; if (v && v.slice(0, 7) === INV.ym) { pick = v; [].forEach.call(box.querySelectorAll('.__wpInvEdD'), function(x) { x.className = 'wp-day __wpInvEdD'; }); } else if (v) { toast('이달(' + INV.ym + ') 날짜만 됩니다', '#c0392b'); this.value = ''; } };
    document.getElementById('__wpInvEdOk').onclick = function() {
      if (!INV.canEdit) { toast('수정 권한이 없습니다', '#c0392b'); return; }
      if (LK) {
        /* 확정 후: 날짜·제외 변경은 요청으로. 상태·메모·규칙은 바로 */
        var exNow = (INV.cfg[bid] || {}).ex === 1 || (!(INV.cfg[bid] || {}).yr && invIsExcl(t));
        var exNew = document.getElementById('__wpInvEdX2').checked;
        var kind = exNew && !exNow ? '삭제' : (pick !== it.d ? (it.d ? (pick ? '변경' : '삭제') : '추가') : '');
        if (!exNew && exNow && pick) kind = '추가';
        it.s = document.getElementById('__wpInvEdS').value; it.m = document.getElementById('__wpInvEdM').value.trim();
        var c0 = invCfgOf(bid); c0.rule = document.getElementById('__wpInvEdR').value.trim(); c0.m = it.m; INV.dirty = true;
        if (!kind) { box.remove(); invRender(); return; }
        var why = (document.getElementById('__wpInvEdWhy').value || '').trim();
        if (!confirm('[재고조사 ' + kind + ' 요청]\n' + t.name + '\n' + invShort2(it.d) + ' → ' + (kind === '삭제' ? '이달 미실시' : invShort2(pick)) + '\n\n물류팀 승인 후 월력표에 반영됩니다. 요청할까요?')) return;
        var okb = document.getElementById('__wpInvEdOk'); okb.disabled = true; okb.textContent = '요청 중…';
        invSubmitReq(t, kind, it.d, kind === '삭제' ? '' : pick, why).then(function() { toast('✓ ' + kind + ' 요청 접수 · 물류팀 승인 대기', '#0a7d47'); box.remove(); invRender(); invCountReqs(); }).catch(function(e) { okb.disabled = false; okb.textContent = '적용'; alert('요청 실패: ' + ((e && e.message) || e)); });
        return;
      }
      if (pick !== it.d) { it.d = pick; it.a = 'm'; it.w = ''; it.i = pick ? (it.i || '') : '이달 삭제 (' + (REQ.name || '') + ')'; }
      it.s = pick ? document.getElementById('__wpInvEdS').value : 'skip';
      it.m = document.getElementById('__wpInvEdM').value.trim();
      var c = invCfgOf(bid); c.rule = document.getElementById('__wpInvEdR').value.trim(); c.m = it.m;
      c.ex = document.getElementById('__wpInvEdX2').checked ? 1 : 0; c.yr = document.getElementById('__wpInvEdY').checked ? 1 : 0; if (c.ex || (c.yr && INV.ym.slice(5) !== '01')) delete INV.plan[bid];
      INV.dirty = true; box.remove(); invRender();
    };
  }
  function invExcel() {
    if (!INV.targets) return;
    var ym = INV.ym, tm = invTargetMap(), nd = invMonthDays(ym);
    ensureExcel().then(function() {
      var wb = new ExcelJS.Workbook();
      var ws = wb.addWorksheet(ym.slice(2, 4) + '년 ' + (+ym.slice(5)) + '월 재고조사');
      var byDay = {};
      Object.keys(INV.plan).forEach(function(bid) { var it = INV.plan[bid]; if (!it || !it.d || !tm[bid] || invIsExcl(tm[bid])) return; (byDay[it.d] = byDay[it.d] || []).push(tm[bid]); });
      Object.keys(byDay).forEach(function(k) { byDay[k] = invSortDay(byDay[k]).map(function(t) { return t.name + ((INV.plan[t.bid] || {}).s === 'done' ? ' ✓' : ''); }); });
      ws.addRow(['', (+ym.slice(5)) + '월 재고조사 일정']);
      var hr = ws.addRow(['', '월', '화', '수', '목', '금', '', '메모']);
      hr.eachCell(function(c) { c.font = { bold: true }; c.alignment = { horizontal: 'center' }; });
      var p = ym.split('-'); var first = new Date(+p[0], +p[1] - 1, 1); var off = (first.getDay() + 6) % 7; if (off >= 5) off -= 7;
      var weeks = invWeekRow(ym + '-' + ('0' + nd).slice(-2));
      for (var w = 0; w < weeks; w++) {
        var nums = [''], names = [''];
        for (var dow = 0; dow < 5; dow++) { var dom = w * 7 + dow - off + 1; if (dom < 1 || dom > nd) { nums.push(''); names.push(''); continue; } var ymd = ym + '-' + ('0' + dom).slice(-2); nums.push(dom); names.push((HOLIDAYS[ymd] ? '휴무\n' : '') + (byDay[ymd] || []).join('\n')); }
        nums.push(''); nums.push('메모'); ws.addRow(nums).eachCell(function(c) { c.font = { bold: true }; });
        var r = ws.addRow(names); r.eachCell({ includeEmpty: true }, function(c) { c.alignment = { wrapText: true, vertical: 'top' }; });
      }
      ws.getColumn(1).width = 3; for (var i = 2; i <= 6; i++) ws.getColumn(i).width = 36; ws.getColumn(8).width = 30;
      var ws2 = wb.addWorksheet('목록');
      ws2.addRow(['기업', '거래처', 'branch_id', '관리종류', '배송주기', '이달 배송일', '조사일', '상태', '규칙', '메모', '검토']).eachCell(function(c) { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } }; });
      INV.targets.filter(function(t) { return !invIsExcl(t); }).sort(function(x, y) { var a = (INV.plan[x.bid] || {}).d || '9', c = (INV.plan[y.bid] || {}).d || '9'; return a < c ? -1 : a > c ? 1 : 0; }).forEach(function(t) {
        var it = INV.plan[t.bid] || {}, cf = INV.cfg[t.bid] || {};
        ws2.addRow([t.comp, t.name, +t.bid, t.mgmt, t.cycle, invDs(t.bid, ym).join(', '), it.d || '', it.s === 'done' ? '완료' : it.s === 'skip' ? '미실시' : '예정', cf.rule || '', it.m || cf.m || '', it.w || '']);
      });
      [14, 40, 10, 9, 18, 40, 12, 7, 20, 30, 30].forEach(function(w, i) { ws2.getColumn(i + 1).width = w; });
      return wb.xlsx.writeBuffer();
    }).then(function(buf) {
      var blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '재고조사_' + ym + '.xlsx'; document.body.appendChild(a); a.click();
      setTimeout(function() { a.remove(); URL.revokeObjectURL(a.href); }, 1200);
    });
  }

  /* ================= 배송취소 (요청자 작업요청 → 관리자 월별 사유 통계) =================
     요청자: [거래처 조회 · 요청] → ＋ 작업 요청 → 배송취소 (취소 배송일 · 사유 · 상세)
       - 사유마다 귀책(고객사/위펀/기타)을 같이 저장 → 월별 누적 통계 (생산성 보고용, 2026-10 이상진m 요청)
       - 승인 시: 발주 전 날짜는 오피스 배송일정 삭제 / 발주 마감 지난 날짜는 일정 유지(출고 취소는 물류팀 직접) / 지난 날짜는 기록만
     관리자: [배송취소 통계] — 취소 배송일 기준 월 집계(사유·귀책·시점), 최근 6개월 추이, 엑셀
     사유 목록: 게시판 type=dcx 'reasons' (관리자 [사유 관리]에서 수정) · 없으면 DC_REASONS0 */
  var DC = { reasons: null, at: 0, ym: '', data: null, win: null, dataAt: 0, busy: false, err: '', seq: 0 };
  var DC_GROUPS = ['고객사', '위펀', '기타'];
  var DC_GCOL = { '고객사': '#0369A1', '위펀': '#B45309', '기타': '#64748B' };
  var DC_PH = [['발주전', '발주 전'], ['발주후', '발주 후'], ['당일', '당일'], ['사후', '사후 등록']];

  function dcClean(s) { return String(s == null ? '' : s).replace(/[·•]/g, ',').replace(/\s+/g, ' ').trim().slice(0, 200); }
  function dcDates(s) {
    var seen = {}, out = [];
    String(s || '').split(',').forEach(function(x) { x = x.trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(x) && !seen[x]) { seen[x] = 1; out.push(x); } });
    return out.sort();
  }
  function dcMdw(d) { return (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)) + '(' + dowOf(d) + ')'; }
  function dcMd(arr) { return arr.map(function(d) { return (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)); }).join(','); }
  function dcPhLabel(p) { for (var i = 0; i < DC_PH.length; i++) { if (DC_PH[i][0] === p) return DC_PH[i][1]; } return p || ''; }
  function dcNormReasons(list) {
    var seen = {}, out = [];
    (list || []).forEach(function(x) {
      if (!x) return;
      var r = dcClean(x.r).slice(0, 40), g = DC_GROUPS.indexOf(x.g) > -1 ? x.g : '기타';
      if (!r || seen[r]) return;
      seen[r] = 1; out.push({ g: g, r: r });
    });
    if (out.length && !out.some(function(x) { return /^기타/.test(x.r); })) out.push({ g: '기타', r: '기타(직접 입력)' });
    return out;
  }
  function dcReasonOf(r) { var l = DC.reasons || DC_REASONS0; for (var i = 0; i < l.length; i++) { if (l[i].r === r) return l[i]; } return null; }
  function dcSetOpts(list) { var sp = ACTIONS['배송취소']; if (sp && sp.fields && sp.fields[1]) sp.fields[1].opts = list.map(function(x) { return x.r; }); }
  function dcReady() { return !!DC.reasons && Date.now() - DC.at < 600000; }
  function dcReasonPost(ps) {
    var c = (ps || []).filter(function(x) { return x && x.title === 'reasons'; });
    c.sort(function(a, b) { return (+b.id || 0) - (+a.id || 0); });
    return c[0] || null;
  }
  /* 사유 목록 — 실패해도 기본값으로 연다 (요청 접수가 사유 목록 때문에 막히면 안 된다) */
  function dcLoadReasons(force) {
    if (!force && dcReady()) return Promise.resolve(DC.reasons);
    return boardList('dcx').then(function(ps) {
      var p = dcReasonPost(ps), list = null;
      if (p) { try { list = dcNormReasons(JSON.parse(p.body || '[]')); } catch (e) { list = null; } }
      return (list && list.length) ? list : DC_REASONS0.slice();
    }).catch(function() { return DC.reasons || DC_REASONS0.slice(); }).then(function(list) {
      DC.reasons = list; DC.at = Date.now(); dcSetOpts(list);
      return list;
    });
  }
  function dcSaveReasons(list) {
    var body = JSON.stringify(list);
    return boardList('dcx').then(function(ps) {
      var p = dcReasonPost(ps);
      var extra = (ps || []).filter(function(x) { return x && x.title === 'reasons' && (!p || String(x.id) !== String(p.id)); });
      return (p ? boardEdit(p.id, 'reasons', body) : boardAdd('dcx', 'reasons', body)).then(function() {
        var ch = Promise.resolve();
        extra.forEach(function(x) { ch = ch.then(function() { return boardDelete(x.id).catch(function() {}); }); });
        return ch;
      });
    }).then(function() { DC.reasons = list; DC.at = Date.now(); dcSetOpts(list); });
  }

  /* ---- 요청 폼 ---- */
  function dcGuideHtml() {
    return '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:9px 12px;font-size:12.5px;color:#475569;line-height:1.7;margin:2px 0 6px">' +
      '잡혀 있던 배송을 고객사·물류 사정으로 <b>안 하게 된 건</b>을 사유와 함께 남깁니다 (월별 사유 통계).<br>' +
      '발주 전 날짜는 승인되면 오피스 배송일정이 삭제되고, 발주 마감(배송일 2영업일 전 15시)이 지난 날짜도 접수됩니다 — 출고 취소는 물류팀이 처리합니다.<br>' +
      '<span style="color:#94A3B8">주기 변경·해지·잘못 만든 일정 정리는 [배송일정삭제]로 요청하세요.</span></div>';
  }
  /* 사유 드롭다운을 귀책별 묶음(optgroup)으로 다시 그린다. 목록에 없는 기존 값(이름이 바뀐 사유)은 그대로 살린다 */
  function dcDecorate(keep) {
    var sel = document.getElementById('__wpf_취소사유'); if (!sel) return;
    var list = DC.reasons || DC_REASONS0, cur = sel.value || keep || '';
    var h = '<option value="">사유 선택</option>';
    DC_GROUPS.forEach(function(g) {
      var xs = list.filter(function(x) { return x.g === g; });
      if (!xs.length) return;
      h += '<optgroup label="' + esc(g === '기타' ? '기타' : g + ' 사유') + '">' + xs.map(function(x) { return '<option value="' + esc(x.r) + '">' + esc(x.r) + '</option>'; }).join('') + '</optgroup>';
    });
    if (cur && !list.some(function(x) { return x.r === cur; })) h += '<option value="' + esc(cur) + '">' + esc(cur) + '</option>';
    sel.innerHTML = h; sel.value = cur;
    var dt = document.getElementById('__wpf_상세사유'); if (dt) dt.placeholder = '예: 창립기념일 전사 휴무 / 재고 3박스 남음 (기타면 필수)';
  }
  /* 날짜만 고르고 [+ 추가]를 안 누른 채 제출해도 그 날짜를 넣는다 */
  function dcAutoAdd() {
    var pk = document.getElementById('__wpf_취소배송일_pick'), ab = document.getElementById('__wpf_취소배송일_add');
    if (pk && pk.value && ab) ab.click();
  }
  /* 수정(수정승인·다시요청)으로 열 때 날짜 칩을 되살린다 — 숨김칸 값만 넣으면 칩 목록과 어긋난다 */
  function dcPrefillDates(prefill) {
    var pk = document.getElementById('__wpf_취소배송일_pick'), ab = document.getElementById('__wpf_취소배송일_add');
    if (!pk || !ab) return;
    dcDates(detailGet(prefill, '취소배송일')).forEach(function(d) { pk.value = d; ab.click(); });
  }
  function dcCheck(vals) {
    var raw = String(vals['취소배송일'] || ''), ds = dcDates(raw);
    if (!ds.length) return '취소할 배송일을 1개 이상 넣어주세요. (날짜를 고르고 [+ 추가])';
    var bad = raw.split(',').map(function(x) { return x.trim(); }).filter(function(x) { return x && !/^\d{4}-\d{2}-\d{2}$/.test(x); });
    if (bad.length) return '날짜 형식을 확인하세요: ' + bad.join(', ');
    var far = ds.filter(function(d) { var g = dayGap(d); return g < -62 || g > 120; });
    if (far.length) return '날짜를 확인하세요: ' + far.join(', ') + '\n(지난 2개월 ~ 앞으로 4개월 안의 배송만 접수합니다)';
    if (!vals['취소사유']) return '취소 사유를 고르세요.';
    if (/^기타/.test(vals['취소사유']) && !dcClean(vals['상세사유'])) return '사유가 기타면 상세 사유를 적어주세요.';
    return '';
  }
  /* 요청내용(detail) — '키: 값 · 키: 값' 포맷. 값 안의 가운뎃점은 쉼표로 바꾼다 (detailGet 구분자) */
  function dcDetail(vals, br, prefill) {
    var rs = dcClean(vals['취소사유']), ro = dcReasonOf(rs);
    var g = ro ? ro.g : (detailGet(prefill || '', '귀책') || '기타');
    var parts = ['취소배송일: ' + dcDates(vals['취소배송일']).join(','), '취소사유: ' + rs, '귀책: ' + g];
    var dt = dcClean(vals['상세사유']); if (dt) parts.push('상세사유: ' + dt);
    var co = dcClean((br && br.course) || detailGet(prefill || '', '코스')); if (co && co !== '-') parts.push('코스: ' + co);
    return parts.join(' · ');
  }
  /* 거래처의 날짜별 배송일정 상태 { 'YYYY-MM-DD': { ord: 발주생성 여부 } } — 못 읽으면 null */
  function dcDateStates(br) {
    if (!br || !br.id) return Promise.resolve(null);
    return resolveSid(br.id, br.name).then(function(ids) {
      if (!ids.length) return {};
      return getScheduleEvents(ids[0]).then(function(evs) {
        var m = {};
        (evs || []).forEach(function(e) { var x = m[e.deliveryDate] || (m[e.deliveryDate] = { ord: 0 }); if (e.orderId) x.ord = 1; });
        return m;
      });
    }).catch(function() { return null; });
  }
  /* 제출 직전 확인 — 날짜마다 승인되면 어떻게 처리되는지 보여준다. mode: quiet(관리자 수정) / direct(관리자 바로 반영) / submit */
  function dcPrepare(br, vals, mode, prefill) {
    var detail = dcDetail(vals, br, prefill);
    if (mode === 'quiet') return Promise.resolve(detail);
    var ds = dcDates(vals['취소배송일']), js = /조식/.test(String(br.name || ''));
    return (js ? Promise.resolve(null) : dcDateStates(br)).then(function(m) {
      var t = todayStr();
      var lines = ds.map(function(d) {
        var s;
        if (js) s = '조식 건 · 기록만 (일정은 조식팀)';
        else if (d < t) s = '지난 날짜 · 기록만';
        else if (m && !m[d]) s = '배송일정 없음 · 기록만';
        else if ((m && m[d] && m[d].ord) || isOrderLocked(d)) s = '발주 마감 지남 · 일정 유지, 출고 취소는 물류팀';
        else s = '발주 전 · ' + (mode === 'direct' ? '오피스 배송일정 바로 삭제' : '승인되면 오피스 배송일정 삭제');
        return '· ' + dcMdw(d) + ' — ' + s;
      });
      var ro = dcReasonOf(vals['취소사유']);
      var msg = '[배송취소] ' + (br.name || '') + '\n사유: ' + vals['취소사유'] + (ro ? ' (' + ro.g + ')' : '') + (dcClean(vals['상세사유']) ? '\n상세: ' + dcClean(vals['상세사유']) : '') + '\n\n' + lines.join('\n') + '\n\n' +
        (mode === 'direct' ? '물류팀 계정이라 승인 없이 바로 반영합니다. 진행할까요?' : '제출할까요?');
      return confirm(msg) ? detail : null;
    });
  }
  /* 승인 확인창 문구 (동기) */
  function dcApproveMsg(it) {
    var ds = dcDates(detailGet(it.detail, '취소배송일')), t = todayStr(), js = /조식/.test(String(it.branchName || ''));
    var lines = ds.map(function(d) {
      var s = js ? '조식 건 → 기록만' : (d < t ? '지난 날짜 → 기록만' : (isOrderLocked(d) ? '발주 마감 지남 → 일정 유지 (출고 취소는 직접)' : '발주 전 → 오피스 배송일정 삭제'));
      return '· ' + dcMdw(d) + ' — ' + s;
    });
    var dt = detailGet(it.detail, '상세사유');
    return '[배송취소] 확인 처리\n' + (it.branchName || '') + '\n사유: ' + (detailGet(it.detail, '취소사유') || '-') + (dt ? ' (' + dt + ')' : '') + '\n\n' + lines.join('\n') +
      '\n\n배송일정이 없는 날짜는 기록만 남습니다.\n진행할까요?';
  }
  /* 승인 = 실제 처리 (runActionCore). 발주 전 날짜만 오피스 일정을 지우고 나머지는 기록만 — 승인 자체는 막지 않는다 */
  function dcApply(it) {
    var ds = dcDates(detailGet(it.detail, '취소배송일'));
    if (!ds.length) return Promise.reject(new Error('취소배송일 없음'));
    if (/조식/.test(String(it.branchName || ''))) return Promise.resolve('조식 건 · 오피스 미반영(조식팀 처리) · 취소 기록');
    if (!it.branchId) return Promise.resolve('거래처ID 없음 · 취소 기록만');
    return resolveSid(it.branchId, it.branchName).then(function(ids) {
      if (!ids.length) return '스낵24 서비스 없음 · 취소 기록만';
      var sid = ids[0];
      return getScheduleEvents(sid).then(function(evs) {
        var t = todayStr(), del = [], keep = [], none = [], past = [], ch = Promise.resolve();
        ds.forEach(function(d) {
          var ev = (evs || []).filter(function(e) { return e.deliveryDate === d; });
          if (d < t) { past.push(d); return; }
          if (!ev.length) { none.push(d); return; }
          if (ev.some(function(e) { return !!e.orderId; }) || isOrderLocked(d)) { keep.push(d); return; }
          ev.forEach(function(e) { ch = ch.then(function() { return deleteDelivery(sid, e.orderScheduleId, d); }); });
          del.push(d);
        });
        return ch.then(function() {
          var n = [];
          if (del.length) n.push(dcMd(del) + ' 일정삭제');
          if (keep.length) n.push(dcMd(keep) + ' 발주 후 · 일정 유지(출고 취소 직접)');
          if (none.length) n.push(dcMd(none) + ' 일정 없음');
          if (past.length) n.push(dcMd(past) + ' 지난 날짜 기록');
          return n.join(' · ') || '취소 기록';
        });
      });
    });
  }

  /* ---------- 배송취소 통계 (관리자) ---------- */
  function dcYmAdd(ym, n) { var p = ym.split('-'); var d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function dcLastDay(ym) { var p = ym.split('-'); return ('0' + new Date(+p[0], +p[1], 0).getDate()).slice(-2); }
  /* 취소 시점 — 요청 시각 기준. 발주 마감 = 배송일 2영업일 전 15시 (cutoffMinDate 와 같은 규칙) */
  function dcPhase(d, ts) {
    var t = String(ts || '').replace('T', ' ').slice(0, 16), td = t.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(td) || td > d) return '사후';
    if (td === d) return '당일';
    return t < subWorkdays(d, 2) + ' 15:00' ? '발주전' : '발주후';
  }
  /* 요청 → 날짜별 기록. 반려·요청취소 제외, 같은 거래처·같은 날 중복은 하나(완료 우선 → 나중 요청) */
  function dcRecords(items) {
    var best = {};
    (items || []).forEach(function(it) {
      if (!it || it.action !== '배송취소' || it.status === '반려' || it.status === '취소') return;
      var dt = it.detail || '', rs = detailGet(dt, '취소사유') || '(미기재)';
      var g = detailGet(dt, '귀책') || ((dcReasonOf(rs) || {}).g) || '기타';
      if (DC_GROUPS.indexOf(g) < 0) g = '기타';
      dcDates(detailGet(dt, '취소배송일')).forEach(function(d) {
        var k = (it.branchId || it.branchName || '') + '|' + d;
        var rec = { d: d, ym: d.slice(0, 7), it: it, r: rs, g: g, ph: dcPhase(d, it.ts), memo: detailGet(dt, '상세사유'), co: detailGet(dt, '코스'), done: it.status === '완료' };
        var o = best[k];
        if (!o || (rec.done && !o.done) || (rec.done === o.done && String(it.ts || '') > String(o.it.ts || ''))) best[k] = rec;
      });
    });
    var out = Object.keys(best).map(function(k) { return best[k]; });
    out.sort(function(a, b) { return a.d < b.d ? -1 : (a.d > b.d ? 1 : String(a.it.branchName || '').localeCompare(String(b.it.branchName || ''), 'ko')); });
    return out;
  }
  function dcSum(recs) {
    var s = { n: recs.length, br: 0, g: {}, ph: {}, rs: {}, late: 0, wait: 0 }, bm = {};
    DC_GROUPS.forEach(function(g) { s.g[g] = 0; });
    recs.forEach(function(x) {
      bm[x.it.branchId || x.it.branchName || ''] = 1;
      s.g[x.g] = (s.g[x.g] || 0) + 1;
      s.ph[x.ph] = (s.ph[x.ph] || 0) + 1;
      var k = x.g + '|' + x.r, o = s.rs[k] || (s.rs[k] = { g: x.g, r: x.r, n: 0, ph: {} });
      o.n++; o.ph[x.ph] = (o.ph[x.ph] || 0) + 1;
      if (x.ph === '발주후' || x.ph === '당일') s.late++;
      if (!x.done) s.wait++;
    });
    s.br = Object.keys(bm).length;
    return s;
  }
  function dcPct(a, b) { return b ? Math.round(a / b * 100) + '%' : '-'; }
  function dcRsRows(s) {
    var rows = Object.keys(s.rs).map(function(k) { return s.rs[k]; });
    rows.sort(function(a, b) { var ga = DC_GROUPS.indexOf(a.g), gb = DC_GROUPS.indexOf(b.g); return ga !== gb ? ga - gb : (b.n - a.n || String(a.r).localeCompare(String(b.r), 'ko')); });
    return rows;
  }
  function dcMonths(ym) { var a = []; for (var i = 5; i >= 0; i--) a.push(dcYmAdd(ym, -i)); return a; }
  /* 요청 목록은 요청일 기준으로만 걸러진다(서버) → 6개월 추이 + 늦게 남긴 사후 등록까지 덮도록 앞뒤로 넉넉히 */
  function dcWindow(ym) {
    var e = dcYmAdd(ym, 2), to = e + '-' + dcLastDay(e), t = todayStr();
    return { from: dcYmAdd(ym, -6) + '-01', to: to > t ? t : to };
  }

  function viewDcStat() {
    if (!DC.ym) DC.ym = todayStr().slice(0, 7);
    VIEW.innerHTML = '<div id="__wpDcHead"></div><div id="__wpDcBody"></div>';
    dcStatLoad(false);
  }
  function dcStatLoad(force) {
    var w = dcWindow(DC.ym);
    if (!force && DC.data && DC.win && DC.win.from <= w.from && DC.win.to >= w.to && Date.now() - DC.dataAt < 300000) { dcStatRender(); return; }
    var seq = ++DC.seq; DC.busy = true; DC.err = ''; dcStatRender();
    Promise.all([listReq({ from: w.from, to: w.to }), dcLoadReasons(false)]).then(function(r) {
      if (seq !== DC.seq) return;
      DC.data = (r[0] || []).filter(function(it) { return it && it.action === '배송취소'; });
      DC.win = w; DC.dataAt = Date.now(); DC.busy = false; dcStatRender();
    }).catch(function(e) {
      if (seq !== DC.seq) return;
      DC.busy = false; DC.err = (e && e.message) || String(e); dcStatRender();
    });
  }
  function dcStatRender() {
    var h = document.getElementById('__wpDcHead'), b = document.getElementById('__wpDcBody');
    if (!h || !b) return;
    var ym = DC.ym, maxYm = dcYmAdd(todayStr().slice(0, 7), 2);
    h.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">' +
      '<button id="__wpDcPrev" class="wp-btn gh" style="padding:0 11px">◀</button><b style="font-size:17px;min-width:92px;text-align:center">' + esc(ym) + '</b><button id="__wpDcNext" class="wp-btn gh" style="padding:0 11px"' + (ym >= maxYm ? ' disabled' : '') + '>▶</button>' +
      '<button id="__wpDcRe" class="wp-btn gh"' + (DC.busy ? ' disabled' : '') + '>' + (DC.busy ? '불러오는 중…' : '↻ 다시 조회') + '</button>' +
      '<span style="flex:1"></span>' +
      (IS_ADMIN ? '<button id="__wpDcRs" class="wp-btn gh">사유 관리</button>' : '') +
      '<button id="__wpDcXls" class="wp-btn gh"' + (DC.data && !DC.busy ? '' : ' disabled') + '>⬇ 엑셀</button></div>' +
      '<div class="wp-meta" style="margin:0 0 8px;padding:8px 12px;font-size:12.5px">취소 <b>배송일</b> 기준 월 집계 · 대기·완료 건 (반려·요청취소 제외, 같은 거래처·같은 날 중복은 1건) · 시점 = 요청 시각 기준: 발주 마감(배송일 2영업일 전 15시) 전이면 <b>발주 전</b>, 지나서면 <b>발주 후</b>, 배송 당일이면 <b>당일</b>, 배송일 뒤에 남기면 <b>사후 등록</b></div>';
    document.getElementById('__wpDcPrev').onclick = function() { DC.ym = dcYmAdd(DC.ym, -1); dcStatLoad(false); };
    document.getElementById('__wpDcNext').onclick = function() { if (DC.ym >= maxYm) return; DC.ym = dcYmAdd(DC.ym, 1); dcStatLoad(false); };
    document.getElementById('__wpDcRe').onclick = function() { dcStatLoad(true); };
    document.getElementById('__wpDcXls').onclick = dcExcel;
    var rsb = document.getElementById('__wpDcRs'); if (rsb) rsb.onclick = dcReasonEditor;
    if (DC.busy) { b.innerHTML = '<div style="padding:14px;color:#94a3b8">불러오는 중… (최근 몇 달 요청을 한 번에 읽어 몇 초 걸립니다)</div>'; return; }
    if (DC.err) { b.innerHTML = '<div style="padding:14px;color:#b00">불러오기 실패: ' + esc(DC.err) + ' — [↻ 다시 조회]를 눌러주세요.</div>'; return; }
    if (!DC.data) { b.innerHTML = ''; return; }
    var all = dcRecords(DC.data), recs = all.filter(function(x) { return x.ym === ym; }), s = dcSum(recs);
    function tile(label, val, sub, col) {
      return '<div style="flex:1;min-width:150px;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:12px 14px">' +
        '<div style="font-size:12px;color:#64748B;font-weight:600">' + label + '</div>' +
        '<div style="margin-top:4px;font-size:21px;font-weight:800;color:' + (col || '#0F172A') + ';font-variant-numeric:tabular-nums">' + val + '</div>' +
        '<div style="font-size:11.5px;color:#94A3B8;margin-top:2px">' + sub + '</div></div>';
    }
    var html = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
      tile('취소 배송', s.n + '건', '거래처 ' + s.br + '곳' + (s.wait ? ' · 처리 대기 ' + s.wait + '건' : '')) +
      tile('고객사 사유', s.g['고객사'] + '건', dcPct(s.g['고객사'], s.n), DC_GCOL['고객사']) +
      tile('위펀 사유', s.g['위펀'] + '건', dcPct(s.g['위펀'], s.n), DC_GCOL['위펀']) +
      tile('발주 후 취소', s.late + '건', dcPct(s.late, s.n) + ' · 당일 ' + (s.ph['당일'] || 0) + '건 포함') + '</div>';
    var TD = 'text-align:right;font-variant-numeric:tabular-nums';
    var rr = dcRsRows(s);
    var t1 = '<div style="font-size:13px;font-weight:700;color:#334155;margin:0 0 6px">사유별</div><table class="wp-tbl"><thead><tr><th style="width:64px">귀책</th><th>사유</th><th style="' + TD + ';width:56px">건수</th><th style="' + TD + ';width:56px">비율</th>' +
      DC_PH.map(function(p) { return '<th style="' + TD + ';width:74px;white-space:nowrap">' + p[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (rr.length ? rr.map(function(o) {
        return '<tr><td><b style="color:' + (DC_GCOL[o.g] || '#64748B') + ';font-size:12.5px">' + esc(o.g) + '</b></td><td>' + esc(o.r) + '</td><td style="' + TD + ';font-weight:700">' + o.n + '</td><td style="' + TD + ';color:#64748B">' + dcPct(o.n, s.n) + '</td>' +
          DC_PH.map(function(p) { var v = o.ph[p[0]] || 0; return '<td style="' + TD + ';color:' + (v ? '#334155' : '#CBD5E1') + '">' + v + '</td>'; }).join('') + '</tr>';
      }).join('') + '<tr><td colspan="2" style="background:#F8FAFC"><b>합계</b></td><td style="' + TD + ';background:#F8FAFC"><b>' + s.n + '</b></td><td style="background:#F8FAFC"></td>' +
        DC_PH.map(function(p) { return '<td style="' + TD + ';background:#F8FAFC"><b>' + (s.ph[p[0]] || 0) + '</b></td>'; }).join('') + '</tr>'
        : '<tr><td colspan="' + (4 + DC_PH.length) + '" style="color:#94a3b8">이 달 배송취소 기록이 없습니다.</td></tr>') + '</tbody></table>';
    var months = dcMonths(ym);
    var t2 = '<div style="font-size:13px;font-weight:700;color:#334155;margin:0 0 6px">최근 6개월</div><table class="wp-tbl"><thead><tr><th>월</th><th style="' + TD + '">취소</th><th style="' + TD + '">거래처</th>' +
      DC_GROUPS.map(function(g) { return '<th style="' + TD + '">' + g + '</th>'; }).join('') + '<th style="' + TD + '">발주 후</th></tr></thead><tbody>' +
      months.map(function(m) {
        var sm = dcSum(all.filter(function(x) { return x.ym === m; })), on = (m === ym), bg = on ? ';background:#EEF2FF;font-weight:700' : '';
        var c = function(v) { return '<td style="' + TD + bg + (v ? '' : ';color:#CBD5E1') + '">' + v + '</td>'; };
        return '<tr><td style="white-space:nowrap' + bg + '">' + m + '</td>' + c(sm.n) + c(sm.br) + DC_GROUPS.map(function(g) { return c(sm.g[g] || 0); }).join('') + c(sm.late) + '</tr>';
      }).join('') + '</tbody></table>';
    html += '<div style="display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:14px;align-items:start">' + '<div>' + t1 + '</div><div>' + t2 + '</div></div>';
    html += '<div style="font-size:13px;font-weight:700;color:#334155;margin:16px 0 6px">상세 목록 · ' + recs.length + '건</div>' +
      '<div class="wp-scroll"><table class="wp-tbl"><thead><tr><th style="width:84px">배송일</th><th>거래처</th><th style="width:84px">코스</th><th style="width:210px">사유</th><th style="width:72px">시점</th><th>상세</th><th style="width:104px">요청자</th><th style="width:170px">처리</th></tr></thead><tbody>' +
      (recs.length ? recs.map(function(x) {
        var it = x.it;
        var bn = it.branchId ? '<a href="/office/sales/branch/' + esc(it.branchId) + '" target="_blank" style="color:#1f4e78;text-decoration:none">' + esc(it.branchName || '') + '</a>' : esc(it.branchName || '');
        return '<tr><td style="white-space:nowrap">' + esc(dcMdw(x.d)) + '</td><td>' + bn + '</td><td style="white-space:nowrap;color:#64748B">' + esc(x.co || '-') + '</td>' +
          '<td>' + esc(x.r) + ' <span style="font-size:11px;font-weight:700;color:' + (DC_GCOL[x.g] || '#64748B') + '">' + esc(x.g) + '</span></td>' +
          '<td style="white-space:nowrap">' + esc(dcPhLabel(x.ph)) + '</td><td style="color:#475569">' + esc(x.memo || '') + '</td>' +
          '<td style="white-space:nowrap;font-size:12.5px">' + esc(it.name || '') + '<div style="color:#94A3B8;font-size:11px">' + esc(fmtTs(it.ts)) + '</div></td>' +
          '<td style="font-size:12px">' + pill(x.done ? '완료' : '대기') + (it.adminNote ? '<div style="color:#64748B;margin-top:3px;line-height:1.4">' + esc(it.adminNote) + '</div>' : '') + '</td></tr>';
      }).join('') : '<tr><td colspan="8" style="color:#94a3b8">없음</td></tr>') + '</tbody></table></div>';
    b.innerHTML = html;
  }
  /* 엑셀: 사유별(선택 월) · 월별 추이(사유 × 6개월) · 목록(6개월) */
  function dcExcel() {
    if (!DC.data) { toast('먼저 조회하세요', '#c0392b'); return; }
    var ym = DC.ym, all = dcRecords(DC.data), months = dcMonths(ym);
    var s = dcSum(all.filter(function(x) { return x.ym === ym; }));
    var r1 = [['귀책', '사유', '건수', '비율(%)'].concat(DC_PH.map(function(p) { return p[1]; }))];
    dcRsRows(s).forEach(function(o) { r1.push([o.g, o.r, o.n, s.n ? Math.round(o.n / s.n * 100) : 0].concat(DC_PH.map(function(p) { return o.ph[p[0]] || 0; }))); });
    r1.push(['합계', '', s.n, s.n ? 100 : 0].concat(DC_PH.map(function(p) { return s.ph[p[0]] || 0; })));
    var sums = months.map(function(m) { return dcSum(all.filter(function(x) { return x.ym === m; })); });
    var seen = {}, order = [];
    sums.forEach(function(sm) { dcRsRows(sm).forEach(function(o) { var k = o.g + '|' + o.r; if (!seen[k]) { seen[k] = 1; order.push(o); } }); });
    order.sort(function(a, b) { var ga = DC_GROUPS.indexOf(a.g), gb = DC_GROUPS.indexOf(b.g); return ga !== gb ? ga - gb : String(a.r).localeCompare(String(b.r), 'ko'); });
    var r2 = [['귀책', '사유'].concat(months).concat(['합계'])];
    function line(a, b2, f) { var tot = 0; var v = sums.map(function(sm) { var x = f(sm); tot += x; return x; }); r2.push([a, b2].concat(v).concat([tot])); }
    order.forEach(function(o) { var k = o.g + '|' + o.r; line(o.g, o.r, function(sm) { return sm.rs[k] ? sm.rs[k].n : 0; }); });
    DC_GROUPS.forEach(function(g) { line(g + ' 계', '', function(sm) { return sm.g[g] || 0; }); });
    line('합계', '', function(sm) { return sm.n; });
    line('발주 후 취소', '당일 포함', function(sm) { return sm.late; });
    var r3 = [['월', '배송일', '요일', '거래처', '점포코드', '코스', '귀책', '사유', '상세사유', '시점', '요청자', '부서', '요청일시', '상태', '처리자', '처리메모']];
    all.filter(function(x) { return months.indexOf(x.ym) > -1; }).forEach(function(x) {
      var it = x.it;
      r3.push([x.ym, x.d, dowOf(x.d), it.branchName || '', it.hot || '', x.co || '', x.g, x.r, x.memo || '', dcPhLabel(x.ph), it.name || '', it.dept || '', it.ts || '', x.done ? '완료' : '대기', it.admin || '', it.adminNote || '']);
    });
    dcXlsx([{ name: '사유별 ' + ym, rows: r1 }, { name: '월별 추이', rows: r2 }, { name: '목록', rows: r3 }], '배송취소_' + ym + '.xlsx').then(function() {
      toast('✓ 엑셀 · ' + ym + ' 사유별 + 6개월 추이', '#0a7d47');
    }).catch(function(e) { alert('엑셀 생성 실패: ' + ((e && e.message) || e)); });
  }
  function dcXlsx(sheets, filename) {
    return ensureExcel().then(function() {
      var wb = new ExcelJS.Workbook();
      sheets.forEach(function(sh) {
        var ws = wb.addWorksheet(sh.name);
        sh.rows.forEach(function(r, ri) {
          var row = ws.addRow(r);
          if (ri === 0) {
            row.eachCell({ includeEmpty: true }, function(cell) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
              cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
            });
          } else if (/계$|^합계$|^발주 후 취소$/.test(String(r[0] || ''))) {
            row.font = { bold: true };
          }
        });
        var ncol = 0;
        sh.rows.forEach(function(r) { if (r && r.length > ncol) ncol = r.length; });
        for (var c = 0; c < ncol; c++) {
          var w = 6;
          sh.rows.forEach(function(r) { var v = String(r && r[c] != null ? r[c] : ''); var len = 0; for (var x = 0; x < v.length; x++) { len += v.charCodeAt(x) > 127 ? 2 : 1; } if (len > w) w = len; });
          ws.getColumn(c + 1).width = Math.min(50, w + 2);
        }
        ws.views = [{ state: 'frozen', ySplit: 1 }];
      });
      return wb.xlsx.writeBuffer();
    }).then(function(buf) {
      var blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function() { if (a.parentNode) a.remove(); URL.revokeObjectURL(a.href); }, 1200);
    });
  }
  /* 사유 관리 (물류 관리자) — 한 줄에 '귀책 | 사유' */
  function dcReasonEditor() {
    if (!IS_ADMIN) return;
    var old = document.getElementById('__wpDcEd'); if (old) old.remove();
    var list = DC.reasons || DC_REASONS0;
    var box = document.createElement('div'); box.id = '__wpDcEd';
    box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);background:#fff;border:1px solid #CBD5E1;border-radius:10px;box-shadow:0 24px 60px rgba(2,8,20,.35);padding:16px 18px;z-index:2147483647;font-size:13.5px';
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:15px">배송취소 사유 관리</b><button id="__wpDcEdX" class="wp-act">✕</button></div>' +
      '<div style="font-size:12.5px;color:#64748B;line-height:1.6;margin:6px 0 8px">한 줄에 하나 · <b>귀책 | 사유</b> (귀책: 고객사 / 위펀 / 기타). 요청 화면 드롭다운이 이 순서로 나옵니다.<br>이름을 바꿔도 이미 접수된 건은 접수 때 사유 그대로 집계됩니다.</div>' +
      '<textarea id="__wpDcEdT" class="wp-inp" style="width:100%;height:280px;font-size:13px;line-height:1.6">' + esc(list.map(function(x) { return x.g + ' | ' + x.r; }).join('\n')) + '</textarea>' +
      '<div style="display:flex;justify-content:space-between;margin-top:10px"><button id="__wpDcEdDef" class="wp-btn gh">기본값 불러오기</button><button id="__wpDcEdOk" class="wp-btn pri">저장</button></div>';
    (document.getElementById('__wp') || document.body).appendChild(box);
    document.getElementById('__wpDcEdX').onclick = function() { box.remove(); };
    document.getElementById('__wpDcEdDef').onclick = function() { document.getElementById('__wpDcEdT').value = DC_REASONS0.map(function(x) { return x.g + ' | ' + x.r; }).join('\n'); };
    document.getElementById('__wpDcEdOk').onclick = function() {
      var okb = this, bad = [], out = [];
      document.getElementById('__wpDcEdT').value.split('\n').forEach(function(ln, i) {
        ln = ln.trim(); if (!ln) return;
        var p = ln.split('|'), g = (p[0] || '').trim(), r = p.slice(1).join('|').trim();
        if (p.length < 2 || DC_GROUPS.indexOf(g) < 0 || !r) { bad.push(i + 1); return; }
        out.push({ g: g, r: r });
      });
      if (bad.length) { alert('형식을 확인하세요: ' + bad.join(', ') + '번째 줄\n「고객사 | 사유」처럼 귀책(고객사/위펀/기타)과 사유를 | 로 나눠 주세요.'); return; }
      out = dcNormReasons(out);
      if (!out.length) { alert('사유가 비어 있습니다.'); return; }
      okb.disabled = true; okb.textContent = '저장 중…';
      dcSaveReasons(out).then(function() { toast('✓ 사유 ' + out.length + '개 저장', '#0a7d47'); box.remove(); dcStatRender(); }).catch(function(e) { okb.disabled = false; okb.textContent = '저장'; alert('저장 실패: ' + ((e && e.message) || e)); });
    };
  }

  /* ===== VOC 승인 → 협력사 확인 요청 (2026-10) =====
     배송VOC를 승인하면 그 VOC 배송기사의 소속(기사통계 > 기사마스터 = cfg driver_master)으로 협력사를 정해
     협력사 슬랙 채널에 담당자를 태그해 VOC 내용을 올린다 — 대산물류 → 대산(@최선혁) · 창호통운 → 창호(@이호석).
     핫픽스·위풀·개별지입 등 협력사 채널이 없는 소속은 보내지 않는다. 기사마스터에 없는 기사는 승인창에서 직접 고른다.
     채널·담당자(이메일→멘션) 연결은 워커(e=partner_post)가 갖는다 — 공개 저장소인 패널에는 이메일을 두지 않는다.
     자동 전송이 실패하면 보낼 문구를 띄워 복사해 붙이게 한다. */
  var VOC_PARTNERS = [
    { k: '대산', who: '최선혁', url: 'https://w1646639121-tz7213384.slack.com/archives/C0CACDRASCR' },
    { k: '창호', who: '이호석', url: 'https://w1646639121-tz7213384.slack.com/archives/C0CA58796BF' }
  ];
  var VOCM = { m: null, at: 0 };
  function vocPartner(k) { return VOC_PARTNERS.filter(function(p) { return p.k === k; })[0] || null; }
  /* 기사마스터 — 기사통계와 같은 저장분(cfg driver_master)·같은 로컬 캐시를 쓴다 */
  function vocMasterLoad() {
    if (VOCM.m && Date.now() - VOCM.at < 600000) return Promise.resolve(VOCM.m);
    var loc = null;
    try { loc = JSON.parse(localStorage.getItem('__wpDrvMaster')); } catch (e) {}
    return fetch(apiUrl() + '?e=cfg_get&k=driver_master').then(function(r) { return r.json(); }).then(function(j) {
      var sv = (j && j.ok && j.v) ? JSON.parse(j.v) : null;
      if (sv) { try { localStorage.setItem('__wpDrvMaster', JSON.stringify(sv)); } catch (e) {} }
      VOCM.m = sv || loc || {}; VOCM.at = Date.now();
      return VOCM.m;
    }).catch(function() { VOCM.m = VOCM.m || loc || {}; return VOCM.m; });
  }
  /* 배송담당 '주간23 / 장승환 / 010-…' → 장승환 */
  function vocDriver(it) {
    var n = String(String(detailGet(it && it.detail || '', '배송담당') || '').split('/')[1] || '').trim();
    return /미매핑|미확인/.test(n) ? '' : n;
  }
  function vocBelong(m, n) {
    var b = (m || {})[n] || (m || {})[String(n || '').replace(/^(야간|본사)/, '')] || '';   /* 기사통계 kBelong 과 같은 규칙 (+본사 접두) */
    return b === '위펀' ? '핫픽스' : b;
  }
  /* VOC 거래처의 실제 방문 기록 — 배송일정 화면을 기간으로 검색해 배송일·코스·실제 기사·작업상태를 받고,
     기사업무 상세에서 그날 완료시각을 붙인다(배송시간 조회와 같은 경로).
     VOC 배송담당 칸은 코스의 등록 기사라 실제로 다녀간 기사와 다를 수 있다 → 협력사가 '언제 누가 갔냐'부터 묻게 된다(2026-10). */
  function vocVisits(it) {
    var d = it.detail || '';
    var day = String(detailGet(d, '배송일') || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) day = '';
    var upto = day || String(it.ts || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(upto)) upto = todayStr();
    var from = ymdOf(new Date(+upto.slice(0, 4), +upto.slice(5, 7) - 1, +upto.slice(8, 10) - 28));
    var name = String(it.branchName || '');
    if (!name) return Promise.resolve([]);
    var u = '/office/delivery-manager/v2/schedules?searchYN=Y&size=100&page=1&startDate=' + from + '&endDate=' + upto + '&searchKeyword=' + encodeURIComponent(name);
    return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var seen = {}, out = [];
      [].slice.call(doc.querySelectorAll('table tbody tr')).forEach(function(tr) {
        var td = [].slice.call(tr.querySelectorAll('td'));
        if (td.length < 14) return;   /* 검색폼 안의 표를 걸러낸다 */
        function t(i) { return (td[i] ? (td[i].innerText || td[i].textContent || '') : '').replace(/\s+/g, ' ').trim(); }
        var v = { d: t(1).slice(0, 10), course: t(2), driver: t(3), branch: t(5), status: t(12), slot: t(13), done: '', tgt: false };
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v.d) || nn(v.branch).indexOf(nn(name)) < 0) return;
        if (seen[v.d + '|' + v.driver]) return;
        seen[v.d + '|' + v.driver] = 1;
        out.push(v);
      });
      out.sort(function(x, y) { return x.d < y.d ? 1 : (x.d > y.d ? -1 : 0); });
      out = out.slice(0, 3);
      out.forEach(function(v) { v.tgt = !!day && v.d === day; });
      return mapLimit(out, 3, function(v) {
        if (v.status !== '완료' || !v.driver) return v;
        return dtManagerId(v.driver, v.d).then(function(mi) {
          if (!mi || !mi.mid) return v;
          return dtStop(mi.mid, v.d, name).then(function(st) { v.done = (st && st.done) || ''; return v; });
        }).catch(function() { return v; });
      });
    }).catch(function() { return []; });
  }
  /* 협력사 판정 기준 기사 — VOC 대상 배송일의 방문 기사 > 가장 최근 방문 기사 > VOC 배송담당(코스 등록 기사)
     k: '대산'·'창호' = 그 채널로 / '-' = 협력사 채널 없는 소속 / '' = 모름(직접 선택) */
  function vocRoute(it, m, vs) {
    vs = vs || [];
    var T = vs.filter(function(v) { return v.tgt; })[0] || vs[0] || null;
    var drv = T ? T.driver : vocDriver(it);
    var src = T ? (T.tgt ? dcMdw(T.d) + ' 방문 기사 ' : '최근 방문(' + dcMdw(T.d) + ') 기사 ') : '배송담당 기사 ';
    if (!drv) return { drv: '', belong: '', k: '', why: '방문 기록·배송기사 정보가 없는 VOC — 협력사를 직접 골라 주세요' };
    var b = vocBelong(m, drv);
    if (!b) return { drv: drv, belong: '', k: '', why: src + drv + ' — 기사마스터에 없음 · 직접 골라 주세요 (기사마스터 등록은 물류팀 임광규에게 요청)' };
    var P = VOC_PARTNERS.filter(function(p) { return b.indexOf(p.k) > -1; })[0];
    if (P) return { drv: drv, belong: b, k: P.k, why: src + drv + ' · ' + b + ' → ' + P.k + ' 채널 (@' + P.who + ')' };
    return { drv: drv, belong: b, k: '-', why: src + drv + ' · ' + b + ' — 협력사 채널이 없는 소속이라 보내지 않음' };
  }
  /* 협력사 채널에 올릴 문구 — 맨 앞 담당자 태그는 워커가 붙인다. 방문 기록(날짜·시간대·코스·기사·완료시각)을 같이 싣는다 */
  function vocPartnerText(it, vs, m, P) {
    var d = it.detail || '', g = function(x) { return String(detailGet(d, x) || '').trim(); };
    vs = vs || [];
    var L = ['[배송 VOC 확인 요청] ' + (g('VOC유형') || 'VOC') + ' · ' + (it.branchName || '') + (it.hot ? ' (' + it.hot + ')' : '')];
    var ts = String(it.ts || ''), hd = [];
    if (/^\d{4}-\d{2}-\d{2}/.test(ts)) hd.push('VOC 접수 ' + dcMdw(ts.slice(0, 10)) + (ts.length >= 16 ? ' ' + ts.slice(11, 16) : ''));
    if (g('배송일')) hd.push('대상 배송일 ' + (/^\d{4}-\d{2}-\d{2}/.test(g('배송일')) ? dcMdw(g('배송일').slice(0, 10)) : g('배송일')));
    if (g('주문번호')) hd.push('주문번호 ' + g('주문번호'));
    if (hd.length) L.push(hd.join(' · '));
    if (vs.length) {
      L.push(vs.some(function(v) { return v.tgt; }) ? '방문 기록' : '최근 방문 (VOC 접수 전)');
      vs.forEach(function(v) {
        var b = vocBelong(m, v.driver);
        var other = b && P && b.indexOf(P.k) < 0;   /* 이 협력사 소속이 아닌 기사가 간 날은 소속을 밝혀 둔다 */
        L.push(' · ' + dcMdw(v.d) + (v.slot && v.slot !== '없음' ? ' ' + v.slot : '') + ' · ' + (v.course ? v.course + ' ' : '') + (v.driver || '-') + (other ? '(' + b + ')' : '') +
          ' · ' + (v.done ? v.done.slice(0, 5) + ' 완료' : (v.status || '-')) + (v.tgt ? ' ◀ VOC 건' : ''));
      });
    } else if (g('배송담당')) {
      L.push('배송담당 ' + g('배송담당'));
    }
    if (g('품목')) L.push('품목 ' + g('품목'));
    if (g('내용')) L.push('내용 ' + g('내용'));
    if (g('요청')) L.push('요청 ' + g('요청'));
    L.push('확인 후 이 메시지에 답글 부탁드립니다. — 위펀 물류 ' + (REQ.name || ''));
    return L.join('\n');
  }
  /* 승인 준비 — 기사마스터 + 방문 기록을 같이 받아 협력사 판정과 문구를 만든다 */
  function vocPrep(it) {
    return Promise.all([vocMasterLoad(), vocVisits(it)]).then(function(r) {
      var m = r[0] || {}, vs = r[1] || [];
      return { m: m, vs: vs, R: vocRoute(it, m, vs), text: function(P) { return vocPartnerText(it, vs, m, P); } };
    });
  }
  function vocSend(P, it, text) {
    return api({ e: 'partner_post', partner: P.k, text: text, id: it.id, by: REQ.name || '' });
  }
  function vocModalBox(id, html) {
    var old = document.getElementById(id);
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = id;
    box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(600px,94vw);max-height:88vh;overflow:auto;background:#fff;border:1px solid #CBD5E1;border-radius:10px;box-shadow:0 24px 60px rgba(2,8,20,.35);padding:16px 18px;z-index:2147483647;font-size:13.5px;color:#1E293B';
    box.innerHTML = '<style>#' + id + ' .wp-btn:disabled{opacity:.45;cursor:not-allowed}</style>' + html;
    (document.getElementById('__wp') || document.body).appendChild(box);
    return box;
  }
  /* 배송VOC 승인 (건별) — 기사 소속으로 협력사 자동 선택 → 승인(슬랙 회신) → 협력사 채널 확인 요청 */
  function vocApprove(it, btn) {
    btn.disabled = true;
    var ob = btn.textContent;
    btn.textContent = '방문기록 조회…';
    vocPrep(it).then(function(X) {
      btn.disabled = false; btn.textContent = ob;
      var R = X.R, pick = R.k, text = X.text(vocPartner(pick));
      var d = it.detail || '';
      var box = vocModalBox('__wpVocAp',
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><b style="font-size:15px">배송 VOC 승인</b><div style="color:#64748B;font-size:12.5px;margin-top:2px">' + esc(it.branchName || '') + ' · ' + esc(detailGet(d, 'VOC유형') || '') + (detailGet(d, '배송일') ? ' · ' + esc(addDow(detailGet(d, '배송일'))) : '') + (R.drv ? ' · 기사 ' + esc(R.drv) : '') + '</div></div><button id="__wpVocX" class="wp-act">✕</button></div>' +
        '<div style="margin-top:12px;font-weight:700;font-size:13px;color:#334155">협력사 확인 요청</div>' +
        '<div style="margin-top:6px">' + VOC_PARTNERS.map(function(p) { return '<button class="wp-day __wpVocP' + (pick === p.k ? ' on' : '') + '" data-k="' + esc(p.k) + '">' + esc(p.k) + ' <span style="font-size:11.5px;opacity:.75">@' + esc(p.who) + '</span></button>'; }).join('') +
        '<button class="wp-day __wpVocP' + (pick === '-' ? ' on' : '') + '" data-k="-">보내지 않음</button></div>' +
        '<div style="font-size:12px;color:' + (pick ? '#64748B' : '#B45309') + ';margin-top:4px">' + esc(R.why) + '</div>' +
        '<div style="margin-top:12px;font-weight:700;font-size:13px;color:#334155">보낼 문구 <span style="font-weight:400;color:#94A3B8;font-size:12px">맨 앞에 담당자 태그가 붙습니다</span></div>' +
        '<pre id="__wpVocTx" style="margin:6px 0 0;white-space:pre-wrap;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;font-size:12.5px;line-height:1.6;font-family:inherit;max-height:220px;overflow:auto">' + esc(text) + '</pre>' +
        aijVocRowsHtml() +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px"><button id="__wpVocNo" class="wp-btn gh">취소</button><button id="__wpVocOk" class="wp-btn ok"' + (pick ? '' : ' disabled') + '>승인</button></div>');
      function close() { box.remove(); }
      function label() { return pick === '-' ? '승인 (협력사 요청 없이)' : '승인 + ' + pick + ' 확인 요청'; }
      document.getElementById('__wpVocX').onclick = close;
      document.getElementById('__wpVocNo').onclick = close;
      var okb = document.getElementById('__wpVocOk');
      [].forEach.call(box.querySelectorAll('.__wpVocP'), function(b) {
        b.onclick = function() {
          pick = b.getAttribute('data-k');
          [].forEach.call(box.querySelectorAll('.__wpVocP'), function(x) { x.className = 'wp-day __wpVocP' + (x === b ? ' on' : ''); });
          okb.disabled = false;
          okb.textContent = label();
          text = X.text(vocPartner(pick));
          box.querySelector('#__wpVocTx').textContent = text;
        };
      });
      if (pick) okb.textContent = label();
      okb.onclick = function() {
        if (!pick || okb.disabled) return;
        aijVocPick(it.id);   /* 원인 · 조치 — 대조 기록에만 남긴다 */
        okb.disabled = true; okb.textContent = '처리 중…';
        btn.disabled = true;
        var rj = btn.parentNode && btn.parentNode.querySelector('.__wpRj');
        if (rj) rj.disabled = true;
        var P = vocPartner(pick);
        runActionCore(it).then(function(note) {
          return decideReq(it.id, '완료', (note || '') + (P ? ' · 협력사 확인요청: ' + P.k : ''), it.slackTs);
        }).then(function() {
          close();
          autoSentIfNotTarget(it);
          afterDecide(it.id);
          if (!P) { toast('✓ 배송VOC 승인 (협력사 요청 없음)', '#0a7d47'); return; }
          return vocSend(P, it, text).then(function(j) {
            toast('✓ 승인 · ' + P.k + ' 채널에 확인 요청' + (j && j.mention && String(j.mention).indexOf('<@') < 0 ? ' (태그 대신 이름으로 올림)' : ''), '#0a7d47');
          }).catch(function(e) {
            vocPartnerFallback(P, text, (e && e.badResponse) ? '응답을 받지 못했습니다 — 채널에 이미 올라갔는지 먼저 확인하세요' : ((e && e.message) || String(e)));
          });
        }).catch(function(e) {
          okb.textContent = '확인 중…';
          afterWriteFail(e, it.id, '✓ 배송VOC 완료 (응답 지연 → 서버에서 확인됨)', '배송VOC 승인 실패', function(msg) {
            close(); toast(msg, '#0a7d47'); afterDecide(it.id);
            if (P) vocPartnerFallback(P, text, '승인 응답이 늦어 협력사 요청은 자동으로 보내지 않았습니다');
          }, function(msg) {
            okb.disabled = false; okb.textContent = label(); btn.disabled = false;
            if (rj) rj.disabled = false;
            alert(msg);
          });
        });
      };
    }).catch(function(e) {
      btn.disabled = false; btn.textContent = ob;
      alert('VOC 승인 창을 열지 못했습니다: ' + ((e && e.message) || e));
    });
  }
  /* 자동 전송이 안 될 때 — 문구를 복사해 채널에 붙이게 (협력사별 창) */
  function vocPartnerFallback(P, text, why) {
    var id = '__wpVocFb' + VOC_PARTNERS.indexOf(P);
    var unknown = /unknown e=partner_post/.test(String(why || ''));
    var box = vocModalBox(id,
      '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:15px">' + esc(P.k) + ' 채널 확인 요청 — 직접 붙여넣기</b><button class="wp-act __wpVocFbX">✕</button></div>' +
      '<div style="font-size:12.5px;color:#B45309;margin-top:6px;line-height:1.6">' + (unknown ? 'VOC 승인은 끝났어요. 협력사 채널 자동 전송은 아직 연결 전입니다(워커 업데이트 필요).' : 'VOC 승인은 끝났어요. 협력사 채널 자동 전송이 안 됐습니다: ' + esc(why)) + '<br>[채널 열기] → 메시지 칸에 <b>@' + esc(P.who) + '</b> 을 입력해 태그를 고른 뒤, 아래 문구를 [복사]해서 이어 붙여 주세요.</div>' +
      '<textarea class="wp-inp __wpVocFbT" style="width:100%;height:200px;margin-top:8px;font-size:12.5px;line-height:1.6">' + esc(text) + '</textarea>' +
      '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px"><a class="wp-btn gh" href="' + esc(P.url) + '" target="_blank" rel="noopener" style="text-decoration:none">채널 열기</a><button class="wp-btn pri __wpVocFbC">복사</button></div>');
    box.querySelector('.__wpVocFbX').onclick = function() { box.remove(); };
    box.querySelector('.__wpVocFbC').onclick = function() {
      var ta = box.querySelector('.__wpVocFbT');
      (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(function() { toast('✓ 복사됨', '#0a7d47'); }).catch(function() { ta.select(); try { document.execCommand('copy'); toast('✓ 복사됨', '#0a7d47'); } catch (e2) {} });
    };
  }

  /* ================= 상품 차감 (큐레이션팀) =================
     [CX/상품] 차감요청 시트를 패널로 옮기는 프로토타입 (2026-11, 심윤보m 요청).
     접수: 거래처 → 배송일별 거래명세서 → 품목·수량 체크(또는 금액/0원처리) → 요청.
     처리: 큐레이션팀이 [승인]하는 순간 오피스 거래명세서에 바로 반영한다 — 배치(9시/16시) 안 기다림.
       · 품목 미출  = 주문서 상세 품목별 [미출] 버튼과 같은 요청 (POST /office/order/order/minus-item)
       · 금액 차감  = [금액조정] 버튼과 같은 요청 (POST /office/order/order/discount) — 기존 조정액에 더해서 넣는다
       · 0원처리   = 미출된 게 하나도 없으면 [미출 실행 · 전체] (PUT /office/order/item/{id}),
                     하나라도 있으면 남은 수량만 품목별 미출 → 중복 차감이 구조상 안 생긴다
     미출하면 오피스는 원래 줄을 그대로 두고 같은 바코드로 수량 음수 줄(data-unreleased=true)을 추가한다.
     그래서 '남은 수량' = 같은 바코드 줄 수량의 합.
     오피스 작업은 승인 누르는 사람의 오피스 로그인으로 돈다 — [미출 실행]은 권한 있는 계정만 된다. */
  var DD_ACTION = '상품차감';
  var DD_REASONS = ['미출/누락', 'voc차감', '파손', '반품', '유통기한 경과', '품질이슈', '기타'];
  var DD_KINDS = { item: '품목미출', amount: '금액차감', zero: '0원처리', add: '금액추가' };
  /* 금액 추가(26.11.30 김도형m 요청) — 승인하면 오피스 명세서 [추가정산 항목 등록]과 같은 요청으로 '바코드 없음' 줄을 한 줄 넣는다
     (분류 A501 추가정산 · 수량 1 · 개당 단가 = 추가 합계). 오피스는 출고완료 · 미납 명세서만 받는다. 시너지와는 상관없다. */
  var DD_ADD_REASONS = ['추가 주문', '단가 정정', '배송비', '기타'];
  /* 고객사 처리(26.11.30 김도형m 요청) — 차감할 때 상품을 회수해야 하는지 요청자가 꼭 고른다. 기록·안내용(오피스·시너지 값은 안 바뀜) */
  var DD_RETS = [['회수', '회수 필요'], ['증정', '증정 (고객사 처리)'], ['없음', '해당 없음 (상품 안 감)']];
  function ddRetLabel(v) { var r = ''; DD_RETS.forEach(function(c) { if (c[0] === v) { r = c[1]; } }); return r; }
  function ddRetTag(v) {
    if (!v) { return ''; }
    var c = v === '회수' ? 'background:#FFE4E6;color:#BE123C' : (v === '증정' ? 'background:#FEF3C7;color:#92400E' : 'background:#E2E8F0;color:#475569');
    return '<span style="display:inline-block;font-size:11.5px;font-weight:800;border-radius:4px;padding:1px 6px;margin-top:3px;white-space:nowrap;' + c + '">' + esc(v === '없음' ? '해당 없음' : ddRetLabel(v)) + '</span>';
  }
  /* 시너지 반품구분 — 요청자가 접수할 때 고른다(26.11.24). 품목 미출만 시너지 반품 전표로 가고, 고른 코드가 그대로 전표의 반품구분이 된다.
     사유를 바꾸면 기본값이 따라 바뀐다(파손→파손반품, 미출/누락→미배송, 그 밖→사유없음). 직접 고친 뒤에는 안 바꾼다. */
  var DD_SYNCODES = [['1', '파손반품'], ['2', '오배송'], ['3', '미배송'], ['5', '사유없음']];   /* 이름은 시너지 상품판매등록 화면의 반품구분 그대로(26.11.24 광규가 화면에서 확인: 1 파손반품 · 2 오배송 · 3 미배송 · 4 폐기반품 · 5 사유없음). 4 폐기반품은 ScanGate API 가 받게 된 뒤에 추가한다 */
  function ddSynDefault(reason) { return reason === '파손' ? '1' : (reason === '미출/누락' ? '3' : '5'); }
  function ddSynLabel(code) { var r = ''; DD_SYNCODES.forEach(function(c) { if (c[0] === String(code)) { r = c[1]; } }); return r; }
  var DD = { kw: '', from: '', to: '', orders: [], ord: null, kind: 'item', ret: '', rev: '대기', rfrom: '', rto: '' };

  function ddWon(v) { return '₩' + Math.round(Number(v || 0)).toLocaleString(); }
  function ddNum(s) { var v = parseInt(String(s == null ? '' : s).replace(/[^0-9-]/g, ''), 10); return isNaN(v) ? 0 : v; }
  /* 목록(내 요청 상태)에 보일 때: '품목: 주문품목id|이름|수량' → '이름 × 수량', '금액: 합계/공급가/세액' → 읽기 쉬운 글 */
  function ddPretty(detail) {
    return String(detail || '').split(' · ').map(function(p) {
      if (/^품목:/.test(p)) {
        return '품목: ' + p.replace(/^품목:\s*/, '').split(',').map(function(x) { var a = x.trim().split('|'); return a.length >= 3 ? (a[1].trim() + ' × ' + ((a[7] || '').trim() === 'EA' ? '낱개 ' : '') + a[2].trim()) : x.trim(); }).join(', ');
      }
      var m = /^금액:\s*(\d+)\/(\d+)\/(\d+)$/.exec(p.trim());
      if (m) { return '금액조정: 공급가 ' + ddWon(+m[2]) + ' / 세액 ' + ddWon(+m[3]); }
      if (/^차감액:\s*\d/.test(p)) { return p.replace(/^차감액:\s*/, '차감액: ₩'); }
      return p;
    }).join(' · ');
  }
  function ddClean(s) { return String(s == null ? '' : s).replace(/[·|,:]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function ddAddDays(ymd, n) { var d = new Date(ymd + 'T00:00:00'); d.setDate(d.getDate() + n); return ymdOf(d); }

  /* 거래명세서 목록 — 오피스 판매 > 거래명세 검색 (배송일 기준) */
  function ddOrders(kw, from, to) {
    var u = '/office/order/order?searchYN=Y&size=200&page=1&deliveryDateBegin=' + from + '&deliveryDateEnd=' + to +
      '&searchKeyword=' + encodeURIComponent(kw);
    return fetch(u).then(function(r) { return r.text(); }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var out = [];
      [].forEach.call(doc.querySelectorAll('table.orderSearchTable tbody tr'), function(tr) {
        var td = tr.querySelectorAll('td');
        if (td.length < 16) { return; }
        var id = td[1].textContent.replace(/[^0-9]/g, '');
        if (!id) { return; }
        var money = (td[4].textContent.match(/₩\s*[\d,]+/g) || []).map(ddNum);
        var br = td[3].querySelector('a');
        out.push({
          id: id,
          company: td[2].textContent.split('#')[0].replace(/\s+/g, ' ').trim(),
          branch: ((br ? br.textContent : td[3].textContent) || '').split('#')[0].replace(/\s+/g, ' ').trim(),
          amount: money[0] || 0, supply: money[1] || 0, vat: money[2] || 0,
          method: td[10].textContent.replace(/\s+/g, ' ').trim(),
          date: td[12].textContent.trim(),
          status: td[14].textContent.replace(/\s+/g, ' ').trim(),
          settle: td[15].textContent.replace(/\s+/g, ' ').trim(),
          minus: (td[20] ? td[20].textContent.replace(/\s+/g, ' ').trim() : ''),
          codes: (td[7] ? td[7].textContent.replace(/\s+/g, ' ').trim().split(' ') : [])
        });
      });
      out.sort(function(a, b) { return String(b.date).localeCompare(String(a.date)) || (b.id - a.id); });
      return out;
    });
  }

  /* 조회 기간을 최근부터 3일 · 4일 · 이후 7일씩으로 쪼갠다 */
  function ddChunks(from, to) {
    var out = [], end = to, step = [3, 4];
    while (end >= from && out.length < 40) {
      var n = step.length ? step.shift() : 7;
      var st = ddAddDays(end, -(n - 1));
      if (st < from) { st = from; }
      out.push([st, end]);
      end = ddAddDays(st, -1);
    }
    return out;
  }

  /* 거래명세서 상세 — 품목·남은 수량·기존 금액조정까지 */
  function ddLoadOrder(id) {
    return fetch('/office/order/order/' + id, { cache: 'no-store' }).then(function(r) {
      if (!r.ok) { throw new Error('오피스 명세서 ' + id + ' 열기 실패 (HTTP ' + r.status + ')'); }
      return r.text();
    }).then(function(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      if (!doc.getElementById('orderItem')) { throw new Error('명세서 ' + id + ' 품목표를 못 찾음 (로그인 만료 또는 권한 없음)'); }
      var o = { id: String(id), items: [], hasMinus: false, hasTaxfree: false };
      var cells = [].slice.call(doc.querySelectorAll('th,td'));
      var WANT = { '기업': 'company', '거래처': 'branch', '서비스': 'service', '배송일': 'date', '주문상태': 'status', '정산상태': 'settle' };
      cells.forEach(function(c, ix) {
        var k = (c.textContent || '').replace(/\s+/g, '');
        if (WANT[k] && !o[WANT[k]] && cells[ix + 1]) { o[WANT[k]] = (cells[ix + 1].textContent || '').replace(/\s+/g, ' ').trim(); }
      });
      var ddIn = doc.querySelector('input[name="deliveryDate"]');
      var ddM = /\d{4}-\d{2}-\d{2}/.exec((ddIn && ddIn.getAttribute('value')) || o.date || '');
      o.date = ddM ? ddM[0] : (o.date || '');
      var st = /serviceType\s*=\s*["']([^"']*)["']/.exec(html);
      o.serviceType = st ? st[1] : (o.service || '');
      var sidM = /(?:const|let|var)\s+serviceId\s*=\s*["']?(\d+)/.exec(html);   /* 지점 번호 — 낱개 미출(추가정산 등록) 때 바코드 조회에 쓴다 */
      o.serviceId = sidM ? sidM[1] : '';
      var pe = doc.getElementById('order-item-price');
      o.supply = pe ? ddNum(pe.getAttribute('data-supply_price')) : 0;
      o.vat = pe ? ddNum(pe.getAttribute('data-vat')) : 0;
      function iv(n) { var e = doc.querySelector('input[name="' + n + '"]'); return e ? (e.getAttribute('value') || '') : ''; }
      /* 이미 금액조정이 있으면 오피스는 수정용 칸(…Update)에 기존 값을 채워 보여준다 — 그쪽을 먼저 본다 */
      o.dc = doc.querySelector('input[name="dcAmountUpdate"]') ?
        { desc: iv('dcDescribeUpdate'), amount: ddNum(iv('dcAmountUpdate')), supply: ddNum(iv('dcSupplyPriceUpdate')), vat: ddNum(iv('dcVatUpdate')) } :
        { desc: iv('dcDescribe'), amount: ddNum(iv('dcAmount')), supply: ddNum(iv('dcSupplyPrice')), vat: ddNum(iv('dcVat')) };
      o.bulkOk = !!doc.querySelector('.execOutstanding');   /* [미출 실행] 버튼 — 출고완료 + 권한 있는 계정에만 있다 */
      var net = {};
      [].forEach.call(doc.querySelectorAll('#orderItem tbody tr.item_record'), function(tr) {
        var td = tr.querySelectorAll('td');
        var q = tr.querySelector('input[name="quantity"]');
        var sp = tr.querySelector('input[name="supplyPriceSum"]'), vt = tr.querySelector('input[name="vatSum"]');
        var ip = tr.querySelector('input[name="itemPrice"]');
        var mb = tr.querySelector('button[onclick*="setOrderItemMinusBtn"]');
        var code = td[2] ? (td[2].textContent.trim().split(/\s+/)[0] || '') : '';
        /* 주문단위 칸: '20개 묶음' = 한 줄 수량 1 이 낱개 20개. '-' = 낱개 단위. 미출 줄은 원래 줄의 주문단위를 그대로 따라오고,
           낱개 미출(추가정산 등록 → 미출 → 삭제)로 생긴 미출 줄은 '-'(낱개)다 → 남은 수량은 낱개로 환산해서 센다 */
        var ou = tr.querySelector('td.order_unit');
        var um = /(\d+)\s*개\s*묶음/.exec(ou ? ou.textContent : '');
        var pr = tr.querySelector('input[name="price"]');
        var it = {
          oiid: tr.getAttribute('data-order-item-id') || '',
          name: tr.getAttribute('data-name') || '',
          barcode: tr.getAttribute('data-barcode') || '',
          code: code,
          unreleased: tr.getAttribute('data-unreleased') === 'true',
          taxfree: tr.getAttribute('data-istaxfree') === 'true',
          qty: q ? ddNum(q.getAttribute('value')) : 0,
          supply: sp ? ddNum(sp.getAttribute('value')) : 0,
          vat: vt ? ddNum(vt.getAttribute('value')) : 0,
          price: ip ? ddNum(ip.getAttribute('value')) : 0,
          unit: um ? Math.max(1, ddNum(um[1])) : 1,
          eaPrice: pr ? ddNum(pr.getAttribute('value')) : 0,
          appended: tr.getAttribute('data-appended') === 'true',
          crit: td.length ? td[td.length - 1].textContent.replace(/\s+/g, ' ').trim() : '',
          canMinus: !!mb
        };
        if (it.unreleased) { o.hasMinus = true; }
        if (it.taxfree && !it.unreleased) { o.hasTaxfree = true; }
        var key = it.barcode || it.code || it.oiid;
        net[key] = (net[key] || 0) + it.qty * it.unit;   /* 낱개 기준 */
        o.items.push(it);
      });
      /* 출고 전/후는 주문상태(주문취소·승인대기·출고대기·작업중·출고완료)로 판단한다.
         [미출] 버튼은 '출고완료 + 미출 권한이 있는 오피스 계정'에만 보인다 — 버튼 유무로 판단하면 권한 없는 요청자(CX 등)는
         출고완료 명세서도 전부 '출고 전'으로 보여 품목 미출·0원처리를 접수할 수 없었다 (2026-11-24 실측: 같은 명세서가 계정에 따라 버튼 9개/0개). */
      var hasBtn = o.items.some(function(it) { return it.canMinus; });
      o.preShip = o.status ? !/출고완료/.test(o.status) : !hasBtn;
      /* 출고완료인데 버튼이 하나도 없다 = 지금 로그인한 오피스 계정에 미출 권한이 없다 (접수는 되고, 승인·반영은 권한 있는 계정만) */
      o.noPerm = !o.preShip && !hasBtn && o.items.some(function(it) { return !it.unreleased; });
      var done = {};
      o.items.forEach(function(it) {
        var key = it.barcode || it.code || it.oiid;
        if (it.unreleased) { it.remain = 0; it.remainEA = 0; return; }
        /* 같은 바코드 원래 줄이 여러 개면 남은 수량은 첫 줄에 몰아준다 */
        if (done[key]) { it.remain = 0; it.remainEA = 0; return; }
        done[key] = 1;
        it.remainEA = Math.max(0, net[key]);                 /* 남은 낱개 */
        it.remain = Math.floor(it.remainEA / it.unit);       /* 남은 주문단위(묶음) — 낱개로 일부 빠진 묶음은 뺀다 */
        it.minused = Math.max(0, it.qty - it.remain);
      });
      return o;
    });
  }

  /* 품목 k개 차감액 — 품목 줄의 공급가·세액을 수량 비례로 (면세는 세액 0 그대로) */
  function ddPart(it, k) {
    if (!it.qty) { return { amount: 0, supply: 0, vat: 0 }; }
    var s = Math.round(it.supply * k / it.qty), v = Math.round(it.vat * k / it.qty);
    return { amount: s + v, supply: s, vat: v };
  }

  /* 낱개 n개 차감액 — 낱개 단가(오피스 품목 줄의 단가 칸) × n. 세액은 오피스 추가정산과 같은 식(낱개 단가 ÷ 11 내림, 면세 0) */
  function ddPartEA(it, n) {
    var price = it.eaPrice || ((it.qty && it.unit) ? Math.round((it.supply + it.vat) / (it.qty * it.unit)) : 0);
    var v = it.taxfree ? 0 : Math.trunc(price / 11) * n;
    return { amount: price * n, supply: price * n - v, vat: v, price: price };
  }

  /* ---------- 요청 내용 문자열 (사람이 읽는 형식 + 처리에 필요한 값) ---------- */
  function ddDetail(o, kind, picks, amt, reason, memo, sc, ret, nm) {
    var parts = ['명세서: ' + o.id, '배송일: ' + (o.date || ''), '종류: ' + DD_KINDS[kind], '사유: ' + reason];
    if (ret && kind !== 'add') { parts.push('고객사처리: ' + ret); }
    if (kind === 'item') {
      if (sc && ddSynLabel(sc)) { parts.push('반품구분: ' + sc + ' ' + ddSynLabel(sc)); }
      parts.push('차감액: ' + amt.amount.toLocaleString());
      /* 품목 = 주문품목id|이름|수량|공급가|세액|상품코드|바코드 (뒤 4칸은 26.11.24 추가 — 엑셀용. 앞 3칸만 있는 옛 건도 그대로 읽힌다) */
      parts.push('품목: ' + picks.map(function(p) { return [p.oiid, ddClean(p.name), p.q, p.supply || 0, p.vat || 0, ddClean(p.code), ddClean(p.barcode)].concat(p.ea ? ['EA'] : []).join('|'); }).join(' , '));   /* 8번째 칸 EA = 낱개 수량(26.11.24) */
    } else if (kind === 'amount') {
      parts.push('차감액: ' + amt.amount.toLocaleString());
      parts.push('금액: ' + amt.amount + '/' + amt.supply + '/' + amt.vat);
    } else if (kind === 'add') {
      parts.push('추가액: ' + amt.amount.toLocaleString());
      parts.push('금액: ' + amt.amount + '/' + amt.supply + '/' + amt.vat);
      parts.push('항목명: ' + ddClean(nm || '추가정산'));
    } else {
      parts.push('차감액: ' + amt.amount.toLocaleString() + ' (명세서 전체)');
    }
    if (memo) { parts.push('비고: ' + ddClean(memo)); }
    return parts.join(' · ');
  }
  function ddParse(detail) {
    var d = { order: detailGet(detail, '명세서'), date: detailGet(detail, '배송일'), kindLabel: detailGet(detail, '종류'),
      reason: detailGet(detail, '사유'), syn: (function(v) { var m = /^(\d)/.exec(v); return (m && ddSynLabel(m[1])) || v.replace(/^\d+\s*/, ''); })(detailGet(detail, '반품구분')),   /* 코드로 지금 이름을 보여준다(옛 요청의 '미송'도 '미배송'으로) */ memo: detailGet(detail, '비고'), amountText: detailGet(detail, '차감액'), items: [], amt: null,
      ret: detailGet(detail, '고객사처리'), nm: detailGet(detail, '항목명') };
    d.kind = d.kindLabel === DD_KINDS.amount ? 'amount' : (d.kindLabel === DD_KINDS.zero ? 'zero' : (d.kindLabel === DD_KINDS.add ? 'add' : 'item'));
    if (d.kind === 'add') { d.amountText = detailGet(detail, '추가액'); }
    detailGet(detail, '품목').split(',').forEach(function(s) {
      var a = s.trim().split('|');
      if (a.length >= 3 && /^\d+$/.test(a[0].trim())) {
        d.items.push({ oiid: a[0].trim(), name: a[1].trim(), q: ddNum(a[2]), hasAmt: a.length >= 5, supply: a.length >= 5 ? ddNum(a[3]) : 0, vat: a.length >= 5 ? ddNum(a[4]) : 0, code: (a[5] || '').trim(), barcode: (a[6] || '').trim(), ea: (a[7] || '').trim() === 'EA' });
      }
    });
    var m = /^(\d+)\/(\d+)\/(\d+)$/.exec(detailGet(detail, '금액').replace(/\s/g, ''));
    if (m) { d.amt = { amount: +m[1], supply: +m[2], vat: +m[3] }; }
    return d;
  }

  /* ================= 차감 접수 — [거래처 조회·요청] › 작업 요청 › 상품차감 =================
     요청자용 화면에서 거래처를 고르면 그 거래처의 배송일별 거래명세서가 뜬다 → 명세서 선택 → 품목·수량 체크 → 요청.
     처리는 [큐레이션] 모드 › [차감 처리]에서 승인/반려. */
  function ddOpenForBranch(br) {
    if (!br) { return; }
    if (MODE !== 'requester') { alert('요청 제출은 요청자용 모드에서 하세요.'); return; }
    DD.br = br; DD.ord = null; DD.orders = []; DD.kind = 'item'; DD.ret = ''; DD.retT = 0;
    DD.to = todayStr(); DD.from = ddAddDays(todayStr(), -30);
    var qr = document.getElementById('__wpQr');
    if (qr) { qr.style.display = 'none'; }
    var box = document.getElementById('__wpForm');
    box.innerHTML = '<div class="wp-form"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:15px;color:#B91C1C">' + DD_ACTION + '</b><button id="__wpDxBack" class="wp-btn gh" style="padding:6px 12px">← 목록</button></div>' +
      '<div class="wp-meta" style="margin:8px 0;padding:8px 14px"><b>거래처</b> ' + esc(br.name) + ' · 점포코드 ' + esc([br.hot, br.cold].filter(function(c) { return /^\d+$/.test(String(c || '')); }).join('/') || '-') + ' · 담당코스 ' + esc(br.course || '-') +
      ' · <b>요청자</b> ' + esc(REQ.dept) + ' / ' + esc(REQ.name) + ' (' + esc(REQ.email) + ')</div>' +
      '<div id="__wpDxBar" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><b style="font-size:13.5px">차감할 배송일의 거래명세서를 고르세요</b>' +
      '<span style="flex:1"></span><span style="font-size:12.5px;color:#64748B">배송일</span><input id="__wpDxF" type="date" class="wp-inp"><span style="color:#94A3B8">~</span><input id="__wpDxT" type="date" class="wp-inp">' +
      '<button id="__wpDxGo" class="wp-btn pri">조회</button></div>' +
      '<div id="__wpDxList"></div><div id="__wpDxOrd"></div>' +
      '<div style="font-size:11.5px;color:#94a3b8;margin-top:8px;line-height:1.7">* 요청하면 큐레이션팀이 확인 후 승인하는 순간 오피스 거래명세서에 바로 반영됩니다.</div></div>';
    document.getElementById('__wpDxBack').onclick = function() { box.innerHTML = ''; if (qr) { qr.style.display = 'block'; } };
    document.getElementById('__wpDxF').value = DD.from;
    document.getElementById('__wpDxT').value = DD.to;
    /* 오피스 거래명세 검색은 기간에 비례해 느리다(실측: 1일 0.5초 · 7일 3초 · 30일 8~12초, 동시에 던져도 서버가 줄 세워 처리).
       → 최근 3일부터 받아 바로 보여주고, 이전 날짜는 뒤에서 이어 붙인다. 명세서를 고르면 이어받기를 멈춘다(상세 조회가 뒤로 밀리지 않게). */
    /* 빠른 길: 거래처의 배송일정 페이지(orderScheduleList)에 배송일별 명세서 번호·주문상태가 같이 들어 있다 — 0.1초 (거래명세 검색은 8~12초).
       일정에 안 걸린 명세서(수기 주문 등)는 여기 안 나오므로, 목록 아래 [거래명세 전체 검색]으로 느린 검색도 돌릴 수 있게 둔다. */
    function go() {
      DD.from = document.getElementById('__wpDxF').value;
      DD.to = document.getElementById('__wpDxT').value;
      DD.ord = null;
      document.getElementById('__wpDxOrd').innerHTML = '';
      var seq = DD.seq = (DD.seq || 0) + 1;
      DD.orders = []; DD.left = 1; DD.paused = false; DD.waiting = false; DD.upto = ''; DD.fast = true; DD.resume = null; DD.slow = goSlow;
      ddRenderOrders();
      resolveSid(br.id, br.name).then(function(ids) {
        if (!ids || !ids.length) { throw new Error('nosid'); }
        return Promise.all(ids.slice(0, 4).map(function(sid) { return getScheduleEvents(sid).catch(function() { return []; }); }));
      }).then(function(lists) {
        if (seq !== DD.seq) { return; }
        var seen = {}, out = [];
        lists.forEach(function(l) {
          (l || []).forEach(function(e) {
            if (!e.orderId || seen[e.orderId] || e.deliveryDate < DD.from || e.deliveryDate > DD.to) { return; }
            seen[e.orderId] = 1;
            out.push({ id: e.orderId, date: e.deliveryDate, status: e.orderStatus || '', branch: br.name, company: '', method: br.method || '', codes: [] });
          });
        });
        if (!out.length) { goSlow(); return; }
        out.sort(function(a, b) { return String(b.date).localeCompare(String(a.date)) || (b.id - a.id); });
        DD.orders = out; DD.left = 0;
        ddRenderOrders();
      }).catch(function() { if (seq === DD.seq) { goSlow(); } });
    }
    function goSlow() {
      DD.ord = null;
      document.getElementById('__wpDxOrd').innerHTML = '';
      DD.fast = false;
      var seq = DD.seq = (DD.seq || 0) + 1;
      var chunks = ddChunks(DD.from, DD.to), i = 0;
      var cs = [br.hot, br.cold].filter(function(c) { return /^\d+$/.test(String(c || '')); });
      DD.orders = []; DD.left = chunks.length; DD.paused = false; DD.waiting = false; DD.upto = '';
      ddRenderOrders();
      function next() {
        if (seq !== DD.seq) { return; }
        if (i >= chunks.length) { DD.left = 0; ddRenderOrders(); return; }
        if (DD.paused) { DD.waiting = true; return; }
        var c = chunks[i++];
        ddOrders(br.name, c[0], c[1]).then(function(list) {
          if (seq !== DD.seq) { return; }
          var mine = list.filter(function(o) { return o.codes.some(function(x) { return cs.indexOf(x) > -1; }) || nn(o.branch) === nn(br.name); });
          DD.orders = DD.orders.concat(mine);
          DD.left = chunks.length - i; DD.upto = c[0];
          ddRenderOrders();
          next();
        }).catch(function(e) {
          if (seq !== DD.seq) { return; }
          DD.left = 0;
          var lb = document.getElementById('__wpDxList');
          if (lb) { lb.innerHTML = '<div style="color:#b00;padding:10px">' + esc((e && e.message) || e) + '</div>'; }
        });
      }
      DD.resume = function() { DD.paused = false; if (DD.waiting) { DD.waiting = false; next(); } };
      next();
    }
    document.getElementById('__wpDxGo').onclick = go;
    go();
  }

  /* ================= (구) 차감 접수 탭 — 지금은 탭에서 뺐다. 명세서 번호로 바로 여는 용도로 남겨둠 ================= */
  function viewDdNew() {
    if (!DD.from) { DD.to = ddAddDays(todayStr(), 3); DD.from = ddAddDays(todayStr(), -30); }
    VIEW.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
      '<b style="font-size:14px;margin-right:4px">상품 차감 접수</b>' +
      '<input id="__wpDxKw" class="wp-inp" style="width:260px" placeholder="거래처명 · 기업명 · 명세서번호">' +
      '<span style="font-size:12.5px;color:#64748B">배송일</span>' +
      '<input id="__wpDxF" type="date" class="wp-inp"><span style="color:#94A3B8">~</span><input id="__wpDxT" type="date" class="wp-inp">' +
      '<button id="__wpDxGo" class="wp-btn pri">명세서 조회</button></div>' +
      '<div class="wp-meta" style="margin:0 0 10px;font-size:12.5px;line-height:1.7">거래처를 검색해 <b>차감할 배송일의 거래명세서</b>를 누르세요 → 품목·수량을 체크(또는 금액 / 0원처리)해서 접수합니다.<br>' +
      '접수 건은 <b>[차감 처리]</b> 탭에서 큐레이션팀이 승인하는 순간 오피스 명세서에 바로 반영됩니다.</div>' +
      '<div id="__wpDxList"></div><div id="__wpDxOrd"></div>';
    var kw = document.getElementById('__wpDxKw');
    kw.value = DD.kw;
    document.getElementById('__wpDxF').value = DD.from;
    document.getElementById('__wpDxT').value = DD.to;
    function go() {
      DD.kw = kw.value.trim();
      DD.from = document.getElementById('__wpDxF').value;
      DD.to = document.getElementById('__wpDxT').value;
      if (!DD.kw) { kw.focus(); return; }
      document.getElementById('__wpDxOrd').innerHTML = '';
      var box = document.getElementById('__wpDxList');
      if (/^\d{6,}$/.test(DD.kw)) { DD.orders = []; box.innerHTML = ''; ddOpen(DD.kw); return; }
      box.innerHTML = '<div style="padding:10px;color:#64748B">오피스 거래명세 조회 중…</div>';
      ddOrders(DD.kw, DD.from, DD.to).then(function(list) {
        DD.orders = list;
        ddRenderOrders();
      }).catch(function(e) { box.innerHTML = '<div style="color:#b00;padding:10px">' + esc((e && e.message) || e) + '</div>'; });
    }
    document.getElementById('__wpDxGo').onclick = go;
    kw.onkeydown = function(e) { if (e.key === 'Enter') { go(); } };
    if (DD.orders.length) { ddRenderOrders(); }
    if (DD.ord) { ddRenderOrder(); }
  }

  function ddRenderOrders() {
    var box = document.getElementById('__wpDxList');
    if (!box) { return; }
    var list = DD.orders;
    var bar = document.getElementById('__wpDxBar');
    if (bar) { bar.style.display = DD.ord ? 'none' : 'flex'; }
    if (DD.ord) { box.innerHTML = ''; return; }
    var more = DD.left > 0 ? '<div style="padding:6px 10px;font-size:12.5px;color:#0369A1">⏳ ' + (DD.fast ? '배송일정 불러오는 중…' : ((DD.upto ? esc(DD.upto) + ' 이후까지 표시 · ' : '') + '이전 날짜 조회 중… (최근 날짜부터 불러옵니다)')) + '</div>' : '';
    if (!list.length) { box.innerHTML = more || '<div style="padding:10px;color:#64748B">해당 기간에 거래명세서가 없습니다. 거래처명·기간을 확인하세요.</div>'; return; }
    /* 명세서를 고른 뒤엔 목록을 접는다(위에서 처리) — 스크롤이 겹쳐 불편했다. 다시 고르기는 품목 카드의 [← 명세서 다시 고르기] */
    var h;
    if (DD.fast) {
      /* 배송일정 기준 목록 — 금액·정산은 명세서를 고르면 나온다 */
      h = '<div class="wp-scroll" style="max-height:52vh;flex:none"><table class="wp-tbl wp-cmp"><thead><tr><th style="width:150px">배송일</th><th style="width:110px">명세서</th><th>주문상태</th><th style="width:64px"></th></tr></thead><tbody>';
      list.forEach(function(o) {
        var pre = /승인대기|작업중|출고대기/.test(o.status);
        var dw = '일월화수목금토'.charAt(new Date(o.date + 'T00:00:00').getDay());
        h += '<tr><td><b>' + esc(o.date) + '</b> <span style="color:#94A3B8">(' + dw + ')</span></td><td>' + esc(o.id) + '</td>' +
          '<td' + (pre ? ' style="color:#94A3B8"' : '') + '>' + esc(o.status) + (pre ? ' <span class="wp-pill" style="background:#F1F5F9;color:#64748B;height:19px">출고 전</span>' : '') + '</td>' +
          '<td><button class="wp-act __wpDxPick" data-id="' + esc(o.id) + '" style="white-space:nowrap;height:26px;margin:0">선택</button></td></tr>';
      });
      more += '<div style="padding:6px 2px 0;font-size:12px;color:#64748B">배송일정 기준 ' + list.length + '건 · 찾는 명세서가 없으면 <button id="__wpDxSlow" class="wp-act" style="height:24px;margin:0 2px">거래명세 전체 검색</button> (10초쯤 걸림)</div>';
    } else {
    h = '<div class="wp-scroll" style="max-height:52vh;flex:none"><table class="wp-tbl wp-cmp"><thead><tr><th style="width:100px">배송일</th><th style="width:84px">명세서</th><th>거래처</th><th style="width:110px;text-align:right">금액</th><th style="width:60px">배송</th><th style="width:150px">주문상태</th><th style="width:64px">정산</th><th style="width:90px">미출요청</th><th style="width:64px"></th></tr></thead><tbody>';
    list.forEach(function(o) {
      var pre = /승인대기|작업중|출고대기/.test(o.status);
      h += '<tr><td><b>' + esc(o.date) + '</b></td><td>' + esc(o.id) + '</td>' +
        '<td style="white-space:normal">' + esc(o.branch) + ' <span style="font-size:11.5px;color:#94A3B8">' + esc(o.company) + '</span></td>' +
        '<td style="text-align:right;font-weight:700">' + ddWon(o.amount) + '</td><td>' + esc(o.method) + '</td>' +
        '<td' + (pre ? ' style="color:#94A3B8"' : '') + '>' + esc(o.status) + (pre ? ' <span class="wp-pill" style="background:#F1F5F9;color:#64748B;height:19px">출고 전</span>' : '') + '</td>' +
        '<td' + (/완료/.test(o.settle) ? ' style="color:#B91C1C;font-weight:700"' : '') + '>' + esc(o.settle) + '</td><td>' + esc(o.minus || '-') + '</td>' +
        '<td><button class="wp-act __wpDxPick" data-id="' + esc(o.id) + '" style="white-space:nowrap;height:26px;margin:0">선택</button></td></tr>';
    });
    }
    box.innerHTML = h + '</tbody></table></div>' + more;
    var sl = document.getElementById('__wpDxSlow');
    if (sl) { sl.onclick = function() { if (DD.slow) { DD.slow(); } }; }
    [].forEach.call(box.querySelectorAll('.__wpDxPick'), function(b) {
      b.onclick = function() { ddOpen(b.getAttribute('data-id')); };
    });
  }

  function ddOpen(id) {
    var box = document.getElementById('__wpDxOrd');
    if (!box) { return; }
    box.innerHTML = '<div class="wp-form" style="color:#64748B">명세서 ' + esc(id) + ' 불러오는 중…</div>';
    DD.paused = true;   /* 이전 날짜 이어받기는 잠시 멈춘다 */
    ddLoadOrder(id).then(function(o) {
      DD.ord = o;
      DD.kind = 'item'; DD.ret = ''; DD.retT = 0; DD.rs = '';
      ddRenderOrders();
      ddRenderOrder();
    }).catch(function(e) {
      box.innerHTML = '<div class="wp-form" style="color:#b00">' + esc((e && e.message) || e) + '</div>';
      if (DD.resume) { DD.resume(); }
    });
  }

  function ddRenderOrder() {
    var box = document.getElementById('__wpDxOrd');
    var o = DD.ord;
    if (!box || !o) { return; }
    var settled = /완료/.test(o.settle || '');
    var buy24 = /구매24/.test(o.serviceType || '');
    var warn = [];
    if (settled) { warn.push('정산완료 명세서 — 오피스에서 차감이 안 될 수 있습니다'); }
    if (buy24) { warn.push('구매24 주문 — 오피스 [서비스관리-주문 현황]에서 처리해야 합니다'); }
    if (o.dc.amount) { warn.push('이미 금액조정 ' + ddWon(o.dc.amount) + ' (' + (o.dc.desc || '-') + ') 이 있습니다'); }
    if (o.hasMinus) { warn.push('이미 미출된 품목이 있습니다 — 남은 수량만 차감할 수 있습니다'); }
    if (o.preShip) {
      warn.push('출고 전 명세서(' + (o.status || '') + ') — 오피스는 출고완료 뒤에만 미출을 받습니다. 품목 미출·0원처리·금액 추가는 출고완료 후에 접수하세요 (지금은 금액 차감만 가능)');
      if (DD.kind !== 'amount') { DD.kind = 'amount'; }
    }
    var addOff = o.preShip || !/미납/.test(o.settle || '');   /* 오피스 추가정산은 출고완료 · 미납 명세서만 (세금계산서발행·정산완료는 안 받음) */
    if (addOff && DD.kind === 'add') { DD.kind = o.preShip ? 'amount' : 'item'; }
    var isAdd = DD.kind === 'add';
    var h = '<div class="wp-form" style="padding:12px 16px;margin-top:0">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">' +
      '<div><b style="font-size:15px">' + esc(o.branch || '') + '</b> <span style="color:#64748B;font-size:12.5px">' + esc(o.company || '') + '</span>' +
      '<div style="font-size:12.5px;color:#475569;margin-top:3px">명세서 <a href="/office/order/order/' + esc(o.id) + '" target="_blank" style="color:#1f4e78;font-weight:700">' + esc(o.id) + '</a>' +
      ' · 배송일 <b>' + esc(o.date || '') + '</b> · ' + esc(o.status || '') + ' · 정산 ' + esc(o.settle || '') + ' · ' + esc(o.serviceType || '') + '</div></div>' +
      '<div style="text-align:right;font-size:12.5px;color:#475569">' + (DD.orders.length ? '<button id="__wpDxRe" class="wp-act" style="margin:0 10px 0 0">← 명세서 다시 고르기</button>' : '') + '명세서 금액 <b style="font-size:15px;color:#0F172A">' + ddWon(o.supply + o.vat) + '</b>' +
      '<div>세금계산서용 공급가 ' + ddWon(o.supply) + ' / 세액 ' + ddWon(o.vat) + (o.hasTaxfree ? ' <b style="color:#B45309">· 면세 포함</b>' : '') + '</div></div></div>' +
      (warn.length ? '<div style="margin-top:8px;padding:7px 10px;border-radius:6px;background:#FEF3C7;color:#92400E;font-size:12.5px;line-height:1.6">⚠ ' + warn.map(esc).join('<br>⚠ ') + '</div>' : '') +
      '<div style="display:flex;gap:6px;margin:10px 0 8px">' +
      ['item', 'amount', 'zero', 'add'].map(function(k) {
        var off = k === 'add' ? addOff : (o.preShip && k !== 'amount');
        var tip = k === 'add' ? (o.preShip ? '출고완료 후에 가능' : '정산 ' + (o.settle || '') + ' — 오피스는 미납 명세서만 추가정산을 받습니다') : '출고완료 후에 가능';
        var onStyle = (k === 'add' && DD.kind === 'add') ? ' style="background:#1D4ED8;border-color:#1D4ED8;color:#fff"' : '';
        return '<button class="wp-day __wpDxKind' + (DD.kind === k ? ' on' : '') + '" data-k="' + k + '"' + (off ? ' disabled title="' + tip + '" style="opacity:.4;cursor:not-allowed"' : onStyle) + '>' + ({ item: '품목 미출', amount: '금액 차감', zero: '0원처리 (전체)', add: '＋ 금액 추가' })[k] + '</button>';
      }).join('') + '</div><div id="__wpDxBody"></div>' +
      (isAdd ? '' : '<div id="__wpDxRet" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px;padding:7px 10px;border-radius:6px;background:#F8FAFC;border:1px solid #E2E8F0">' +
        '<span style="font-weight:700;font-size:13.5px">고객사 처리 <span style="color:#E11D48">*</span></span>' +
        DD_RETS.map(function(c) {
          var on = DD.ret === c[0];
          return '<button class="__wpDxRetB" data-v="' + c[0] + '" style="height:30px;cursor:pointer;border-radius:15px;padding:0 12px;font-size:13px;font-weight:600;border:1px solid ' + (on ? '#E11D48;background:#FFF1F2;color:#BE123C' : '#CBD5E1;background:#fff;color:#334155') + '">' + esc(c[1]) + '</button>';
        }).join('') +
        '<span id="__wpDxRetM" style="font-size:12px;color:' + (DD.ret ? '#64748B' : '#B91C1C;font-weight:700') + '">' + (DD.ret ? '' : '— 하나를 골라야 접수됩니다') + '</span>' +
        '<span style="font-size:11.5px;color:#94A3B8;flex-basis:100%">회수 필요 = 상품을 다시 가져와야 함 · 증정 = 상품은 고객사가 그대로 쓰거나 처리 · 해당 없음 = 상품이 애초에 안 감(미출/누락)</span></div>') +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid #E2E8F0">' +
      '<span style="font-weight:700;font-size:13.5px">사유</span><select id="__wpDxRs" class="wp-inp" style="width:150px">' +
      (isAdd ? DD_ADD_REASONS : DD_REASONS).map(function(r) { return '<option' + (!isAdd && DD.rs === r ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') + '</select>' +
      (DD.kind === 'item' ? '<span id="__wpDxScW" style="display:' + (ddIsExp() ? 'none' : 'inline-flex') + ';gap:8px;align-items:center"><span style="font-weight:700;font-size:13.5px" title="풀필(시너지) 반품 전표에 들어가는 구분입니다">반품구분</span><select id="__wpDxSc" class="wp-inp" style="width:118px" title="풀필(시너지) 반품 전표에 들어가는 구분입니다">' +
        DD_SYNCODES.map(function(c) { return '<option value="' + c[0] + '">' + esc(c[1]) + '</option>'; }).join('') + '</select></span>' : '') +
      '<input id="__wpDxMemo" class="wp-inp" style="flex:1;min-width:260px" placeholder="비고 (예: 11/12 배송 누락으로 재배송 건)">' +
      '<span style="font-size:13.5px;white-space:nowrap">' + (isAdd ? '추가액' : '차감액') + ' <b id="__wpDxSum" style="font-size:16px;color:' + (isAdd ? '#1D4ED8' : '#B91C1C') + '">₩0</b> <span id="__wpDxAfter" style="font-size:12px;color:#64748B"></span></span>' +
      '<button id="__wpDxSub" class="wp-btn ok"' + (isAdd ? ' style="background:#1D4ED8"' : '') + '>' + (isAdd ? '추가 요청 접수' : '차감 요청 접수') + '</button></div></div>';
    box.innerHTML = h;
    [].forEach.call(box.querySelectorAll('.__wpDxKind'), function(b) {
      b.onclick = function() { if (b.disabled) { return; } DD.kind = b.getAttribute('data-k'); ddRenderOrder(); };
    });
    [].forEach.call(box.querySelectorAll('.__wpDxRetB'), function(b) {
      b.onclick = function() {
        DD.ret = b.getAttribute('data-v'); DD.retT = 1;
        [].forEach.call(box.querySelectorAll('.__wpDxRetB'), function(x) {
          var on = x === b;
          x.style.borderColor = on ? '#E11D48' : '#CBD5E1'; x.style.background = on ? '#FFF1F2' : '#fff'; x.style.color = on ? '#BE123C' : '#334155';
        });
        var m = document.getElementById('__wpDxRetM'); if (m) { m.textContent = ''; }
      };
    });
    var re = document.getElementById('__wpDxRe');
    if (re) { re.onclick = function() { DD.ord = null; box.innerHTML = ''; ddRenderOrders(); if (DD.resume) { DD.resume(); } }; }
    var rsEl = document.getElementById('__wpDxRs'), scEl = document.getElementById('__wpDxSc');
    if (rsEl && scEl) {
      scEl.value = ddSynDefault(rsEl.value);
      scEl.onchange = function() { scEl.setAttribute('data-t', '1'); };
    }
    /* 사유가 미출/누락이면 고객사 처리 = 해당 없음 (직접 고른 뒤에는 안 바꾼다) */
    function retAuto() {
      if (!rsEl || isAdd || DD.retT) { return; }
      var want = rsEl.value === '미출/누락' ? '없음' : '';
      if (want !== DD.ret) {
        DD.ret = want;
        [].forEach.call(box.querySelectorAll('.__wpDxRetB'), function(x) {
          var on = x.getAttribute('data-v') === want;
          x.style.borderColor = on ? '#E11D48' : '#CBD5E1'; x.style.background = on ? '#FFF1F2' : '#fff'; x.style.color = on ? '#BE123C' : '#334155';
        });
        var m = document.getElementById('__wpDxRetM'); if (m) { m.textContent = want ? '' : '— 하나를 골라야 접수됩니다'; m.style.color = '#B91C1C'; m.style.fontWeight = '700'; }
      }
    }
    if (rsEl && !isAdd) { DD.rs = rsEl.value; }
    if (rsEl) { rsEl.onchange = function() {
      var wasExp = ddIsExp();
      if (!isAdd) { DD.rs = rsEl.value; }
      if (scEl && !scEl.getAttribute('data-t')) { scEl.value = ddSynDefault(rsEl.value); }
      var scW = document.getElementById('__wpDxScW'); if (scW) { scW.style.display = ddIsExp() ? 'none' : 'inline-flex'; }
      retAuto();
      if (wasExp !== ddIsExp()) { ddRenderBody(); }   /* 유통기한 경과 ↔ 다른 사유: 품목표를 바꾼다 */
    }; }
    retAuto();
    ddRenderBody();
    document.getElementById('__wpDxSub').onclick = ddSubmit;
  }

  function ddRenderBody() {
    var o = DD.ord, b = document.getElementById('__wpDxBody');
    if (!o || !b) { return; }
    var live = o.items.filter(function(it) { return !it.unreleased; });
    if (ddIsExp()) { ddRenderExpBody(b); ddCalc(); return; }
    if (DD.kind === 'item') {
      var h = '<div class="wp-scroll" style="max-height:calc(100vh - 520px);min-height:190px;flex:none"><table class="wp-tbl wp-cmp"><thead><tr><th style="width:34px"><input type="checkbox" id="__wpDxAll"></th><th>상품</th><th style="width:76px">출고기준</th><th style="width:54px;text-align:right">주문</th><th style="width:58px;text-align:right">기미출</th><th style="width:54px;text-align:right">남음</th><th style="width:104px;text-align:right">금액</th><th style="width:150px">차감수량</th><th style="width:104px;text-align:right">차감액</th></tr></thead><tbody>';
      live.forEach(function(it, i) {
        var dis = !it.remainEA || (!it.canMinus && !o.noPerm);   /* 권한 없는 계정은 버튼이 없어도 접수는 할 수 있다 */
        var onlyEa = !it.remain && it.remainEA > 0;              /* 온전한 묶음은 없고 낱개만 남은 줄 */
        var restEa = it.unit > 1 ? (it.remainEA - it.remain * it.unit) : 0;
        var line = it.supply + it.vat;
        h += '<tr' + (dis ? ' style="opacity:.5"' : '') + '><td><input type="checkbox" class="__wpDxChk" data-i="' + i + '"' + (dis ? ' disabled' : '') + '></td>' +
          '<td style="white-space:normal"><b>' + esc(it.name) + '</b>' + (it.taxfree ? ' <span class="wp-pill" style="background:#FEF3C7;color:#92400E;height:19px">면세</span>' : '') +
          ' <span style="font-size:11px;color:#94A3B8">' + esc(it.code) + ' · ' + esc(it.barcode) + (it.unit > 1 ? ' · ' + it.unit + '개 묶음' : '') + '</span></td>' +
          '<td>' + esc(it.crit) + '</td><td style="text-align:right">' + it.qty + '</td>' +
          '<td style="text-align:right;color:' + (it.minused ? '#B91C1C' : '#CBD5E1') + '">' + (it.minused || 0) + '</td>' +
          '<td style="text-align:right;font-weight:700">' + it.remain + (restEa ? '<div style="font-size:11px;font-weight:400;color:#64748B">+낱개 ' + restEa + '</div>' : '') + '</td>' +
          '<td style="text-align:right" title="단가 ' + ddWon(it.qty ? line / it.qty : 0) + '">' + ddWon(line) + '</td>' +
          '<td style="white-space:nowrap"><input type="number" class="wp-inp __wpDxQ" data-i="' + i + '" min="1" max="' + (onlyEa ? it.remainEA : it.remain) + '" value="' + (onlyEa ? it.remainEA : it.remain) + '" style="width:64px;height:27px;font-size:13.5px"' + (dis ? ' disabled' : '') + '>' +
          (it.unit > 1 ? '<select class="wp-inp __wpDxU" data-i="' + i + '" title="묶음 = 주문단위(' + it.unit + '개 묶음)째로, 낱개 = 낱개 수량으로 차감" style="width:66px;height:27px;font-size:12.5px;padding:0 4px;margin-left:4px"' + (dis ? ' disabled' : '') + '>' +
            (onlyEa ? '' : '<option value="b">묶음</option>') + '<option value="e">낱개</option></select>' : '') + '</td>' +
          '<td style="text-align:right;font-weight:700;color:#B91C1C" class="__wpDxAmt" data-i="' + i + '">-</td></tr>';
      });
      b.innerHTML = h + '</tbody></table></div>';
      var all = document.getElementById('__wpDxAll');
      all.onchange = function() { [].forEach.call(b.querySelectorAll('.__wpDxChk:not([disabled])'), function(c) { c.checked = all.checked; }); ddCalc(); };
      [].forEach.call(b.querySelectorAll('.__wpDxChk,.__wpDxQ'), function(x) { x.oninput = ddCalc; x.onchange = ddCalc; });
      /* 묶음 ↔ 낱개를 바꾸면 수량 칸의 한도를 그 단위로 바꾼다 (낱개는 1부터) */
      [].forEach.call(b.querySelectorAll('.__wpDxU'), function(u) {
        u.onchange = function() {
          var ui = +u.getAttribute('data-i'), uit = live[ui];
          var qi = b.querySelector('.__wpDxQ[data-i="' + ui + '"]');
          if (qi && uit) { var ea = u.value === 'e'; qi.max = ea ? uit.remainEA : uit.remain; qi.value = ea ? 1 : uit.remain; }
          ddCalc();
        };
      });
    } else if (DD.kind === 'add') {
      b.innerHTML = '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:6px 0">' +
        '<span style="font-weight:700;font-size:13.5px">항목명</span><input id="__wpDxNm" class="wp-inp" style="width:260px" maxlength="40" value="추가정산" title="오피스 명세서에 이 이름으로 한 줄 들어갑니다">' +
        '<span style="font-weight:700;font-size:13.5px">추가 합계</span><input id="__wpDxA" class="wp-inp" style="width:140px;text-align:right" placeholder="0">' +
        '<label style="font-size:13px;color:#475569;display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="__wpDxTf"> 면세</label>' +
        '<span id="__wpDxAMsg" style="font-size:12.5px;color:#475569"></span></div>' +
        '<div style="font-size:12px;color:#64748B;line-height:1.6">공급가·세액은 오피스 추가정산과 같은 식으로 자동 계산합니다(세액 = 합계 ÷ 11 내림, 면세는 0).' +
        '<br><b style="color:#1D4ED8">승인하면 오피스 명세서에 \u2018' + '추가정산(바코드 없음)\u2019 줄로 한 줄 들어갑니다 — 출고완료 · 미납 명세서만 가능.</b></div>';
      var AA = document.getElementById('__wpDxA'), TF = document.getElementById('__wpDxTf');
      AA.oninput = TF.onchange = ddCalc;
    } else if (DD.kind === 'amount') {
      b.innerHTML = '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:6px 0">' +
        '<span style="font-weight:700;font-size:13.5px">차감 합계</span><input id="__wpDxA" class="wp-inp" style="width:150px;text-align:right" placeholder="0">' +
        '<span style="font-size:13px;color:#475569">공급가</span><input id="__wpDxAS" class="wp-inp" style="width:130px;text-align:right">' +
        '<span style="font-size:13px;color:#475569">세액</span><input id="__wpDxAV" class="wp-inp" style="width:110px;text-align:right">' +
        '<span id="__wpDxAMsg" style="font-size:12px;color:#64748B"></span></div>' +
        '<div style="font-size:12px;color:#64748B;line-height:1.6">합계를 넣으면 공급가·세액을 10:1로 자동으로 나눕니다(오피스와 같은 방식).' +
        (o.hasTaxfree ? ' <b style="color:#B45309">면세 품목이 있는 명세서 — 세금계산서용 공급가 ' + ddWon(o.supply) + ' / 세액 ' + ddWon(o.vat) + ' 를 보고 공급가·세액을 직접 맞춰주세요.</b>' : '') +
        '<br>합계 = 공급가 + 세액이어야 오피스에 반영됩니다. 기존 금액조정이 있으면 승인할 때 더해서 넣습니다.</div>';
      var A = document.getElementById('__wpDxA'), S = document.getElementById('__wpDxAS'), V = document.getElementById('__wpDxAV');
      A.oninput = function() { var a = ddNum(A.value); var s = Math.round(a / 11 * 10); S.value = a ? s : ''; V.value = a ? (a - s) : ''; ddCalc(); };
      S.oninput = V.oninput = ddCalc;
    } else {
      var left = live.reduce(function(s, it) { return s + (it.remain || 0); }, 0);
      b.innerHTML = '<div style="padding:10px 12px;border-radius:6px;background:#FEF2F2;color:#991B1B;font-size:13px;line-height:1.7">' +
        '명세서 품목 <b>전체를 미출</b>합니다 (남은 수량 합계 ' + left + '개).<br>' +
        (o.hasMinus ? '이미 미출된 품목이 있어서 <b>남은 수량만</b> 품목별로 미출합니다 — 중복 차감 없음.' : '미출된 품목이 없어서 오피스 [미출 실행 · 전체]로 한 번에 처리합니다.') +
        (o.dc.amount ? '<br><b>이미 금액조정 ' + ddWon(o.dc.amount) + '이 있어서 0원처리하면 이중 차감됩니다 — 오피스에서 금액조정을 먼저 확인하세요.</b>' : '') + '</div>';
    }
    ddCalc();
  }

  /* 현재 입력 기준 차감 내용 */
  function ddCollect() {
    var o = DD.ord;
    var live = o.items.filter(function(it) { return !it.unreleased; });
    if (ddIsExp()) { return ddCollectExp(); }
    if (DD.kind === 'item') {
      var picks = [], tot = { amount: 0, supply: 0, vat: 0 };
      [].forEach.call(document.querySelectorAll('#__wpDxBody .__wpDxChk'), function(c) {
        var i = +c.getAttribute('data-i'), it = live[i];
        var qi = document.querySelector('#__wpDxBody .__wpDxQ[data-i="' + i + '"]');
        var us = document.querySelector('#__wpDxBody .__wpDxU[data-i="' + i + '"]');
        var ea = !!(us && us.value === 'e');                     /* 낱개로 차감 */
        var q = Math.min(ddNum(qi && qi.value), ea ? it.remainEA : it.remain);
        var cell = document.querySelector('#__wpDxBody .__wpDxAmt[data-i="' + i + '"]');
        if (!c.checked || q <= 0) { if (cell) { cell.textContent = '-'; } return; }
        var p = ea ? ddPartEA(it, q) : ddPart(it, q);
        if (cell) { cell.textContent = ddWon(p.amount); }
        tot.amount += p.amount; tot.supply += p.supply; tot.vat += p.vat;
        picks.push({ oiid: it.oiid, name: it.name, q: q, supply: p.supply, vat: p.vat, code: it.code, barcode: it.barcode, ea: ea });
      });
      return { picks: picks, amt: tot };
    }
    if (DD.kind === 'add') {
      var aa = Math.max(0, ddNum((document.getElementById('__wpDxA') || {}).value));
      var tf = !!(document.getElementById('__wpDxTf') || {}).checked;
      var av = tf ? 0 : Math.trunc(aa / 11);
      return { picks: [], amt: { amount: aa, supply: aa - av, vat: av }, tf: tf, nm: ((document.getElementById('__wpDxNm') || {}).value || '').trim() };
    }
    if (DD.kind === 'amount') {
      var s = ddNum((document.getElementById('__wpDxAS') || {}).value), v = ddNum((document.getElementById('__wpDxAV') || {}).value);
      return { picks: [], amt: { amount: s + v, supply: s, vat: v }, typed: ddNum((document.getElementById('__wpDxA') || {}).value) };
    }
    var z = { amount: 0, supply: 0, vat: 0 };
    live.forEach(function(it) { if (it.remain) { var p = ddPart(it, it.remain); z.amount += p.amount; z.supply += p.supply; z.vat += p.vat; } });
    return { picks: [], amt: z };
  }
  function ddCalc() {
    if (!DD.ord) { return; }
    var c = ddCollect();
    var el = document.getElementById('__wpDxSum');
    if (el) { el.textContent = ddWon(c.amt.amount); }
    var af = document.getElementById('__wpDxAfter');
    if (el && DD.kind === 'add') { el.textContent = '+' + ddWon(c.amt.amount); }
    if (af) { var cur = DD.ord.supply + DD.ord.vat; af.textContent = '(명세서 ' + ddWon(cur) + ' → ' + ddWon(DD.kind === 'add' ? cur + c.amt.amount : cur - c.amt.amount) + ')'; }
    var m = document.getElementById('__wpDxAMsg');
    if (m && DD.kind === 'add') { m.textContent = c.amt.amount ? '공급가 ' + ddWon(c.amt.supply) + ' / 세액 ' + ddWon(c.amt.vat) : ''; }
    else if (m) {
      var bad = c.typed && c.typed !== c.amt.amount;
      m.innerHTML = bad ? '<b style="color:#B91C1C">공급가+세액(' + ddWon(c.amt.amount) + ')이 합계와 다릅니다</b>' : '';
    }
  }

  function ddSubmit() {
    var o = DD.ord;
    if (!o) { return; }
    var c = ddCollect();
    var reason = document.getElementById('__wpDxRs').value;
    var memo = document.getElementById('__wpDxMemo').value.trim();
    if (DD.kind === 'item' && !c.picks.length) { alert('차감할 품목을 체크하세요.'); return; }
    if (DD.kind === 'add') {
      if (!c.amt.amount) { alert('추가 금액을 넣으세요.'); return; }
      if (!c.nm) { alert('항목명을 넣으세요 (오피스 명세서에 이 이름으로 들어갑니다).'); return; }
    } else if (!DD.ret) {
      alert('고객사 처리를 골라주세요 — 회수 필요 / 증정 (고객사 처리) / 해당 없음');
      var rb = document.getElementById('__wpDxRet'); if (rb) { rb.style.borderColor = '#E11D48'; rb.scrollIntoView({ block: 'center' }); }
      return;
    }
    if (DD.kind === 'amount') {
      if (!c.amt.amount) { alert('차감 금액을 넣으세요.'); return; }
      if (c.typed && c.typed !== c.amt.amount) { alert('공급가 + 세액이 차감 합계와 같아야 합니다.'); return; }
      if (c.amt.supply > o.supply || c.amt.vat > o.vat) { alert('차감 공급가·세액이 명세서 공급가(' + ddWon(o.supply) + ')·세액(' + ddWon(o.vat) + ')을 넘습니다.'); return; }
    }
    if (o.preShip && DD.kind !== 'amount') { alert('출고 전 명세서입니다 — 품목 미출·0원처리·금액 추가는 출고완료 후에 접수하세요.'); return; }
    if (DD.kind === 'zero' && !c.amt.amount) { alert('남은 품목이 없습니다 — 이미 전부 미출된 명세서입니다.'); return; }
    var scSel = document.getElementById('__wpDxSc');
    var sc = (DD.kind === 'item' && scSel && !ddIsExp()) ? scSel.value : '';
    var isAdd = DD.kind === 'add';
    var detail = ddDetail(o, DD.kind, c.picks, c.amt, reason, memo, sc, isAdd ? '' : DD.ret, c.nm);
    var msg = '[' + (isAdd ? '금액 추가' : '상품 차감') + ' 접수]\n' + (o.branch || '') + ' · 배송일 ' + (o.date || '') + ' · 명세서 ' + o.id + '\n' +
      DD_KINDS[DD.kind] + ' · ' + reason + (sc ? ' · 반품구분 ' + ddSynLabel(sc) : '') + (isAdd ? ' · 추가액 +' + ddWon(c.amt.amount) + ' (' + c.nm + ')' : ' · 차감액 ' + ddWon(c.amt.amount) + ' · 고객사 처리 ' + ddRetLabel(DD.ret)) +
      (c.picks.length ? '\n' + c.picks.map(function(p) { return ' - ' + p.name + ' × ' + (p.ea ? '낱개 ' : '') + p.q; }).join('\n') : '') +
      (ddIsExp() ? '\n\n유통기한 경과 — 이 명세서(' + o.id + ')에 낱개로 차감합니다. 시너지·WMS에는 안 갑니다(오피스 정산용).' : '') +
      '\n\n접수할까요? (큐레이션팀 승인 시 오피스에 반영)';
    if (!confirm(msg)) { return; }
    var btn = document.getElementById('__wpDxSub');
    btn.disabled = true; btn.textContent = '접수 중…';
    submitReq({ ts: now(), dept: REQ.dept, name: REQ.name, email: REQ.email, action: DD_ACTION,
      branchId: (DD.br && DD.br.id) || '', branchName: (DD.br && DD.br.name) || o.branch || '', detail: detail,
      hot: (DD.br && DD.br.hot) || '', cold: (DD.br && DD.br.cold) || '' }).then(function(r) {
      toast('✓ ' + (isAdd ? '금액 추가' : '차감') + ' 요청 접수됐습니다' + (r && r.dup ? ' (같은 요청이 이미 대기 중)' : ''), '#0a7d47');
      DD.ord = null; DD.ret = ''; DD.retT = 0;
      document.getElementById('__wpDxOrd').innerHTML = '<div class="wp-form" style="color:#0a7d47;font-weight:700">✓ 요청됐습니다 — 큐레이션팀이 승인하면 오피스 명세서에 반영됩니다. 처리 결과는 [내 요청 상태]에서 볼 수 있습니다.</div>';
      ddRenderOrders();
      if (DD.resume) { DD.resume(); }
      revBadges(true);
    }).catch(function(e) {
      btn.disabled = false; btn.textContent = '차감 요청 접수';
      alert('접수 실패: ' + ((e && e.message) || e));
    });
  }

  /* ================= 차감 처리 (승인 = 오피스 반영) ================= */
  function viewDdRev() {
    if (!DD.rfrom) { DD.rfrom = ddAddDays(todayStr(), -14); DD.rto = todayStr(); }
    var F = ['대기', '완료', '반려', '전체'];
    VIEW.innerHTML = '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px">' +
      F.map(function(f) { return '<button class="wp-day __wpDrF' + (DD.rev === f ? ' on' : '') + '" data-f="' + f + '">' + f + '</button>'; }).join('') +
      '<span id="__wpDrDr" style="display:' + (DD.rev === '대기' ? 'none' : 'inline-flex') + ';gap:6px;align-items:center;margin-left:8px">' +
      '<input id="__wpDrFr" type="date" class="wp-inp"><span style="color:#94A3B8">~</span><input id="__wpDrTo" type="date" class="wp-inp"><button id="__wpDrGo" class="wp-btn pri">조회</button></span>' +
      '<input id="__wpDrQ" class="wp-inp" style="width:240px;margin-left:8px" placeholder="명세서 번호 · 거래처명 검색" title="명세서 번호, 거래처명, 점포코드, 요청자로 찾습니다 (지금 조회한 목록 안에서)">' +
      '<button id="__wpDrXls" class="wp-btn gh" style="margin-left:8px" title="지금 화면에 보이는 목록을 엑셀로 받습니다">⬇ 엑셀</button>' +
      '<span style="flex:1"></span><span style="font-size:12px;color:#64748B">승인하면 바로 오피스 명세서에 반영됩니다 · 승인 전에 반영 내용을 한 번 더 보여드립니다</span></div>' +
      '<div id="__wpDrList" class="wp-scroll">불러오는 중…</div>';
    document.getElementById('__wpDrFr').value = DD.rfrom;
    document.getElementById('__wpDrTo').value = DD.rto;
    [].forEach.call(VIEW.querySelectorAll('.__wpDrF'), function(b) { b.onclick = function() { DD.rev = b.getAttribute('data-f'); viewDdRev(); }; });
    document.getElementById('__wpDrGo').onclick = function() {
      DD.rfrom = document.getElementById('__wpDrFr').value; DD.rto = document.getElementById('__wpDrTo').value; ddLoadRev();
    };
    document.getElementById('__wpDrXls').onclick = function() { ddRevXlsx(this); };
    /* 검색 (26.11.25 심윤보m 요청): 조회해 둔 목록 안에서 바로 거른다 — 서버를 다시 부르지 않음. 엑셀도 걸러진 목록 그대로 */
    var q = document.getElementById('__wpDrQ');
    q.value = DD.rq || '';
    q.oninput = function() { DD.rq = q.value; ddRevShow(); };
    ddLoadRev();
  }

  /* 차감 처리 목록 엑셀 — 지금 화면에 보이는 목록(필터·기간 그대로).
     시트 1 '품목별': 품목 하나 = 한 줄 (품목·수량·금액이 각자 칸) · 시트 2 '요청별': 요청 하나 = 한 줄 합계 */
  function ddXlsSheet(wb, name, head, rows, numCols) {
    var ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
    var hr = ws.addRow(head);
    hr.height = 22;
    hr.eachCell({ includeEmpty: true }, function(cell) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
      cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    });
    rows.forEach(function(r) { ws.addRow(r); });
    for (var c = 0; c < head.length; c++) {
      var w = 6;
      [head].concat(rows).forEach(function(r) {
        var v = r[c] == null ? '' : (typeof r[c] === 'number' ? r[c].toLocaleString() : String(r[c])), len = 0;
        for (var x = 0; x < v.length; x++) { len += v.charCodeAt(x) > 127 ? 2 : 1; }
        if (len > w) { w = len; }
      });
      ws.getColumn(c + 1).width = Math.min(50, w + 3);
    }
    numCols.forEach(function(ci) {
      for (var r = 2; r <= rows.length + 1; r++) { ws.getCell(r, ci + 1).numFmt = '#,##0'; }
    });
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: head.length } };
    return ws;
  }
  function ddRevXlsx(btn) {
    var items = DD.revItems || [];
    if (!items.length) { alert('엑셀로 받을 차감 요청이 없습니다.'); return; }
    /* 엑셀엔 연도까지 — 화면용 fmtTs 는 월-일만 보여준다 */
    function full(v) { if (!v) { return ''; } var t = new Date(String(v)); if (isNaN(t.getTime())) { return String(v).replace('T', ' ').slice(0, 16); } var p2 = function(n) { return ('0' + n).slice(-2); }; return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()) + ' ' + p2(t.getHours()) + ':' + p2(t.getMinutes()); }
    var H1 = ['요청번호', '요청시각', '요청부서', '요청자', '거래처', '상온코드', '저온코드', '배송일', '명세서', '종류', '사유', '반품구분', '고객사처리', '상품코드', '바코드', '품목', '수량', '차감액', '공급가', '세액', '비고', '상태', '처리자', '처리시각', '처리메모', '시너지'];
    var H2 = ['요청번호', '요청시각', '요청부서', '요청자', '거래처', '상온코드', '저온코드', '배송일', '명세서', '종류', '사유', '반품구분', '고객사처리', '품목수', '수량합계', '차감액', '공급가', '세액', '비고', '상태', '처리자', '처리시각', '처리메모', '시너지'];
    var R1 = [], R2 = [];
    items.forEach(function(it) {
      var d = ddParse(it.detail);
      var total = ddNum(String(d.amountText || '').replace(/\(.*$/, ''));
      var sg = d.kind === 'add' ? -1 : 1;   /* 금액 추가는 차감액 칸에 음수로 (합치면 순차감액) */
      total = total * sg;
      var pre = [String(it.id || ''), full(it.ts), it.dept || '', it.name || '', it.branchName || '', it.hot || '', it.cold || '', d.date || '', d.order || '', d.kindLabel || '', d.reason || '', d.syn || '', d.ret ? ddRetLabel(d.ret) : ''];
      var sx = ddSynOf(it);
      var post = [d.memo || '', it.status || '', it.admin || '', full(it.decidedTs), it.adminNote || '',
        !sx ? '' : (sx.st === 'done' ? sx.text : (sx.st === 'none' ? '대상 아님' : (sx.st === 'off' ? '준비 중(미등록)' : (sx.st === 'hold' ? '보류' : '실패: ' + (sx.text || '')))))];
      var qSum = 0, sSum = '', vSum = '';
      if (d.kind === 'item' && d.items.length) {
        var allAmt = d.items.every(function(x) { return x.hasAmt; });
        if (allAmt) { sSum = 0; vSum = 0; }
        d.items.forEach(function(x, i) {
          qSum += x.q;
          /* 품목별 금액이 없는 옛 건: 합계를 첫 줄에만 적는다 (줄마다 적으면 합칠 때 두 번 세진다) */
          var amt = x.hasAmt ? (x.supply + x.vat) : (i === 0 ? total : '');
          if (allAmt) { sSum += x.supply; vSum += x.vat; }
          R1.push(pre.concat([x.code || '', x.barcode || '', x.name + (x.ea ? ' (낱개)' : ''), x.q, amt, x.hasAmt ? x.supply : '', x.hasAmt ? x.vat : '']).concat(post));
        });
      } else {
        if (d.amt) { sSum = d.amt.supply * sg; vSum = d.amt.vat * sg; }
        R1.push(pre.concat(['', '', d.kind === 'amount' ? '(금액 차감)' : (d.kind === 'add' ? '(금액 추가) ' + (d.nm || '') : '(명세서 전체)'), '', total, sSum, vSum]).concat(post));
      }
      R2.push(pre.concat([d.kind === 'item' ? d.items.length : '', d.kind === 'item' ? qSum : '', total, sSum, vSum]).concat(post));
    });
    var fname = '상품차감_' + (DD.rev === '대기' ? '대기_' + todayStr() : (DD.rfrom + '~' + DD.rto + (DD.rev !== '전체' ? '_' + DD.rev : ''))) + '.xlsx';
    var orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '만드는 중…'; }
    ensureExcel().then(function() {
      var wb = new ExcelJS.Workbook();
      ddXlsSheet(wb, '품목별', H1, R1, [16, 17, 18, 19]);
      ddXlsSheet(wb, '요청별', H2, R2, [13, 14, 15, 16, 17]);
      return wb.xlsx.writeBuffer();
    }).then(function(buf) {
      var blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      setTimeout(function() { if (a.parentNode) { a.remove(); } URL.revokeObjectURL(a.href); }, 1200);
      toast('✓ 엑셀 ' + items.length + '건 (품목 ' + R1.length + '줄)', '#0a7d47');
    }).catch(function(e) { alert('엑셀 생성 실패: ' + ((e && e.message) || e)); })
      .then(function() { if (btn) { btn.disabled = false; btn.textContent = orig; } });
  }

  function ddRevShow() {
    if (!DD.revAll) { return; }   /* 아직 불러오는 중 */
    var kw = String(DD.rq || '').toLowerCase().replace(/\s+/g, '');
    if (!kw) { ddRenderRev(DD.revAll); return; }
    ddRenderRev(DD.revAll.filter(function(it) {
      var d = ddParse(it.detail);
      return [d.order, it.branchName, it.hot, it.cold, it.name].join('|').toLowerCase().replace(/\s+/g, '').indexOf(kw) >= 0;
    }));
  }

  function ddLoadRev() {
    var box = document.getElementById('__wpDrList');
    DD.revItems = [];
    DD.revAll = null;
    var f = DD.rev === '대기' ? { status: '대기' } : { from: DD.rfrom, to: DD.rto };
    listReq(f).then(function(items) {
      items = (items || []).filter(function(it) { return it.action === DD_ACTION; });
      if (DD.rev !== '대기') {
        items = filterByDate(items, DD.rfrom, DD.rto);
        if (DD.rev !== '전체') { items = items.filter(function(it) { return it.status === DD.rev; }); }
      }
      items.sort(function(a, b) { return String(b.ts || '').localeCompare(String(a.ts || '')); });
      DD.revAll = items;
      ddRevShow();
    }).catch(function(e) { box.innerHTML = '<div style="color:#b00;padding:10px">' + esc((e && e.message) || e) + '</div>'; });
  }

  /* ---- 차감 처리 목록 수량을 EA(낱개)로 (26.12.21 큐레이션 심윤보 요청) ----
     요청에는 주문단위 수량(묶음 개수)이 저장돼 있다 — 명세서를 읽어 그 줄의 'N개 묶음'을 곱해 EA로 보여준다.
     낱개로 접수한 줄(EA 표시)과 유통기한 경과(EXP)는 이미 EA라 그대로. 명세서는 한 번만 읽고 기억한다. */
  var DD_UNIT = {};
  function ddEaHtml(order, x) {
    if (x.ea || x.oiid === 'EXP') { return '<b>' + x.q + 'EA</b>'; }
    var u = DD_UNIT[order] && DD_UNIT[order][x.oiid];
    if (u) { return '<b>' + (x.q * u) + 'EA</b>' + (u > 1 ? ' <span style="color:#94A3B8">(' + u + '개 묶음 × ' + x.q + ')</span>' : ''); }
    return '<span class="__wpDrEa" data-o="' + esc(order) + '" data-oi="' + esc(x.oiid) + '" data-q="' + x.q + '"><b>' + x.q + '</b> <span style="color:#94A3B8">주문단위</span></span>';
  }
  function ddFillEa(box) {
    var els = [].slice.call(box.querySelectorAll('.__wpDrEa'));
    var ids = [];
    els.forEach(function(e) { var o = e.getAttribute('data-o'); if (/^\d+$/.test(o) && !DD_UNIT[o] && ids.indexOf(o) < 0) { ids.push(o); } });
    function paint() {
      [].forEach.call(box.querySelectorAll('.__wpDrEa'), function(e) {
        var m = DD_UNIT[e.getAttribute('data-o')]; if (!m) { return; }
        var u = m[e.getAttribute('data-oi')]; if (!u) { return; }
        var q = +e.getAttribute('data-q');
        e.innerHTML = '<b>' + (q * u) + 'EA</b>' + (u > 1 ? ' <span style="color:#94A3B8">(' + u + '개 묶음 × ' + q + ')</span>' : '');
        e.classList.remove('__wpDrEa');
      });
    }
    paint();
    var i = 0;
    function next() {
      if (i >= ids.length) { return Promise.resolve(); }
      var id = ids[i++];
      return ddLoadOrder(id).then(function(o) {
        var m = {}; o.items.forEach(function(it) { m[it.oiid] = it.unit || 1; }); DD_UNIT[id] = m;
      }, function() { DD_UNIT[id] = DD_UNIT[id] || null; }).then(function() { paint(); return next(); });
    }
    next(); next(); next();   /* 3개씩 */
  }

  /* ---- 유통기한 경과 차감 (26.12.21 큐레이션 심윤보와 정리) ----
     유통기한 지난 상품은 언제 나간 건지 명세서로 특정할 수 없다 → 이 거래처에 최근 명세서들로 나간 품목을 모아 검색해서 고르고,
     지금 고른(직전) 명세서에 낱개로 차감한다(추가정산 등록 → 미출 → 삭제, 기존 낱개 미출과 같은 길).
     오직 오피스(거래처 정산) 반영용 — 시너지·WMS로는 안 보낸다. 요청 품목 칸의 주문품목id 자리는 'EXP'. */
  function ddIsExp() { return DD.kind === 'item' && DD.rs === '유통기한 경과'; }
  var DD_HIST_N = 12;   /* 최근 명세서 몇 건까지 볼지 */
  function ddLoadHist(o) {
    var key = o.id;
    if (DD.hist && DD.hist.key === key) { return; }
    DD.hist = { key: key, loading: true, items: [], n: 0, from: '', to: '' };
    var src = (DD.orders || []).filter(function(x) { return x.id !== o.id && !/주문취소|승인대기|작업중|출고대기/.test(x.status || '') && (!o.date || !x.date || x.date <= o.date); });
    src.sort(function(a, b) { return String(b.date).localeCompare(String(a.date)); });
    var ids = [o.id].concat(src.slice(0, DD_HIST_N - 1).map(function(x) { return x.id; }));
    var got = [o], i = 0, H = DD.hist;
    function next() {
      if (i >= ids.length) { return Promise.resolve(); }
      var id = ids[i++];
      if (id === o.id) { return next(); }
      return ddLoadOrder(id).then(function(x) { got.push(x); }, function() {}).then(next);
    }
    Promise.all([next(), next(), next()]).then(function() {
      if (DD.hist !== H) { return; }
      var map = {};
      got.forEach(function(od) {
        od.items.forEach(function(it) {
          if (it.unreleased || !it.barcode || it.qty <= 0) { return; }
          var price = it.eaPrice || ((it.qty && it.unit) ? Math.round((it.supply + it.vat) / (it.qty * it.unit)) : 0);
          var m = map[it.barcode];
          if (!m) { m = map[it.barcode] = { barcode: it.barcode, name: it.name, code: it.code, crit: it.crit, unit: it.unit, taxfree: it.taxfree, price: price, last: od.date || '', n: 0, ords: {} }; }
          else if ((od.date || '') > m.last) { m.last = od.date || ''; m.name = it.name; m.price = price || m.price; m.unit = it.unit; m.crit = it.crit; }
          if (!m.price) { m.price = price; }
          if (!m.ords[od.id]) { m.ords[od.id] = 1; m.n++; }
        });
      });
      var items = Object.keys(map).map(function(k) { return map[k]; }).filter(function(m) { return m.price > 0; });
      items.sort(function(a, b) { return String(b.last).localeCompare(String(a.last)) || String(a.name).localeCompare(String(b.name)); });
      var ds = got.map(function(x) { return x.date || ''; }).filter(Boolean).sort();
      H.items = items; H.n = got.length; H.from = ds[0] || ''; H.to = ds[ds.length - 1] || ''; H.loading = false;
      if (DD.ord && DD.ord.id === key && ddIsExp()) { ddRenderBody(); }
    });
  }
  function ddRenderExpBody(b) {
    var o = DD.ord;
    ddLoadHist(o);
    var H = DD.hist;
    if (H.loading) { b.innerHTML = '<div style="padding:14px;color:#0369A1;font-size:13px">⏳ 이 거래처 최근 명세서(최대 ' + DD_HIST_N + '건) 품목을 모으는 중…</div>'; return; }
    var h = '<div style="padding:7px 10px;margin-bottom:8px;border-radius:6px;background:#F0F9FF;color:#075985;font-size:12.5px;line-height:1.6">' +
      '<b>유통기한 경과</b> — 이 거래처에 최근 명세서 <b>' + H.n + '건</b>(' + esc(H.from) + ' ~ ' + esc(H.to) + ')으로 나간 품목 ' + H.items.length + '개입니다. ' +
      '고른 품목은 지금 명세서(<b>' + esc(o.id) + '</b>)에 <b>낱개(EA)</b>로 차감됩니다. 시너지·WMS로는 안 갑니다(오피스 정산용).</div>' +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><input id="__wpDxHq" class="wp-inp" style="width:280px" placeholder="품목명 · 바코드 · 상품코드 검색"><span id="__wpDxHn" style="font-size:12px;color:#64748B"></span></div>' +
      '<div class="wp-scroll" style="max-height:calc(100vh - 580px);min-height:190px;flex:none"><table class="wp-tbl wp-cmp"><thead><tr><th style="width:34px"></th><th>상품</th><th style="width:76px">출고기준</th><th style="width:96px">최근 배송일</th><th style="width:70px;text-align:right">명세서</th><th style="width:84px;text-align:right">낱개 단가</th><th style="width:104px">차감수량(EA)</th><th style="width:96px;text-align:right">차감액</th></tr></thead><tbody>';
    if (!H.items.length) { h += '<tr><td colspan="8" style="padding:14px;color:#64748B">최근 명세서에 바코드 있는 품목이 없습니다.</td></tr>'; }
    H.items.forEach(function(m, i) {
      h += '<tr class="__wpDxHr" data-k="' + esc((m.name + ' ' + m.barcode + ' ' + m.code).toLowerCase().replace(/\s+/g, '')) + '"><td><input type="checkbox" class="__wpDxHc" data-i="' + i + '"></td>' +
        '<td style="white-space:normal"><b>' + esc(m.name) + '</b>' + (m.taxfree ? ' <span class="wp-pill" style="background:#FEF3C7;color:#92400E;height:19px">면세</span>' : '') +
        ' <span style="font-size:11px;color:#94A3B8">' + esc(m.code) + ' · ' + esc(m.barcode) + (m.unit > 1 ? ' · ' + m.unit + '개 묶음' : '') + '</span></td>' +
        '<td>' + esc(m.crit) + '</td><td>' + esc(m.last) + '</td><td style="text-align:right">' + m.n + '건</td>' +
        '<td style="text-align:right">' + ddWon(m.price) + '</td>' +
        '<td><input type="number" class="wp-inp __wpDxHqn" data-i="' + i + '" min="1" value="1" style="width:72px;height:27px;font-size:13.5px"></td>' +
        '<td style="text-align:right;font-weight:700;color:#B91C1C" class="__wpDxHa" data-i="' + i + '">-</td></tr>';
    });
    b.innerHTML = h + '</tbody></table></div>';
    var q = document.getElementById('__wpDxHq');
    function filt() {
      var kw = String(q.value || '').toLowerCase().replace(/\s+/g, ''), n = 0;
      [].forEach.call(b.querySelectorAll('.__wpDxHr'), function(r) {
        var on = !kw || r.getAttribute('data-k').indexOf(kw) >= 0 || (r.querySelector('.__wpDxHc') || {}).checked;
        r.style.display = on ? '' : 'none'; if (on) { n++; }
      });
      var hn = document.getElementById('__wpDxHn'); if (hn) { hn.textContent = kw ? n + '개 보임 (체크한 품목은 계속 보임)' : ''; }
    }
    q.oninput = filt;
    [].forEach.call(b.querySelectorAll('.__wpDxHc,.__wpDxHqn'), function(x) { x.oninput = ddCalc; x.onchange = ddCalc; });
  }
  function ddCollectExp() {
    var H = DD.hist || { items: [] };
    var picks = [], tot = { amount: 0, supply: 0, vat: 0 };
    [].forEach.call(document.querySelectorAll('#__wpDxBody .__wpDxHc'), function(c) {
      var i = +c.getAttribute('data-i'), m = H.items[i];
      var qi = document.querySelector('#__wpDxBody .__wpDxHqn[data-i="' + i + '"]');
      var cell = document.querySelector('#__wpDxBody .__wpDxHa[data-i="' + i + '"]');
      var n = Math.max(0, ddNum(qi && qi.value));
      if (!m || !c.checked || n <= 0) { if (cell) { cell.textContent = '-'; } return; }
      var v = m.taxfree ? 0 : Math.trunc(m.price / 11) * n;
      var p = { amount: m.price * n, supply: m.price * n - v, vat: v };
      if (cell) { cell.textContent = ddWon(p.amount); }
      tot.amount += p.amount; tot.supply += p.supply; tot.vat += p.vat;
      picks.push({ oiid: 'EXP', name: m.name, q: n, supply: p.supply, vat: p.vat, code: m.code, barcode: m.barcode, ea: true });
    });
    return { picks: picks, amt: tot };
  }

  function ddRenderRev(items) {
    var box = document.getElementById('__wpDrList');
    DD.revItems = items || [];
    if (!box) { return; }
    var kwT = String(DD.rq || '').trim();
    if (!items.length) {
      box.innerHTML = '<div style="padding:14px;color:#64748B">' + (kwT && DD.revAll && DD.revAll.length ?
        '‘' + esc(kwT) + '’에 맞는 요청이 없습니다.' + (DD.rev === '대기' ? '' : ' 조회 기간(' + esc(DD.rfrom) + ' ~ ' + esc(DD.rto) + ') 안에서 찾습니다 — 없으면 기간을 넓혀 [조회]하세요.') :
        (DD.rev === '대기' ? '대기 중인 차감 요청이 없습니다.' : '해당 기간 차감 요청이 없습니다.')) + '</div>';
      return;
    }
    var map = {};
    var h = '<table class="wp-tbl"><thead><tr><th style="width:118px">요청</th><th>거래처 · 명세서</th><th style="width:96px">종류</th><th style="width:96px">사유</th><th style="width:110px;text-align:right">금액</th><th>내용</th><th style="width:270px">처리</th></tr></thead><tbody>';
    items.forEach(function(it) {
      map[it.id] = it;
      var d = ddParse(it.detail);
      var body = d.kind === 'item' ? d.items.map(function(x) { return esc(x.name) + ' × ' + ddEaHtml(d.order, x); }).join('<br>') :
        ((d.kind === 'amount' || d.kind === 'add') && d.amt ? (d.kind === 'add' ? '<b>' + esc(d.nm || '추가정산') + '</b> · ' : '') + '공급가 ' + ddWon(d.amt.supply) + ' / 세액 ' + ddWon(d.amt.vat) : '명세서 전체 미출');
      var act;
      if (it.status === '대기') {
        act = '<button class="wp-btn ok __wpDrOk" data-id="' + esc(it.id) + '" style="height:32px;padding:0 12px">승인·오피스 반영</button> ' +
          '<button class="wp-btn gh __wpDrNo" data-id="' + esc(it.id) + '" style="height:32px;padding:0 10px">반려</button>';
      } else {
        act = '<b style="color:' + (it.status === '완료' ? '#0a7d47' : '#B91C1C') + '">' + esc(it.status) + '</b> <span style="font-size:12px;color:#64748B">' + esc(it.admin || '') + ' ' + esc(fmtTs(it.decidedTs || '')) + '</span>' +
          (it.adminNote ? '<div style="font-size:12px;color:#475569;margin-top:3px">' + esc(it.adminNote) + '</div>' : '');
        var sy = it.status === '완료' ? ddSynOf(it) : null;
        if (sy && sy.st && sy.st !== 'none') {
          var again = sy.st === 'fail' || sy.st === 'off' || sy.st === 'hold';
          act += '<div style="font-size:12px;margin-top:4px;line-height:1.5;color:' + (sy.st === 'done' ? '#0a7d47' : (sy.st === 'fail' ? '#B91C1C' : '#64748B')) + '">' +
            '<b>시너지</b> ' + esc(sy.st === 'done' ? sy.text : (sy.st === 'off' ? '자동 등록 준비 중 (아직 안 들어감)' : (sy.st === 'hold' ? '보류 — 오피스 반영 확인 후 보내기' : '실패 — ' + sy.text))) +
            (again ? ' <button class="wp-act __wpDrSyn" data-id="' + esc(it.id) + '" style="height:22px;font-size:11.5px;padding:0 7px;margin:0 0 0 4px">시너지 다시 보내기</button>' : '') + '</div>';
        }
      }
      h += '<tr><td style="font-size:12.5px">' + esc(fmtTs(it.ts)) + '<div style="color:#64748B">' + esc(it.name || '') + '</div></td>' +
        '<td><b>' + esc(it.branchName || '') + '</b><div style="font-size:12px;color:#475569">배송일 ' + esc(d.date) + ' · 명세서 <a href="/office/order/order/' + esc(d.order) + '" target="_blank" style="color:#1f4e78">' + esc(d.order) + '</a></div></td>' +
        '<td><b' + (d.kind === 'add' ? ' style="color:#1D4ED8"' : '') + '>' + esc(d.kindLabel) + '</b>' + (d.ret ? '<div>' + ddRetTag(d.ret) + '</div>' : '') + '</td><td>' + esc(d.reason) + (d.syn ? '<div style="font-size:11.5px;color:#64748B;white-space:nowrap">반품구분 ' + esc(d.syn) + '</div>' : '') + '</td>' +
        '<td style="text-align:right;font-weight:800;color:' + (d.kind === 'add' ? '#1D4ED8' : '#B91C1C') + '">' + esc(d.amountText ? (d.kind === 'add' ? '+₩' : '₩') + d.amountText : '') + '</td>' +
        '<td style="font-size:12.5px">' + body + (d.memo ? '<div style="color:#64748B;margin-top:3px">' + esc(d.memo) + '</div>' : '') + '</td>' +
        '<td>' + act + '</td></tr>';
    });
    box.innerHTML = h + '</tbody></table>';
    ddFillEa(box);
    [].forEach.call(box.querySelectorAll('.__wpDrOk'), function(b) { b.onclick = function() { ddApprove(map[b.getAttribute('data-id')], b); }; });
    [].forEach.call(box.querySelectorAll('.__wpDrSyn'), function(b) {
      b.onclick = function() {
        var it = map[b.getAttribute('data-id')];
        if (!confirm('시너지(풀필)에 반품 전표를 다시 보냅니다.\n' + (it.branchName || '') + '\n\n이미 들어간 전표가 있으면 새로 넣지 않습니다. 진행할까요?')) { return; }
        b.disabled = true; b.textContent = '보내는 중…';
        api({ e: 'synret_send', id: it.id, admin: REQ.name }).then(function(j) {
          var sy = (j && j.syn) || {};
          if (sy.st === 'done') { toast('✓ 시너지 반품 전표 등록 — ' + (it.branchName || ''), '#0a7d47'); }
          else { alert('시너지에 넣지 못했습니다.\n\n' + (sy.st === 'off' ? '자동 등록이 아직 꺼져 있습니다(준비 중).' : (sy.text || (j && j.error) || '알 수 없는 오류'))); }
          ddLoadRev();
        }).catch(function(e) { b.disabled = false; b.textContent = '시너지 다시 보내기'; alert('시너지 보내기 실패: ' + ((e && e.message) || e)); });
      };
    });
    [].forEach.call(box.querySelectorAll('.__wpDrNo'), function(b) {
      b.onclick = function() {
        var it = map[b.getAttribute('data-id')];
        var note = prompt('반려 사유를 입력하세요.\n' + (it.branchName || ''), '');
        if (note === null) { return; }
        b.disabled = true;
        decideReq(it.id, '반려', note || '반려', it.slackTs).then(function() {
          toast('반려 처리했습니다', '#b45309'); ddLoadRev(); revBadges(true);
        }).catch(function(e) { b.disabled = false; alert('반려 실패: ' + ((e && e.message) || e)); });
      };
    });
  }

  /* ---- 시너지(풀필) 차감 연결 (26.11.24) ----
     승인하면 워커가 ScanGate 를 거쳐 시너지에 반품 전표를 넣는다 (상온 품목 → 상온 시너지, 저온 품목 → 저온 시너지).
     패널은 '어느 상품을 주문 몇 개 중 몇 개 뺐는지'만 넘긴다 — 판매처·일자·사유·단가는 워커와 ScanGate 가 저장된 요청과 원 전표에서 찾는다.
     대상: 품목 미출 — 반품구분은 요청자가 접수할 때 고른 값(반품구분: 1 파손반품·2 오배송·3 미배송·5 사유없음).
     반품구분이 없는 옛 요청은 사유 미출/누락·파손만 간다. 금액 차감·0원처리는 시너지로 안 간다. */
  function ddSynLines(plan, it) {
    var d = ddParse(it.detail);
    if (d.kind !== 'item') { return []; }
    if (d.reason === '유통기한 경과') { return []; }   /* 유통기한 경과는 오피스(거래처 정산)만 — 시너지·WMS 안 탐 (26.12.21 큐레이션 심윤보) */
    var byId = {}, tot = {};
    plan.o.items.forEach(function(x) {
      if (x.unreleased) { return; }
      byId[x.oiid] = x;
      var k = x.barcode || x.oiid;
      tot[k] = (tot[k] || 0) + x.qty;
    });
    var out = [];
    plan.steps.forEach(function(s) {
      if (s.t !== 'minus' && s.t !== 'ea') { return; }
      var x = byId[s.oiid];
      if (!x) { return; }
      if (s.t === 'ea') {   /* 낱개 — ScanGate 가 낱개 수량(ea)을 그대로 반품 EA 로 쓴다 */
        out.push({ oiid: x.oiid, barcode: x.barcode || '', ea: s.q, temp: /저온|냉장|냉동/.test(x.crit || '') ? '저온' : (/상온/.test(x.crit || '') ? '상온' : '') });
        return;
      }
      out.push({ oiid: x.oiid, barcode: x.barcode || '', orderQty: tot[x.barcode || x.oiid] || x.qty, qty: s.q,
        temp: /저온|냉장|냉동/.test(x.crit || '') ? '저온' : (/상온/.test(x.crit || '') ? '상온' : '') });
    });
    return out;
  }
  function ddSynText(syn) {
    if (!syn) { return ''; }
    var head = '\n\n시너지(풀필) 차감:\n';
    if (syn.st === 'none') { return head + ' · 대상 아님 — ' + syn.text; }
    if (syn.st === 'off') { return head + ' · 자동 등록 준비 중 — 지금은 오피스만 반영됩니다'; }
    if (syn.st === 'fail') { return head + ' · ⚠ 자동으로 못 넣음 — ' + syn.text + '\n   (오피스만 반영됩니다. 풀필 차감은 담당자에게 따로 요청하세요)'; }
    return head + (syn.parts || []).map(function(p) { return ' · ' + p.text; }).join('\n') + '\n   (승인하면 시너지에도 반품 전표가 자동으로 들어갑니다)';
  }
  function ddSynPlan(it, synL) {
    return api({ e: 'synret_plan', id: it.id, lines: JSON.stringify(synL) }).then(function(j) {
      return ddSynText(j && j.syn);
    }).catch(function(e) {
      return '\n\n시너지(풀필) 차감:\n · 미리 확인 실패 (' + ((e && e.message) || e) + ') — 승인 뒤 [시너지 다시 보내기]로 넣을 수 있습니다';
    });
  }
  function ddSynOf(it) {
    if (!it || !it.syn) { return null; }
    try { return JSON.parse(it.syn); } catch (e) { return null; }
  }

  /* 승인 전에 오피스에 보낼 작업을 계산 — 명세서를 새로 읽어서 남은 수량 기준 */
  function ddPlan(it) {
    var d = ddParse(it.detail);
    if (!/^\d+$/.test(d.order || '')) { return Promise.reject(new Error('명세서 번호가 없습니다')); }
    return ddLoadOrder(d.order).then(function(o) {
      if (/구매24/.test(o.serviceType || '')) { throw new Error('구매24 주문 — 오피스 [서비스관리-주문 현황]에서 처리해야 합니다'); }
      if (/주문취소/.test(o.status || '')) { throw new Error('주문취소된 명세서입니다'); }
      if (o.preShip && d.kind !== 'amount') { throw new Error('출고 전 명세서(' + (o.status || '') + ') — 오피스는 출고완료 뒤에만 ' + (d.kind === 'add' ? '추가정산' : '미출') + '을 받습니다. 출고완료 후 다시 승인하세요'); }
      if (d.kind === 'add' && !/미납/.test(o.settle || '')) { throw new Error('정산 ' + (o.settle || '') + ' 명세서 — 오피스는 미납 명세서만 추가정산을 받습니다'); }
      var steps = [], skip = [];
      var byId = {};
      o.items.forEach(function(x) { byId[x.oiid] = x; });
      var live = o.items.filter(function(x) { return !x.unreleased; });
      if (o.noPerm && d.kind !== 'amount' && d.kind !== 'add') { throw new Error('지금 로그인한 오피스 계정에는 미출 권한이 없습니다 ([미출] 버튼이 안 보이는 계정).\n미출 권한이 있는 계정으로 오피스에 로그인한 뒤 다시 승인하세요.'); }
      if (d.kind === 'item') {
        d.items.forEach(function(p) {
          if (p.oiid === 'EXP') {   /* 유통기한 경과(26.12.21) — 이 거래처에 예전에 나간 품목을 이 명세서에 낱개로 차감 (추가정산 등록 → 미출 → 삭제) */
            if (!o.serviceId || !p.barcode) { skip.push(p.name + ' — 낱개 차감에 필요한 지점 번호·바코드를 못 읽음'); return; }
            var xp = (p.hasAmt && p.q) ? Math.round((p.supply + p.vat) / p.q) : 0;
            if (!xp) { skip.push(p.name + ' — 낱개 단가를 못 읽음'); return; }
            steps.push({ t: 'ea', oiid: '', barcode: p.barcode, q: p.q, name: p.name, amt: xp * p.q, price: xp, sid: o.serviceId, exp: true });
            return;
          }
          var x = byId[p.oiid];
          if (!x) { skip.push(p.name + ' — 명세서에 없음'); return; }
          if (!x.canMinus) { skip.push(p.name + ' — 미출 버튼 없음'); return; }
          if (p.ea) {   /* 낱개 차감 — 오피스 [미출]은 묶음만 받아서 추가정산 등록 → 미출 → 삭제로 처리한다 */
            if (!o.serviceId || !x.barcode) { skip.push(p.name + ' — 낱개 차감에 필요한 지점 번호·바코드를 못 읽음'); return; }
            var n = Math.min(p.q, x.remainEA || 0);
            if (n <= 0) { skip.push(p.name + ' — 이미 전부 미출됨'); return; }
            if (n < p.q) { skip.push(p.name + ' — 남은 낱개 ' + n + '개만 미출 (요청 ' + p.q + ')'); }
            var pe = ddPartEA(x, n);
            if (!pe.price) { skip.push(p.name + ' — 낱개 단가를 못 읽음'); return; }
            steps.push({ t: 'ea', oiid: x.oiid, barcode: x.barcode, q: n, name: x.name, amt: pe.amount, price: pe.price, sid: o.serviceId });
            return;
          }
          var q = Math.min(p.q, x.remain || 0);
          if (q <= 0) { skip.push(p.name + ' — 이미 전부 미출됨'); return; }
          if (q < p.q) { skip.push(p.name + ' — 남은 ' + q + '개만 미출 (요청 ' + p.q + ')'); }
          steps.push({ t: 'minus', oiid: x.oiid, q: q, name: x.name, amt: ddPart(x, q).amount });
        });
      } else if (d.kind === 'add') {
        if (!d.amt || !d.amt.amount) { throw new Error('요청 금액을 읽지 못했습니다'); }
        if (d.amt.amount !== d.amt.supply + d.amt.vat) { throw new Error('공급가 + 세액이 합계와 다릅니다'); }
        steps.push({ t: 'add', name: (d.nm || '추가정산').slice(0, 40), amount: d.amt.amount, supply: d.amt.supply, vat: d.amt.vat });
      } else if (d.kind === 'amount') {
        if (!d.amt) { throw new Error('요청 금액을 읽지 못했습니다'); }
        var n = { amount: o.dc.amount + d.amt.amount, supply: o.dc.supply + d.amt.supply, vat: o.dc.vat + d.amt.vat };
        if (n.amount !== n.supply + n.vat) { throw new Error('공급가 + 세액이 합계와 다릅니다'); }
        if (n.supply > o.supply || n.vat > o.vat) { throw new Error('차감 공급가·세액이 명세서 금액을 넘습니다 (명세서 공급가 ' + ddWon(o.supply) + ' / 세액 ' + ddWon(o.vat) + ')'); }
        var desc = (o.dc.desc || ('차감 ' + d.reason)).slice(0, 20);
        steps.push({ t: 'discount', desc: desc, amount: n.amount, supply: n.supply, vat: n.vat, prev: o.dc.amount, add: d.amt.amount });
      } else {
        if (o.dc.amount) { throw new Error('이미 금액조정 ' + ddWon(o.dc.amount) + '이 있어 0원처리하면 이중 차감됩니다 — 오피스에서 확인 후 처리하세요'); }
        var rest = live.filter(function(x) { return x.remain > 0 && x.canMinus; });
        if (!rest.length) { throw new Error('남은 품목이 없습니다 — 이미 전부 미출된 명세서입니다'); }
        if (!o.hasMinus && o.bulkOk) {
          steps.push({ t: 'bulk', cond: '전체', amt: rest.reduce(function(s, x) { return s + ddPart(x, x.remain).amount; }, 0), n: rest.length });
        } else {
          rest.forEach(function(x) { steps.push({ t: 'minus', oiid: x.oiid, q: x.remain, name: x.name, amt: ddPart(x, x.remain).amount }); });
          if (!o.hasMinus && !o.bulkOk) { skip.push('[미출 실행] 권한이 없어 품목별 미출로 처리'); }
        }
      }
      if (!steps.length) { throw new Error('오피스에 반영할 게 없습니다' + (skip.length ? '\n' + skip.join('\n') : '')); }
      return { d: d, o: o, steps: steps, skip: skip };
    });
  }

  function ddStepText(s) {
    if (s.t === 'minus') { return '미출  ' + s.name + ' × ' + s.q + '  (' + ddWon(s.amt) + ')'; }
    if (s.t === 'ea') { return '낱개 미출  ' + s.name + ' × 낱개 ' + s.q + '  (' + ddWon(s.amt) + ')  ← 추가정산 등록 → 미출 → 삭제'; }
    if (s.t === 'bulk') { return '미출 실행 · ' + s.cond + '  (품목 ' + s.n + '개 · ' + ddWon(s.amt) + ')'; }
    if (s.t === 'add') { return '추가정산 등록 (바코드 없음)  "' + s.name + '" +' + ddWon(s.amount) + ' (공급가 ' + ddWon(s.supply) + ' / 세액 ' + ddWon(s.vat) + ')'; }
    return '금액조정  ' + ddWon(s.amount) + ' (공급가 ' + ddWon(s.supply) + ' / 세액 ' + ddWon(s.vat) + ')' + (s.prev ? '  ← 기존 ' + ddWon(s.prev) + ' + 이번 ' + ddWon(s.add) : '') + '  적요 "' + s.desc + '"';
  }

  function ddForm(obj) {
    var p = new URLSearchParams();
    Object.keys(obj).forEach(function(k) { p.append(k, obj[k]); });
    return p;
  }

  function ddPostForm(url, obj) {
    return fetch(url, { method: 'POST', credentials: 'same-origin', body: ddForm(obj) }).then(function(r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } });
  }
  /* 낱개 미출 — 오피스 [미출]은 주문단위(묶음)만 받는다. 큐레이션팀이 손으로 하던 순서를 그대로 한다 (26.11.24 심윤보m 확인):
       ① 추가정산 항목 등록(같은 바코드 · 낱개 n개 · 주문단위 1) → ② 그 줄 [미출] → ③ 그 줄 삭제  ⇒ 낱개 음수 줄만 남는다.
     새로 생긴 줄은 '등록 전에 없던 주문품목 id'로만 찾는다(다른 줄은 절대 건드리지 않는다).
     ②가 안 되면 ①에서 추가한 줄을 지워 원래대로 돌려놓는다. ② 뒤에 실패하면 partial=true — 요청은 '완료 + 확인 필요'로 닫힌다(다시 승인하면 또 빠지므로). */
  function ddRunEa(orderId, s) {
    var before = {}, addId = '';
    function fresh(o) { return o.items.filter(function(x) { return !before[x.oiid]; }); }
    function delAdded() { return ddPostForm('/office/order/order/update/' + orderId + '/' + addId + '/-1', { searchKeyword: '' }); }
    function fail(msg, partial) { var e = new Error('낱개 미출 실패 (' + s.name + ') — ' + msg); if (partial) { e.partial = true; } return e; }
    return fetch('/office/item/barcode/' + encodeURIComponent(s.barcode) + '?serviceId=' + encodeURIComponent(s.sid), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function(r) { return r.json(); }, function() { throw fail('바코드 조회 실패'); })
      .then(function(j) {
        var im = j && j.ok && j.map && j.map.item;
        if (!im) { throw fail('바코드로 상품을 못 찾음 (' + s.barcode + ')'); }
        return ddLoadOrder(orderId).then(function(o0) {
          o0.items.forEach(function(x) { before[x.oiid] = 1; });
          var vat1 = String(im.taxfreeYN) === 'Y' ? 0 : Math.trunc(s.price / 11);
          return ddPostForm('/office/order/order/append-item2', { searchKeyword: '', useBarcode: true, orderId: orderId,
            'itemDto.metaPluCd': s.barcode, 'itemDto.name': im.name || s.name, 'itemDto.itemCategoryCode': im.itemCategoryCode || '',
            'itemDto.salePrice': s.price, salePrice: s.price, quantity: s.q, orderUnit: 1,
            buyPrice: (im.prices && im.prices.purchasePrice) || 0, supplyPrice: s.price - vat1, vat: vat1,
            couponYN: String(im.couponYN) === 'Y' ? 'Y' : 'N', updateSalePriceYN: 'N' }).then(null, function(e) { throw fail('추가정산 등록 ' + e.message); });
        });
      })
      .then(function() { return ddLoadOrder(orderId); })
      .then(function(o1) {
        var add = fresh(o1);
        if (!add.length) { throw fail('추가정산 줄이 안 생겼습니다 (오피스는 그대로)'); }
        if (add.length > 1) { throw fail('새로 생긴 줄이 ' + add.length + '개라 어느 줄인지 알 수 없습니다 — 오피스 명세서 ' + orderId + '에서 추가정산 줄을 확인·삭제하세요', true); }
        addId = add[0].oiid;
        if (add[0].unreleased || add[0].qty !== s.q) {
          return delAdded().then(function() { throw fail('추가정산 줄 수량이 다릅니다 (' + add[0].qty + ') — 추가한 줄은 지웠습니다. 오피스 명세서 ' + orderId + ' 확인'); },
            function() { throw fail('추가정산 줄 수량이 다르고 삭제도 실패 — 오피스 명세서 ' + orderId + '에서 주문품목 ' + addId + ' 줄을 직접 삭제하세요', true); });
        }
        return ddPostForm('/office/order/order/minus-item', { searchKeyword: '', orderId: orderId, orderItemId: addId, quantity: s.q })
          .then(function() { return ddLoadOrder(orderId); })
          .then(function(o2) {
            if (!fresh(o2).some(function(x) { return x.unreleased && x.qty === -s.q; })) { throw new Error('미출 줄이 안 생김'); }
          }).then(null, function(e) {
            /* 미출이 안 됐으면 추가한 줄만 남아 금액이 늘어난다 → 지워서 원래대로 */
            return delAdded().then(function() { return ddLoadOrder(orderId); }).then(function(o3) {
              if (o3.items.some(function(x) { return x.oiid === addId; })) { throw fail(e.message + ' · 추가한 줄(주문품목 ' + addId + ')이 남아 있습니다 — 오피스에서 직접 삭제하세요', true); }
              if (fresh(o3).length) { throw fail(e.message + ' · 새 줄이 남아 있습니다 — 오피스 명세서 ' + orderId + '를 직접 확인하세요', true); }
              throw fail(e.message + ' · 추가한 줄은 다시 지웠습니다 (오피스는 그대로)');
            }, function() { throw fail(e.message + ' · 추가한 줄(주문품목 ' + addId + ') 삭제도 실패 — 오피스에서 직접 삭제하세요', true); });
          });
      })
      .then(function() { return delAdded().then(null, function(e) { throw fail('미출은 됐지만 추가한 줄(주문품목 ' + addId + ') 삭제 실패 ' + e.message + ' — 오피스 명세서 ' + orderId + '에서 그 줄을 직접 삭제하세요', true); }); })
      .then(function() { return ddLoadOrder(orderId); })
      .then(function(o4) {
        if (o4.items.some(function(x) { return x.oiid === addId; })) { throw fail('미출은 됐지만 추가한 줄(주문품목 ' + addId + ')이 안 지워졌습니다 — 오피스 명세서 ' + orderId + '에서 그 줄을 직접 삭제하세요', true); }
        if (!fresh(o4).some(function(x) { return x.unreleased && x.qty === -s.q; })) { throw fail('추가한 줄을 지우자 미출 줄도 사라졌습니다 — 오피스 명세서 ' + orderId + '를 확인하세요', true); }
      });
  }

  /* 금액 추가 — 오피스 [추가정산 항목 등록]에서 '바코드 없음'으로 넣는 것과 같은 요청 (분류 A501 추가정산 · 수량 1 · 원가 0) */
  function ddRunAdd(orderId, s) {
    return ddPostForm('/office/order/order/append-item2', { searchKeyword: '', useBarcode: false, orderId: orderId,
      'itemDto.metaPluCd': '', 'itemDto.name': s.name, 'itemDto.itemCategoryCode': 'A501',
      'itemDto.salePrice': s.amount, salePrice: s.amount, quantity: 1, orderUnit: 1, buyPrice: 0,
      supplyPrice: s.supply, vat: s.vat, couponYN: 'N', updateSalePriceYN: 'N' }).then(null, function(e) { throw new Error('추가정산 등록 실패 ' + e.message); });
  }

  function ddRunStep(orderId, s) {
    if (s.t === 'ea') { return ddRunEa(orderId, s); }
    if (s.t === 'add') { return ddRunAdd(orderId, s); }
    if (s.t === 'minus') {
      return fetch('/office/order/order/minus-item', { method: 'POST', credentials: 'same-origin',
        body: ddForm({ searchKeyword: '', orderId: orderId, orderItemId: s.oiid, quantity: s.q }) }).then(function(r) {
        if (!r.ok) { throw new Error('미출 실패 (' + s.name + ') HTTP ' + r.status); }
      });
    }
    if (s.t === 'bulk') {
      return fetch('/office/order/item/' + orderId, { method: 'PUT', credentials: 'same-origin',
        headers: { 'X-Requested-With': 'XMLHttpRequest' }, body: ddForm({ outstandingConditionType: s.cond }) }).then(function(r) {
        return r.text().then(function(t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          if (!r.ok || !j || !j.ok) { throw new Error('미출 실행 실패' + (j && j.message ? ' — ' + j.message : ' HTTP ' + r.status)); }
        });
      });
    }
    return fetch('/office/order/order/discount', { method: 'POST', credentials: 'same-origin',
      body: ddForm({ searchKeyword: '', orderId: orderId, dcDescribe: s.desc, dcAmount: s.amount, dcSupplyPrice: s.supply, dcVat: s.vat }) }).then(function(r) {
      if (!r.ok) { throw new Error('금액조정 실패 HTTP ' + r.status); }
    });
  }

  /* 반영 확인 — 명세서를 다시 읽어 실제로 바뀌었는지 */
  function ddVerify(plan) {
    return ddLoadOrder(plan.o.id).then(function(o2) {
      var bad = [];
      var before = {}, after = {};
      var beforeEA = {}, afterEA = {};
      plan.o.items.forEach(function(x) { if (!x.unreleased) { before[x.oiid] = x.remain; beforeEA[x.oiid] = x.remainEA; } });
      o2.items.forEach(function(x) { if (!x.unreleased) { after[x.oiid] = x.remain; afterEA[x.oiid] = x.remainEA; } });
      plan.steps.forEach(function(s) {
        if (s.t === 'minus' && !(after[s.oiid] <= before[s.oiid] - s.q)) { bad.push(s.name + ' 미출 확인 안 됨'); }
        if (s.t === 'ea' && !s.exp && !(afterEA[s.oiid] <= beforeEA[s.oiid] - s.q)) { bad.push(s.name + ' 낱개 미출 확인 안 됨'); }
        if (s.t === 'discount' && o2.dc.amount !== s.amount) { bad.push('금액조정 확인 안 됨 (현재 ' + ddWon(o2.dc.amount) + ')'); }
        if (s.t === 'add') {
          var nw = o2.items.filter(function(x) { return !plan.o.items.some(function(y) { return y.oiid === x.oiid; }); });
          var hit = nw.some(function(x) { return x.supply + x.vat === s.amount; });
          if (!hit) { bad.push('추가정산 줄 확인 안 됨 (새 줄 ' + nw.length + '개)'); }
          if (nw.length > 1) { bad.push('새 줄이 ' + nw.length + '개 생김 — 오피스에서 중복 확인'); }
        }
      });
      if (plan.steps.some(function(s) { return s.t === 'ea'; }) && o2.items.some(function(x) { return x.appended && !x.unreleased && !plan.o.items.some(function(y) { return y.oiid === x.oiid; }); })) { bad.push('추가정산 줄이 남아 있음 — 오피스에서 삭제 필요'); }
      if (plan.steps.some(function(s) { return s.t === 'bulk'; })) {
        var left = o2.items.filter(function(x) { return !x.unreleased && x.remain > 0 && x.canMinus; }).length;
        if (left) { bad.push('미출 실행 후에도 남은 품목 ' + left + '개'); }
      }
      return { o2: o2, bad: bad };
    });
  }

  function ddApprove(it, btn) {
    if (!it || btn.disabled) { return; }
    btn.disabled = true;
    var orig = btn.textContent;
    btn.textContent = '명세서 확인 중…';
    ddPlan(it).then(function(plan) {
      var synL = ddSynLines(plan, it);
      var synP = { syn: JSON.stringify(synL) };
      btn.textContent = '시너지 확인 중…';
      var isExp = plan.d.kind === 'item' && plan.d.reason === '유통기한 경과';
      return (plan.d.kind === 'add' ? Promise.resolve('') : (isExp ? Promise.resolve('\n\n시너지(풀필) 차감:\n · 대상 아님 — 유통기한 경과는 오피스(거래처 정산)만 반영') : ddSynPlan(it, synL))).then(function(synTxt) {   /* 금액 추가는 시너지와 상관없음 */
      var msg = '[' + (plan.d.kind === 'add' ? '금액 추가' : '상품 차감') + ' 승인 · 오피스 반영]\n' + (plan.o.branch || it.branchName || '') + '\n명세서 ' + plan.o.id + ' · 배송일 ' + (plan.o.date || '') +
        ' · 현재 ' + ddWon(plan.o.supply + plan.o.vat) + '\n\n오피스에 보낼 작업:\n' + plan.steps.map(function(s) { return ' · ' + ddStepText(s); }).join('\n') +
        (plan.skip.length ? '\n\n참고:\n' + plan.skip.map(function(s) { return ' - ' + s; }).join('\n') : '') +
        synTxt + '\n\n승인하면 바로 오피스 명세서에 반영됩니다. 진행할까요?';
      if (!confirm(msg)) { btn.disabled = false; btn.textContent = orig; return; }
      btn.textContent = '오피스 반영 중…';
      var ch = Promise.resolve(), done = [];
      plan.steps.forEach(function(s) { ch = ch.then(function() { return ddRunStep(plan.o.id, s).then(function() { done.push(s); }); }); });
      return ch.catch(function(e) {
        if (!done.length && !(e && e.partial)) { throw e; }   /* partial = 낱개 미출이 중간까지 반영된 채 멈춤 */
        /* 일부만 반영된 채 대기로 두면 다시 승인할 때 같은 품목이 또 빠질 수 있다 → 완료 + 확인 필요로 닫는다 */
        var msg = '⚠ 일부만 반영 · 반영: ' + (done.map(ddStepText).join(' / ') || '-') + ' · 실패: ' + ((e && e.message) || e);
        return decideReq(it.id, '완료', msg, it.slackTs, synP).then(function() {
          ddLoadRev(); revBadges(true);
          throw new Error('일부만 오피스에 반영됐습니다 — 요청은 완료(확인 필요)로 닫았습니다.\n오피스 명세서 ' + plan.o.id + '를 직접 확인하세요.\n\n' + msg);
        });
      }).then(function() {
        btn.textContent = '반영 확인 중…';
        return ddVerify(plan);
      }).then(function(v) {
        var acts = plan.steps.map(function(s) { return s.t === 'minus' ? (s.name + '×' + s.q) : (s.t === 'ea' ? (s.name + '×낱개' + s.q) : (s.t === 'bulk' ? '전체 미출' : (s.t === 'add' ? ('추가정산 +' + ddWon(s.amount) + ' (' + s.name + ')') : ('금액조정 ' + ddWon(s.amount))))); }).join(', ');
        /* 확인이 안 돼도 오피스엔 이미 보냈다 — 대기로 두면 다시 승인할 때 이중 차감되니 '완료 + 확인 필요'로 닫는다 */
        var note = (v.bad.length ? '⚠ 반영 확인 필요(' + v.bad.join(' / ') + ') · ' : '오피스 반영 · ') + acts + ' · 반영 전 명세서 ' + ddWon(plan.o.supply + plan.o.vat);
        return decideReq(it.id, '완료', note, it.slackTs, synP).then(function(dj) {
          ddLoadRev(); revBadges(true);
          var sy = (dj && dj.syn) || null;
          if (v.bad.length) { alert('오피스에 보냈지만 반영 여부를 확인하지 못했습니다.\n오피스 명세서 ' + plan.o.id + '를 직접 확인하세요.\n\n' + v.bad.join('\n')); }
          else if (sy && sy.st === 'fail') { alert('오피스 차감은 반영됐습니다.\n시너지(풀필) 차감은 자동으로 못 넣었습니다:\n\n' + sy.text + '\n\n[완료] 목록에서 [시너지 다시 보내기]를 누르거나, 풀필 담당에게 따로 요청하세요.'); }
          else { toast('✓ 차감 반영 완료 — ' + (plan.o.branch || '') + (sy && sy.st === 'done' ? ' · 시너지 반품 전표 등록' : ''), '#0a7d47'); }
        });
      });
      });
    }).catch(function(e) {
      btn.disabled = false; btn.textContent = orig;
      alert('차감 처리 실패\n\n' + ((e && e.message) || e));
    });
  }

  /* ================= 저온 발주 (직배송_저온 납품처별 발주자료 자동 생성) =================
     김명인(사업추진본부) 수기 루틴을 그대로 옮김:
       구매발주자료(고객사배송일 = 발주일+3, D-2 납품처는 +2) → 납품처/브랜드 필터 → 직배송_저온 품목만
       → 큐레이션 제외(조식24 전체 · 토스/비바 전체 · 제외 스팟 마스터 · 거래명세서와 중복) → 납품처별 품목 합계 엑셀
     설정 저장 = 게시판 type=cold 의 'cfg' (제외 스팟, 제외 품목, 납품처 on/off) */
  var COLD = { ym: '', date: '', date2: '', raw: null, raw2: null, items: null, cfg: null, posts: null, res: null, sub: 'run', canEdit: false, q: '' };
  var COLD_MGRS = ['김명인'];
  /* 납품처: 구매처 기준(p) / 브랜드 기준(b). d2=D-2 발주. grp=브랜드 소계 표시. rows=거래처별 로우 시트 추가 */
  var COLD_VENDORS = [
    { k: '현대그린푸드', p: ['현대그린푸드'] },
    { k: '엘푸드', p: ['엘푸드'], rows: 1 },
    { k: '영우', b: ['영우'] },
    { k: '그린델리카', b: ['그린'] },
    { k: '신세계푸드', p: ['신세계푸드'] },
    { k: '삼성웰스토리', p: ['삼성웰스토리'], grp: 1 },
    { k: '삼립', p: ['삼립'] },
    { k: '스윗밸런스', p: ['스윗밸런스'] },
    { k: '샐러드판다', p: ['샐러드판다'] },
    { k: '푸드팩토리', p: ['푸드팩토리'] },
    { k: '참선진녹즙', p: ['참선진녹즙'], d2: 1 },
    { k: '한국델몬트', p: ['한국델몬트'], d2: 1 },
    { k: '한국야쿠르트', p: ['한국야쿠르트'], off: 1 }   /* 오한나m 별도 발주 — 기본 꺼짐 */
  ];
  function coldNn(s) { return String(s || '').replace(/[\s ]+/g, ''); }
  function coldSpot(name) { var s = String(name || ''); var i = s.indexOf(' - '); return coldNn(i > -1 ? s.slice(i + 3) : s); }
  function coldAddDays(ymd, n) { var p = ymd.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n); return ymdOf(d); }

  /* ---- KV ---- */
  function coldKvLoad(force) { if (COLD.posts && !force) return Promise.resolve(COLD.posts); return boardList('cold').then(function(ps) { COLD.posts = ps || []; return COLD.posts; }); }
  function coldCfgGet() {
    return coldKvLoad(true).then(function(ps) {
      var parts = ps.filter(function(x) { return x.title === 'cfg' || String(x.title).indexOf('cfg#') === 0; });
      var out = { ex: {}, exAll: {}, exItem: {}, voff: {} };
      parts.forEach(function(p) { try { var o = JSON.parse(p.body || '{}'); Object.keys(o).forEach(function(k) { out[k] = o[k]; }); } catch (e) {} });
      return out;
    });
  }
  function coldCfgSet(cfg) {
    var body = JSON.stringify(cfg);
    return coldKvLoad(true).then(function(ps) {
      var p = ps.filter(function(x) { return x.title === 'cfg'; })[0];
      return (p ? boardEdit(p.id, 'cfg', body) : boardAdd('cold', 'cfg', body)).then(function() { COLD.posts = null; });
    });
  }

  /* ---- 오피스: 직배송_저온 품목 마스터 (12시간 캐시) ---- */
  function coldItems(force) {
    if (COLD.items && !force) return Promise.resolve(COLD.items);
    try { var c = JSON.parse(localStorage.getItem('__wpColdItems2') || 'null'); if (c && !force && Date.now() - c.at < 12 * 3600000) { COLD.items = c.map; return Promise.resolve(c.map); } } catch (e) {}
    var map = {};
    function page(p) {
      return fetch('/office/item/item?searchYN=Y&size=500&page=' + p + '&searchParamItemStorages=' + encodeURIComponent('직배송_저온')).then(function(r) { return r.text(); }).then(function(h) {
        var d = new DOMParser().parseFromString(h, 'text/html');
        var t = [].slice.call(d.querySelectorAll('table')).filter(function(x) { return /상품코드/.test(x.innerText); })[0];
        var trs = t ? [].slice.call(t.querySelectorAll('tr')).filter(function(x) { return x.querySelectorAll('td').length > 10; }) : [];
        trs.forEach(function(tr) {
          var td = tr.querySelectorAll('td'); var g = function(i) { return td[i] ? td[i].innerText.trim().replace(/\s+/g, ' ') : ''; };
          var nm = g(4); if (!nm) return;
          /* 같은 품목명이 브랜드마다 있어서(참치마요샌드위치: 삼립=직배송, 엘푸드=풀필) 브랜드+품목으로 키를 잡는다 */
          map[coldNn(g(2)) + '|' + coldNn(nm)] = { name: nm, brand: g(2), min: g(7), use: /판매중/.test(g(18)) };
        });
        return trs.length >= 500 ? page(p + 1) : map;
      });
    }
    return page(1).then(function(m) { COLD.items = m; try { localStorage.setItem('__wpColdItems2', JSON.stringify({ at: Date.now(), map: m })); } catch (e) {} return m; });
  }

  /* ---- 오피스: 구매발주자료 (고객사배송일 기준 하루치 전체) ---- */
  function coldRaw(date) {
    return fetch('/office/order/orderInfo/branch?workDateBegin=' + date + '&workDateAfter=' + date).then(function(r) { return r.text(); }).then(function(h) {
      var i = h.indexOf('id="datatable"'); if (i < 0) throw new Error('구매발주자료 표를 찾지 못했습니다');
      var s = h.lastIndexOf('<table', i), e = h.indexOf('</table>', i);
      var d = new DOMParser().parseFromString('<table' + h.slice(s + 6, e) + '</table>', 'text/html');
      var H = ['no', 'agg', 'dday', 'cday', 'brand', 'vendor', 'item', 'box', 'vol', 'svc', 'cust', 'qty', 'price'];
      var out = [];
      [].forEach.call(d.querySelectorAll('tbody tr'), function(tr) {
        var td = tr.querySelectorAll('td'); if (td.length < 12) return;
        var o = {}; H.forEach(function(k, j) { o[k] = td[j] ? td[j].textContent.trim().replace(/\s+/g, ' ') : ''; });
        o.qty = parseInt(String(o.qty).replace(/[^0-9-]/g, ''), 10) || 0;
        o.box = parseInt(String(o.box).replace(/[^0-9]/g, ''), 10) || '';
        out.push(o);
      });
      return out;
    });
  }

  /* ---- 규칙 적용 ---- */
  function coldItemOf(items, r) { var k = coldNn(r.item); return items[coldNn(r.brand) + '|' + k] || items[coldNn(r.vendor) + '|' + k] || null; }
  function coldVendorOf(r) {
    for (var i = 0; i < COLD_VENDORS.length; i++) {
      var v = COLD_VENDORS[i];
      if (v.p && v.p.indexOf(r.vendor) > -1) return v;
      if (v.b && v.b.indexOf(r.brand) > -1) return v;
    }
    return null;
  }
  function coldApply(rows, date, items, cfg, forD2) {
    var has = {}; /* 거래처+품목 거래명세서 존재 */
    rows.forEach(function(r) { if (r.agg === '거래명세서') has[coldNn(r.cust) + '|' + coldNn(r.item)] = 1; });
    var inc = [], exc = [];
    rows.forEach(function(r) {
      var v = coldVendorOf(r); if (!v) return;
      if (!!v.d2 !== !!forD2) return;                       /* D-2 납품처는 두 번째 날짜에서만, 나머지는 첫 날짜에서만 */
      var on = cfg.voff[v.k] ? false : !v.off; if (cfg.von && cfg.von[v.k]) on = true;
      if (!on) return;
      r.vk = v.k; var why = '';
      var spot = coldSpot(r.cust), cn = coldNn(r.cust);
      if (cfg.exAll[spot]) why = '제외 스팟(전체)';
      else if (v.p && !coldItemOf(items, r)) why = '직배송_저온 품목 아님(풀필)';
      else if (cfg.exItem[coldNn(r.item)]) why = '제외 품목(부자재)';
      else if (r.agg === '큐레이션') {
        if (r.svc === '조식24') why = '조식24 큐레이션';
        else if (/토스|비바리퍼블리카/.test(cn)) why = '토스·비바 큐레이션';
        else if (cfg.ex[spot]) why = '제외 스팟 큐레이션';
        else if (has[cn + '|' + coldNn(r.item)]) why = '거래명세서와 중복';
      }
      if (why) { r.why = why; exc.push(r); } else inc.push(r);
    });
    return { inc: inc, exc: exc };
  }
  function coldRun() {
    var d1 = COLD.date, d2 = COLD.date2, box = document.getElementById('__wpColdBody');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d1)) { toast('고객사배송일을 확인하세요', '#c0392b'); return; }
    function msg(s) { if (box) box.innerHTML = '<div style="color:#94a3b8;padding:14px">' + s + '</div>'; }
    msg('직배송_저온 품목 마스터 불러오는 중…');
    var items, cfg;
    return coldItems(false).then(function(m) { items = m; return coldCfgGet(); }).then(function(c) {
      cfg = c; COLD.cfg = c;
      msg('구매발주자료 조회 중 (' + d1 + ') — 1만 행 넘어서 5~10초 걸립니다');
      return coldRaw(d1);
    }).then(function(rows) {
      COLD.raw = rows;
      var A = coldApply(rows, d1, items, cfg, false);
      var needD2 = COLD_VENDORS.some(function(v) { return v.d2 && !cfg.voff[v.k]; });
      if (!needD2 || !/^\d{4}-\d{2}-\d{2}$/.test(d2)) return { A: A, B: { inc: [], exc: [] }, rows2: [] };
      msg('구매발주자료 조회 중 (D-2 납품처 · ' + d2 + ')');
      return coldRaw(d2).then(function(rows2) { COLD.raw2 = rows2; return { A: A, B: coldApply(rows2, d2, items, cfg, true), rows2: rows2 }; });
    }).then(function(R) {
      COLD.res = { inc: R.A.inc.concat(R.B.inc), exc: R.A.exc.concat(R.B.exc), n1: COLD.raw.length, n2: R.rows2.length, at: now() };
      coldRender();
    }).catch(function(e) { msg('<span style="color:#b00">실패: ' + esc((e && e.message) || e) + '</span>'); });
  }

  /* ---- 화면 ---- */
  function viewCold() {
    COLD.canEdit = IS_ADMIN || COLD_MGRS.indexOf(String(REQ.name || '').trim()) > -1;
    if (!COLD.date) { COLD.date = coldAddDays(todayStr(), 3); COLD.date2 = coldAddDays(todayStr(), 2); }
    VIEW.innerHTML = '<div id="__wpColdHead"></div><div id="__wpColdBody" class="wp-scroll" style="background:#fff"></div>';
    coldRenderHead();
    if (COLD.res) coldRender(); else {
      document.getElementById('__wpColdBody').innerHTML = '<div style="padding:16px;color:#475569;font-size:13px;line-height:1.8">' +
        '<b>고객사배송일</b>을 확인하고 <b>[생성]</b>을 누르면 오피스 구매발주자료를 읽어 납품처별 발주 수량을 만듭니다.<br>' +
        '기본값은 오늘+3일(D-3 발주). 참선진녹즙·한국델몬트는 D-2라 오늘+2일 자료를 따로 읽습니다.<br>' +
        '규칙: 직배송_저온 품목만 · 큐레이션 중 조식24/토스·비바/제외 스팟/거래명세서 중복 건 제외 · 납품처별 품목 합계</div>';
    }
  }
  function coldRenderHead() {
    var h = document.getElementById('__wpColdHead'); if (!h) return;
    var r = COLD.res;
    h.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">' +
      '<span style="font-size:13px;color:#475569">고객사배송일</span><input id="__wpColdD1" class="wp-inp" type="date" value="' + esc(COLD.date) + '" style="width:160px">' +
      '<span style="font-size:13px;color:#475569;margin-left:6px">D-2 납품처</span><input id="__wpColdD2" class="wp-inp" type="date" value="' + esc(COLD.date2) + '" style="width:160px">' +
      '<button id="__wpColdGo" class="wp-btn pri" style="padding:0 20px">생성</button>' +
      '<button class="wp-btn gh __wpColdSub" data-s="run"' + (COLD.sub === 'run' ? ' style="background:#0B1220;color:#fff"' : '') + '>결과</button>' +
      '<button class="wp-btn gh __wpColdSub" data-s="cfg"' + (COLD.sub === 'cfg' ? ' style="background:#0B1220;color:#fff"' : '') + '>제외 설정</button>' +
      '<span style="margin-left:4px;font-size:12.5px;color:#475569;background:#fff;border:1px solid #E2E8F0;border-radius:6px;padding:5px 10px">관리자 <b style="color:#0F172A">' + esc(COLD_MGRS.join(', ')) + '</b>' + (COLD.canEdit ? '' : ' · <span style="color:#94a3b8">보기 전용</span>') + '</span>' +
      '<span style="flex:1"></span>' +
      (r ? '<button id="__wpColdXls" class="wp-btn ok">⬇ 발주 엑셀</button>' : '') +
      '<button id="__wpColdRe" class="wp-btn gh" title="품목 마스터를 오피스에서 다시 읽습니다">↻ 품목</button></div>' +
      (r ? '<div class="wp-meta" style="margin:0 0 8px;padding:8px 12px;font-size:12.5px">원본 ' + r.n1.toLocaleString() + '행' + (r.n2 ? ' + D-2 ' + r.n2.toLocaleString() + '행' : '') + ' · 발주 대상 <b>' + r.inc.length + '</b>행 · 제외 <b>' + r.exc.length + '</b>행 · 생성 ' + esc(r.at) + '</div>' : '');
    document.getElementById('__wpColdD1').onchange = function() { COLD.date = this.value; COLD.date2 = coldAddDays(this.value, -1); var d2 = document.getElementById('__wpColdD2'); if (d2) d2.value = COLD.date2; };
    document.getElementById('__wpColdD2').onchange = function() { COLD.date2 = this.value; };
    document.getElementById('__wpColdGo').onclick = function() { COLD.sub = 'run'; coldRenderHead(); coldRun(); };
    [].forEach.call(h.querySelectorAll('.__wpColdSub'), function(b) { b.onclick = function() { COLD.sub = b.getAttribute('data-s'); coldRenderHead(); coldRender(); }; });
    var x = document.getElementById('__wpColdXls'); if (x) x.onclick = coldExcel;
    document.getElementById('__wpColdRe').onclick = function() { coldItems(true).then(function(m) { toast('직배송_저온 품목 ' + Object.keys(m).length + '개 갱신', '#0a7d47'); }); };
  }
  function coldRender() {
    coldRenderHead();
    var b = document.getElementById('__wpColdBody'); if (!b) return;
    if (COLD.sub === 'cfg') return coldRenderCfg(b);
    var r = COLD.res; if (!r) { b.innerHTML = '<div style="padding:14px;color:#94a3b8">먼저 [생성]을 누르세요.</div>'; return; }
    var byV = {};
    r.inc.forEach(function(x) { var o = byV[x.vk] || (byV[x.vk] = { n: 0, q: 0, items: {}, custs: {} }); o.n++; o.q += x.qty; o.items[x.item] = 1; o.custs[x.cust] = 1; });
    var exV = {}; r.exc.forEach(function(x) { exV[x.vk] = (exV[x.vk] || 0) + 1; });
    var h = '<table class="wp-tbl"><thead><tr><th>납품처</th><th style="text-align:right">품목</th><th style="text-align:right">거래처</th><th style="text-align:right">수량</th><th style="text-align:right">행</th><th style="text-align:right">제외 행</th><th>비고</th></tr></thead><tbody>';
    COLD_VENDORS.forEach(function(v) {
      var o = byV[v.k], off = COLD.cfg && COLD.cfg.voff[v.k] || (v.off && !(COLD.cfg && COLD.cfg.von && COLD.cfg.von[v.k]));
      h += '<tr style="' + (off ? 'opacity:.45' : '') + '"><td><b>' + esc(v.k) + '</b>' + (v.d2 ? ' <span style="font-size:10.5px;color:#B45309;background:#FEF3C7;border-radius:3px;padding:0 4px">D-2</span>' : '') + (v.b ? ' <span style="font-size:10.5px;color:#475569;background:#F1F5F9;border-radius:3px;padding:0 4px">브랜드 기준</span>' : '') + '</td>' +
        '<td style="text-align:right">' + (o ? Object.keys(o.items).length : '-') + '</td><td style="text-align:right">' + (o ? Object.keys(o.custs).length : '-') + '</td><td style="text-align:right"><b>' + (o ? o.q.toLocaleString() : '-') + '</b></td><td style="text-align:right">' + (o ? o.n : '-') + '</td><td style="text-align:right;color:#94a3b8">' + (exV[v.k] || '') + '</td>' +
        '<td style="color:#94a3b8;font-size:12px">' + (off ? '꺼짐' : v.k === '한국야쿠르트' ? '' : '') + '</td></tr>';
    });
    h += '</tbody></table>';
    /* 제외 사유 요약 */
    var byW = {}; r.exc.forEach(function(x) { byW[x.why] = (byW[x.why] || 0) + 1; });
    h += '<div style="padding:10px 12px;font-size:12.5px;color:#475569;border-top:1px solid #E2E8F0"><b>제외 ' + r.exc.length + '행</b> — ' + Object.keys(byW).map(function(k) { return esc(k) + ' ' + byW[k]; }).join(' · ') + '</div>';
    h += '<div class="wp-scroll" style="max-height:40vh;border:0;border-top:1px solid #E2E8F0"><table class="wp-tbl" style="font-size:12.5px"><thead><tr><th>납품처</th><th>집계</th><th>서비스</th><th>거래처</th><th>품목</th><th style="text-align:right">수량</th><th>제외 사유</th></tr></thead><tbody>' +
      r.exc.slice(0, 400).map(function(x) { return '<tr><td>' + esc(x.vk) + '</td><td>' + esc(x.agg) + '</td><td>' + esc(x.svc) + '</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(x.cust) + '">' + esc(x.cust) + '</td><td>' + esc(x.item) + '</td><td style="text-align:right">' + x.qty + '</td><td style="color:#DC2626">' + esc(x.why) + '</td></tr>'; }).join('') +
      '</tbody></table></div>';
    b.innerHTML = h;
  }
  function coldRenderCfg(b) {
    var cfg = COLD.cfg, ed = COLD.canEdit;
    if (!cfg) { coldCfgGet().then(function(c) { COLD.cfg = c; coldRenderCfg(b); }); b.innerHTML = '<div style="padding:14px;color:#94a3b8">설정 불러오는 중…</div>'; return; }
    var q = COLD.q.toLowerCase();
    var spots = Object.keys(cfg.ex).concat(Object.keys(cfg.exAll)).filter(function(x, i, a) { return a.indexOf(x) === i; }).sort();
    var h = '<div style="padding:10px 12px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:12.5px;color:#475569;line-height:1.7">' +
      '<b>납품처</b>: ' + COLD_VENDORS.map(function(v) { var on = cfg.voff[v.k] ? false : !v.off; if (cfg.von && cfg.von[v.k]) on = true; return '<label style="margin-right:10px;white-space:nowrap"><input type="checkbox" class="__wpColdV" data-k="' + esc(v.k) + '"' + (on ? ' checked' : '') + (ed ? '' : ' disabled') + '> ' + esc(v.k) + '</label>'; }).join('') +
      '<br><b>항상 제외</b>: 조식24 큐레이션 전체 · 거래처명에 토스/비바리퍼블리카 포함 큐레이션 · 거래명세서와 중복된 큐레이션 · 직배송_저온이 아닌 품목</div>';
    h += '<div style="display:flex;gap:8px;align-items:center;padding:8px 12px;border-bottom:1px solid #E2E8F0"><b style="font-size:13px">제외 스팟 ' + spots.length + '</b><input id="__wpColdQ" class="wp-inp" placeholder="검색" value="' + esc(COLD.q) + '" style="width:200px;height:32px">' +
      (ed ? '<input id="__wpColdAdd" class="wp-inp" placeholder="스팟명 (거래처명의 " - " 뒤 부분)" style="width:300px;height:32px"><label style="font-size:12px"><input type="checkbox" id="__wpColdAddAll"> 거래명세서까지 전체 제외</label><button id="__wpColdAddBtn" class="wp-btn gh" style="height:32px">추가</button>' : '') +
      '<span style="flex:1"></span>' + (ed ? '<button id="__wpColdSave" class="wp-btn ok" style="height:32px">저장</button>' : '') + '</div>';
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:2px 10px;padding:8px 12px;font-size:12.5px;max-height:46vh;overflow:auto">' +
      spots.filter(function(s) { return !q || s.toLowerCase().indexOf(q) > -1; }).map(function(s) { return '<div style="display:flex;align-items:center;gap:6px;padding:2px 0;border-bottom:1px solid #F1F5F9"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(s) + '">' + esc(s) + '</span>' + (cfg.exAll[s] ? '<span style="font-size:10.5px;color:#991B1B;background:#FEE2E2;border-radius:3px;padding:0 4px">전체</span>' : '<span style="font-size:10.5px;color:#475569;background:#F1F5F9;border-radius:3px;padding:0 4px">큐레이션</span>') + (ed ? '<button class="wp-act __wpColdDel" data-s="' + esc(s) + '" style="height:22px;padding:0 6px">✕</button>' : '') + '</div>'; }).join('') + '</div>';
    var exi = Object.keys(cfg.exItem).sort();
    h += '<div style="padding:8px 12px;border-top:1px solid #E2E8F0;font-size:12.5px"><b>제외 품목(부자재)</b> ' + exi.map(function(s) { return '<span style="display:inline-block;margin:2px 4px 2px 0;padding:1px 7px;background:#F1F5F9;border-radius:4px">' + esc(cfg.exItem[s] || s) + (ed ? ' <a href="#" class="__wpColdDelI" data-s="' + esc(s) + '" style="color:#94a3b8;text-decoration:none">✕</a>' : '') + '</span>'; }).join('') +
      (ed ? '<div style="margin-top:6px"><input id="__wpColdAddI" class="wp-inp" placeholder="품목명 정확히" style="width:300px;height:30px"><button id="__wpColdAddIBtn" class="wp-btn gh" style="height:30px;margin-left:6px">추가</button></div>' : '') + '</div>';
    b.innerHTML = h;
    var qi = document.getElementById('__wpColdQ'); qi.oninput = function() { COLD.q = qi.value; clearTimeout(qi._t); qi._t = setTimeout(function() { coldRenderCfg(b); var q2 = document.getElementById('__wpColdQ'); if (q2) { q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length); } }, 250); };
    if (!ed) return;
    [].forEach.call(b.querySelectorAll('.__wpColdV'), function(c) { c.onchange = function() { var k = c.getAttribute('data-k'), v = COLD_VENDORS.filter(function(x) { return x.k === k; })[0]; cfg.von = cfg.von || {}; if (c.checked) { delete cfg.voff[k]; if (v.off) cfg.von[k] = 1; } else { cfg.voff[k] = 1; delete cfg.von[k]; } }; });
    document.getElementById('__wpColdAddBtn').onclick = function() { var s = coldNn(document.getElementById('__wpColdAdd').value); if (!s) return; if (document.getElementById('__wpColdAddAll').checked) cfg.exAll[s] = 1; else cfg.ex[s] = 1; coldRenderCfg(b); };
    [].forEach.call(b.querySelectorAll('.__wpColdDel'), function(x) { x.onclick = function() { var s = x.getAttribute('data-s'); delete cfg.ex[s]; delete cfg.exAll[s]; coldRenderCfg(b); }; });
    document.getElementById('__wpColdAddIBtn').onclick = function() { var s = document.getElementById('__wpColdAddI').value.trim(); if (!s) return; cfg.exItem[coldNn(s)] = s; coldRenderCfg(b); };
    [].forEach.call(b.querySelectorAll('.__wpColdDelI'), function(x) { x.onclick = function(e) { e.preventDefault(); delete cfg.exItem[x.getAttribute('data-s')]; coldRenderCfg(b); }; });
    document.getElementById('__wpColdSave').onclick = function() { var bt = this; bt.disabled = true; bt.textContent = '저장 중…'; coldCfgSet(cfg).then(function() { toast('✓ 저장했습니다', '#0a7d47'); }).catch(function(e) { alert('저장 실패: ' + ((e && e.message) || e)); }).then(function() { bt.disabled = false; bt.textContent = '저장'; }); };
  }
  /* ---- 엑셀: 납품처별 시트(품목 합계) + 엘푸드 로우 + 대상 원본 + 제외 ---- */
  function coldExcel() {
    var r = COLD.res; if (!r) return;
    ensureExcel().then(function() {
      var wb = new ExcelJS.Workbook();
      function head(ws, cols) { var row = ws.addRow(cols); row.eachCell(function(c) { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } }; c.alignment = { horizontal: 'center' }; }); }
      COLD_VENDORS.forEach(function(v) {
        var L = r.inc.filter(function(x) { return x.vk === v.k; }); if (!L.length) return;
        var ws = wb.addWorksheet(v.k.slice(0, 28));
        var d = L[0];
        ws.addRow(['고객사배송일', d.dday]); ws.addRow(['센터입고일', d.cday]); ws.addRow([]);
        head(ws, ['행 레이블', '합계 : 주문수량']);
        var tot = 0;
        var nb = {}; L.forEach(function(x) { nb[x.brand] = 1; });
        if (v.grp || Object.keys(nb).length > 1) {
          var byB = {}; L.forEach(function(x) { (byB[x.brand] = byB[x.brand] || {})[x.item] = (byB[x.brand][x.item] || 0) + x.qty; });
          Object.keys(byB).sort().forEach(function(bn) { var sub = 0; Object.keys(byB[bn]).forEach(function(k) { sub += byB[bn][k]; }); var br = ws.addRow([bn, sub]); br.font = { bold: true }; Object.keys(byB[bn]).sort().forEach(function(k) { ws.addRow([k, byB[bn][k]]); }); tot += sub; });
        } else {
          var agg = {}; L.forEach(function(x) { agg[x.item] = (agg[x.item] || 0) + x.qty; });
          Object.keys(agg).sort().forEach(function(k) { ws.addRow([k, agg[k]]); tot += agg[k]; });
        }
        var tr = ws.addRow(['총합계', tot]); tr.font = { bold: true };
        ws.getColumn(1).width = 44; ws.getColumn(2).width = 16;
        if (v.rows) {
          var ws2 = wb.addWorksheet(v.k.slice(0, 24) + ' 로우');
          head(ws2, ['고객사배송일', '센터입고일', '브랜드', '품목명', '박스입수', '용량', '거래처명', '주문수량']);
          L.slice().sort(function(a, b2) { return a.item < b2.item ? -1 : a.item > b2.item ? 1 : a.cust < b2.cust ? -1 : 1; }).forEach(function(x) { ws2.addRow([x.dday, x.cday, x.brand, x.item, x.box, x.vol, x.cust, x.qty]); });
          [12, 12, 12, 40, 8, 8, 56, 10].forEach(function(w, i) { ws2.getColumn(i + 1).width = w; });
        }
      });
      var wsA = wb.addWorksheet('대상 원본');
      head(wsA, ['납품처', '번호', '집계기준', '고객사배송일', '센터입고일', '브랜드', '구매처', '품목명', '박스입수', '용량', '서비스구분', '거래처명', '주문수량', '입고단가', '최소주문']);
      r.inc.forEach(function(x) { var it = COLD.items && coldItemOf(COLD.items, x); wsA.addRow([x.vk, +x.no || x.no, x.agg, x.dday, x.cday, x.brand, x.vendor, x.item, x.box, x.vol, x.svc, x.cust, x.qty, x.price, it ? it.min : '']); });
      [12, 8, 10, 12, 12, 12, 12, 40, 8, 8, 9, 56, 9, 10, 9].forEach(function(w, i) { wsA.getColumn(i + 1).width = w; });
      var wsX = wb.addWorksheet('제외');
      head(wsX, ['납품처', '번호', '집계기준', '서비스구분', '브랜드', '구매처', '품목명', '거래처명', '주문수량', '제외 사유']);
      r.exc.forEach(function(x) { wsX.addRow([x.vk, +x.no || x.no, x.agg, x.svc, x.brand, x.vendor, x.item, x.cust, x.qty, x.why]); });
      [12, 8, 10, 9, 12, 12, 40, 56, 9, 24].forEach(function(w, i) { wsX.getColumn(i + 1).width = w; });
      return wb.xlsx.writeBuffer();
    }).then(function(buf) {
      var blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '저온발주_' + COLD.date.replace(/-/g, '') + '_D3.xlsx'; document.body.appendChild(a); a.click();
      setTimeout(function() { a.remove(); URL.revokeObjectURL(a.href); }, 1200);
    });
  }

  function viewTracking() {
    if (!TRK_DR.from) {
      TRK_DR.to = todayStr();
      TRK_DR.from = ymdOf(new Date(kstDate().getTime() - 13 * 86400000));
    }
    VIEW.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:9px">' +
      '<input id="__wpTkKw" class="wp-inp" placeholder="거래처명 또는 점포코드" style="flex:1;min-width:260px;max-width:460px">' +
      '<input id="__wpTkF" class="wp-inp" type="date" style="width:170px"><span style="color:#94a3b8">~</span>' +
      '<input id="__wpTkT" class="wp-inp" type="date" style="width:170px">' +
      '<button id="__wpTkGo" class="wp-btn pri" style="padding:0 20px">조회</button>' +
      '<button id="__wpTkCsv" class="wp-btn gh">⬇ 엑셀</button></div>' +
      '<div style="padding:9px 12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:7px;font-size:12.5px;color:#475569;line-height:1.65;margin-bottom:9px">' +
      '<b>택배 건만 나옵니다.</b> 방문배송은 송장이 없습니다.<br>' +
      '송장번호를 누르면 롯데택배 배송조회가 새 창으로 열립니다. 번호만 필요하면 [복사]를 쓰세요.</div>' +
      '<div id="__wpTkList" class="wp-scroll" style="padding:14px;color:#94a3b8">거래처명이나 점포코드를 넣고 조회하세요.</div>';
    document.getElementById('__wpTkF').value = TRK_DR.from;
    document.getElementById('__wpTkT').value = TRK_DR.to;

    function render(rows) {
      var box = document.getElementById('__wpTkList');
      var h = '<table class="wp-tbl"><thead><tr><th>배송일</th><th>거래처</th><th>점포코드</th><th>주문상태</th><th>송장번호 (롯데택배)</th><th></th></tr></thead><tbody>';
      rows.forEach(function(r) {
        var bs = r.boxes || [];
        if (!bs.length) {
          h += '<tr><td style="white-space:nowrap">' + esc(r.deliDate) + '</td><td>' + esc(r.branch) + '</td><td style="white-space:nowrap">' + esc(r.hot) + '</td><td>' + pill(r.status) + '</td>' +
            '<td colspan="2" style="color:#94a3b8">송장번호 없음 — 아직 집하 전이거나 송장이 등록되지 않았습니다.</td></tr>';
          return;
        }
        bs.forEach(function(b, i) {
          h += '<tr>' +
            '<td style="white-space:nowrap">' + (i ? '' : esc(r.deliDate)) + '</td>' +
            '<td>' + (i ? '' : esc(r.branch)) + '</td>' +
            '<td style="white-space:nowrap">' + (i ? '' : esc(r.hot)) + '</td>' +
            '<td>' + (i ? '' : pill(r.status)) + '</td>' +
            '<td><a href="#" class="__wpTkOpen" data-v="' + esc(b.inv) + '" style="font-family:ui-monospace,Menlo,monospace;font-weight:800;font-size:14.5px;color:#1f4e78;text-decoration:underline;text-underline-offset:3px">' + esc(b.inv) + '</a>' +
            ' <a href="' + trkUrl(b.inv) + '" target="_blank" rel="noopener" title="롯데택배 새 창" style="font-size:11.5px;color:#94a3b8;text-decoration:none;margin-left:4px">새 창 ↗</a>' +
            (b.info ? '<div style="font-size:11.5px;color:#94a3b8;margin-top:2px">' + esc(b.info) + '</div>' : '') + '</td>' +
            '<td style="white-space:nowrap"><button class="wp-act __wpTkCp" data-v="' + esc(b.inv) + '">복사</button></td></tr>';
        });
      });
      h += '</tbody></table>';
      box.innerHTML = h;
      [].forEach.call(box.querySelectorAll('.__wpTkCp'), function(b) {
        b.onclick = function() { trkCopy(b.getAttribute('data-v')); };
      });
      [].forEach.call(box.querySelectorAll('.__wpTkOpen'), function(a) {
        a.onclick = function(e) { e.preventDefault(); openTrkModal(a.getAttribute('data-v')); };
      });
    }

    function run() {
      var kw = document.getElementById('__wpTkKw').value.trim();
      var box = document.getElementById('__wpTkList');
      if (!kw) { toast('거래처명이나 점포코드를 입력하세요', '#c0392b'); return; }
      TRK_DR.from = document.getElementById('__wpTkF').value;
      TRK_DR.to = document.getElementById('__wpTkT').value;
      box.style.padding = '14px';
      box.innerHTML = '<span style="color:#94a3b8">거래명세 조회 중…</span>';
      trkOrders(kw, TRK_DR.from, TRK_DR.to).then(function(rows) {
        if (!rows.length) {
          TRK_CACHE = [];
          box.innerHTML = '<span style="color:#94a3b8">해당 기간에 <b>택배 출고 건</b>이 없습니다. 기간을 넓히거나 거래처명을 확인해 주세요.</span>';
          return;
        }
        return mapLimit(rows, 4, function(r) {
          return trkBoxNum(r.date, r.code).then(function(bs) { r.boxes = bs; return r; });
        }, function(d, t) {
          box.innerHTML = '<span style="color:#94a3b8">송장번호 불러오는 중… ' + d + '/' + t + '</span>';
        }).then(function() {
          TRK_CACHE = rows;
          box.style.padding = '0';
          render(rows);
        });
      }).catch(function(e) {
        box.innerHTML = '<span style="color:#b00">조회 실패: ' + esc((e && e.message) || e) + '</span>';
      });
    }

    document.getElementById('__wpTkGo').onclick = run;
    document.getElementById('__wpTkKw').onkeydown = function(e) { if (e.key === 'Enter') { run(); } };
    document.getElementById('__wpTkCsv').onclick = function() {
      if (!TRK_CACHE.length) { toast('먼저 조회해 주세요', '#c0392b'); return; }
      var rows = [['배송일', '거래처', '상온코드', '저온코드', '주문상태', '송장번호', '배송정보']];
      TRK_CACHE.forEach(function(r) {
        var bs = r.boxes || [];
        if (!bs.length) { rows.push([r.deliDate, r.branch, r.hot, r.cold, r.status, '', '']); return; }
        bs.forEach(function(b) { rows.push([r.deliDate, r.branch, r.hot, r.cold, r.status, b.inv, b.info]); });
      });
      xlsxDownload(rows, [{ wch: 12 }, { wch: 40 }, { wch: 11 }, { wch: 11 }, { wch: 12 }, { wch: 18 }, { wch: 28 }], '운송장', '운송장조회_' + todayStr() + '.xlsx');
    };
    document.getElementById('__wpTkKw').focus();
  }

  function viewVisits() {
    VIEW.innerHTML = '<div id="__wpVs">접속 이력 불러오는 중…</div>';
    api({ e: 'visit_list', limit: 300 }).then(function(j) {
      var logs = (j && j.logs) || [];
      var bx = document.getElementById('__wpVs');
      if (!bx) { return; }
      if (!logs.length) { bx.innerHTML = '접속 기록이 아직 없습니다. (이 버전 배포 이후의 접속부터 쌓입니다)'; return; }
      var today = logs.length ? logs[0].ts.slice(0, 10) : '';
      var tNow = new Date(); var t7 = new Date(tNow.getTime() - 6 * 86400000);
      function pad(n) { return (n < 10 ? '0' : '') + n; }
      var d7 = t7.getFullYear() + '-' + pad(t7.getMonth() + 1) + '-' + pad(t7.getDate());
      var todayN = 0, todayU = {}, wkU = {}, per = {};
      logs.forEach(function(l) {
        var d = String(l.ts || '').slice(0, 10);
        var who = (l.name || l.email || '-');
        if (d === today) { todayN++; todayU[who] = 1; }
        if (d >= d7) {
          wkU[who] = 1;
          if (!per[who]) { per[who] = { n: 0, dept: l.dept || '', last: l.ts }; }
          per[who].n++;
        }
      });
      var top = Object.keys(per).sort(function(a, b) { return per[b].n - per[a].n; });
      bx.innerHTML =
        '<div class="wp-meta" style="margin-bottom:8px"><b>오늘(' + esc(today) + ')</b> 접속 ' + todayN + '회 · ' + Object.keys(todayU).length + '명 &nbsp;|&nbsp; <b>최근 7일</b> 이용자 ' + Object.keys(wkU).length + '명</div>' +
        '<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start">' +
        '<div style="flex:0 0 300px"><b style="font-size:12.5px">최근 7일 사람별</b><table class="wp-tbl" style="margin-top:5px;width:100%"><tr><th>이름</th><th>부서</th><th>횟수</th></tr>' +
        top.map(function(k) { return '<tr><td>' + esc(k) + '</td><td>' + esc(per[k].dept) + '</td><td>' + per[k].n + '</td></tr>'; }).join('') +
        '</table></div>' +
        '<div style="flex:1;min-width:340px"><b style="font-size:12.5px">전체 기록 (최근 ' + logs.length + '건)</b><div class="wp-scroll" style="max-height:430px;margin-top:5px"><table class="wp-tbl" style="width:100%"><tr><th>접속시각</th><th>이름</th><th>부서</th><th>이메일</th></tr>' +
        logs.map(function(l) { return '<tr><td style="white-space:nowrap">' + esc(l.ts) + '</td><td>' + esc(l.name || '-') + '</td><td>' + esc(l.dept || '') + '</td><td style="color:#94a3b8;font-size:11px">' + esc(l.email || '') + '</td></tr>'; }).join('') +
        '</table></div></div></div>';
    }).catch(function(e) {
      var bx = document.getElementById('__wpVs');
      if (bx) { bx.innerHTML = '<div style="color:#b00;padding:10px">' + esc((e && e.message) || e) + ' — 워커가 26.08.25 이상인지 확인하세요</div>'; }
    });
  }

  function viewBulk() {
    VIEW.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><input type="file" id="__wpF" accept=".xlsx,.xls"><button id="__wpV" class="wp-btn pri">1. 검증</button><button id="__wpR" class="wp-btn ok" disabled>2. 실행</button><button id="__wpC" class="wp-btn gh" disabled>결과 복사</button><button id="__wpK" class="wp-btn gh">주소API 키</button><button id="__wpH" class="wp-btn gh">📜 실행 이력</button></div><div id="__wpAddr"></div><div id="__wpLog" class="wp-log"></div>';
    BLOG = document.getElementById('__wpLog');
    document.getElementById('__wpV').onclick = function() {
      var f = document.getElementById('__wpF').files[0];
      if (!f) {
        alert('엑셀 파일을 선택해주세요.');
        return;
      }
      BLOG.innerHTML = '';
      results = [];
      ensureXLSX().then(function() {
        return parseFile(f);
      }).then(function(out) {
        rows = out;
        var c = {};
        rows.forEach(function(r) {
          var k = r.invalid ? '⚠️인식불가' : r.parts.join(',');
          c[k] = (c[k] || 0) + 1;
        });
        blog('<b>검증 완료 — 총 ' + rows.length + '건</b> : ' + Object.keys(c).map(function(k) {
          return k + ' ' + c[k] + '건';
        }).join(' · '));
        rows.forEach(function(r) {
          if (r.invalid) {
            blog('· ⚠️ ' + badge('실패예정', '#b00') + ' [' + esc(r.raw || '-') + '] ' + esc(r.name) + ' — ' + esc(r.err));
            return;
          }
          var det = '';
          if (r.parts.indexOf('주소변경') > -1) {
            var sa = splitAddr(r.addr);
            det = ' | ' + esc(r.addr) + (sa.detail && sa.detail !== '-' ? ' → 상세:' + esc(sa.detail) : '');
          }
          blog('· [' + esc(r.parts.join(',')) + '] ' + esc(r.name) + ' | ' + esc(r.course) + ' | ' + esc(r.hot) + '/' + esc(r.cold) + det);
        });
        document.getElementById('__wpR').disabled = !rows.length;
      }).catch(function(e) {
        blog(badge('오류', '#b00') + ' ' + esc(e.message));
      });
    };
    document.getElementById('__wpR').onclick = function() {
      if (busy || !rows.length) return;
      busy = true;
      this.disabled = true;
      blog('<hr>');
      var i = 0;

      function next() {
        if (i >= rows.length) {
          busy = false;
          document.getElementById('__wpC').disabled = false;
          var s = results.filter(function(x) {
              return x[3] === '성공';
            }).length,
            fl = results.filter(function(x) {
              return x[3] === '실패';
            }).length;
          blog('<b>완료 — 성공 ' + s + ' · 실패 ' + fl + ' · 스킵 ' + (results.length - s - fl) + '</b>');
          /* 실행 이력 저장 — 슬랙 미발송, D1에만 남긴다(누가 언제 몇 건).
             저장이 실패해도 반영 자체는 이미 끝났으므로 흐름은 막지 않는다. */
          var kinds = {};
          results.forEach(function(x) { kinds[x[1]] = (kinds[x[1]] || 0) + 1; });
          execLogAdd({
            title: '배송정보 일괄입력', name: REQ.name || '', email: REQ.email || '',
            total: results.length, ok: s, ng: fl,
            kinds: Object.keys(kinds).map(function(k) { return k + ' ' + kinds[k]; }).join(' · '),
            detail: results.map(function(x) { return x.join(' | '); }).join('\n')
          }).then(function(j) {
            blog(j && j.ok ? '<span style="color:#0a7d47">✓ 실행 이력 저장됨 — 상단 [실행 이력] 버튼에서 확인</span>' : '<span style="color:#b45309">실행 이력 저장 실패 (워커 26.08.25 이상 필요) — 결과 복사로 남겨주세요</span>');
          }).catch(function() {
            blog('<span style="color:#b45309">실행 이력 저장 실패 — 결과 복사로 남겨주세요</span>');
          });
          return;
        }
        var r = rows[i++];
        processRow(r).catch(function(e) {
          fail(r, e.message);
        }).then(function() {
          setTimeout(next, 400);
        });
      }
      next();
    };
    /* 실행 이력 — 관리자 탭 전용 화면이므로 관리자만 본다. 최근 50건 + 건별 상세 */
    document.getElementById('__wpH').onclick = function() {
      BLOG.innerHTML = '이력 불러오는 중…';
      execLogList({ limit: 50 }).then(function(j) {
        var logs = (j && j.logs) || [];
        if (!logs.length) { BLOG.innerHTML = '실행 이력이 아직 없습니다. (실행 완료 시 자동 저장)'; return; }
        BLOG.innerHTML = '<b>일괄입력 실행 이력 — 최근 ' + logs.length + '건</b>' +
          '<table class="wp-tbl" style="margin-top:6px;width:100%"><tr><th>실행시각</th><th>작업</th><th>실행자</th><th>총</th><th>성공</th><th>실패</th><th>작업 종류</th><th></th></tr>' +
          logs.map(function(l) {
            return '<tr><td style="white-space:nowrap">' + esc(l.ts) + '</td><td>' + esc(l.title) + '</td><td>' + esc(l.name || '-') +
              '<br><span style="color:#94a3b8;font-size:10.5px">' + esc(l.email || '') + '</span></td><td>' + (l.total || 0) +
              '</td><td style="color:#0a7d47;font-weight:600">' + (l.ok || 0) + '</td><td style="color:' + (l.ng ? '#b00' : '#94a3b8') + ';font-weight:600">' + (l.ng || 0) +
              '</td><td style="font-size:11px">' + esc(l.kinds || '') + '</td><td><button class="wp-btn gh __wpHD" data-id="' + esc(l.id) + '" style="padding:3px 9px;font-size:11px">상세</button></td></tr>';
          }).join('') + '</table><div id="__wpHDet"></div>';
        [].forEach.call(BLOG.querySelectorAll('.__wpHD'), function(b) {
          b.onclick = function() {
            var box = document.getElementById('__wpHDet');
            box.innerHTML = '상세 불러오는 중…';
            execLogList({ id: b.getAttribute('data-id') }).then(function(j2) {
              var l = j2 && j2.logs && j2.logs[0];
              box.innerHTML = l
                ? '<hr><b>' + esc(l.ts) + ' · ' + esc(l.name || '') + ' · ' + esc(l.title) + '</b><pre style="white-space:pre-wrap;font-size:11px;background:#f8fafc;border:1px solid #e2e8f0;padding:9px;border-radius:6px;max-height:340px;overflow:auto;margin-top:5px">' + esc(l.detail || '(상세 없음)') + '</pre>'
                : '상세를 찾지 못했습니다.';
            }).catch(function(e) { box.innerHTML = '<span style="color:#b00">' + esc((e && e.message) || e) + '</span>'; });
          };
        });
      }).catch(function(e) {
        BLOG.innerHTML = '<span style="color:#b00">' + esc((e && e.message) || e) + ' — 워커가 26.08.25 이상인지 확인하세요</span>';
      });
    };
    document.getElementById('__wpK').onclick = function() {
      var cur = localStorage.getItem('__wdbJusoKey') || '';
      var k = prompt('juso.go.kr 검색API 승인키를 입력하세요.', cur);
      if (k === null) return;
      if (k.trim()) {
        localStorage.setItem('__wdbJusoKey', k.trim());
        alert('저장됨 — 주소변경 자동');
      } else {
        localStorage.removeItem('__wdbJusoKey');
        alert('키 삭제됨');
      }
    };
    document.getElementById('__wpC').onclick = function() {
      var tsv = '행\t구분\t거래처명\t결과\t내용\n' + results.map(function(x) {
        return x.join('\t');
      }).join('\n');
      navigator.clipboard.writeText(tsv).then(function() {
        alert('복사됨');
      });
    };
  }
  try {
    var _pc = JSON.parse(localStorage.getItem('__wpProfile') || 'null');
    if (_pc && _pc.email) {
      REQ.name = _pc.name || ''; REQ.email = _pc.email || ''; REQ.dept = _pc.dept || '';
      var _w = document.getElementById('__wpWho');
      if (_w) _w.innerHTML = '요청자 · <b>' + esc(REQ.dept) + '</b> / <b>' + esc(REQ.name) + '</b> (' + esc(REQ.email) + ')';
      applyAccess();
    }
  } catch (e) {}
  setMode('requester');
  /* 관리자는 엑셀을 자주 뽑는다 → 패널 뜨고 4초 뒤 조용히 ExcelJS 미리 로드.
     실패해도 무시(다운로드 시점에 다시 시도됨). */
  setTimeout(function() { if (IS_ADMIN) { ensureExcel().catch(function() {}); } }, 4000);
  if (!REQ.email) {
    (function tryProfile(n) {
      loadProfile().then(function() {
        applyAccess();
        if (!REQ.email && n > 0) {
          setTimeout(function() {
            tryProfile(n - 1);
          }, 900);
        }
      });
    })(4);
  }
})();