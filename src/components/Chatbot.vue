<template>
  <div class="chatbot">
    <button v-if="!open" class="chat-fab" @click="open = true; greet()" aria-label="Open apply assistant">
      💬 Apply Assistant
    </button>

    <div v-else class="chat-panel">
      <div class="chat-head">
        <div>
          <b>🎓 Apply Assistant</b>
          <span>Guides you to apply · replies instantly</span>
        </div>
        <button class="chat-close" @click="open = false" aria-label="Close chat">✕</button>
      </div>

      <div class="chat-body" ref="bodyRef">
        <div v-for="(m, i) in messages" :key="i" class="msg" :class="m.from">
          <div class="bubble">{{ m.text }}</div>
        </div>

        <div v-if="step === 'guide'" class="quick">
          <button @click="showGuide">How do I apply?</button>
          <button @click="showScholarships">Scholarships?</button>
          <button @click="showSaved">Show my saved programmes</button>
          <button @click="startApplication">Start my application →</button>
        </div>

        <div v-if="step === 'done'" class="summary">
          <b>Here’s your application summary:</b>
          <pre>{{ summaryText }}</pre>
          <p class="fine">Tap “Send via email” — it opens your email app addressed to <b>applydash@gmail.com</b> with all of this filled in. Nothing is sent until you tap it.</p>
          <div class="chat-actions">
            <a class="btn small" :href="mailtoLink">Send via email ✉️</a>
            <button class="btn ghost small" @click="copyText(summaryText)">Copy details</button>
            <button class="btn ghost small" @click="restart">Start again</button>
          </div>
          <p v-if="copied" class="ok">Copied ✓</p>
        </div>
      </div>

      <div class="chat-input" v-if="step !== 'done' && step !== 'guide'">
        <div v-if="options.length" class="quick">
          <button v-for="o in options" :key="o" @click="answer(o)">{{ o }}</button>
        </div>
        <div class="input-row">
          <input v-model="input" :placeholder="placeholder" @keyup.enter="sendText" :type="inputType" />
          <button class="btn small" @click="sendText">Send</button>
        </div>
        <button class="linklike" @click="skip" v-if="skippable">Skip this step</button>
      </div>
      <div class="chat-input" v-else-if="step === 'guide'">
        <div class="input-row">
          <input v-model="input" placeholder="Type a message, or tap an option above…" @keyup.enter="sendFreeText" />
          <button class="btn small" @click="sendFreeText">Send</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import programs from '../data/programs.json'
import { structuredBody, mailtoLink as buildMailto, loadVisitor, saveVisitor, loadMatcherResult, loadSavedKeys } from '../utils/enquiry.js'

const EMAIL = 'applydash@gmail.com'
const open = ref(false)
const messages = ref([])
const step = ref('guide') // guide | name | whatsapp | email | country | degree | subject | intake | confirm | done
const input = ref('')
const copied = ref(false)
const bodyRef = ref(null)
const data = ref({ name: '', whatsapp: '', email: '', country: '', degree: '', subject: '', intake: '' })
const prefill = ref({}) // answers already captured by the matcher — don't ask twice
const askedService = ref('')

const flatPrograms = programs.flatMap(r => r.programs.map(p => ({ ...p, region: r.region })))
function findSaved() {
  const keys = loadSavedKeys()
  return flatPrograms.filter(p => keys.includes(p.region + '|' + p.degree))
}

function scrollDown() { nextTick(() => { if (bodyRef.value) bodyRef.value.scrollTop = bodyRef.value.scrollHeight }) }
function bot(text) { messages.value.push({ from: 'bot', text }); scrollDown() }
function user(text) { messages.value.push({ from: 'user', text }); scrollDown() }

function greet() {
  if (messages.value.length) return
  const v = loadVisitor()
  const m = loadMatcherResult()
  if (v.name) data.value.name = v.name
  if (v.whatsapp) data.value.whatsapp = v.whatsapp
  if (v.email) data.value.email = v.email
  if (m && m.answers) {
    prefill.value = {
      country: 'China',
      degree: m.answers.level || '',
      subject: m.answers.stream || '',
      intake: m.answers.intake && m.answers.intake !== 'Either' ? m.answers.intake : '',
    }
  }
  if (v.name) bot(`Welcome back, ${v.name}! 👋 Good to see you again.`)
  else bot("Hi! I'm the Apply Assistant 👋 I can help you find a programme and guide you to apply — in about a minute.")
  if (m && m.results && m.results.length) {
    const top = m.results[0]
    bot(`I remember your matcher result — your top match was ${top.degree} in ${top.region}. I can use those answers so you don't have to repeat them.`)
  }
  bot("China is our main focus — scholarships and fully funded places, March & September intakes, Bachelor to PhD. Malaysia offers Foundation to PhD, and for India you can tell us your interested programmes.")
}

