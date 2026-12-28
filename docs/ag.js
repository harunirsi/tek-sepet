// Telefonlarla tahta, ücretsiz ve herkese açık MQTT sunucuları üzerinden konuşur (hesap gerekmez).
// Aynı anda hepsine bağlanılır: biri çökerse ya da engellenirse diğerleri taşır.
// Her mesaj birkaç kopya gelebilir; tekrarları uygulama ayıklar (durum.v, olay.sn).
'use strict';
const AG_SUNUCULARI = ['wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];

// tek sunucuya bağlantı: yalnızca bağlan, bir konuya abone ol, yayınla (MQTT 3.1.1, QoS 0)
function agTek(adres, kok, konu, mesaj, hazir) {
  const yaz = new TextEncoder(), oku = new TextDecoder();
  let ws = null, tampon = new Uint8Array(0), sonVeri = 0, acildi = 0, bekleme = 500, kapali = false, deneme = null, sayac = 0;
  const bag = { acik: false };

  const dizi = s => { const b = yaz.encode(s); return [b.length >> 8, b.length & 255, ...b] };
  function paket(tip, govde) {
    const boy = [];
    let n = govde.length;
    do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; boy.push(b) } while (n);
    const p = new Uint8Array(1 + boy.length + govde.length);
    p[0] = tip; p.set(boy, 1); p.set(govde, 1 + boy.length);
    return p;
  }

  function isle(ilk, govde) {
    const tip = ilk >> 4;
    if (tip === 2 && govde[1] === 0) ws.send(paket(0x82, [0, 1, ...dizi(kok + konu), 0])); // bağlandı: abone ol
    if (tip === 9) { bag.acik = true; bekleme = 500; hazir?.() }
    if (tip === 3) { const k = (govde[0] << 8) | govde[1]; mesaj(oku.decode(govde.subarray(2 + k))) }
  }

  function geldi(yeni) {
    sonVeri = Date.now();
    const t = new Uint8Array(tampon.length + yeni.length); t.set(tampon); t.set(yeni, tampon.length); tampon = t;
    while (tampon.length >= 2) {
      let n = 0, carpan = 1, i = 1, b;
      do { if (i >= tampon.length) return; b = tampon[i++]; n += (b & 127) * carpan; carpan *= 128 } while (b & 128);
      if (tampon.length < i + n) return;
      const ilk = tampon[0], govde = tampon.slice(i, i + n);
      tampon = tampon.slice(i + n);
      isle(ilk, govde);
    }
  }

  function birak() {
    bag.acik = false;
    if (!ws) return;
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
    try { ws.close() } catch { }
    ws = null;
  }
  function yeniden() {
    birak();
    clearTimeout(deneme);
    if (!kapali) deneme = setTimeout(ac, bekleme);
    bekleme = Math.min(bekleme * 2, 5000);
  }
  function ac() {
    clearTimeout(deneme);
    birak();
    if (kapali) return;
    tampon = new Uint8Array(0); sonVeri = acildi = Date.now();
    try { ws = new WebSocket(adres, 'mqtt') } catch { return yeniden() }
    ws.binaryType = 'arraybuffer';
    const no = 'ts' + Math.random().toString(36).slice(2, 12);
    ws.onopen = () => ws.send(paket(0x10, [...dizi('MQTT'), 4, 2, 0, 60, ...dizi(no)]));
    ws.onmessage = e => geldi(new Uint8Array(e.data));
    ws.onclose = ws.onerror = yeniden;
  }

  bag.yayinla = (hedef, metin) => {
    if (!bag.acik || ws.readyState !== 1) return false;
    const bas = dizi(kok + hedef), veri = yaz.encode(metin), govde = new Uint8Array(bas.length + veri.length);
    govde.set(bas); govde.set(veri, bas.length);
    ws.send(paket(0x30, govde));
    return true;
  };

  // canlı tutma: 15 saniyede bir yoklama, uzun süre ses gelmezse baştan bağlan
  const nabiz = setInterval(() => {
    if (!ws) return;
    if (bag.acik ? Date.now() - sonVeri > 45000 : Date.now() - acildi > 15000) return yeniden();
    if (++sayac % 3 === 0 && bag.acik && ws.readyState === 1) ws.send(new Uint8Array([0xC0, 0]));
  }, 5000);

  // uyanma: ekran açılınca ya da internet geri gelince sessiz kalmış bağlantıyı hemen yenile
  bag.uyan = () => { if (!bag.acik || Date.now() - sonVeri > 20000) { bekleme = 500; ac() } };
  bag.kapat = () => { kapali = true; clearInterval(nabiz); clearTimeout(deneme); birak() };
  ac();
  return bag;
}

// oda: tahtanın kodu, { konu: dinlenecek konu, mesaj(metin), hazir() }
function agBaglan(oda, { konu, mesaj, hazir }) {
  const kok = `teksepet-sinif/${oda}/`;
  const baglar = AG_SUNUCULARI.map(adres => agTek(adres, kok, konu, mesaj, hazir));
  const uyan = () => { if (document.visibilityState === 'visible') baglar.forEach(b => b.uyan()) };
  if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', uyan); addEventListener('online', uyan) }
  return {
    baglar,
    get acik() { return baglar.some(b => b.acik) },
    yayinla: (hedef, metin) => baglar.map(b => b.yayinla(hedef, metin)).includes(true),
    kapat() {
      if (typeof document !== 'undefined') { document.removeEventListener('visibilitychange', uyan); removeEventListener('online', uyan) }
      baglar.forEach(b => b.kapat());
    },
  };
}
if (typeof module !== 'undefined') module.exports = { agBaglan, AG_SUNUCULARI };
