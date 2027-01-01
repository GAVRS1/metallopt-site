import mailer from "nodemailer";
const host = "https://dancing-palmier-085bb6.netlify.app";
const origins = new Set(["https://metalloptmsk.ru", "https://www.metalloptmsk.ru", host]);
export default async function handle(request) {
  const origin = request.headers.get("origin");
  const headers = {"Cache-Control":"no-store", Vary:"Origin"};
  const reply = (status) => Response.json({ok:status===200}, {status,headers});
  if (!origins.has(origin)) return reply(403);
  headers["Access-Control-Allow-Origin"] = origin;
  headers["Access-Control-Allow-Headers"] = "Content-Type";
  headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (request.method !== "POST") return reply(405);
  if (!/^application\/json\b/i.test(request.headers.get("content-type")||"")) return reply(415);
  const raw = await request.text();
  if (raw.length > 50000) return reply(413);
  let p;
  try { p = JSON.parse(raw); } catch { return reply(400); }
  const valid = (s,max) => typeof s === "string" && s.length <= max;
  if (!p || p.honeypot || p.consent !== true || !valid(p.name,80) || !p.name.trim()
    || !valid(p.phone,16) || !/^\+[1-9]\d{6,14}$/.test(p.phone)
    || !valid(p.email,254) || (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))
    || !valid(p.city,120) || !valid(p.comment,4000) || !valid(p.source,2048)
    || !p.source.startsWith("/") || !valid(p.service??"",300)
    || !Array.isArray(p.items) || p.items.length>300
    || p.items.some(i=>!i || !valid(String(i.id??""),150) || !i.id || !Number.isFinite(i.quantity) || i.quantity<=0)) return reply(400);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS?.replace(/\s/g,"");
  const to = "metall.optmsk@yandex.ru";
  if (!user || !pass) return reply(503);
  const transport = mailer.createTransport({
    host:"smtp.gmail.com", port:465, secure:true, auth:{user,pass},
    connectionTimeout:7000, greetingTimeout:6000, socketTimeout:12000,
    disableFileAccess:true, disableUrlAccess:true
  });
  const date = new Date().toLocaleString("ru-RU", {
    timeZone:"Europe/Moscow", day:"2-digit", month:"2-digit", year:"numeric",
    hour:"2-digit", minute:"2-digit"
  })+" · МСК";
  const cart = p.items.map(i=>i.id+" × "+i.quantity).join("\n") || "Без товаров";
  const fields = [
    ["Имя",p.name], ["Телефон",p.phone], ["Электронная почта",p.email],
    ["Город",p.city], ["Услуга",p.service], ["Страница",p.source==="/"?"":p.source]
  ].filter(([,v])=>v?.trim());
  const text = ["МеталлОпт МСК · Новая заявка",date,"",
    ...fields.map(([label,value])=>label+": "+value),
    p.comment.trim()?"\nКомментарий\n"+p.comment:"","\nКорзина\n"+cart].join("\n");
  const esc = s => s.replaceAll("&","&amp;").replaceAll("<","&lt;")
    .replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
  const lines = s => esc(s).replace(/\r?\n/g,"<br>");
  const caption = "font:700 11px/15px Arial,sans-serif;color:#787d80;text-transform:uppercase";
  const contacts = fields.map(([label,value],index)=>{
    let v = esc(value);
    if (label==="Имя") v="<strong>"+v+"</strong>";
    if (label==="Телефон") v='<a style="color:#c50909;font-weight:bold;text-decoration:none" href="tel:'+v+'">'+v+'</a>';
    if (label==="Электронная почта") v='<a style="color:#006bc7" href="mailto:'+v+'">'+v+'</a>';
    return `<div style="padding-top:${index?16:0}px"><div style="${caption}">${label}</div>
      <div style="padding-top:3px;font-size:15px;line-height:22px">${v}</div></div>`;
  }).join("");
  const heading = "font:bold 17px/23px Arial,sans-serif;margin:0 0 14px";
  const html = `<!doctype html><html lang="ru"><body style="margin:0;background:#f0f2f3">
  <div style="padding:24px 12px;background:#f0f2f3">
  <table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0"
    style="max-width:640px;margin:auto;background:#fff;color:#303336;border:1px solid #e1e4e6;border-radius:12px;border-spacing:0;font:15px/23px Arial,sans-serif;table-layout:fixed;overflow-wrap:anywhere">
  <tr><td style="background:#191b1d;color:white;border-radius:11px 11px 0 0;padding:24px;border-bottom:4px solid #cc1010;font:900 26px/32px Arial Black,Arial,sans-serif">МЕТАЛЛ<span style="color:#ed2525">ОПТ</span></td></tr>
  <tr><td style="padding:30px 24px 24px">
    <div style="${caption}">Входящее обращение</div>
    <h1 style="font:bold 28px/34px Arial,sans-serif;margin:6px 0 8px">Новая заявка</h1>
    <div style="font-size:13px;color:#71767a">${date}</div>
    <div style="background:#f5f6f6;border-radius:8px;margin-top:20px;padding:20px">${contacts}</div>
    ${p.comment.trim()?`<div style="padding-top:24px"><h2 style="${heading}">Комментарий</h2>${lines(p.comment)}</div>`:""}
  </td></tr>
  <tr><td style="border-top:1px solid #e7e9ea;padding:24px 24px 28px">
    <h2 style="${heading}">Корзина</h2><div style="color:${p.items.length?"#303336":"#74797d"}">${lines(cart)}</div>
  </td></tr></table></div></body></html>`;
  try {
    const info = await transport.sendMail({
      from:{name:"МеталлОпт МСК",address:user}, to, subject:"Новая заявка", text, html
    });
    return reply(info.accepted.includes(to) ? 200 : 502);
  } catch (error) {
    console.error("SMTP failure",error.code,error.responseCode);
    return reply(502);
  }
}
export const config = {rateLimit:{windowLimit:8,windowSize:60,aggregateBy:["ip"]}};
