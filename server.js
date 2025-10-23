require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
let OpenAIClient = null;
try { OpenAIClient = require('openai').OpenAI; } catch(e){ OpenAIClient = null; }

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const OPENAI_KEY = process.env.OPENAI_API_KEY || 'sk-REPLACE_ME_PASTE_YOUR_KEY_HERE';
let openai = null;
if (OpenAIClient) {
  openai = new OpenAIClient({ apiKey: OPENAI_KEY });
} else {
  console.warn('OpenAI package not installed; install or set OPENAI_API_KEY');
}

const BASE_PROMPT = `You are LearnBot, a friendly AI tutor for children. Explain clearly, step-by-step, with short summaries, mnemonics, mini activities and exam tips.`;

app.post('/api/ask', async (req,res)=>{
  try{
    const { question, grade } = req.body || {};
    if(!question) return res.status(400).json({ error: 'Missing question' });
    if(!openai) return res.status(500).json({ error: 'OpenAI client not available. Ensure openai package is installed and OPENAI_API_KEY set.' });
    const messages = [{ role: 'system', content: BASE_PROMPT + ` Target grade: ${grade||'General'}` }, { role: 'user', content: question }];
    const completion = await openai.chat.completions.create({ model:'gpt-4o-mini', messages, temperature:0.25, max_tokens:800 });
    const answer = completion.choices && completion.choices[0] && completion.choices[0].message ? completion.choices[0].message.content : 'No answer';
    res.json({ answer });
  }catch(e){ console.error(e); res.status(500).json({ error: String(e) }); }
});

app.get('/api/syllabus/:class', (req,res)=>{
  const cls = req.params.class;
  const file = path.join(__dirname,'public','syllabus', `${cls}.json`);
  if(!fs.existsSync(file)) return res.status(404).json({ error: 'Syllabus not found' });
  res.json({ syllabus: JSON.parse(fs.readFileSync(file,'utf8')) });
});

app.post('/api/worksheet', (req,res)=>{
  const { topics, grade } = req.body;
  if(!topics || !Array.isArray(topics) || topics.length===0) return res.status(400).json({ error:'Provide topics' });
  const doc = new PDFDocument();
  const fname = `worksheet_${Date.now()}.pdf`;
  res.setHeader('Content-Disposition', `attachment; filename=${fname}`);
  res.setHeader('Content-Type', 'application/pdf');
  doc.fontSize(18).text(`Worksheet - ${grade||'Grade'}`, { align: 'center' });
  doc.moveDown();
  topics.forEach((t,i)=>{ doc.fontSize(14).text(`${i+1}. ${t}`); doc.moveDown(0.5); doc.text('Answer: ___________________'); doc.moveDown(); });
  doc.pipe(res); doc.end();
});

let PROGRESS = {};
app.post('/api/progress', (req,res)=>{
  const { student, xp } = req.body || {};
  if(!student) return res.status(400).json({ error:'Missing student' });
  PROGRESS[student] = PROGRESS[student] || { xp:0, badges:[] };
  PROGRESS[student].xp += Number(xp||0);
  res.json({ student, progress: PROGRESS[student] });
});

app.get('*',(req,res)=>{
  const idx = path.join(__dirname,'public','index.html');
  if(fs.existsSync(idx)) res.sendFile(idx);
  else res.status(404).send('index not found');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('LearnBot ready on port', PORT));
