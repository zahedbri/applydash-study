<template>
  <div :class="{ dark: darkMode }">
    <header class="topbar">
      <div class="wrap topbar-in">
        <div class="brand">🎓 Study Abroad <span>• China &amp; Beyond</span></div>
        <nav class="nav">
          <a href="#countries">Countries</a>
          <a href="#regions">Regions</a>
          <a href="#results">Programmes</a>
          <a href="#services">Services</a>
          <a href="#enquire">Enquire</a>
        </nav>
        <button class="btn ghost small" @click="toggleDark" :aria-label="darkMode ? 'Switch to light mode' : 'Switch to dark mode'">{{ darkMode ? '☀️ Light' : '🌙 Dark' }}</button>
      </div>
    </header>

    <!-- HERO + SEARCH -->
    <section class="hero hero-photo">
      <img class="hero-img" src="/images/hero-shanghai.jpg" alt="Shanghai skyline at dusk with the Oriental Pearl Tower" width="1200" height="800" fetchpriority="high" />
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="wrap">
        <div class="pill-row">
          <span class="pill hot">🇨🇳 China — our main focus</span>
          <span class="pill sun">🎓 Bachelor → PhD</span>
          <span class="pill">💰 Scholarships &amp; fully funded</span>
          <span class="pill">🗓️ March &amp; September intakes</span>
        </div>
        <h1>Study in <em>China</em>,<br />from Bachelor to PhD.</h1>
        <p>Medical, Engineering, Business and more — grouped by region, with scholarships and fully funded options in China. Malaysia offers Foundation to PhD levels, Singapore and UAE are coming soon, and for India you can tell us your interested programmes using the contact form.</p>

        <div class="search-card" id="search">
          <div class="search-main">
            <input v-model="query" @keyup.enter="scrollToResults" type="search"
              placeholder="Try: MBBS, Computer Science, Business, Pharmacy, AI…" aria-label="Search programmes" />
            <button class="btn" @click="scrollToResults">Search programmes</button>
          </div>
          <div class="filters">
            <select v-model="degree" aria-label="Degree level">
              <option value="">All degrees</option>
              <option>Bachelor</option><option>Master</option><option>PhD</option>
              <option>Chinese Language</option><option>Preparatory</option><option>Vocational College</option>
            </select>
            <select v-model="stream" aria-label="Subject stream">
              <option value="">All streams</option>
              <option>Medical</option><option>Engineering</option><option>Business</option>
              <option>Science</option><option>Arts &amp; Media</option>
            </select>
            <select v-model="intake" aria-label="Intake">
              <option value="">March &amp; September</option>
              <option>March</option><option>September</option>
            </select>
            <label class="toggle"><input type="checkbox" v-model="scholarshipOnly" /> Scholarship only</label>
            <button class="btn ghost" @click="clearFilters">Clear</button>
          </div>
        </div>

        <p class="streams-title">Popular streams — tap one to filter programmes</p>
        <div class="streams">
          <button class="stream-card" v-for="s in streams" :key="s.name" @click="pickStream(s.name)">
            <img :src="s.photo" :alt="s.alt" loading="lazy" width="1200" height="800" />
            <span class="stream-label">{{ s.name }}</span>
          </button>
        </div>

        <p class="fine" style="margin-top:14px">⏳ Next intake: <b>{{ nextIntake.label }}</b> — {{ nextIntake.days }} days to go.</p>
      </div>
    </section>

    <!-- COUNTRIES -->
    <section class="section wrap" id="countries">
      <h2>Where can you study?</h2>
      <p class="sub">China is featured — it has live programmes, scholarships and fully funded places right now. Malaysia offers Foundation, Diploma, Bachelor, Masters and PhD levels. Singapore and UAE are coming soon, and India has a contact form so you can tell us your interested programmes.</p>
      <div class="countries">
        <button v-for="c in countries" :key="c.name" class="country" :class="{on: country===c.name}" @click="pickCountry(c)">
          <span class="country-photo" v-if="c.photo">
            <img :src="c.photo" :alt="c.caption" loading="lazy" width="1200" height="800" />
            <span class="country-caption">{{ c.caption }}</span>
          </span>
          <span class="flag">{{ c.flag }}</span>
          <b>{{ c.name }}</b>
          <small>{{ c.note }}</small>
          <div style="margin-top:8px">
            <span v-if="c.name==='China'" class="badge">★ FEATURED</span>
            <span v-else-if="c.name==='Malaysia'" class="badge soft">FOUNDATION — PHD</span>
            <span v-else-if="c.name==='India'" class="badge sky">CONTACT US</span>
            <span v-else class="badge sun">COMING SOON</span>
          </div>
        </button>
      </div>

      <div class="csc" v-if="country==='China'">
        <h2>🎓 Fully funded in China — CSC Scholarship (Type B)</h2>
        <p>Chinese Government Scholarship, University Programme. For Master’s and PhD students. Apply to the university running the programme.</p>
        <div class="csc-grid">
          <div class="csc-cell"><b>Full scholarship</b><span>Tuition + accommodation + medical insurance covered</span></div>
          <div class="csc-cell"><b>¥3,000 / month</b><span>Master’s stipend</span></div>
          <div class="csc-cell"><b>¥3,500 / month</b><span>PhD stipend</span></div>
          <div class="csc-cell"><b>Master &amp; PhD</b><span>English &amp; Chinese-taught programmes</span></div>
        </div>
      </div>
      <div v-else-if="country==='Malaysia'" class="empty" style="margin-top:14px">
        <b>Malaysia — Foundation, Diploma, Bachelor, Masters &amp; PhD.</b>
        <p style="margin:6px 0 0">Levels offered in Malaysia. New programme offers will be added here as they arrive.</p>
      </div>
      <div v-else-if="country==='India'" class="empty" style="margin-top:14px">
        <b>India — let us know your interested programmes.</b>
        <p style="margin:6px 0 0">Use the contact form below to tell us what you’d like to study, and we’ll get back to you with options.</p>
      </div>
      <div v-else class="empty" style="margin-top:14px">
        <b>{{ country }} — Coming Soon.</b>
        <p style="margin:6px 0 0">We update this country from time to time as new offers arrive. Shortlist it below and check back, or send an enquiry and we’ll let you know when programmes open.</p>
      </div>
    </section>

    <!-- REGIONS ON TOP -->
    <section class="section wrap" id="regions" v-if="country==='China'">
      <h2>Browse by region</h2>
      <p class="sub">Programmes are grouped by region — no university names are shown. Tap a region to filter.</p>
      <div class="regions">
        <button class="chip region" :class="{on: !region}" @click="region=''">All regions ({{ regions.length }})</button>
        <button v-for="r in regions" :key="r.region" class="chip region" :class="{on: region===r.region}" @click="region = region===r.region ? '' : r.region">
          {{ r.region }} · {{ r.programs.length }}
        </button>
      </div>
    </section>

    <!-- RESULTS -->
    <section class="section wrap" id="results">
      <div class="results-head">
        <h2>{{ country==='China' ? 'China programmes' : country + ' programmes' }}</h2>
        <span><b>{{ filtered.length }}</b> {{ filtered.length===1 ? 'group' : 'groups' }} found{{ query ? ` for “${query}”` : '' }}
          <button class="chip" :class="{on: savedOnly}" @click="savedOnly=!savedOnly" style="margin-left:8px">♥ Saved only ({{ saved.length }})</button>
        </span>
      </div>

      <div v-if="country!=='China'" class="coming-grid" style="margin-top:14px">
        <div class="coming-card coming" v-for="c in otherCountries" :key="c.name" v-show="c.name===country">
          <template v-if="c.name==='India'">
            <span class="badge sky">INDIA — CONTACT US</span>
            <h3 style="margin:10px 0 6px">{{ c.flag }} {{ c.name }}</h3>
            <p style="margin:0 0 12px;color:var(--muted)">Let us know your interested programmes — tell us what you’d like to study and we’ll get back to you with options.</p>
            <form @submit.prevent="buildIndiaMessage" style="display:grid;gap:10px">
              <input v-model="indiaForm.name" placeholder="Your name" style="border:2px solid var(--line);border-radius:12px;padding:11px 12px;font-family:inherit" />
              <input v-model="indiaForm.contact" placeholder="WhatsApp / email" style="border:2px solid var(--line);border-radius:12px;padding:11px 12px;font-family:inherit" />
              <select v-model="indiaForm.level" style="border:2px solid var(--line);border-radius:12px;padding:11px 12px;font-family:inherit">
                <option value="">Level you’re interested in</option><option>Foundation</option><option>Diploma</option><option>Bachelor</option><option>Masters</option><option>PhD</option>
              </select>
              <textarea v-model="indiaForm.programmes" placeholder="Your interested programmes — e.g. MBBS, BBA, Computer Science…" style="border:2px solid var(--line);border-radius:12px;padding:11px 12px;font-family:inherit;min-height:90px"></textarea>
              <button class="btn" type="submit">Prepare my message</button>
            </form>
            <div v-if="indiaPrepared" style="margin-top:12px">
              <textarea readonly :value="indiaPrepared" @click="$event.target.select()" style="width:100%;min-height:90px;border:2px solid var(--line);border-radius:12px;padding:10px;font-family:inherit"></textarea>
              <a class="btn small" :href="indiaMailto" style="text-decoration:none;display:inline-block">Send via email to applydash@gmail.com ✉️</a>
              <button class="btn ghost small" @click="copyText(indiaPrepared)">Copy message</button>
            </div>
          </template>
          <template v-else-if="c.name==='Malaysia'">
            <span class="badge soft">FOUNDATION — PHD</span>
            <h3 style="margin:10px 0 6px">{{ c.flag }} {{ c.name }}</h3>
            <p style="margin:0 0 10px;color:var(--muted)">Foundation · Diploma · Bachelor · Masters · PhD</p>
            <p style="margin:0">Levels offered in Malaysia — new programme offers will be added here as they arrive.</p>
            <button class="btn small" style="margin-top:12px" @click="notifyMe(c.name)">Notify me when offers open</button>
          </template>
          <template v-else>
            <span class="badge sun">COMING SOON</span>
            <h3 style="margin:10px 0 6px">{{ c.flag }} {{ c.name }}</h3>
            <p style="margin:0 0 10px;color:var(--muted)">Coming Soon</p>
            <p style="margin:0">New offers will be added here as they arrive — Medical, Engineering, Business and other popular streams.</p>
            <button class="btn small" style="margin-top:12px" @click="notifyMe(c.name)">Notify me when offers open</button>
          </template>
        </div>
      </div>

      <div v-else>
        <div v-if="filtered.length===0" class="empty" style="margin-top:14px">
          <b>No programmes match that search yet.</b>
          <p>Try a broader subject — e.g. “Business”, “Engineering” or “Medicine” — or clear the filters.</p>
          <button class="btn" @click="clearFilters">Clear all filters</button>
        </div>
        <div class="grid">
          <article class="card" v-for="p in filtered" :key="p.region + p.degree">
            <div class="card-top">
              <div>
                <span class="badge" v-if="isFullyFunded(p)">FULLY FUNDED OPTION</span>
                <span class="badge soft" v-else-if="p.scholarship.length">SCHOLARSHIP AVAILABLE</span>
                <h3 style="margin-top:8px">📍 {{ p.region }}, China</h3>
                <div class="meta">{{ p.degree }} · {{ p.intake.join(' & ') || 'September' }} intake</div>
              </div>
              <button class="heart" :class="{saved: isSaved(p)}" @click="toggleSave(p)" :aria-label="isSaved(p) ? 'Remove from shortlist' : 'Save to shortlist'">
                {{ isSaved(p) ? '♥ Saved' : '♡ Save' }}
              </button>
            </div>
            <div class="majors">
              <span v-for="m in visibleMajors(p)" :key="m" class="major" :class="majorClass(m)">{{ m }}</span>
            </div>
            <button v-if="p.majors.length > 8 && !expanded[p.region+p.degree]" class="more" @click="expanded[p.region+p.degree]=true">+ {{ p.majors.length - 8 }} more subjects</button>
            <button v-if="expanded[p.region+p.degree]" class="more" @click="expanded[p.region+p.degree]=false">Show fewer</button>
            <div class="meta">
              <div v-if="p.duration.length">⏱ Duration: {{ p.duration.join(' · ') }}</div>
              <div v-if="p.language.length">🌐 Taught in: {{ p.language.join(' / ') }}</div>
              <div v-if="p.tuition.length">💴 Tuition: {{ p.tuition[0] }}<span v-if="p.tuition[1]"> · also {{ p.tuition[1] }}</span></div>
              <div v-if="p.scholarship.length">🎓 Scholarship: {{ p.scholarship[0] }}</div>
              <div v-if="p.notes.length">ℹ️ {{ p.notes[0] }}</div>
              <div style="color:#9a8a7d">Fees vary by institution in this region — exact offer confirmed on application.</div>
            </div>
            <div class="card-foot">
              <button class="btn small" @click="openEnquiry(p)">Enquire about this</button>
              <button class="btn ghost small" @click="copyDetails(p)">Copy details</button>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- SAVED — simple list only -->
    <section class="section wrap" id="saved">
      <h2>♥ Saved programmes</h2>
      <p class="sub">Saved on this device only.</p>
      <p v-if="!saved.length" class="fine">Nothing saved yet — tap ♡ Save on any programme card.</p>
      <ul v-else style="padding-left:18px;margin:10px 0">
        <li v-for="s in savedProgrammes" :key="s.region+s.degree" style="margin:8px 0">
          <b>{{ s.region }} — {{ s.degree }}</b><br />
          <span class="fine">{{ s.intake.join(' & ') || 'September' }} intake{{ s.tuition && s.tuition[0] ? ' · ' + s.tuition[0] : '' }}{{ s.scholarship && s.scholarship.length ? ' · Scholarship available' : '' }}</span>
          <button class="btn ghost small" style="margin-left:8px" @click="openEnquiry(s)">Enquire</button>
          <button class="linklike" @click="toggleSave(s)">remove</button>
        </li>
      </ul>
      <a v-if="saved.length" class="btn small" :href="savedMailto" style="text-decoration:none;display:inline-block">Enquire about all saved ✉️</a>
    </section>

    <!-- MATCHER -->
    <figure class="match-banner wrap">
      <img src="/images/students-laptops.jpg" alt="Three students laughing together with laptops" loading="lazy" width="1200" height="800" />
      <figcaption>Find your match</figcaption>
    </figure>
    <section class="section wrap" id="matcher">
      <h2>🎯 Scholarship &amp; Eligibility Matcher</h2>
      <p class="sub">Answer 5 quick questions and get your best matches from our sheet — in about 60 seconds.</p>
      <div class="enquiry" style="margin:0">
        <Matcher @save="toggleSave" @enquire="openEnquiry" />
      </div>
    </section>

    <!-- COST CALCULATOR -->
    <section class="section wrap" id="calculator">
      <h2>💴 Cost calculator — CNY to BDT</h2>
      <p class="sub">Pick a region and degree to see the tuition per year, in CNY and in Taka.</p>
      <div class="enquiry" style="margin:0">
        <CostCalculator />
      </div>
    </section>

    <!-- COUNSELLING -->
    <section class="section wrap" id="counselling">
      <figure class="match-banner" style="margin:0 0 18px">
        <img src="/images/students-laptops.jpg" alt="Three students talking together with laptops" loading="lazy" width="1200" height="800" />
        <figcaption>Talk to a counsellor</figcaption>
      </figure>
      <h2>💬 Counselling for students</h2>
      <p class="sub">Not sure where to start? Talk it through with a counsellor.</p>
      <Counselling />
    </section>

    <!-- ONE-STOP STUDENT SERVICES — compact strip -->
    <section class="section wrap" id="services">
      <h2>🧳 Student services</h2>
      <p class="sub">Study is only the start — help with the essentials, in one place.</p>
      <Services :region="region" />
    </section>

    <!-- ENQUIRE -->
    <section class="wrap" id="enquire">
      <div class="enquiry">
        <h2 style="margin:0 0 6px">Enquire — we’ll help you apply</h2>
        <p class="sub">Tell us what you’re looking for. Your message is prepared here — tap “Send via email” and it opens your email app addressed to <b>applydash@gmail.com</b>. Nothing is sent automatically from this page.</p>
        <form @submit.prevent="buildMessage">
          <input v-model="form.name" placeholder="Your name" />
          <input v-model="form.whatsapp" placeholder="WhatsApp number (optional)" />
          <select v-model="form.interest">
            <option value="">I’m interested in…</option>
            <option v-for="p in flat" :key="p.region+p.degree" :value="p.region + ' — ' + p.degree">{{ p.region }} — {{ p.degree }}</option>
          </select>
          <select v-model="form.intake">
            <option value="">Preferred intake</option><option>March</option><option>September</option><option>Either</option>
          </select>
          <textarea v-model="form.message" placeholder="Anything else? e.g. MBBS, budget, English or Chinese-taught…"></textarea>
          <button class="btn" type="submit">Prepare my enquiry message</button>
        </form>
        <div v-if="prepared" style="margin-top:12px">
          <textarea readonly :value="prepared" @click="$event.target.select()"></textarea>
          <a class="btn small" :href="enquiryMailto" style="text-decoration:none;display:inline-block">Send via email to applydash@gmail.com ✉️</a>
          <button class="btn ghost small" @click="copyText(prepared)">Copy message</button>
          <span v-if="copied" style="font-weight:800;color:#1f8a5b;margin-left:8px">Copied ✓</span>
        </div>
      </div>
    </section>

    <Chatbot />

    <nav class="tabbar" aria-label="App navigation">
      <button @click="goTab('explore')">🔍<span>Explore</span></button>
      <button @click="goTab('saved')">♥<span>Saved</span></button>
      <button @click="goTab('chat')">💬<span>Chat</span></button>
    </nav>

    <footer>
      <div class="wrap">
        Programmes from the BRE Selected Programs 2026 sheet, grouped by region — university names are not shown. Tuition, scholarships and deadlines are as listed in the sheet and vary by institution in each region; please confirm the exact offer before applying. CSC details: Chinese Government Scholarship, University Programme (Type B). Enquiries go to applydash@gmail.com.
        <br />Built with Vue.js · Lightweight, no account needed · Shortlist is saved on your device only.
      </div>
    </footer>

    <!-- ENQUIRY MODAL -->
    <div class="modal-bg" v-if="modal" @click.self="modal=null">
      <div class="modal">
        <h3 style="margin-top:0">Enquire — {{ modal.region }}, {{ modal.degree }}</h3>
        <p style="color:var(--muted)">Subjects include: {{ modal.majors.slice(0,6).join(', ') }}{{ modal.majors.length>6 ? '…' : '' }}</p>
        <textarea readonly :value="modalText" @click="$event.target.select()"></textarea>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
          <a class="btn small" :href="modalMailto" style="text-decoration:none;display:inline-block">Send via email to applydash@gmail.com ✉️</a>
          <button class="btn ghost small" @click="copyText(modalText)">Copy enquiry</button>
          <button class="btn ghost small" @click="modal=null">Close</button>
        </div>
        <p v-if="copied" style="color:#1f8a5b;font-weight:800">Copied ✓ — send it to applydash@gmail.com via email or WhatsApp.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import programs from './data/programs.json'
