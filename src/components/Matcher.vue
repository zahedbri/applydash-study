<template>
  <div class="matcher">
    <div v-if="!results">
      <div class="match-q" v-for="q in questions" :key="q.key">
        <label>{{ q.label }}</label>
        <div class="quick">
          <button v-for="o in q.options" :key="o" class="chip" :class="{on: answers[q.key]===o}" @click="answers[q.key]=o">{{ o }}</button>
        </div>
      </div>
      <button class="btn" @click="runMatch" style="margin-top:12px">Find my matches ✨</button>
      <p class="fine" style="margin-top:8px">Matches come only from the programmes in our sheet — grouped by region, no university names. Tuition is as listed; exact offers are confirmed on application.</p>
    </div>

    <div v-else>
      <h3 style="margin:0 0 4px">Your top matches</h3>
      <p class="sub">Based on {{ answers.level }} · {{ answers.stream }} · {{ answers.intake }} intake · {{ answers.language }}-taught</p>
      <div v-if="results.length===0" class="empty">
        <b>No programme in the sheet fits all of those choices yet.</b>
        <p>Try a different intake, language or budget — or ask us, and we’ll check the latest offers for you.</p>
      </div>
      <div class="grid">
        <article class="card" v-for="r in results" :key="r.region + r.degree">
          <div class="card-top">
            <div>
              <span class="badge" v-if="r.fullyFunded">FULLY FUNDED OPTION</span>
              <span class="badge soft" v-else-if="r.scholarship.length">SCHOLARSHIP AVAILABLE</span>
              <h3 style="margin-top:8px">📍 {{ r.region }}, China</h3>
              <div class="meta">{{ r.degree }} · {{ r.intake.join(' & ') || 'September' }} intake · {{ r.language.join(' / ') }}</div>
            </div>
            <span class="badge sun">{{ r.score }} pts</span>
          </div>
          <div class="majors">
            <span v-for="m in r.majors.slice(0,6)" :key="m" class="major">{{ m }}</span>
          </div>
          <div class="meta">
            <div v-if="r.tuition.length">💴 Tuition: {{ r.tuition[0] }}</div>
            <div>✓ {{ r.reasons.join(' · ') }}</div>
          </div>
          <div class="card-foot">
            <button class="btn small" @click="$emit('save', r)">♥ Save</button>
            <button class="btn ghost small" @click="$emit('enquire', r)">Enquire</button>
          </div>
        </article>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
        <a class="btn small" :href="matchesMailto" style="text-decoration:none;display:inline-block">Send my matches to applydash@gmail.com ✉️</a>
        <button class="btn ghost small" @click="results=null">Start again</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import programs from '../data/programs.json'
import { structuredBody, mailtoLink, loadVisitor } from '../utils/enquiry.js'

const emit = defineEmits(['save', 'enquire'])
const answers = ref({ level: '', stream: '', intake: 'Either', budget: '', language: 'Either' })
const results = ref(null)

const questions = [
  { key: 'level', label: '1. What level do you want to study?', options: ['Bachelor', 'Master', 'PhD', 'Chinese Language'] },
  { key: 'stream', label: '2. Which stream?', options: ['Medical', 'Engineering', 'Business', 'Science', 'Arts & Media'] },
  { key: 'intake', label: '3. Which intake?', options: ['March', 'September', 'Either'] },
  { key: 'budget', label: '4. Your budget per year (tuition, CNY)?', options: ['Under 15,000', '15,000–25,000', 'Over 25,000', 'Fully funded only'] },
  { key: 'language', label: '5. Taught in?', options: ['English', 'Chinese', 'Either'] },
]

function firstNumber(text) {
  if (!text) return null
  const m = String(text).replace(/,/g, '').match(/(\d{3,6})/)
  return m ? parseInt(m[1], 10) : null
}
function tuitionNumber(p) {
  for (const t of p.tuition || []) {
    const n = firstNumber(t)
    if (n) return n
  }
  return null
}
function isFreeTuition(p) {
  return /free tuition|tuition waiver|free of tuition|full scholarship|fully funded/i.test((p.scholarship || []).join(' '))
}

function runMatch() {
  const a = answers.value
  const flat = programs.flatMap(r => r.programs.map(p => ({ ...p, region: r.region })))
  const scored = []
  for (const p of flat) {
    if (a.level && p.degree !== a.level) continue
    if (a.stream && !p.streams.includes(a.stream)) continue
    if (a.intake && a.intake !== 'Either' && !p.intake.some(i => i.toLowerCase().includes(a.intake.toLowerCase()))) continue
    if (a.language && a.language !== 'Either') {
      const langs = (p.language || []).join(' ').toLowerCase()
      if (!langs.includes(a.language.toLowerCase())) continue
    }
    if (a.budget === 'Fully funded only' && !isFreeTuition(p) && !(p.degree === 'Master' || p.degree === 'PhD')) continue
    let score = 0
    const reasons = []
    if (a.level && p.degree === a.level) { score += 30; reasons.push(p.degree + ' level') }
    if (a.stream && p.streams.includes(a.stream)) { score += 25; reasons.push(a.stream + ' stream') }
    if (a.intake && a.intake !== 'Either') { score += 10; reasons.push(a.intake + ' intake') }
    const n = tuitionNumber(p)
    if (a.budget === 'Under 15,000' && n !== null && n <= 15000) { score += 25; reasons.push('Within your budget') }
    else if (a.budget === '15,000–25,000' && n !== null && n <= 25000) { score += 25; reasons.push('Within your budget') }
    else if (a.budget === 'Over 25,000') { score += 10; reasons.push('Tuition as listed') }
    else if (a.budget && n === null) { reasons.push('Tuition not listed — ask for the exact offer') }
    if (p.scholarship.length) { score += 20; reasons.push('Scholarship available') }
    if ((p.degree === 'Master' || p.degree === 'PhD') && isFreeTuition(p)) { score += 15; reasons.push('CSC fully funded option') }
    scored.push({ ...p, score, reasons, fullyFunded: isFreeTuition(p) })
  }
  scored.sort((x, y) => y.score - x.score)
  results.value = scored.slice(0, 5)
  // Remember the result on the visitor's device so the chatbot can pick it
  // up later instead of asking the same questions again.
  try {
    localStorage.setItem('matcher-result', JSON.stringify({
      answers: { ...answers.value },
      results: results.value.map(r => ({ region: r.region, degree: r.degree, intake: r.intake, tuition: r.tuition, score: r.score })),
    }))
  } catch { /* storage unavailable */ }
}

const matchesMailto = computed(() => {
  const v = loadVisitor()
  const body = structuredBody({
    name: v.name || '',
    whatsapp: v.whatsapp || '',
    email: v.email || '',
    country: 'China',
    degree: answers.value.level || '',
    subject: answers.value.stream || '',
    intake: answers.value.intake || '',
    matched: (results.value || []).map(r => ({ region: r.region, degree: r.degree, intake: r.intake })),
  })
  const intro = `Hello, I used the Scholarship & Eligibility Matcher.\nMy answers: Level ${answers.value.level || '—'}, Stream ${answers.value.stream || '—'}, Intake ${answers.value.intake}, Budget ${answers.value.budget || '—'}, Language ${answers.value.language}.\n\n`
  return mailtoLink('My programme matches — Scholarship Matcher', intro + body)
})
</script>
