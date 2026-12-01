<template>
  <div class="counsel-grid">
    <div class="counsel-card" v-for="c in topics" :key="c.title">
      <span class="counsel-icon" aria-hidden="true">{{ c.icon }}</span>
      <b>{{ c.title }}</b>
      <p>{{ c.line }}</p>
      <button class="btn small" @click="ask(c)">Ask about this</button>
    </div>
  </div>
  <p class="fine" style="margin-top:10px">Ask about any of these and we’ll confirm the next steps with you — nothing here is booked or charged automatically.</p>
</template>

<script setup>
const topics = [
  { icon: '🗣️', title: 'Free 1-to-1 counselling', line: 'Talk through your options with a counsellor, one to one.' },
  { icon: '🎯', title: 'Course & country guidance', line: 'Which degree, subject and region fits you best.' },
  { icon: '🎓', title: 'Scholarship guidance', line: 'CSC fully funded and other scholarships from our sheet.' },
  { icon: '🛂', title: 'Visa & documents guidance', line: 'What papers you need, and the steps to get them ready.' },
  { icon: '✈️', title: 'Pre-departure briefing', line: 'What to know before you fly.' },
]

function ask(c) {
  window.dispatchEvent(new CustomEvent('open-chatbot', { detail: { service: c.title } }))
}
</script>
