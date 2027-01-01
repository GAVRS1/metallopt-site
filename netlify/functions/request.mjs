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
  const text = [
    "Имя: "+p.name, "Телефон: "+p.phone, "Email: "+p.email,
    "Город: "+(p.city||"не указан"), "Услуга: "+(p.service||"—"),
    "Комментарий: "+p.comment, "Страница: "+p.source,
    "Корзина:", ...p.items.map(i=>i.id+" × "+i.quantity)
  ].join("\n");
  try {
    const info = await transport.sendMail({
      from:user, to, subject:"Заявка с metalloptmsk.ru", text
    });
    return reply(info.accepted.includes(to) ? 200 : 502);
  } catch (error) {
    console.error("SMTP failure",error.code,error.responseCode);
    return reply(502);
  }
}
export const config = {rateLimit:{windowLimit:8,windowSize:60,aggregateBy:["ip"]}};
