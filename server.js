const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// לאחסן את הקבצים שהמשתמש מעלה
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, __dirname),
    filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

// לאפשר קריאות CORS
app.use(cors());

// נתיב סטטי ל־HTML כשהקובץ עומד באותה תיקייה
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// אחסון המשימות
let jobs = [];
let jobId = 1;

// נקודת קצה לקבלת משימות מה-Web-App
app.post('/submit', upload.single('file'), (req, res) => {
    const { to, subject, body } = req.body;
    const filePath = req.file ? req.file.path : null;

    const recipients = to.split(',').map(r => r.trim());

    jobs.push({
        id: jobId++,
        recipients,
        subject,
        body,
        filePath,
        status: 'pending'
    });

    res.json({ ok: true });
});

// נקודת קצה שה-Agent ימשוך
app.get('/jobs/pending', (req, res) => {
    const pendingJobs = jobs.filter(j => j.status === 'pending');
    res.json(pendingJobs);
});

// סמן משימה כבוצעה
app.post('/jobs/:id/complete', express.json(), (req, res) => {
    const id = parseInt(req.params.id);
    const job = jobs.find(j => j.id === id);
    if (job) job.status = 'done';
    res.json({ ok: true });
});

// הפעלת השרת
app.listen(PORT, () => {
    console.log(`Server listening on :${PORT}`);
});
