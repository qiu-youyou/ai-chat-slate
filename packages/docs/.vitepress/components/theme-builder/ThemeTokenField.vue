<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import type { ThemeMode, ThemeToken } from '@ai-chat/vue'
import { validTokenValue } from './theme-css'

const props = defineProps<{
  token: ThemeToken
  mode: ThemeMode
  value?: string
  resolved: string
}>()

const emit = defineEmits<{ change: [value?: string] }>()
const id = useId()
const text = ref(props.value ?? '')
const invalid = ref(false)
const baseline = computed(() => props.token[props.mode])
const pickerValue = computed(() => {
  if (/^#[0-9a-f]{6}$/i.test(props.resolved)) return props.resolved
  if (/^#[0-9a-f]{3}$/i.test(props.resolved)) {
    return '#' + [...props.resolved.slice(1)].map((digit) => digit + digit).join('')
  }
  return '#6265f1'
})
const isRadius = computed(() => props.token.type === 'radius')
const pixels = computed(() => {
  if (isRadius.value) {
    // Start at the first corner for a pixel shorthand. The slider sets a shared radius.
    return /^(\d+(?:\.\d+)?)px(?:\s+\d+(?:\.\d+)?px){0,3}$/.exec(props.resolved)?.[1]
  }
  return /^(\d+(?:\.\d+)?)px$/.exec(props.value ?? props.resolved)?.[1]
})
const isBreakpoint = computed(() => props.token.type === 'breakpoint')
const hasSlider = computed(
  () =>
    pixels.value !== undefined &&
    (isBreakpoint.value || /radius|font-size|avatar-size/.test(props.token.key)),
)
const sliderMax = computed(() =>
  Math.max(isBreakpoint.value ? Number.parseInt(baseline.value, 10) * 2 : 48, Number(pixels.value)),
)

function reset() {
  invalid.value = false
  text.value = ''
  emit('change')
}

function edit(value: string) {
  text.value = value
  const trimmed = value.trim()
  invalid.value = !!trimmed && !validTokenValue(props.token, trimmed)
  if (!invalid.value) emit('change', trimmed === baseline.value ? undefined : trimmed || undefined)
}

watch(
  () => props.value,
  (value) => {
    if (value !== text.value.trim()) text.value = value ?? ''
    invalid.value = false
  },
)
</script>

<template>
  <div class="token-field">
    <div class="token-field__identity">
      <div class="token-field__label">
        <label :for="id">{{ token.label }}</label>
        <button
          v-if="value !== undefined || invalid"
          type="button"
          class="token-field__reset"
          :aria-label="`恢复${token.label}默认值`"
          @click="reset"
        >
          恢复
        </button>
      </div>
      <code class="token-field__key">{{ token.key }}</code>
    </div>
    <div
      class="token-field__controls"
      :class="{
        'token-field__controls--slider': hasSlider,
        'token-field__controls--radius': isRadius,
      }"
    >
      <label
        v-if="token.type === 'color'"
        class="token-field__swatch"
        :style="{ '--swatch': resolved }"
      >
        <input
          type="color"
          :aria-label="`${token.label}取色器`"
          :value="pickerValue"
          @input="edit(($event.target as HTMLInputElement).value)"
        />
      </label>
      <input
        :id="id"
        type="text"
        autocomplete="off"
        spellcheck="false"
        :value="text"
        :placeholder="baseline"
        :aria-invalid="invalid || undefined"
        :aria-describedby="invalid ? id + '-error' : undefined"
        @input="edit(($event.target as HTMLInputElement).value)"
      />
      <input
        v-if="hasSlider"
        class="token-field__slider"
        type="range"
        :min="isBreakpoint ? 1 : 0"
        :max="sliderMax"
        :value="pixels"
        :aria-label="`${token.label}滑块`"
        @input="edit(($event.target as HTMLInputElement).value + 'px')"
      />
    </div>
    <small v-if="invalid" :id="id + '-error'" class="token-field__error">
      CSS 值无效，预览仍使用上一个有效值。
    </small>
  </div>
</template>
