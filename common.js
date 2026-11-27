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
}
