const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 3000;

// 1. ตั้งค่า CORS และ JSON Parser
app.use(cors());
app.use(express.json());

// 2. เชื่อมต่อฐานข้อมูล data_system
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', 
    password: '', // ใส่รหัสผ่าน SQL ของคุณ (XAMPP ปกติเป็นค่าว่าง)
    database: 'data_system'
});

db.connect((err) => {
    if (err) {
        console.error('❌ SQL Connection Error:', err.sqlMessage);
        return;
    }
    console.log('✅ Connected to database: data_system');
});

// ---------------------------------------------------------
// 3. API สำหรับหน้า Dashboard หลัก (เรียงวันที่ เก่า -> ใหม่)
// ---------------------------------------------------------
app.get('/api/summary', (req, res) => {
    // ใช้ ORDER BY work_date ASC เพื่อให้วันที่ 1 ขึ้นก่อน
    const sql = "SELECT * FROM work_logs ORDER BY work_date ASC";
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ---------------------------------------------------------
// 4. API สำหรับหน้าสรุปงานซ่อม (ดึงเฉพาะที่มีรอบซ่อม และเรียง เก่า -> ใหม่)
// ---------------------------------------------------------
app.get('/api/repairs-only', (req, res) => {
    const sql = `SELECT id, work_date, repair_count 
                 FROM work_logs 
                 WHERE repair_count > 0 
                 ORDER BY work_date ASC`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ---------------------------------------------------------
// 5. API สำหรับบันทึกข้อมูลใหม่
// ---------------------------------------------------------
app.post('/api/save-work', (req, res) => {
    const { work_date, work_status, repair_count, ot_hours } = req.body;
    const sql = `INSERT INTO work_logs 
                (work_date, work_status, repair_count, ot_hours) 
                VALUES (?, ?, ?, ?)`;
    
    db.query(sql, [work_date, work_status, repair_count || 0, ot_hours || 0], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Saved successfully', id: result.insertId });
    });
});

// ---------------------------------------------------------
// 6. API สำหรับลบข้อมูล
// ---------------------------------------------------------
app.delete('/api/delete-work/:id', (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM work_logs WHERE id = ?";
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted successfully' });
    });
});

// 7. รัน Server
app.listen(port, () => {
    console.log(`🚀 Server running at http://localhost:${port}`);
    console.log(`📅 Sorting mode: Oldest to Newest (ASC)`);
});