function openChat(detail) {
  open.value = true
  greet()
  if (detail && detail.service) {
    askedService.value = detail.service
    bot(`You asked about ${detail.service}${detail.region ? ' in ' + detail.region : ''} — happy to help! Tell me a little about your plans, or tap “Start my application” and I’ll collect your details step by step.`)
  }
}
const chatOpenHandler = (e) => openChat(e.detail)
onMounted(() => window.addEventListener('open-chatbot', chatOpenHandler))
onUnmounted(() => window.removeEventListener('open-chatbot', chatOpenHandler))

function showGuide() {
  user('How do I apply?')
  bot('Easy — 4 steps: ① Tell me your country, degree and subject below ② I prepare your enquiry ③ You send it to applydash@gmail.com ④ We reply with the exact fees, scholarship and documents for your region, then you apply. Want to start?')
}
function showSaved() {
  user('Show my saved programmes')
  const saved = findSaved()
  if (!saved.length) {
    bot('You haven’t saved any programmes yet — tap ♥ Save on any programme card, and they’ll show up here.')
    return
  }
  const lines = saved.map(p => `• ${p.degree} in ${p.region} — ${(p.intake || []).join(' & ') || 'September'} intake${p.tuition && p.tuition[0] ? ', tuition ' + p.tuition[0] : ''}`).join('\n')
  bot(`Here are your saved programmes:\n${lines}\n\nTap “Start my application” and I’ll use these — or ask me “What’s the tuition for the one I saved?” and I’ll look it up.`)
}
function showScholarships() {
  user('Scholarships?')
  bot('In China: many programmes offer free or half tuition. The CSC Scholarship (Type B) is fully funded for Master’s & PhD — tuition + accommodation + ¥3,000/month (Master’s) or ¥3,500/month (PhD) + medical insurance. Tell me your degree and I’ll point you to the best options.')
}
function startApplication() {
  user('Start my application')
  // Reuse answers already captured by the matcher — don't ask twice.
  const m = loadMatcherResult()
  if (m && m.answers) {
    prefill.value = {
      country: 'China',
      degree: m.answers.level || '',
      subject: m.answers.stream || '',
      intake: m.answers.intake && m.answers.intake !== 'Either' ? m.answers.intake : '',
    }
  }
  if (data.value.name) {
    step.value = 'whatsapp'
    bot(`Great — and welcome back, ${data.value.name}! I already have your name. What's your WhatsApp number? (You can skip this.)`)
    return
  }
  step.value = 'name'
  bot("Great, let's do it! First — what's your full name?")
}

const options = computed(() => {
  if (step.value === 'country') return ['China', 'Malaysia', 'Singapore', 'UAE', 'India']
  if (step.value === 'degree') return ['Bachelor', 'Master', 'PhD', 'Chinese Language']
  if (step.value === 'subject') return ['Medical', 'Engineering', 'Business', 'Science', 'Arts & Media', 'Other']
  if (step.value === 'intake') return ['March', 'September', 'Either']
  if (step.value === 'confirm') return ['Yes, that’s right — prepare my email', 'Start again']
  return []
})
const placeholder = computed(() => ({
  name: 'e.g. Ayesha Rahman',
  whatsapp: 'e.g. +880 1XXX-XXXXXX',
  email: 'e.g. you@example.com',
  subject: 'e.g. MBBS, Computer Science…',
}[step.value] || 'Type here…'))
const inputType = computed(() => step.value === 'email' ? 'email' : 'text')
const skippable = computed(() => ['whatsapp', 'email'].includes(step.value))

