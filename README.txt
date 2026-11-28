เวอร์ชันมี JavaScript (เล่นได้เต็ม)
เปิด index.html ได้เลย แก้เนื้อหาที่ js/data/ ยศเลเวลและยศดวลอยู่ที่ js/data/config.js
ดวลออนไลน์ใช้ได้เฉพาะเมื่อเปิดผ่านลิงก์ artifact ที่แชร์ในแอป Claude (js/pages/duel.js)

ความปลอดภัย: ทุกหน้ามี Content-Security-Policy (อนุญาตเฉพาะสคริปต์ของเว็บเอง + ฟอนต์ Google)
เมื่อนำขึ้นโฮสต์ ให้เปิด HTTPS และตั้งค่า header: X-Content-Type-Options: nosniff, Referrer-Policy: no-referrer, X-Frame-Options: DENY

เซิร์ฟเวอร์กลาง (ไม่บังคับ): ดูโฟลเดอร์ server/ และอ่าน server/SETUP-TH.md
