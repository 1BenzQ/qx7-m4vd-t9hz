// NightCamp BOT · ตัวทำงานเบื้องหลัง: อ่านเวอร์ชันของไฟล์ในโฟลเดอร์ (manifest.json บนดิสก์) เทียบกับเวอร์ชันที่โหลดอยู่ · สั่งโหลดส่วนขยายใหม่เมื่อบอทขอ
chrome.runtime.onMessage.addListener((m, s, send) => {
  if (!m) return;
  if (m.t === 'ncbx-ver') {
    fetch(chrome.runtime.getURL('manifest.json'), { cache: 'no-store' }).then(r => r.json())
      .then(j => send({ loaded: chrome.runtime.getManifest().version, disk: j.version }))
      .catch(e => send({ err: String(e) }));
    return true;
  }
  if (m.t === 'ncbx-wk') { wkSet(m.on ? +m.end : 0); send({ ok: 1 }); return; }
  if (m.t === 'ncbx-reload') { send({ ok: 1 }); setTimeout(() => chrome.runtime.reload(), 300); }
});

// ของ ×1.5 วันสุดท้าย → แจ้งเตือนมุมจอครั้งเดียว แม้ไม่ได้เปิดหน้าเกม (Chrome ต้องเปิดอยู่) · ชื่อนาฬิกาปลุก = เวลาที่รายการเปลี่ยน
const WK = 'ncbx-wk-', DAY = 864e5;
const wkSet = end => chrome.alarms.getAll(L => { const cur = L.filter(a => a.name.startsWith(WK)); if (end > 0 && cur.length === 1 && (cur[0].name === WK + end || cur[0].name === WK + (end + 7 * DAY))) return;
  cur.forEach(a => chrome.alarms.clear(a.name)); if (end > 0) chrome.alarms.create(WK + end, { when: Math.max(Date.now() + 1000, end - DAY) }); });
chrome.alarms.onAlarm.addListener(a => { if (!a.name.startsWith(WK)) return; const end = +a.name.slice(WK.length), left = end - Date.now();
  if (left > 0) chrome.notifications.create('ncbx-wk', { type: 'basic', iconUrl: 'icons/128.png', title: 'NightCamp BOT', message: '📦 ของ ×1.5 วันสุดท้าย เหลือราว ' + Math.max(1, Math.round(left / 36e5)) + ' ชม. เปิดเกมมาขายได้เลย' });
  let n = end + 7 * DAY; while (n < Date.now()) n += 7 * DAY; chrome.alarms.create(WK + n, { when: Math.max(Date.now() + 1000, n - DAY) }); });
