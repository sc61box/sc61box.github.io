// 一度開いたあとは、ネットにつながっていなくても動くように、ページが使うファイルをブラウザに持っておく(Service Worker)。
// VERSIONとFILESはビルド(vite.config.tsのoffline)が入れる。FILESはこのページからの位置。ページが読むスクリプトは、中身が
// 変われば名前も変わる(Viteがハッシュを付ける)。そのため、新しい版に入れ替わる途中でも、ページは自分の版のファイルだけを読む
const VERSION = "5ff353342263";
const FILES = ["apple-touch-icon.png","art/body.png","art/body_top.png","art/icon.png","art/keyboard_down.png","art/keyboard_up.png","art/keys.json","art/layout.json","art/pc1245/body.png","art/pc1245/body_top.png","art/pc1245/keyboard_down.png","art/pc1245/keyboard_up.png","art/pc1245/keys.json","art/pc1245/layout.json","art/pc1245/switch_OFF.png","art/pc1245/switch_PRO.png","art/pc1245/switch_RUN.png","art/pc1245/sym_BUSY.png","art/pc1245/sym_DE.png","art/pc1245/sym_DEF.png","art/pc1245/sym_E.png","art/pc1245/sym_G.png","art/pc1245/sym_P.png","art/pc1245/sym_RAD.png","art/pc1245/sym_SHIFT.png","art/pc1245/symbols.txt","art/pc1250/body_top.png","art/pc1255/body_top.png","art/pc1260/body_top.png","art/pc1261/body.png","art/pc1261/body_top.png","art/pc1261/keyboard_down.png","art/pc1261/keyboard_up.png","art/pc1261/keys.json","art/pc1261/layout.json","art/pc1261/switch_OFF.png","art/pc1261/switch_PRO.png","art/pc1261/switch_RSV.png","art/pc1261/switch_RUN.png","art/pc1261/sym_BUSY.png","art/pc1261/sym_DEF.png","art/pc1261/sym_DEG.png","art/pc1261/sym_ERROR.png","art/pc1261/sym_HIDDEN.png","art/pc1261/sym_KANA.png","art/pc1261/sym_PRINT.png","art/pc1261/sym_RAD.png","art/pc1261/sym_SHIFT.png","art/pc1261/sym_SMALL.png","art/pc1261/symbols.txt","art/pc1262/body_top.png","art/pc1350/body.png","art/pc1350/body_top.png","art/pc1350/keyboard_down.png","art/pc1350/keyboard_up.png","art/pc1350/keys.json","art/pc1350/layout.json","art/pc1350/switch_OFF.png","art/pc1350/switch_ON.png","art/pc1350/sym_DEF.png","art/pc1350/sym_KANA.png","art/pc1350/sym_PRO.png","art/pc1350/sym_RUN.png","art/pc1350/sym_SHIFT.png","art/pc1350/sym_SML.png","art/pc1350/symbols.txt","art/printer_font.txt","art/switch_OFF.png","art/switch_PRO.png","art/switch_RSV.png","art/switch_RUN.png","art/switch_box.txt","art/sym_BUSY.png","art/sym_DE.png","art/sym_DEF.png","art/sym_E.png","art/sym_G.png","art/sym_P.png","art/sym_RAD.png","art/sym_SHIFT.png","art/symbols.txt","assets/_virtual_programs-D6X5Afmt.js","assets/index-CW67Wo63.js","favicon.ico","icon-192.png","icon-512.png","icon.png","./","logo-light.png","logo.png","manifest.webmanifest","pin/oil/index.html","race3d/index.html","sc61860/index.html","sc61860/sc61860-programs.zip","sc61860/sc61860-wav-pc1245.zip","sc61860/sc61860-wav-pc1251.zip"];
const CACHE = `sc61box-${VERSION}`;

// 新しい版は、すべてのファイルを持てたときだけ入る(持てなければ、前の版のまま)。前の版で開いているページがあるあいだは、
// 入れ替わらずに待つ(skipWaitingしない)
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

// 入れ替わったら(前の版のページはもうない)、前に持っていたものを捨てる
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("sc61box-") && k !== CACHE).map((k) => caches.delete(k)))),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    // ページは、つながれば新しいものを使う(新しい版のファイルはネットから読む)。つながらなければ、この版で持っているものを
    // 使う(?model=などは見ない)
    e.respondWith(fetch(req).catch(() => caches.open(CACHE).then((c) => c.match("./", { ignoreSearch: true }))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
