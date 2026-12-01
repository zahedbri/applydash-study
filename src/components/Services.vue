<template>
  <div>
    <div v-for="s in services" :key="s.title" style="display:flex;gap:12px;align-items:flex-start;background:#fff;border:2px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:10px">
      <span style="font-size:24px">{{ s.icon }}</span>
      <div style="flex:1">
        <b>{{ s.title }}</b> — {{ s.line }}
        <span v-if="s.links" style="display:block;margin-top:4px">
          <a v-for="l in s.links" :key="l.url" :href="l.url" target="_blank" rel="noopener" style="margin-right:12px">🔗 {{ l.label }}</a>
        </span>
      </div>
      <button class="btn small" @click="ask(s)">Ask</button>
    </div>
  </div>
  <p class="fine" style="margin-top:10px">Exact options and prices depend on your city and programme — ask us and we’ll confirm them for you. Booking links are external sites; prices and availability are theirs, not ours.</p>
</template>

<script setup>
const props = defineProps({ region: { type: String, default: '' } })

const services = [
  { icon: '🏠', title: 'Accommodation & Hostels', line: 'University dorms, shared flats and hostels near your campus.', links: [
    { label: 'Booking.com', url: 'https://www.booking.com' },
    { label: 'Agoda', url: 'https://www.agoda.com' },
    { label: 'Airbnb', url: 'https://www.airbnb.com' },
  ]},
  { icon: '🛂', title: 'Visa Help', line: 'Visa documents, timelines and interview tips, checked step by step with you.' },
  { icon: '✈️', title: 'Airport Pickup', line: 'Meet-and-greet on arrival and a safe ride to your accommodation.' },
]

function ask(s) {
  window.dispatchEvent(new CustomEvent('open-chatbot', { detail: { service: s.title, region: props.region } }))
}
</script>