import Chatbot from './components/Chatbot.vue'
import Matcher from './components/Matcher.vue'
import CostCalculator from './components/CostCalculator.vue'
import Counselling from './components/Counselling.vue'
import Services from './components/Services.vue'
import { structuredBody, mailtoLink, loadVisitor, saveVisitor } from './utils/enquiry.js'

const countries = [
  { name: 'China', flag: '🇨🇳', note: 'Bachelor to PhD · Scholarships & fully funded · Mar & Sep', photo: '/images/great-wall.jpg', caption: 'The Great Wall of China' },
  { name: 'Malaysia', flag: '🇲🇾', note: 'Foundation · Diploma · Bachelor · Masters · PhD', photo: '/images/students-laptops.jpg', caption: 'Students working together on laptops' },
  { name: 'Singapore', flag: '🇸🇬', note: 'Coming Soon', photo: '/images/graduates-singapore.jpg', caption: 'Graduation day in Singapore' },
  { name: 'UAE', flag: '🇦🇪', note: 'Coming Soon', photo: '/images/library-students.jpg', caption: 'Students studying together in a library' },
  { name: 'India', flag: '🇮🇳', note: 'Let us know your interested programmes', photo: '', caption: '' },
]
const streams = [
  { name: 'Medical', photo: '/images/doctor.jpg', alt: 'A doctor in a white coat with a stethoscope' },
  { name: 'Engineering', photo: '/images/engineer.jpg', alt: 'A woman engineer working on a laptop in a workshop' },
  { name: 'Business', photo: '/images/businessman.jpg', alt: 'A businessman in a suit' },
]
function pickStream(name){ stream.value = name; scrollToResults() }
const otherCountries = [
  { name: 'Malaysia', flag: '🇲🇾', streams: 'Foundation, Diploma, Bachelor, Masters & PhD' },
  { name: 'Singapore', flag: '🇸🇬', streams: 'Coming Soon' },
  { name: 'UAE', flag: '🇦🇪', streams: 'Coming Soon' },
  { name: 'India', flag: '🇮🇳', streams: 'Contact form — let us know your interested programmes' },
]