function advance() {
  // Remember the visitor's contact details on their own device, so the
  // greeting and the enquiry form can pick them up next time.
  if (data.value.name || data.value.whatsapp || data.value.email) {
    saveVisitor({ name: data.value.name, whatsapp: data.value.whatsapp, email: data.value.email })
  }
  const order = { name: 'whatsapp', whatsapp: 'email', email: 'country', country: 'degree', degree: 'subject', subject: 'intake', intake: 'confirm', confirm: 'done' }
  let next = order[step.value]
  // Skip any step the matcher already answered for this visitor.
  while (next && next !== 'done' && next !== 'confirm' && prefill.value[next]) {
    data.value[next] = prefill.value[next]
    next = order[next]
  }
  step.value = next
  const prompts = {
    whatsapp: 'Thanks! What’s your WhatsApp number? (So we can reply quickly — you can skip this.)',
    email: 'And your email address? (Optional — skip if you prefer WhatsApp only.)',
    country: 'Which country do you want to study in?',
    degree: 'Which level? Bachelor, Master, PhD or Chinese Language?',
    subject: 'Which subject or stream are you interested in? (Tap one, or type your own below.)',
    intake: 'Which intake would you like — March, September, or either?',
    confirm: `Perfect — let me check: ${data.value.name || 'you'} want ${data.value.degree} in ${data.value.country}, subject: ${data.value.subject}, intake: ${data.value.intake}. Is that right?`,
  }
  if (prompts[next]) bot(prompts[next])
  if (next === 'done') bot('Your enquiry is ready below. Tap “Send via email” and it will go to applydash@gmail.com — or copy it and send it yourself.')
}

function answer(value) {
  user(value)
  if (step.value === 'confirm') {
    if (value.startsWith('Yes')) { advance(); return }
    restart(); return
  }
  data.value[step.value] = value
  input.value = ''
  advance()
}
function sendText() {
  const v = input.value.trim()
  if (!v && !skippable.value) return
  if (!v) { skip(); return }
  user(v)
  if (step.value === 'subject' && options.value.includes(v)) { /* handled as free text below */ }
  data.value[step.value] = v
  input.value = ''
  advance()
}
function skip() {
  user('(skipped)')
  data.value[step.value] = '—'
  input.value = ''
  advance()
}
function sendFreeText() {
  const v = input.value.trim()
  if (!v) return
  user(v); input.value = ''
  const l = v.toLowerCase()
  if (l.includes('scholar')) showScholarships()
  else if (l.includes('saved') || l.includes('my programme')) showSaved()
  else if (l.includes('tuition') || l.includes('fee') || l.includes('cost')) {
    const saved = findSaved()
    if (saved.length) {
      const lines = saved.map(p => `• ${p.degree} in ${p.region}: ${p.tuition && p.tuition[0] ? p.tuition[0] : 'tuition as listed — ask us for the exact offer'}`).join('\n')
      bot(`For the programme(s) you saved:\n${lines}\n\nFees vary by institution in the region, so we confirm the exact offer when you apply.`)
    } else {
      bot('I don’t know which programme you mean yet — save one first (tap ♥ Save on any programme card), or tell me the region and degree and I’ll look up the tuition from our sheet.')
    }
  }
  else if (l.includes('apply') || l.includes('start')) startApplication()
  else if (l.includes('mbbs') || l.includes('medicine') || l.includes('medical')) bot('Medical is popular in China — MBBS, Pharmacy, Nursing, Clinical Medicine and more, in several regions. Shall we start your application? Tap “Start my application” above.')
  else bot('Got it! Tap “Start my application” above and I’ll collect your details step by step — it takes about a minute.')
}
function restart() {
  data.value = { name: '', whatsapp: '', email: '', country: '', degree: '', subject: '', intake: '' }
  prefill.value = {}
  askedService.value = ''
  messages.value = []
  step.value = 'guide'
  greet()
}
const summaryText = computed(() => {
  const d = data.value
  return structuredBody({
    name: d.name,
    whatsapp: d.whatsapp,
    email: d.email,
    country: d.country,
    degree: d.degree,
    subject: d.subject,
    intake: d.intake,
    programmes: findSaved().map(p => ({ region: p.region, degree: p.degree, intake: p.intake })),
    service: askedService.value,
  })
})
const mailtoLink = computed(() => {
  const subject = `New Study Application — ${data.value.name || 'Enquiry'} — ${data.value.country} ${data.value.degree}`
  return buildMailto(subject, summaryText.value)
})
function copyText(t) {
  navigator.clipboard?.writeText(t).then(() => { copied.value = true; setTimeout(() => copied.value = false, 2500) })
}
</script>
