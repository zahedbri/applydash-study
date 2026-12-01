<template>
  <div class="calc">
    <div class="calc-grid">
      <div>
        <label>Region</label>
        <select v-model="region" @change="degree=''">
          <option value="">Choose a region…</option>
          <option v-for="r in programs" :key="r.region" :value="r.region">{{ r.region }}</option>
        </select>
      </div>
      <div>
        <label>Degree</label>
        <select v-model="degree" :disabled="!region">
          <option value="">Choose a degree…</option>
          <option v-for="p in degreesForRegion" :key="p.degree" :value="p.degree">{{ p.degree }}</option>
        </select>
      </div>
      <div>
        <label>Exchange rate — 1 CNY = ৳ <input v-model.number="rate" type="number" min="1" step="0.1" style="width:90px" /> BDT</label>
        <p class="fine">Approx. rate 1 CNY = ৳{{ rate }} BDT, checked 1 Dec 2026 via Wise — check the current rate before paying.</p>
      </div>
    </div>

    <div v-if="selected" class="calc-result">
      <p class="meta">Tuition as listed: <b>{{ selected.tuition.join(' · ') || 'Not listed in the sheet' }}</b></p>
      <div v-if="tuitionNumber !== null" class="stats">
        <div class="stat"><b>¥{{ tuitionNumber.toLocaleString() }}</b><span>tuition / year (CNY)</span></div>
        <div class="stat"><b>৳{{ (tuitionNumber * rate).toLocaleString('en-IN', { maximumFractionDigits: 0 }) }}</b><span>tuition / year (BDT, approx.)</span></div>
        <div class="stat"><b>{{ savingText }}</b><span>scholarship saving</span></div>
        <div class="stat"><b>¥{{ payable.toLocaleString() }}</b><span>est. payable / year after scholarship (CNY)</span></div>
      </div>
      <p v-else class="fine">No tuition figure is listed for this programme in the sheet — ask us for the exact offer.</p>
      <p class="fine">Tuition only — accommodation and living costs vary by city and are not in the sheet. {{ scholarshipNote }}</p>
    </div>
    <p v-else class="fine" style="margin-top:10px">Pick a region and a degree to see the cost in CNY and BDT.</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import programs from '../data/programs.json'

const region = ref('')
const degree = ref('')
const rate = ref(18.7)

const degreesForRegion = computed(() => {
  const r = programs.find(x => x.region === region.value)
  return r ? r.programs : []
})
const selected = computed(() => degreesForRegion.value.find(p => p.degree === degree.value) || null)

function firstNumber(text) {
  const m = String(text || '').replace(/,/g, '').match(/(\d{3,6})/)
  return m ? parseInt(m[1], 10) : null
}
const tuitionNumber = computed(() => {
  if (!selected.value) return null
  for (const t of selected.value.tuition || []) {
    const n = firstNumber(t)
    if (n) return n
  }
  return null
})
const scholarshipText = computed(() => (selected.value?.scholarship || []).join(' ').toLowerCase())
const savingFraction = computed(() => {
  const t = scholarshipText.value
  if (/free tuition|tuition waiver|free of tuition|full scholarship/.test(t)) return 1
  if (/70%/.test(t)) return 0.7
  if (/50%|half/.test(t)) return 0.5
  return 0
})
const savingText = computed(() => {
  if (!selected.value) return '—'
  if (savingFraction.value === 1) return 'Full tuition (free tuition)'
  if (savingFraction.value > 0) return `${Math.round(savingFraction.value * 100)}% of tuition`
  return 'Varies — ask for your exact offer'
})
const scholarshipNote = computed(() => {
  if (!selected.value) return ''
  if (savingFraction.value > 0) return 'Scholarship note: ' + (selected.value.scholarship[0] || '')
  return 'Scholarship varies — ask for your exact offer.'
})
const payable = computed(() => {
  if (tuitionNumber.value === null) return 0
  return Math.round(tuitionNumber.value * (1 - savingFraction.value))
})
</script>