const query = ref('')
const country = ref('China')
const region = ref('')
const degree = ref('')
const stream = ref('')
const intake = ref('')
const scholarshipOnly = ref(false)
const savedOnly = ref(false)
const expanded = ref({})
const modal = ref(null)
const copied = ref(false)
const prepared = ref('')
const darkMode = ref(localStorage.getItem('dark-mode') === '1' || (localStorage.getItem('dark-mode') === null && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches))
function toggleDark() {
  darkMode.value = !darkMode.value
  localStorage.setItem('dark-mode', darkMode.value ? '1' : '0')
}
const form = ref({ name: '', whatsapp: '', interest: '', intake: '', message: '' })
const indiaForm = ref({ name: '', contact: '', level: '', programmes: '' })
const indiaPrepared = ref('')

const regions = computed(() => programs)
const flat = computed(() => programs.flatMap(r => r.programs.map(p => ({ ...p, region: r.region }))))

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return flat.value.filter(p => {
    if (savedOnly.value && !isSaved(p)) return false
    if (region.value && p.region !== region.value) return false
    if (degree.value && p.degree !== degree.value) return false
    if (stream.value && !p.streams.includes(stream.value)) return false
    if (intake.value && !p.intake.some(i => i.toLowerCase().includes(intake.value.toLowerCase()))) return false
    if (scholarshipOnly.value && !p.scholarship.length) return false
    if (!q) return true
    const hay = [p.region, p.degree, ...p.majors, ...p.streams, ...(p.tuition||[]), ...(p.scholarship||[])].join(' ').toLowerCase()
    return q.split(/\s+/).every(w => hay.includes(w))
  })
})

