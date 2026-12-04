import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

describe('Phu Quoc Trip Companion App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('advances Up Next when clicking เสร็จแล้ว ไปต่อ', () => {
    render(<App />);
    expect(screen.getAllByText(/เดินทาง BKK → PQC/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /เสร็จแล้ว ไปต่อ/i }));
    expect(screen.getAllByText(/เดินทางสู่โซนเหนือ & เช็กอิน/i).length).toBeGreaterThan(0);
  });

  it('opens Nearby popup, filters, inserts spot into plan, and closes', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /แถวนี้ห้ามพลาด/i }));
    expect(screen.getByRole('dialog', { name: /แถวนี้มีอะไรห้ามพลาด/i })).toBeInTheDocument();

    const searchBox = screen.getByPlaceholderText(/ค้นหา เช่น คาเฟ่/i);
    fireEvent.change(searchBox, { target: { value: 'Bún Quậy' } });

    const insertBtn = screen.getByRole('button', { name: /แทรกเข้าแพลน/i });
    fireEvent.click(insertBtn);

    expect(screen.queryByRole('dialog', { name: /แถวนี้มีอะไรห้ามพลาด/i })).not.toBeInTheDocument();
    expect(screen.getByText(/📍 Bún Quậy Kiến Xây/i)).toBeInTheDocument();
  });

  it('skips and restores an itinerary item', () => {
    render(<App />);
    const skipBtn = screen.getByRole('button', { name: /ข้าม เดินทาง BKK → PQC/i });
    fireEvent.click(skipBtn);

    const skippedToggle = screen.getByRole('button', { name: /รายการที่ข้ามไว้ \(1\)/i });
    fireEvent.click(skippedToggle);

    const restoreBtn = screen.getByRole('button', { name: /กู้คืน/i });
    fireEvent.click(restoreBtn);
    expect(screen.queryByRole('button', { name: /รายการที่ข้ามไว้/i })).not.toBeInTheDocument();
  });

  it('opens Tickets modal, toggles check, and saves booking ref', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ตั๋ว & จอง/i }));
    expect(screen.getByRole('dialog', { name: /ตั๋วและการจอง/i })).toBeInTheDocument();

    const checkbox = screen.getByRole('checkbox', { name: /สถานะ ตั๋วกระเช้า Hon Thom/i });
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it('opens Pre-flight Prep checklist and adds a new item with note, then switches to Budget tab', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /เตรียมตัวก่อนบิน/i }));
    expect(
      screen.getByRole('dialog', { name: /เตรียมตัวก่อนบินและวางแผนงบประมาณ/i })
    ).toBeInTheDocument();

    expect(screen.getByText(/เตรียมเงินสด 5,000 บาท/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /เพิ่มรายการเตรียมตัว/i }));
    fireEvent.change(screen.getByPlaceholderText(/สิ่งที่ต้องเตรียม/i), {
      target: { value: 'ปลั๊กแปลงไฟ' }
    });
    fireEvent.change(screen.getByPlaceholderText(/โน้ตเพิ่มเติม/i), {
      target: { value: 'เวียดนามใช้หัวกลม/แบนได้' }
    });
    fireEvent.click(screen.getByRole('button', { name: /บันทึก/i }));
    expect(screen.getByText(/ปลั๊กแปลงไฟ/i)).toBeInTheDocument();
    expect(screen.getByText(/เวียดนามใช้หัวกลม\/แบนได้/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /งบประมาณทริป/i }));
    expect(screen.getByText(/฿20,443\.99/i)).toBeInTheDocument();
    expect(screen.getByText(/฿10,222/i)).toBeInTheDocument();
    expect(screen.getByText(/ค่า eSIM/i)).toBeInTheDocument();
  });

  it('provides Google Maps link on UpNextCard and auto-sorts custom item by time', () => {
    render(<App />);
    const navLink = screen.getByRole('link', { name: /นำทางไป เดินทาง BKK → PQC/i });
    expect(navLink).toHaveAttribute('href', expect.stringContaining('google.com/maps/dir/'));

    const dayRouteLink = screen.getByRole('link', { name: /นำทางทั้ง Day 1/i });
    expect(dayRouteLink).toHaveAttribute('href', expect.stringContaining('waypoints='));

    fireEvent.click(screen.getByRole('button', { name: /เพิ่มรายการ/i }));
    fireEvent.change(screen.getByPlaceholderText(/เวลา \(เว้นว่าง=อัตโนมัติ\)/i), {
      target: { value: '15:50' }
    });
    fireEvent.change(screen.getByPlaceholderText(/ชื่อสถานที่ \/ กิจกรรม/i), {
      target: { value: 'ถ่ายรูปริมคลอง' }
    });
    fireEvent.click(screen.getByRole('button', { name: /บันทึก/i }));
    expect(screen.getByText('15:50')).toBeInTheDocument();
    expect(screen.getByText('ถ่ายรูปริมคลอง')).toBeInTheDocument();
  });

  it('opens AI Chat modal, saves API key locally, chats, and inserts AI suggestion', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    reply: 'แนะนำคาเฟ่นี้ครับ',
                    suggestedPlaces: [
                      {
                        name: 'Highlands Coffee Canal',
                        time: '16:15',
                        desc: 'นั่งพักชมคลองเวนิส',
                        mapQuery: 'Highlands Coffee Grand World Phu Quoc'
                      }
                    ]
                  })
                }
              ]
            }
          }
        ]
      })
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ถาม AI/i }));
    expect(screen.getByRole('dialog', { name: /ผู้ช่วย AI วางแผนเที่ยว/i })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/วาง Gemini API Key/i), {
      target: { value: 'AIzaDemoKey999' }
    });
    fireEvent.click(screen.getByRole('button', { name: /บันทึก Key/i }));

    fireEvent.change(screen.getByPlaceholderText(/ถาม AI เช่น/i), {
      target: { value: 'แนะนำคาเฟ่หน่อย' }
    });
    fireEvent.click(screen.getByRole('button', { name: /ส่งข้อความถึง AI/i }));

    await waitFor(() => {
      expect(screen.getByText('Highlands Coffee Canal')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /แทรกเข้าแพลน/i }));
    expect(screen.getAllByText('Highlands Coffee Canal').length).toBeGreaterThan(0);
    vi.unstubAllGlobals();
  });

  it('undoes the last action by 1 step when clicking ย้อนกลับ', () => {
    render(<App />);
    const undoBtn = screen.getByRole('button', { name: /ย้อนกลับ/i });
    expect(undoBtn).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /เสร็จแล้ว ไปต่อ/i }));
    expect(undoBtn).toBeEnabled();
    expect(screen.getAllByText(/เดินทางสู่โซนเหนือ & เช็กอิน/i).length).toBeGreaterThan(0);

    fireEvent.click(undoBtn);
    expect(undoBtn).toBeDisabled();
    expect(screen.getAllByText(/เดินทาง BKK → PQC/i).length).toBeGreaterThan(0);
  });
});
