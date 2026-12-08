<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import {
  themeBreakpoints,
  themePresets,
  tokenGroups,
  type ThemeBreakpoint,
  type ThemeMode,
  type ThemePresetKey,
  type ThemeToken,
  type TokenLayer,
} from '@ai-chat/vue'
import { withBase } from 'vitepress'
import PlaygroundIcon from '../PlaygroundIcon.vue'
import PlaygroundIcons from '../PlaygroundIcons.vue'
import ThemePreview from './ThemePreview.vue'
import ThemeTokenField from './ThemeTokenField.vue'
import {
  buildOverridesFromCss,
  buildThemeCss,
  emptyDraft,
  modes,
  readThemeDraft,
  resolveTokenValue,
  themePreviewVars,
} from './theme-css'

const storageKey = 'ai-chatslate-theme-builder-v1'
const widthKey = storageKey + '-width'
const labels = { light: '亮色', dark: '暗色' }
const layerLabels: Record<TokenLayer, string> = {
  primitive: '原始',
  semantic: '语义',
  component: '组件',
}
const presetKeys = Object.keys(themePresets) as ThemePresetKey[]
const draft = ref(emptyDraft())
const mode = ref<ThemeMode>('light')
const search = ref('')
const query = computed(() => search.value.trim().toLowerCase())
const groups = tokenGroups.map((group) => ({
  ...group,
  title: `${layerLabels[group.layer]}·${group.label}`,
}))
const openGroups = ref([groups[0].title])
const shownGroups = computed(() =>
  groups
    .map((group) => ({
      ...group,
      tokens: group.tokens.filter((token) =>
        `${group.title} ${token.label} ${token.key}`.toLowerCase().includes(query.value),
      ),
    }))
    .filter(({ tokens }) => tokens.length),
)
const previewSize = ref<'auto' | ThemeBreakpoint>('auto')
const breakpointWidths = computed(() =>
  themeBreakpoints.map(({ name, width }) => ({
    name,
    width:
      Number.parseInt(draft.value[mode.value][`--ai-chat-breakpoint-${name}`] ?? '', 10) || width,
  })),
)
const breakpointOrderInvalid = computed(() =>
  breakpointWidths.value.some(
    ({ width }, index, entries) => index > 0 && width <= entries[index - 1].width,
  ),
)
const previewWidth = computed(
  () => breakpointWidths.value.find(({ name }) => name === previewSize.value)?.width,
)
const previewVariables = computed(() => themePreviewVars(draft.value[mode.value]))
const changedCss = computed(() => buildThemeCss(draft.value))
const savedCss = ref(changedCss.value)
const dirty = computed(() => changedCss.value !== savedCss.value)
const includeAll = ref(false)
const css = computed(() =>
  includeAll.value ? buildThemeCss(draft.value, { includeAll: true }) : changedCss.value,
)
const changes = computed(() =>
  modes.reduce((count, entry) => count + Object.keys(draft.value[entry]).length, 0),
)
const status = ref('')
const dialog = ref<HTMLDialogElement>()
const dialogKind = ref<'import' | 'export'>('export')
const codeField = ref<HTMLTextAreaElement>()
const importText = ref('')
const importError = ref('')

const panelWidth = ref(338)
const minWidth = 300
const maxWidth = 720
let dragStart = 0
let startWidth = 0
const clampWidth = (value: number) => Math.max(minWidth, Math.min(maxWidth, value))

onMounted(() => {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const saved = JSON.parse(raw)
      draft.value = readThemeDraft(saved?.draft)
      if (saved?.mode === 'dark') mode.value = 'dark'
      savedCss.value = changedCss.value
    }
    const width = localStorage.getItem(widthKey)
    if (width && Number.isFinite(Number(width))) panelWidth.value = clampWidth(Number(width))
  } catch {
    // The editor remains available if storage is blocked or the saved draft is invalid.
  }
})

function edit(token: ThemeToken, value?: string) {
  const active = draft.value[mode.value]
  if (value === undefined) delete active[token.key]
  else active[token.key] = value
  status.value = ''
}

function groupToggled(event: Event, label: string) {
  if (query.value) return
  const open = (event.currentTarget as HTMLDetailsElement).open
  if (open && !openGroups.value.includes(label)) openGroups.value.push(label)
  if (!open) openGroups.value = openGroups.value.filter((group) => group !== label)
}

function applyPreset(key: ThemePresetKey) {
  const palette = themePresets[key].vars
  for (const appearance of modes) {
    for (const [name, value] of Object.entries(palette)) {
      if (value === themePresets.default.vars[name as keyof typeof palette]) {
        delete draft.value[appearance][name]
      } else {
        draft.value[appearance][name] = value
      }
    }
  }
  status.value = `已应用${themePresets[key].name}`
}

function selectedPreset(key: ThemePresetKey) {
  const defaults = themePresets.default.vars
  return Object.entries(themePresets[key].vars).every(([name, value]) =>
    modes.every(
      (appearance) =>
        (draft.value[appearance][name] ?? defaults[name as keyof typeof defaults]) === value,
    ),
  )
}