// Next intake countdown (1 March or 1 September, whichever is next) — one line only.
const nextIntake = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const targets = [new Date(year, 2, 1), new Date(year, 8, 1), new Date(year + 1, 2, 1)]
  const next = targets.find(t => t > now) || targets[2]
  const days = Math.ceil((next - now) / 86400000)
  return { days, label: next.getMonth() === 2 ? 'March' : 'September' }
})

// Bottom tab bar — 3 tabs only
function openChat() { window.dispatchEvent(new CustomEvent('open-chatbot')) }
function goSaved() { country.value = 'China'; savedOnly.value = true; scrollToResults() }
function goTab(tab) {
  if (tab === 'explore') { savedOnly.value = false; scrollToResults() }
  else if (tab === 'saved') goSaved()
  else if (tab === 'chat') openChat()
}

function isFullyFunded(p) {
  const t = (p.scholarship||[]).join(' ').toLowerCase()
  return /free tuition|tuition waiver|free of tuition|full scholarship|fully funded/.test(t) ||
    ((p.degree==='Master'||p.degree==='PhD') && /free tuition/.test(t))
}
function majorClass(m) {
  const l = m.toLowerCase()
  if (/mbbs|medicine|pharmacy|nursing|medical|clinical|stomatology|biomed/.test(l)) return 'med'
  if (/engineer|computer|software|ai|data|electronic|mechanical|civil|automation/.test(l)) return 'eng'
  if (/business|management|econom|finance|account|market|trade|mba|tourism|hotel/.test(l)) return 'bus'
  if (/biolog|chemist|physic|math|marine|food science|environment/.test(l)) return 'sci'
  return ''
}
function visibleMajors(p) {
  return expanded[p.region+p.degree] ? p.majors : p.majors.slice(0, 8)
}
const saved = ref(JSON.parse(localStorage.getItem('shortlist') || '[]'))
function key(p){ return p.region + '|' + p.degree }
function isSaved(p){ return saved.value.includes(key(p)) }
function toggleSave(p){
  const k = key(p)
  saved.value = isSaved(p) ? saved.value.filter(x=>x!==k) : [...saved.value, k]
  localStorage.setItem('shortlist', JSON.stringify(saved.value))
}
const savedProgrammes = computed(() => flat.value.filter(p => isSaved(p)))
const savedMailto = computed(() => {
  const v = loadVisitor()
  const body = structuredBody({
    name: v.name || '',
    whatsapp: v.whatsapp || '',
    email: v.email || '',
    country: 'China',
    programmes: savedProgrammes.value.map(p => ({ region: p.region, degree: p.degree, intake: p.intake })),
  })
  return mailtoLink('My saved programmes — Study in China & Beyond', body)
})
function pickCountry(c){ country.value = c.name; region.value=''; document.getElementById('results')?.scrollIntoView({behavior:'smooth'}) }
function notifyMe(name){
  alert(name + ' — new offers for ' + name + ' will appear here when they arrive. Please check back soon.')
}
function clearFilters(){ query.value=''; region.value=''; degree.value=''; stream.value=''; intake.value=''; scholarshipOnly.value=false; savedOnly.value=false }
function scrollToResults(){ document.getElementById('results')?.scrollIntoView({behavior:'smooth'}) }
function openEnquiry(p){ modal.value = p; copied.value=false }
const modalText = computed(() => {
  if (!modal.value) return ''
  const v = loadVisitor()
  return structuredBody({
    name: v.name || '',
    whatsapp: v.whatsapp || '',
    email: v.email || '',
    country: 'China',
    degree: modal.value.degree,
    subject: (modal.value.majors || []).slice(0, 5).join(', '),
    intake: (modal.value.intake || []).join(' & ') || 'September',
    programmes: [{ region: modal.value.region, degree: modal.value.degree, intake: modal.value.intake }],
  })
})
const modalMailto = computed(() => modal.value ? mailtoLink(`Enquiry — ${modal.value.region}, ${modal.value.degree}`, modalText.value) : '')
function copyDetails(p){
  copyText(`Study in China — ${p.region}, ${p.degree} (${p.intake.join(' & ')}). Subjects: ${p.majors.join(', ')}. Tuition: ${p.tuition.join(' | ') || '—'}. Scholarship: ${p.scholarship.join(' | ') || '—'}.`)
}
function copyText(t){
  navigator.clipboard?.writeText(t).then(()=>{ copied.value=true; setTimeout(()=>copied.value=false, 2500) }).catch(()=>{ copied.value=false })
}
function buildMessage(){
  const f = form.value
  saveVisitor({ name: f.name, whatsapp: f.whatsapp })
  prepared.value = structuredBody({
    name: f.name,
    whatsapp: f.whatsapp,
    country: 'China',
    degree: (f.interest || '').split(' — ')[1] || '',
    subject: f.message,
    intake: f.intake,
    programmes: f.interest ? [{ region: (f.interest || '').split(' — ')[0] || '', degree: (f.interest || '').split(' — ')[1] || '', intake: f.intake ? [f.intake] : [] }] : [],
  })
  copied.value=false
}
function buildIndiaMessage(){
  const f = indiaForm.value
  saveVisitor({ name: f.name })
  indiaPrepared.value = structuredBody({
    name: f.name,
    whatsapp: f.contact,
    email: f.contact && f.contact.includes('@') ? f.contact : '',
    country: 'India',
    degree: f.level,
    subject: f.programmes,
    programmes: [],
  })
  copied.value=false
}
const indiaMailto = computed(() => `mailto:applydash@gmail.com?subject=${encodeURIComponent('India — Interested Programmes — ' + (indiaForm.value.name || 'Website visitor'))}&body=${encodeURIComponent(indiaPrepared.value)}`)
const enquiryMailto = computed(() => `mailto:applydash@gmail.com?subject=${encodeURIComponent('New Study Enquiry — ' + (form.value.name || 'Website visitor'))}&body=${encodeURIComponent(prepared.value)}`)
</script>
