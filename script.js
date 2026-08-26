/* ===================================================================
   WorkFlow — app logic
   Handles: tab navigation, settings modal, prompt construction,
   API calls (OpenAI or Gemini), and rendering results.
   =================================================================== */

// ---------- Settings (provider + API key), stored locally only ----------

const settings = {
  provider: localStorage.getItem('workflow_provider') || 'openai',
  apiKey: localStorage.getItem('workflow_apiKey') || ''
};

const settingsModal = document.getElementById('settingsModal');
const providerSelect = document.getElementById('provider');
const apiKeyInput = document.getElementById('apiKey');

providerSelect.value = settings.provider;
apiKeyInput.value = settings.apiKey;

document.getElementById('openSettings').addEventListener('click', () => {
  settingsModal.hidden = false;
});
document.getElementById('closeSettings').addEventListener('click', () => {
  settingsModal.hidden = true;
});
document.getElementById('saveSettings').addEventListener('click', () => {
  settings.provider = providerSelect.value;
  settings.apiKey = apiKeyInput.value.trim();
  localStorage.setItem('workflow_provider', settings.provider);
  localStorage.setItem('workflow_apiKey', settings.apiKey);
  settingsModal.hidden = true;
});

// ---------- Tab navigation ----------

const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('is-active'));
    panels.forEach(p => p.classList.remove('is-active'));
    tab.classList.add('is-active');
    document.getElementById(`panel-${tab.dataset.panel}`).classList.add('is-active');
  });
});

// ---------- Time-saved counter (rough, illustrative estimate) ----------
// Each feature is assigned an estimated number of minutes it typically
// saves versus doing the task manually. This is a simple, transparent
// estimate for demo purposes, not a measured metric.

const TIME_SAVED_MINUTES = { email: 8, meeting: 12, planner: 6 };
let secondsSaved = 0;
const timeSavedEl = document.getElementById('timeSaved');

function addTimeSaved(feature) {
  secondsSaved += TIME_SAVED_MINUTES[feature] * 60;
  const m = Math.floor(secondsSaved / 60).toString().padStart(2, '0');
  const s = (secondsSaved % 60).toString().padStart(2, '0');
  timeSavedEl.textContent = `${m}:${s}`;
}

// ---------- Copy-to-clipboard ----------

document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = document.querySelector(`#${btn.dataset.copy} .output__body`).textContent;
    navigator.clipboard.writeText(text);
    const original = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => (btn.textContent = original), 1200);
  });
});

// ---------- Core: call the chosen AI provider ----------

async function callAI(systemPrompt, userPrompt) {
  if (!settings.apiKey) {
    throw new Error('No API key set. Click "⚙ API Settings" and add your OpenAI or Gemini key.');
  }

  if (settings.provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.5
      })
    });
    if (!res.ok) throw new Error(`OpenAI API error (${res.status}): ${await res.text()}`);
    const data = await res.json();
    return data.choices[0].message.content.trim();
  }

  if (settings.provider === 'gemini') {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${settings.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }
          ]
        })
      }
    );
    if (!res.ok) throw new Error(`Gemini API error (${res.status}): ${await res.text()}`);
    const data = await res.json();
    return data.candidates[0].content.parts[0].text.trim();
  }

  throw new Error('Unknown provider.');
}

// ---------- Shared UI helper: run a form + render output ----------

async function runFeature({ feature, systemPrompt, userPrompt }) {
  const outputEl = document.getElementById(`output-${feature}`);
  const bodyEl = outputEl.querySelector('.output__body');

  outputEl.hidden = false;
  outputEl.classList.add('loading');
  bodyEl.textContent = 'Thinking…';

  try {
    const result = await callAI(systemPrompt, userPrompt);
    bodyEl.textContent = result;
    addTimeSaved(feature);
  } catch (err) {
    bodyEl.textContent = `⚠ ${err.message}`;
  } finally {
    outputEl.classList.remove('loading');
  }
}

// ===================================================================
// FEATURE 1 — Smart Email Generator
// ===================================================================

document.getElementById('form-email').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const audience = fd.get('audience');
  const tone = fd.get('tone');
  const purpose = fd.get('purpose');
  const points = fd.get('points');

  const systemPrompt =
    'You are a professional workplace writing assistant. You write clear, ' +
    'well-structured emails that sound like a competent human colleague wrote ' +
    'them, not an AI. Never invent facts, names, or figures that were not given ' +
    'to you — leave a clearly marked placeholder like [insert date] instead.';

  const userPrompt =
    `Write an email to a ${audience}.\n` +
    `Tone: ${tone}.\n` +
    `Purpose: ${purpose}\n\n` +
    `Key points to include (do not add unlisted facts):\n${points}\n\n` +
    `Format: a subject line, then the email body. Keep it concise and ` +
    `appropriate for the ${tone} tone and ${audience} audience.`;

  runFeature({ feature: 'email', systemPrompt, userPrompt });
});

// ===================================================================
// FEATURE 2 — Meeting Notes Summarizer
// ===================================================================

document.getElementById('form-meeting').addEventListener('submit', (e) => {
  e.preventDefault();
  const notes = new FormData(e.target).get('notes');

  const systemPrompt =
    'You are a meticulous meeting-notes analyst. You extract structure from ' +
    'messy notes without inventing information that is not present. If a ' +
    'section has nothing to report, write "None noted" rather than guessing.';

  const userPrompt =
    `Read these raw meeting notes and produce a structured summary with ` +
    `exactly these four sections, in this order:\n` +
    `1. Summary (2-4 sentences)\n` +
    `2. Key Decisions (bullet list)\n` +
    `3. Action Items (bullet list, include the owner's name if mentioned)\n` +
    `4. Deadlines (bullet list, "None noted" if none appear)\n\n` +
    `Notes:\n"""\n${notes}\n"""`;

  runFeature({ feature: 'meeting', systemPrompt, userPrompt });
});

// ===================================================================
// FEATURE 3 — AI Task Planner
// ===================================================================

document.getElementById('form-planner').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const tasks = fd.get('tasks');
  const horizon = fd.get('horizon');

  const systemPrompt =
    'You are a pragmatic productivity coach. You prioritize tasks using ' +
    'urgency and importance (similar to an Eisenhower matrix) and produce ' +
    'realistic, structured plans. You do not invent deadlines that were not given.';

  const userPrompt =
    `Here is a raw task list for ${horizon}:\n"""\n${tasks}\n"""\n\n` +
    `Produce:\n` +
    `1. A prioritized order (highest priority first) with a one-line reason for each\n` +
    `2. A suggested ${horizon === 'today' ? 'hour-by-hour' : 'day-by-day'} schedule\n` +
    `3. One time-optimization tip based on the specific tasks listed\n\n` +
    `Be concise and use clear headings/bullets.`;

  runFeature({ feature: 'planner', systemPrompt, userPrompt });
});
