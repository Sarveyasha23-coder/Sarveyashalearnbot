const askBtn = document.getElementById('askBtn');
const questionEl = document.getElementById('question');
const answerEl = document.getElementById('answer');
const gradeEl = document.getElementById('grade');
const speakBtn = document.getElementById('speakBtn');
let xp = 0;

askBtn.addEventListener('click', async ()=>{
  const q = questionEl.value.trim();
  const grade = gradeEl.value;
  if(!q) return alert('Type a question');
  answerEl.innerText = '🤖 Thinking...';
  try{
    const res = await fetch('/api/ask', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ question: q, grade }) });
    const j = await res.json();
    if(j.answer){ answerEl.innerText = j.answer; xp += 5; document.getElementById('xp').innerText = xp; } else answerEl.innerText = j.error || 'No answer';
  }catch(e){ answerEl.innerText = 'Backend error: '+e.message; }
});

speakBtn.addEventListener('click', ()=>{
  const text = questionEl.value.trim() || answerEl.innerText;
  if(!text) return alert('Nothing to speak');
  const u = new SpeechSynthesisUtterance(text); u.lang='en-US'; speechSynthesis.cancel(); speechSynthesis.speak(u);
});

document.getElementById('downloadWs').addEventListener('click', async ()=>{
  const topics = ['Plants', 'Photosynthesis', 'Parts of a Plant'];
  try{
    const res = await fetch('/api/worksheet', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ topics, grade: 'Class 6' }) });
    const blob = await res.blob(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'worksheet.pdf'; a.click(); URL.revokeObjectURL(url);
  }catch(e){ alert('Could not generate worksheet'); }
});

document.getElementById('startQuiz').addEventListener('click', ()=>{
  const area = document.getElementById('quizArea'); area.innerHTML = '';
  const qlist = [{q:'Gas released by plants?', opts:['CO2','Oxygen','Nitrogen'], a:1},{q:'2+5*3=?', opts:['21','17','11'], a:1}];
  qlist.forEach((q,i)=>{
    const d = document.createElement('div'); d.innerHTML = `<strong>${i+1}. ${q.q}</strong><div>${q.opts.map((o,idx)=>`<label style="display:block"><input type="radio" name="q${i}" value="${idx}"> ${o}</label>`).join('')}</div>`;
    area.appendChild(d);
  });
  const btn = document.createElement('button'); btn.innerText='Submit'; btn.style.marginTop='8px'; btn.onclick=()=>{
    let score=0; qlist.forEach((q,i)=>{ const sel = document.querySelector(`input[name="q${i}"]:checked`); if(sel && Number(sel.value)===q.a) score+=50; }); alert('Score: '+score); xp += score/10; document.getElementById('xp').innerText = xp;
  }; area.appendChild(btn);
});
