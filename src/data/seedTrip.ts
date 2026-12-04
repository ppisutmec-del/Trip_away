import type { NearbySpot, TripState } from '../types/trip';

export const NEARBY_SPOTS: NearbySpot[] = [
  // Day 1: Grand World (North)
  {
    id: 'gw-1',
    day: 1,
    name: 'Bún Quậy Kiến Xây (สาขา Grand World)',
    dist: 'เดิน 4 นาที',
    category: 'ของกิน',
    why: 'ก๋วยเตี๋ยวปลาหมึกสดทำเส้นเอง เมนูขึ้นชื่อประจำเกาะฟู้โกว๊ก น้ำจิ้มปรุงเองรสจัดจ้าน',
    mapQuery: 'Bun Quay Kien Xay Grand World Phu Quoc'
  },
  {
    id: 'gw-2',
    day: 1,
    name: 'สะพานโค้งสีพาสเทล & หอนาฬิกาเวนิส',
    dist: 'เดิน 2 นาที',
    category: 'ถ่ายรูป',
    why: 'มุมแสงเย็นสวยที่สุดริมคลองเวนิส เหมาะเก็บภาพก่อนเริ่มโชว์ 17:45 น.',
    mapQuery: 'Grand World Phu Quoc Venice Canal'
  },
  {
    id: 'gw-3',
    day: 1,
    name: 'Highlands Coffee ริมคลองเวนิส',
    dist: 'เดิน 3 นาที',
    category: 'ของกิน',
    why: 'จุดนั่งตากแอร์พักขา ดื่มกาแฟเวียดนาม Cà phê sữa đá ระหว่างรอโชว์ค่ำ 21:30 น.',
    mapQuery: 'Highlands Coffee Grand World Phu Quoc'
  },
  {
    id: 'gw-4',
    day: 1,
    name: 'โดมไม้ไผ่ Bamboo Legend (ช่วงเปิดไฟ)',
    dist: 'เดิน 5 นาที',
    category: 'ถ่ายรูป',
    why: 'สถาปัตยกรรมไม้ไผ่ยักษ์หน้าทางเข้า สวยอลังการมากหลังเปิดไฟตอนค่ำ',
    mapQuery: 'Bamboo Legend Grand World Phu Quoc'
  },

  // Day 2: VinWonders (North)
  {
    id: 'vw-1',
    day: 2,
    name: 'น้ำมะพร้าวปั่น & บั๋นหมี่ โซน European Avenue',
    dist: 'เดิน 2 นาที',
    category: 'ของกิน',
    why: 'เติมพลังไวๆ ช่วงบ่ายระหว่างเดินย้ายโซนจากอควาเรียมไปสวนน้ำ',
    mapQuery: 'VinWonders Phu Quoc European Avenue'
  },
  {
    id: 'vw-2',
    day: 2,
    name: 'ลานน้ำพุหน้าปราสาท Central Castle',
    dist: 'เดิน 3 นาที',
    category: 'ถ่ายรูป',
    why: 'มุมถ่ายรูปปราสาทเต็มเฟรม ก่อนคนจะแน่นช่วงพาเหรดและ ONCE Show',
    mapQuery: 'VinWonders Phu Quoc Central Castle'
  },
  {
    id: 'vw-3',
    day: 2,
    name: 'Grand World Night Market (โซนซีฟู้ด)',
    dist: 'นั่งรถ 5 นาที',
    category: 'ของกิน',
    why: 'เหมาะแวะกินกุ้งมังกร หอยย่าง และสตรีทฟู้ดราคาท้องถิ่นหลังออกจาก Teddy Bear Museum',
    mapQuery: 'Grand World Phu Quoc Night Market'
  },

  // Day 3: Hon Thom & Sunset Town (South)
  {
    id: 'st-1',
    day: 3,
    name: 'RuNam / คาเฟ่วิวหอนาฬิกา Sunset Town',
    dist: 'เดิน 3 นาที',
    category: 'ของกิน',
    why: 'นั่งหลบแดดช่วงบ่าย 13:30–15:00 น. ก่อนออกไปเดินถ่ายรูป Kiss Bridge แสงเย็น',
    mapQuery: 'Sunset Town Phu Quoc Clock Tower'
  },
  {
    id: 'st-2',
    day: 3,
    name: 'บันไดสเปน & ซุ้มประตูหินสไตล์เมดิเตอร์เรเนียน',
    dist: 'เดิน 4 นาที',
    category: 'ถ่ายรูป',
    why: 'จุดเช็กอินยอดฮิตของ Sunset Town เห็นวิวทะเลสีฟ้าและกระเช้าเป็นฉากหลัง',
    mapQuery: 'Sunset Town Phu Quoc'
  },
  {
    id: 'st-3',
    day: 3,
    name: 'ระเบียงทางเดินริมหาดตลาด Vui-Fest',
    dist: 'เดิน 2 นาที',
    category: 'โชว์/ชิลล์',
    why: 'ได้ทั้งของกินตลาดนัดและมุมดูพลุ 21:30 น. ชัดๆ โดยไม่ต้องเบียดหน้าเวที',
    mapQuery: 'Vui-Fest Bazaar Phu Quoc'
  },

  // Day 4: South -> Central / Airport Area (4 stops from trip phuquoc.md)
  {
    id: 'ap-1',
    day: 4,
    name: 'Phu Quoc Prison History Museum',
    dist: 'ทางผ่านสนามบิน',
    category: 'โชว์/ชิลล์',
    why: 'พิพิธภัณฑ์ประวัติศาสตร์ (เข้าฟรี) อยู่บนเส้นทางขึ้นเหนือไปสนามบิน เดินชม 30–45 นาที',
    mapQuery: 'Phu Quoc Prison Museum'
  },
  {
    id: 'ap-2',
    day: 4,
    name: 'คาเฟ่ริมทะเล ย่าน Sonasea / Phu Quoc Marina',
    dist: 'ห่างสนามบิน 10 นาที',
    category: 'ของกิน',
    why: 'นั่งคาเฟ่ริมทะเลตากแอร์สบายๆ รอเวลาขึ้นเครื่อง ไม่ต้องกังวลเรื่องรถติด',
    mapQuery: 'Sonasea Phu Quoc Marina'
  },
  {
    id: 'ap-3',
    day: 4,
    name: 'น้ำตกซ๊วยจั๊ญ (Suoi Tranh Waterfall)',
    dist: 'ห่างสนามบิน 10–15 นาที',
    category: 'ถ่ายรูป',
    why: 'เดินป่าชิลล์ๆ สูดอากาศสดชื่นใกล้สนามบิน',
    mapQuery: 'Suoi Tranh Waterfall Phu Quoc'
  },
  {
    id: 'ap-4',
    day: 4,
    name: 'ศาลเจ้า Dinh Cậu & เมืองดวงดง',
    dist: 'เลยสนามบิน 15 นาที',
    category: 'ของกิน',
    why: 'ไหว้พระริมทะเล ทานข้าว ซื้อของฝาก (พริกไทย/น้ำปลาฟู้โกว๊ก)',
    mapQuery: 'Dinh Cau Temple Phu Quoc'
  }
];

