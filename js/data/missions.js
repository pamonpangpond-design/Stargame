'use strict';
const MISSIONS=[
 {id:'m1',t:'นักเรียนอวกาศ',d:'เรียนให้ครบทั้ง 7 หมวด',max:7,cur:s=>Object.keys(s.lessons).length,card:'L1'},
 {id:'m2',t:'สมองไว ตอบแม่น',d:'ตอบควิซถูกติดกัน 8 ข้อ',max:8,cur:s=>s.bestStreak,card:'L2'},
 {id:'m3',t:'ดาวเต็มสามหมวด',d:'ทำควิซได้เต็ม 10/10 ใน 3 หมวด',max:3,cur:s=>Object.keys(s.perfects).length,card:'L3'},
 {id:'m4',t:'นักดวลจักรวาล',d:'ชนะการดวลกับเพื่อน 1 ครั้ง',max:1,cur:s=>s.duelWins,card:'L4'},
 {id:'m5',t:'กัปตันดาว',d:'เลเวลถึง 4',max:4,cur:s=>LV(s.xp),card:'L5'}
];
