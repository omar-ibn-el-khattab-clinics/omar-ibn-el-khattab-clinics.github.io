/* مشترك بين صفحة الحجز وصفحة "دوري فين؟" */
var DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
function $(s, r) { return (r || document).querySelector(s); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function dayTxt(ds) { var d = new Date(ds + "T12:00:00"); return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()]; }
function t12(t) { if (!t) return ""; var p = String(t).split(":"), h = +p[0], m = +p[1] || 0; var per = h < 12 ? "صباحاً" : h < 15 ? "ظهراً" : "مساءً"; return (h % 12 || 12) + (m ? ":" + (m < 10 ? "0" : "") + m : "") + " " + per; }
function qs(k) { return new URLSearchParams(location.search).get(k) || ""; }
async function api(params, post) {
  if (!window.API_URL || /حط-الرابط/.test(window.API_URL)) throw new Error("الموقع لسه مش متوصّل — ابعت رابط الـApps Script في config.js");
  var url = window.API_URL, opt = { redirect: "follow" };
  if (post) { opt.method = "POST"; opt.headers = { "Content-Type": "text/plain;charset=utf-8" }; opt.body = JSON.stringify(params); }
  else url += "?" + new URLSearchParams(params).toString() + "&_=" + Date.now();
  var r = await fetch(url, opt); if (!r.ok) throw new Error("مشكلة في الاتصال (" + r.status + ")");
  var j = await r.json(); if (j.error) throw new Error(j.error); return j;
}
function header() {
  var S = window.SITE || {};
  document.getElementById("hdr").innerHTML = '<img src="logo.webp" alt="" class="logo"><div><h1>' + esc(S.name || "") + '</h1><p>' + esc(S.sub || "") + '</p></div>';
  var f = document.getElementById("ftr"); if (f) f.innerHTML = (S.phones || []).map(function (p) { return '<a href="tel:' + esc(p) + '">📞 ' + esc(p) + '</a>'; }).join(" · ");
  /* 1.29.1: زرار واتساب ثابت تحت + سطر في الآخر */
  var w = waUrl(); if (w) {
    if (f) f.innerHTML += '<div style="margin-top:8px"><a href="' + w + '" target="_blank" rel="noopener">💬 واتساب: <span dir="ltr">' + esc(S.whatsapp) + '</span></a></div>';
    var b = document.createElement("a"); b.className = "wa-fab"; b.href = w; b.target = "_blank"; b.rel = "noopener"; b.innerHTML = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.8.8a3.2 3.2 0 0 0 2.1-1.5 2.6 2.6 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg><span>كلّمنا واتساب</span>';
    document.body.appendChild(b);
  }
}
function waUrl(msg) { var S = window.SITE || {}, d = String(S.whatsapp || "").replace(/\D/g, ""); if (!/^01\d{9}$/.test(d)) return ""; return "https://wa.me/20" + d.slice(1) + (msg ? "?text=" + encodeURIComponent(msg) : ""); }
/* 1.31.0: الدفع المقدم (اختياري) — محفظة أو إنستاباي، وبعدين سكرين الدفع على الواتساب، والاستقبال يأكد "تم استلام المبلغ" */
function payBoxHtml(o) {
  var P = o.pay; if (!P) return "";
  var amt = o.price && o.price.p ? +o.price.p : null, ipl = /^https:\/\//i.test(P.ip_link || "") ? P.ip_link : "";
  var msg = "السلام عليكم، دفعت" + (amt ? " " + amt + " ج" : "") + " مقدم لحجز رقم " + o.id + (o.name ? " باسم " + o.name : "") + (o.clinic_name ? " — " + o.clinic_name : "") + (o.date ? " يوم " + dayTxt(o.date) : "") + "، ودي صورة التحويل:";
  var wa = waUrl(msg); if (!wa && /^01\d{9}$/.test(String(P.wa || ""))) wa = "https://wa.me/20" + String(P.wa).slice(1) + "?text=" + encodeURIComponent(msg);
  return '<div class="paybox"><div class="ph">💳 تحب تثبّت حجزك بالدفع مقدماً؟ <small>(اختياري)</small></div>'
    + (amt ? '<div class="pamt">المبلغ: <b>' + amt.toLocaleString("ar-EG") + ' ج</b> <small>(' + esc(o.price.n) + ')</small></div>' : '<p class="mut small" style="margin:0 0 6px">اسألنا على الواتساب عن المبلغ.</p>')
    + '<ol>'
    + (P.wallet ? '<li><b>فودافون كاش أو أي محفظة</b> على الرقم <b class="ltr">' + esc(P.wallet) + '</b> <button type="button" class="cpy" data-cpy="' + esc(P.wallet) + '">نسخ الرقم</button></li>' : '')
    + (ipl || P.ip_id ? '<li><b>أو إنستاباي</b>' + (ipl ? ' <a class="paybtn" href="' + esc(ipl) + '" target="_blank" rel="noopener">ادفع بإنستاباي</a>' : '') + (P.ip_id ? '<br><span class="ltr small">' + esc(P.ip_id) + '</span> <button type="button" class="cpy" data-cpy="' + esc(P.ip_id) + '">نسخ</button>' : '') + '</li>' : '')
    + '<li>ابعت <b>صورة (سكرين) التحويل</b> على الواتساب' + (wa ? '<br><a class="paybtn wa" href="' + wa + '" target="_blank" rel="noopener">ابعت السكرين على الواتساب</a>' : '') + '</li></ol>'
    + '<p class="mut small" style="margin:6px 0 0">هنبعتلك "تم استلام المبلغ" على الواتساب. ولو الحجز اتلغى أو ما جيتش، الفلوس بترجعلك. ولو مش عايز تدفع دلوقتي، الدفع في العيادة عادي.</p></div>';
}
function bindPay(root) {
  (root || document).querySelectorAll("[data-cpy]").forEach(function (b) { b.onclick = function () { var t = b.dataset.cpy;
    var ok = function () { b.textContent = "✓ اتنسخ"; setTimeout(function () { b.textContent = "نسخ"; }, 2500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { prompt("انسخ:", t); }); else prompt("انسخ:", t); }; });
}