export function createInitialTripState(): TripState {
  return {
    version: 2,
    title: 'Phu Quoc 4D3N',
    dateRange: '9 – 12 ธ.ค. 2569',
    flightOut: 'BKK → PQC (9 ธ.ค. · 13:15 - 14:35)',
    flightBack: 'PQC → BKK (12 ธ.ค. · 16:40 · ถึงสนามบิน 14:15 - 14:30)',
    updatedAt: Date.now(),
    days: {
      1: {
        day: 1,
        dateLabel: '9 ธันวาคม 2569',
        shortDate: '9 ธ.ค.',
        zone: 'โซนเหนือ · Grand World',
        accommodation: 'Riverside Mini Hotel Grand World Phú Quốc',
        items: [
          {
            id: 'd1-1',
            time: '13:15 - 14:35',
            title: 'เดินทาง BKK → PQC',
            desc: 'ถึงท่าอากาศยานนานาชาติฟู้โกว๊ก ผ่าน ตม. รับกระเป๋า',
            status: 'upcoming',
            order: 0
          },
          {
            id: 'd1-2',
            time: '14:35 - 15:45',
            title: 'เดินทางสู่โซนเหนือ & เช็กอิน',
            desc: 'นั่ง VinBus (สาย 17/19 ฟรี) หรือ Grab ไปเช็กอิน Riverside Mini Hotel Grand World',
            status: 'upcoming',
            tagType: 'warn',
            tagText: 'อาจถึงใกล้ 16:00 น.',
            order: 1
          },
          {
            id: 'd1-3',
            time: '16:00 - 16:30',
            title: 'ล่องเรือกอนโดลา (Gondola Ride)',
            desc: 'แนะนำติดต่อเลื่อนรอบเป็น 16:30–17:00 น. หากเดินทางถึงช้า',
            status: 'upcoming',
            tagType: 'ticket',
            tagText: 'จองตั๋วแล้ว (2 ใบ)',
            order: 2
          },
          {
            id: 'd1-4',
            time: '17:00 - 17:30',
            title: 'เที่ยวเมืองโบราณ, ถ่ายรูป & ทานอาหารเย็น',
            desc: 'โซน The Quintessence of Vietnam + ทานอาหารเย็น (งบ ~300 บ.)',
            status: 'upcoming',
            order: 3
          },
          {
            id: 'd1-5',
            time: '17:30 - 17:45',
            title: 'ชมโชว์ Teddy Pop',
            desc: 'บริเวณพิพิธภัณฑ์หมีเท็ดดี้',
            status: 'upcoming',
            order: 4
          },
          {
            id: 'd1-6',
            time: '17:45 - 18:15',
            title: 'ชมโชว์ Venice Carnival',
            desc: 'ลานกลาง Grand World',
            status: 'upcoming',
            tagType: 'warn',
            tagText: 'เวลาชนกับดนตรีบนเรือ 18:00',
            order: 5
          },
          {
            id: 'd1-7',
            time: '18:00 - 18:45',
            title: 'การแสดงดนตรีบนเรือ',
            desc: 'ริมคลองเวนิส',
            status: 'upcoming',
            order: 6
          },
          {
            id: 'd1-8',
            time: '18:45 - 19:00',
            title: 'การแสดงบริเวณ Bamboo Legend',
            desc: 'โดมไม้ไผ่หน้าทางเข้า',
            status: 'upcoming',
            order: 7
          },
          {
            id: 'd1-9',
            time: '21:30 - 22:00',
            title: 'ชมโชว์ Carnivalzela (ฟรี)',
            desc: 'การแสดงชุดใหม่แทนโชว์ผิวน้ำ (เข้าชมฟรี)',
            status: 'upcoming',
            order: 8
          },
          {
            id: 'd1-10',
            time: '22:45 - 22:50',
            title: 'ชมการแสดงเลเซอร์',
            desc: 'ปิดท้ายค่ำคืน',
            status: 'upcoming',
            order: 9
          },
          {
            id: 'd1-11',
            time: '23:00+',
            title: 'เดินตลาด Grand World Night Market',
            desc: 'เดินเล่นถ่ายรูป หาของกินสตรีทฟู้ดรอบดึกโซนเหนือ (งบดึก ~200 บ.)',
            status: 'upcoming',
            order: 10
          }
        ]
      },
      2: {
        day: 2,
        dateLabel: '10 ธันวาคม 2569',
        shortDate: '10 ธ.ค.',
        zone: 'โซนเหนือ · VinWonders',
        accommodation: 'Riverside Mini Hotel Grand World Phú Quốc',
        items: [
          {
            id: 'd2-1',
            time: '08:00 - 09:00',
            title: 'ถ่ายรูป & ทานมื้อเช้า',
            desc: 'เก็บภาพบรรยากาศยามเช้าใน Grand World',
            status: 'upcoming',
            order: 0
          },
          {
            id: 'd2-2',
            time: '09:00',
            title: 'เข้าสวนสนุก VinWonders Phú Quốc',
            desc: 'เตรียม QR Code ตั๋วเข้าชม',
            status: 'upcoming',
            tagType: 'ticket',
            tagText: 'เตรียม QR Code ตั๋วเข้าชม',
            order: 1
          },
          {
            id: 'd2-3',
            time: '09:30 - 10:00',
            title: 'ทักทายตัวละคร (Mascot)',
            desc: 'โซนถนนยุโรป (European Avenue)',
            status: 'upcoming',
            order: 2
          },
          {
            id: 'd2-4',
            time: '10:00 - 10:50',
            title: 'เล่นเครื่องเล่นโซน Fantasy World',
            desc: 'โซนเทพนิยาย / โรงหนัง 4D อะลาดิน',
            status: 'upcoming',
            order: 3
          },
          {
            id: 'd2-5',
            time: '10:50 - 11:00',
            title: 'เดินไปอควาเรียมเต่ายักษ์ (The Sea Shell)',
            desc: 'เตรียมตัวเข้าโซนใต้น้ำ',
            status: 'upcoming',
            order: 4
          },
          {
            id: 'd2-6',
            time: '11:00 - 13:00',
            title: 'ชมอควาเรียม & ทานมื้อเที่ยง',
            desc: 'ดูโชว์ให้อาหารปลา + ทานมื้อเที่ยง (งบ ~500 บ. · แนะนำ Deep Sea Restaurant ริมตู้ปลา)',
            status: 'upcoming',
            order: 5
          },
          {
            id: 'd2-7',
            time: '13:45 - 14:20',
            title: 'ชมโชว์นางเงือก (Mermaid Show)',
            desc: 'ภายในแทงก์ใหญ่อควาเรียม',
            status: 'upcoming',
            order: 6
          },
          {
            id: 'd2-8',
            time: '14:20 - 15:25',
            title: 'เล่นเครื่องเล่นโซน Adventure World',
            desc: 'รถไฟเหาะ The Wrath of Zeus, เครื่องเล่นหวาดเสียว',
            status: 'upcoming',
            order: 7
          },
          {
            id: 'd2-9',
            time: '15:25 - 16:30',
            title: 'เล่นสวนน้ำ Typhoon World',
            desc: 'เตรียมชุดว่ายน้ำ / เช่าล็อกเกอร์',
            status: 'upcoming',
            order: 8
          },
          {
            id: 'd2-10',
            time: '16:30 - 16:40',
            title: 'ชมการแสดงเต้น Wild Dance',
            desc: 'โซนสวนสนุก',
            status: 'upcoming',
            order: 9
          },
          {
            id: 'd2-11',
            time: '17:00 - 17:35',
            title: 'ขบวนพาเหรด & โชว์น้ำพุ',
            desc: 'บริเวณ Central Castle (ควรมาก่อนเวลาโชว์)',
            status: 'upcoming',
            order: 10
          },
          {
            id: 'd2-12',
            time: '18:20 - 19:05',
            title: 'ชมโชว์แสงสีเสียง ONCE Show',
            desc: 'โชว์ใหญ่ประจำวันหน้าปราสาท',
            status: 'upcoming',
            order: 11
          },
          {
            id: 'd2-13',
            time: '19:30 - 20:30',
            title: 'เข้าชม Teddy Bear Museum (ฟรี)',
            desc: 'ใช้สิทธิ์ตั๋วฟรีที่แถมมากับบัตร VinWonders',
            status: 'upcoming',
            tagType: 'warn',
            tagText: 'ควรเข้าก่อน 20:00 น.',
            order: 12
          },
          {
            id: 'd2-14',
            time: '20:30+',
            title: 'มื้อค่ำ & พักผ่อน',
            desc: 'เดินเล่น Grand World Night Market หาของกินรอบดึก (งบดึก ~200 บ.)',
            status: 'upcoming',
            order: 13
          }
        ]
      },
      3: {
        day: 3,
        dateLabel: '11 ธันวาคม 2569',
        shortDate: '11 ธ.ค.',
        zone: 'โซนใต้ · เกาะฮอนเทิม & Sunset Town',
        accommodation: 'ที่พักย่าน Sunset Town',
        items: [
          {
            id: 'd3-1',
            time: '07:00 - 08:30',
            title: 'เช็กเอาต์ & เดินทางลงโซนใต้',
            desc: 'ใช้เวลาเดินทางประมาณ 1 ชม. 15 นาที',
            status: 'upcoming',
            order: 0
          },
          {
            id: 'd3-2',
            time: '09:00',
            title: 'ใช้ตั๋วเครื่องบินแลกกระเช้า & สิทธิพิเศษ',
            desc: 'แลกเข้านั่งกระเช้าเกาะฮอนเทิม + น้ำแตงโม + เบียร์ + เข้าเล่นเครื่องเล่นได้บางชนิด',
            status: 'upcoming',
            tagType: 'ticket',
            tagText: 'ใช้ตั๋วเครื่องบินแลกหน้างาน',
            order: 1
          },
          {
            id: 'd3-3',
            time: '09:00 - 09:30',
            title: 'นั่งกระเช้าข้ามทะเลไปเกาะฮอนเทิม',
            desc: 'สถานี Hon Thom Cable Car',
            status: 'upcoming',
            order: 2
          },
          {
            id: 'd3-4',
            time: '09:30 - 10:00',
            title: 'เก็บวิว & ถ่ายรูปบนเกาะฮอนเทิม',
            desc: 'เดินเล่นถ่ายรูปชายหาดและมุมสวยๆ ในเกาะ',
            status: 'upcoming',
            order: 3
          },
          {
            id: 'd3-5',
            time: '10:00 - 10:30',
            title: 'ชมการแสดง KaLA Show',
            desc: 'โชว์บนเกาะฮอนเทิม',
            status: 'upcoming',
            order: 4
          },
          {
            id: 'd3-6',
            time: '10:30 - 11:30',
            title: 'เดินเที่ยวโซน Exotica & เล่นเครื่องเล่น',
            desc: 'รถไฟเหาะไม้, หอคอยชมวิว',
            status: 'upcoming',
            order: 5
          },
          {
            id: 'd3-7',
            time: '11:30 - 13:00',
            title: 'ทานมื้อเที่ยง & นั่งกระเช้ากลับฝั่ง',
            desc: 'กลับมายังฝั่ง Sunset Town',
            status: 'upcoming',
            order: 6
          },
          {
            id: 'd3-8',
            time: '15:00 - 17:30',
            title: 'ถ่ายรูปนอกเกาะ · Sunset Town & Kiss Bridge',
            desc: 'เดินถ่ายรูป 4–5 จุดเช็กอิน แสงเย็นและพระอาทิตย์ตกบนสะพานจูบ (งบกินทั้งวัน 3 มื้อ ~700 บ.)',
            status: 'upcoming',
            order: 7
          },
          {
            id: 'd3-9',
            time: '17:45 - 18:00',
            title: 'ชมสตรีทโชว์ & เช็กอินเข้าห้องพัก',
            desc: 'พักผ่อน ถ่ายรูปในที่พัก',
            status: 'upcoming',
            order: 8
          },
          {
            id: 'd3-10',
            time: '19:00 - 20:45',
            title: 'เดินตลาด Vui-Fest Bazaar & ทานมื้อค่ำ',
            desc: 'ตลาดกลางคืนริมทะเลโซนใต้',
            status: 'upcoming',
            order: 9
          },
          {
            id: 'd3-11',
            time: '21:00 - 21:30',
            title: 'ชมโชว์ Kiss of the Sea (ฟรี)',
            desc: 'การแสดงมัลติมีเดียริมทะเล',
            status: 'upcoming',
            order: 10
          },
          {
            id: 'd3-12',
            time: '21:30',
            title: 'ชมการแสดงพลุ (Fireworks) & ถ่ายรูปกลับห้อง',
            desc: 'ดูพลุปิดท้ายค่ำคืนที่ Sunset Town ถ่ายรูปบรรยากาศ และเดินตลาดก่อนกลับห้องพัก',
            status: 'upcoming',
            order: 11
          }
        ]
      },
      4: {
        day: 4,
        dateLabel: '12 ธันวาคม 2569',
        shortDate: '12 ธ.ค.',
        zone: 'โซนใต้ → สนามบิน PQC',
        accommodation: 'เดินทางกลับกรุงเทพฯ',
        items: [
          {
            id: 'd4-1',
            time: '09:00 - 10:30',
            title: 'พักผ่อน & เช็กเอาต์',
            desc: 'ทานอาหารเช้าที่โรงแรม เก็บตกมุมถ่ายรูปช่วงเช้าใน Sunset Town',
            status: 'upcoming',
            order: 0
          },
          {
            id: 'd4-2',
            time: '10:30 - 13:45',
            title: 'แวะของฝาก & มื้อเที่ยง 1 มื้อ (หรือเตรียมกลับ)',
            desc: 'ถ้าไม่แวะซื้อของฝากก็เตรียมตัวกลับสนามบิน (งบข้าว 1 มื้อ ~350 บ. / ของฝาก ~1,500 บ.) · กด "แถวนี้มีอะไรห้ามพลาด" เพื่อเลือกจุดแวะ',
            status: 'upcoming',
            tagType: 'warn',
            tagText: 'เลือกแวะของฝาก หรือเตรียมกลับ',
            order: 1
          },
          {
            id: 'd4-3',
            time: '13:45 - 14:15',
            title: 'เดินทางสู่สนามบินฟู้โกว๊ก (PQC)',
            desc: 'เผื่อเวลาเช็กอิน โหลดกระเป๋า และผ่าน ตม. ขาออก (ควรถึง 14:15–14:30)',
            status: 'upcoming',
            tagType: 'ticket',
            tagText: 'ควรถึงสนามบิน 14:15 - 14:30',
            order: 2
          },
          {
            id: 'd4-4',
            time: '16:40',
            title: 'ออกเดินทางกลับกรุงเทพฯ (BKK)',
            desc: 'สิ้นสุดการเดินทาง',
            status: 'upcoming',
            order: 3
          }
        ]
      }
    },
    tickets: [
      {
        id: 'tk-1',
        title: 'ตั๋วเครื่องบินไป-กลับ (BKK - PQC)',
        dayLabel: 'Day 1 & Day 4',
        note: 'จองที่นั่งแล้ว · ใช้แลกกระเช้าเกาะฮอนเทิม + น้ำแตงโม + เบียร์ + เครื่องเล่นบางชนิด',
        checked: true
      },
      {
        id: 'tk-2',
        title: 'ที่พักคืนที่ 1–2 (Riverside Mini Hotel Grand World)',
        dayLabel: 'Day 1–2',
        note: '1,985.91 บ.',
        checked: true
      },
      {
        id: 'tk-3',
        title: 'ตั๋วเรือกอนโดลา 2 ใบ (Day 1 - 16:00)',
        dayLabel: 'Day 1',
        note: '476.80 บ.',
        checked: true
      },
      {
        id: 'tk-4',
        title: 'ตั๋ว VinWonders Phú Quốc + สิทธิ์ฟรี Teddy Bear Museum',
        dayLabel: 'Day 2',
        note: '2,420.84 บ. · มี QR สแกนเข้าชม',
        checked: true
      },
      {
        id: 'tk-5',
        title: 'ที่พักคืนที่ 3 (โซน Sunset Town)',
        dayLabel: 'Day 3',
        note: '1,894.80 บ.',
        checked: true
      },
      {
        id: 'tk-6',
        title: 'ตั๋วกระเช้า Hon Thom + เวาเชอร์เบียร์/แตงโม + สิทธิ์ชม Kiss of the Sea',
        dayLabel: 'Day 3',
        note: 'ใช้ตั๋วเครื่องบินแลกหน้างาน · เข้าเล่นเครื่องเล่นได้บางชนิด',
        checked: false
      }
    ],
    prepChecklist: [
      {
        id: 'prep-1',
        title: 'เตรียมเอกสารส่วนตัวติดไปทุกอย่าง + ปริ้นเอกสาร',
        note: 'มี QR แสกนที่จ่ายเงินแล้วเพื่อเข้าชม',
        checked: false
      },
      {
        id: 'prep-2',
        title: 'เตรียมเงินสด 5,000 บาท',
        note: 'อาหาร ซื้อของ ใช้จ่ายจิปาถะ',
        checked: false
      },
      {
        id: 'prep-3',
        title: 'แลกเงินที่เชียงใหม่',
        note: 'แลกเงินก่อนเดินทาง',
        checked: false
      },
      {
        id: 'prep-4',
        title: 'เตรียมลงทะเบียนเข้าเวียดนาม (วน.) ล่วงหน้า',
        note: 'ลงทะเบียนวันที่ 6 ธ.ค. (ล่วงหน้าได้ 3 วัน)',
        checked: false
      },
      {
        id: 'prep-5',
        title: 'จองที่นั่งเครื่องบินแล้ว',
        note: 'ตรวจสอบที่นั่งขาไป-ขากลับเรียบร้อย',
        checked: true
      },
      {
        id: 'prep-6',
        title: 'ตั๋วเครื่องบิน: แลกสิทธิ์กระเช้าเกาะฮอนเทิม',
        note: 'เข้านั่งกระเช้าเกาะฮอนเทิม + น้ำแตงโม + เบียร์ + เข้าเล่นเครื่องเล่นได้บางชนิด',
        checked: false
      }
    ],
    budgetItems: [
      {
        id: 'bg-1',
        category: 'ค่ารถ (3 ขา)',
        amount: 1000,
        note: 'นั่งรถมาแกรนด์เวิลด์ 1 ขา, ไปซันเซ็ท 1 ขา, กลับสนามบิน 1 ขา',
        paid: false
      },
      {
        id: 'bg-2',
        category: 'ค่ากิน & ของฝาก (ตัดงบรวม)',
        amount: 3000,
        note: 'ค่าข้าว 4 วัน 2,250 (9/12: 300+200, 10/12: 500+200, 11/12: 700, 12/12: 350) + ของฝาก 1,500 · ตัดงบรวมเดินทาง+กินเหลือ 4,000 (เตรียมเงินสด 5,000)',
        paid: false
      },
      {
        id: 'bg-3',
        category: 'ที่พัก (3 คืน)',
        amount: 3880.71,
        note: '1) 1,985.91 + 2) 1,894.80 บาท',
        paid: true
      },
      {
        id: 'bg-4',
        category: 'ค่าตั๋วบิน',
        amount: 9420.85,
        note: '4,643.51 + 4,777.34 บาท',
        paid: true
      },
      {
        id: 'bg-5',
        category: 'ค่าสวนสนุก',
        amount: 2420.84,
        note: 'VinWonders Phú Quốc',
        paid: true
      },
      {
        id: 'bg-6',
        category: 'ค่าเรือ',
        amount: 476.8,
        note: 'เรือกอนโดลา 2 ใบ',
        paid: true
      },
      {
        id: 'bg-7',
        category: 'ค่า eSIM',
        amount: 244.79,
        note: 'อินเทอร์เน็ตสำหรับใช้ที่เวียดนาม',
        paid: true
      }
    ]
  };
}
