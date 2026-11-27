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