function reset() {
  draft.value = emptyDraft()
  status.value = '已恢复亮色和暗色的默认变量'
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ mode: mode.value, draft: draft.value }))
    savedCss.value = changedCss.value
    status.value = '已保存到此浏览器'
  } catch {
    status.value = '浏览器存储不可用，可以复制或下载 CSS'
  }
}

function showDialog(kind: 'import' | 'export') {
  dialogKind.value = kind
  if (kind === 'import') {
    importText.value = ''
    importError.value = ''
  }
  if (!dialog.value?.open) dialog.value?.showModal()
  void nextTick(() => codeField.value?.focus())
}

async function copy() {
  try {
    await navigator.clipboard.writeText(css.value)
    status.value = '已复制 CSS'
  } catch {
    showDialog('export')
    await nextTick()
    codeField.value?.select()
    status.value = '浏览器未允许自动复制，请手动复制选中的 CSS'
  }
}

function download() {
  const url = URL.createObjectURL(new Blob([css.value], { type: 'text/css;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'chatslate-theme.css'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  status.value = '已下载 chatslate-theme.css'
}

function importCss() {
  try {
    const imported = buildOverridesFromCss(importText.value)
    if (!imported) {
      importError.value = '没有找到 :root 或 data-theme 中可导入的主题变量。'
      return
    }
    draft.value = imported
    dialog.value?.close()
    status.value = '已导入 CSS，保存后可在此浏览器恢复'
  } catch {
    importError.value = '无法读取这段 CSS，请检查格式。'
  }
}

function rememberWidth() {
  try {
    localStorage.setItem(widthKey, String(panelWidth.value))
  } catch {
    // Resizing still works for this visit.
  }
}

function startResize(event: PointerEvent) {
  if (event.button !== 0) return
  const handle = event.currentTarget as HTMLElement
  handle.setPointerCapture(event.pointerId)
  dragStart = event.clientX
  startWidth = handle.previousElementSibling?.getBoundingClientRect().width ?? panelWidth.value
}

function resize(event: PointerEvent) {
  if ((event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) {
    panelWidth.value = clampWidth(startWidth + event.clientX - dragStart)
  }
}

function resizeWithKeyboard(event: KeyboardEvent) {
  const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
  if (!direction) return
  event.preventDefault()
  panelWidth.value = clampWidth(panelWidth.value + direction * 20)
  rememberWidth()
}
</script>

<template>
  <main class="theme-builder">
    <PlaygroundIcons />
    <header class="builder-heading">
      <div>
        <h1>主题配置器</h1>
        <p>调整 CSS 变量，在对话中即时预览，再将主题带到你的项目。</p>
      </div>
      <div class="builder-actions">
        <button type="button" class="builder-button" @click="save">保存</button>
        <button type="button" class="builder-button" @click="copy">
          <PlaygroundIcon name="copy" />复制 CSS
        </button>
        <button type="button" class="builder-button builder-button--primary" @click="download">
          下载 CSS
        </button>
      </div>
    </header>

    <div class="builder-status">
      <span :class="{ 'has-changes': dirty }"
        ><i />{{ dirty ? '有未保存的更改' : '更改已同步至预览' }}</span
      >
      <span>{{ changes }} 项修改</span>
      <span class="builder-status__feedback" role="status">{{ status }}</span>
      <a class="builder-status__jump" href="#theme-live-preview">查看预览</a>
    </div>

    <div class="builder-workspace" :style="{ '--editor-width': panelWidth + 'px' }">
      <section class="builder-editor" aria-labelledby="theme-editor-title">
        <div class="builder-editor__top">
          <div class="builder-section-heading">
            <h2 id="theme-editor-title">主题变量</h2>
            <button type="button" class="builder-text-button" :disabled="!changes" @click="reset">
              恢复默认
            </button>
          </div>
          <div class="builder-mode" role="group" aria-label="编辑主题模式">
            <button
              v-for="entry in modes"
              :key="entry"
              type="button"
              :aria-pressed="mode === entry"
              @click="mode = entry"
            >
              <PlaygroundIcon :name="entry === 'light' ? 'sun' : 'moon'" />{{ labels[entry] }}
            </button>
          </div>
          <fieldset class="builder-presets">
            <legend>配色预设</legend>
            <div class="builder-presets__options">
              <button
                v-for="key in presetKeys"
                :key="key"
                type="button"
                :aria-pressed="selectedPreset(key)"
                :style="{ '--preset-color': themePresets[key].vars['--ai-chat-color-accent-500'] }"
                @click="applyPreset(key)"
              >
                <i />{{ themePresets[key].name }}
              </button>
            </div>
          </fieldset>
          <label class="builder-search">
            <PlaygroundIcon name="search" />
            <input
              v-model="search"
              type="search"
              aria-label="搜索变量"
              placeholder="搜索变量名称"
            />
          </label>
        </div>

        <div class="builder-groups">
          <details
            v-for="group in shownGroups"
            :key="group.title"
            class="builder-group"
            :open="!!query || openGroups.includes(group.title)"
            @toggle="groupToggled($event, group.title)"
          >
            <summary>
              <PlaygroundIcon name="chevron" />
              <span>{{ group.title }}</span>
              <span class="builder-group__count">{{ group.tokens.length }}</span>
            </summary>
            <div
              v-if="group.title === '原始·断点'"
              class="builder-breakpoints"
              aria-label="断点起始宽度"
            >
              <span v-for="{ name, width } in breakpointWidths" :key="name">
                <strong>{{ name }}</strong>
                <small>{{ width }}px</small>
              </span>
            </div>
            <p
              v-if="group.title === '原始·断点' && breakpointOrderInvalid"
              class="builder-breakpoint-warning"
            >
              断点应按 sm、md、lg、xl 递增。重叠的区间会合并。
            </p>
            <div class="builder-group__fields">
              <ThemeTokenField
                v-for="token in group.tokens"
                :key="mode + token.key"
                :token="token"
                :mode="mode"
                :value="draft[mode][token.key]"
                :resolved="resolveTokenValue(token, draft, mode)"
                @change="edit(token, $event)"
              />
            </div>
          </details>
          <p v-if="!shownGroups.length" class="builder-empty">没有匹配的变量。</p>
        </div>
      </section>

      <div
        class="builder-resizer"
        role="separator"
        aria-label="调整主题变量编辑区宽度"
        aria-orientation="vertical"
        :aria-valuemin="minWidth"
        :aria-valuemax="maxWidth"
        :aria-valuenow="panelWidth"
        tabindex="0"
        @pointerdown="startResize"
        @pointermove="resize"
        @lostpointercapture="rememberWidth"
        @keydown="resizeWithKeyboard"
      />

      <section id="theme-live-preview" class="builder-stage" aria-labelledby="theme-preview-title">
        <div class="builder-stage__top">
          <div class="builder-stage__title">
            <h2 id="theme-preview-title">实时预览</h2>
            <span>{{ labels[mode] }}</span>
          </div>
          <div class="builder-stage__actions">
            <label class="builder-preview-width">
              <span>预览宽度</span>
              <select v-model="previewSize">
                <option value="auto">自适应</option>
                <option v-for="{ name, width } in breakpointWidths" :key="name" :value="name">
                  {{ name }} · {{ width }}px
                </option>
              </select>
            </label>
            <button type="button" class="builder-text-button" @click="showDialog('import')">
              导入 CSS
            </button>
            <button type="button" class="builder-text-button" @click="showDialog('export')">
              <PlaygroundIcon name="code" />查看 CSS
            </button>
          </div>
        </div>
        <div class="builder-stage__canvas">
          <ThemePreview
            :mode="mode"
            :variables="previewVariables"
            :style="{ width: previewWidth ? `${previewWidth}px` : undefined }"
          />
        </div>
      </section>
    </div>
    <footer class="builder-footer">
      将下载的文件放到项目中，并在组件库样式之后引入。
      <a :href="withBase('/guide/theming')">主题定制指南</a>
    </footer>

    <dialog ref="dialog" class="builder-dialog" aria-labelledby="theme-css-title">
      <div class="builder-section-heading">
        <h2 id="theme-css-title">{{ dialogKind === 'export' ? '主题 CSS' : '导入主题 CSS' }}</h2>
        <form method="dialog">
          <button class="builder-icon-button" aria-label="关闭">
            <PlaygroundIcon name="close" />
          </button>
        </form>
      </div>
      <template v-if="dialogKind === 'export'">
        <p>把这段样式存为 CSS 文件，在组件库样式之后引入。</p>
        <textarea ref="codeField" aria-label="主题 CSS 源码" :value="css" readonly />
        <div class="builder-dialog__actions">
          <label class="builder-checkbox"
            ><input v-model="includeAll" type="checkbox" />导出全部变量</label
          >
          <div class="builder-actions">
            <button type="button" class="builder-button" @click="copy">复制 CSS</button>
            <button type="button" class="builder-button builder-button--primary" @click="download">
              下载 CSS
            </button>
          </div>
        </div>
        <p class="builder-dialog__feedback" role="status">{{ status }}</p>
      </template>
      <form v-else class="builder-import" @submit.prevent="importCss">
        <p>粘贴主题 CSS，导入后将替换当前亮色和暗色配置。</p>
        <textarea
          ref="codeField"
          v-model="importText"
          aria-label="待导入的 CSS"
          spellcheck="false"
        />
        <p v-if="importError" class="builder-dialog__feedback" role="alert">{{ importError }}</p>
        <div class="builder-dialog__actions">
          <button
            type="submit"
            class="builder-button builder-button--primary"
            :disabled="!importText.trim()"
          >
            导入并预览
          </button>
        </div>
      </form>
    </dialog>
  </main>
</template>

<style scoped src="./theme-builder.css"></style>
