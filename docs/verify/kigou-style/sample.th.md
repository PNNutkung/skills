# จัดหน้า ticket, สรุป และรายงานแบบ Kigou

**Branch**: `nut/project-thread-9jnj6u` | **Base**: `origin/main` | **PR**: #129 (draft)

## ทำไม (Why)

◆ ข้อความที่ skill เขียนให้คนอ่านนั้น **แน่นเกินไป**
　→ Issue ที่เปิดอยู่ **22 จาก 43** ใบมีก้อนข้อความเกิน 60 คำ
　→ PR ที่ปิดล่าสุด **10 จาก 20** ใบก็มีเช่นกัน

_(source: PR #129 body)_

## ผลที่คาดหวัง (Expected outcome)

| ตัววัด | วันนี้ | เป้าหมาย | พิสูจน์ด้วย |
|---|---|---|---|
| issue และ PR ใหม่ที่มีก้อนข้อความเกิน 60 คำ | issue 22 จาก 43, PR 10 จาก 20 | 0 จาก 10 ใบถัดไป | Rule, WarnTicket, WarnReport |
| ตัวอย่างจริงที่ Nut บอกว่าอ่านง่ายขึ้น | 0 จาก 3 | 3 จาก 3 | Samples |

_(source: PR #129 body)_

## ถ้าไม่ทำจะเสียอะไร (If we do nothing)

→ Nut ต้องอ่านข้อความแน่น ๆ ก่อนตัดสินใจทุกครั้ง _(source: PR #129 body)_

## รู้ได้อย่างไรว่าสำเร็จ (How we know)

◆ **เทสต์:** เพิ่ม 115 ข้อ ใน 5 ไฟล์
◆ **รันจริง:** `docs/verify/kigou-style.md` จะเก็บผลของ DoD (นิยามว่างานเสร็จ) 17 ข้อ

_(source: ADR 0037)_

## Feature flag (สวิตช์เปิดปิด)

◆ `REPLY_STYLE_KIGOU_ENABLED`: ค่าเริ่มต้นคือ `true`
　→ `false` ตัดกฎการจัดหน้าและคำเตือนออก _(source: ADR 0037)_

## นอกขอบเขต (Out of scope)

◆ Issue เก่าที่เปิดอยู่ไม่ถูกแก้
◆ ตาราง, checklist และหัวข้อไม่ใส่สัญลักษณ์ _(source: ADR 0037)_

## สรุป (Summary)

■ **กฎ**
　◆ `rules/reply-style.md` มีหัวข้อใหม่ชื่อ **Layout (Kigou)**
　　→ ทุก session (รอบทำงาน) ได้กฎนี้ตั้งแต่เริ่ม และ `SKILL.md` ทุกไฟล์พูดถึงกฎนี้

■ **หน้า HTML**
　◆ ตัวสร้างหน้าทั้งสองตัวเก็บ **หนึ่งบรรทัดเป็นหนึ่งแถว**
　　→ บรรทัดยาวตัดลงมาใต้ข้อความ ไม่ใช่ใต้สัญลักษณ์
　　※ ก่อนหน้านี้ หน้าเว็บรวมทุกบรรทัดเป็นย่อหน้าเดียว

■ **คำเตือนเมื่อข้อความแน่น**
　◆ `ticket.mjs issue-check` และ `build-report.mjs` นับคำของแต่ละก้อนข้อความ
　　→ ถ้าเกิน **60 คำ** จะบอกเลขบรรทัด แต่ไม่ห้ามส่ง

## แผนภาพ (Diagrams)

### เส้นทางตัดสินใจ (Decision paths)

```mermaid
flowchart TD
  A[ข้อความของ ticket หรือรายงาน] --> B{REPLY_STYLE_KIGOU_ENABLED}
  B -->|false| C[ไม่เตือน]
  B -->|true| D{มีก้อนเกิน 60 คำไหม}
  D -->|ไม่มี| C
  D -->|มี| E[เตือนพร้อมเลขบรรทัด]
```

## Test coverage (เทสต์ครอบคลุมอะไร)

### เทสต์ที่เพิ่ม

| ไฟล์ | ตรวจอะไร |
|---|---|
| `skills/ticket-writer/layout.test.mjs` | นับคำไทยและอังกฤษ, การแบ่งก้อน, ข้อความสุ่ม |
| `skills/ticket-writer/layout.cli.test.mjs` | คำเตือนของ `issue-check` และ guard ของ ticket |
| `hooks/reply-style.kigou.test.mjs` | ข้อความของกฎ และ flag |
| `skills/review-page/kigou.test.mjs` | แถวบนหน้า review และการกัน HTML แปลกปลอม |
| `skills/branch-summary/kigou.test.mjs` | แถวและคำเตือนของรายงานนี้ |

### ส่วนที่ยังไม่มีเทสต์

◆ ไม่มีเทสต์ที่เปิดหน้าใน browser จริง
　→ ฉันตรวจหน้าตาด้วยภาพ screenshot แทน
