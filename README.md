# Ocean Ten — Daily News PWA

> ข่าวดังประจำวัน พร้อมสรุปภาษาไทย — ติดตั้งเป็น App บนมือถือได้

🌊 **Live**: <https://ocean-ten.com/news> (soon) | 📦 **Source**: <https://github.com/BassSG/Force>

## ✨ Features

- 📰 **Top 10 ข่าวดัง** ทุกวัน พร้อมสรุปไทย
- 🌗 **Dark / Light theme** toggle
- 📲 **PWA installable** — ติดตั้งเป็น App บน iOS / Android ได้
- 📡 **Offline-first** — Service Worker + cache ใช้งานได้แม้ไม่มีเน็ต
- 🔍 **Filter + Search** — กรองตามหมวด (ทั่วไป/เทค) + ค้นหา
- 📱 **Mobile-first responsive** — เหมาะกับทั้งมือถือและเดสก์ท็อป
- 🇹🇭 **Noto Sans Thai** — bundle ใน local (no external CDN, works offline)

## 📊 แหล่งข้อมูล (ฟรี 100%)

| Source | API | Cost |
|---|---|---|
| 🟠 Hacker News | `hacker-news.firebaseio.com` | Free |
| 🔴 Google News | `news.google.com/rss` | Free |
| 📮 Mastodon | `mastodon.social/api/v1/trends` | Free |

## 🛠️ โครงสร้าง

```
news-site/
├── index.html          # หน้าหลัก
├── styles.css          # Premium dark theme
├── app.js              # Logic + SW registration
├── manifest.json       # PWA manifest
├── sw.js               # Service worker
├── data/
│   └── news.json       # ข้อมูลข่าว (อัปเดต 10:00 น. ทุกวัน)
├── icons/              # PWA icons (192, 512, maskable)
├── fonts/              # Noto Sans Thai (Regular + Bold)
└── README.md
```

## 🚀 รัน local

```bash
cd news-site
python3 -m http.server 8080
# เปิด http://localhost:8080
```

## 📲 ติดตั้งเป็น App

**Android (Chrome)**:
1. เปิดเว็บใน Chrome
2. กดปุ่ม **📲 Install** ที่ header
3. ยืนยันการติดตั้ง

**iOS (Safari)**:
1. เปิดเว็บใน Safari
2. กด **Share** (ไอคอนแชร์) → **Add to Home Screen**
3. ตั้งชื่อแล้วกด Add

## 🤖 ผู้สร้าง

- 👑 **Bass SG** (Ocean Ten) — Product owner
- 🤖 **Force** (Hermes Agent) — Supervisor, QA, deploy
- ⚡ **Codex + Antigravity** — Workers (เมื่อ auth ใช้งานได้)

## 📜 License

MIT
