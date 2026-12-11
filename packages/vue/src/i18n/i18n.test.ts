import { mount } from '@vue/test-utils'
import { createSSRApp, defineComponent, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import Conversation from '../conversation/Conversation.vue'
import ConversationContent from '../conversation/ConversationContent.vue'
import Message from '../message/Message.vue'
import InputArea from '../prompt-input/InputArea.vue'
import LanguageToggle from '../shared/LanguageToggle.vue'
import { aiChatI18nKey, createAiChatI18n, provideAiChatI18n } from './index'

const Chat = defineComponent({
  setup: () => () =>
    h(Conversation, null, {
      default: () => [
        h(ConversationContent),
        h(InputArea),
        h(Message, { from: 'assistant', actionsMode: 'always' }),
      ],
    }),
})

describe('AI Chat i18n', () => {
  it('uses the ancestor locale in Conversation and updates already mounted labels', async () => {
    const i18n = createAiChatI18n({ locale: 'en' })
    const wrapper = mount(
      defineComponent({
        setup() {
          provideAiChatI18n(i18n)
          return () => [h(LanguageToggle), h(Chat)]
        },
      }),
    )

    expect(wrapper.get('[role="log"]').attributes('aria-label')).toBe('Conversation')
    expect(wrapper.get('textarea').attributes('aria-label')).toBe('Message')
    expect(wrapper.get('textarea').attributes('placeholder')).toContain('Type a message')
    expect(wrapper.find('[aria-label="Like reply"]').exists()).toBe(true)

    await wrapper.get('select').setValue('zh-CN')

    expect(i18n.global.locale.value).toBe('zh-CN')
    expect(wrapper.get('[role="log"]').attributes('aria-label')).toBe('对话内容')
    expect(wrapper.get('textarea').attributes('aria-label')).toBe('消息')
    expect(wrapper.get('textarea').attributes('placeholder')).toContain('输入消息')
    expect(wrapper.find('[aria-label="赞同回复"]').exists()).toBe(true)
    wrapper.unmount()
  })

  it('shares the default locale within an app and isolates other apps', async () => {
    const root = defineComponent({ setup: () => () => [h(LanguageToggle), h(Chat)] })
    const first = mount(root)
    const second = mount(root)

    expect(first.get('select').element.value).toBe('zh-CN')
    await first.get('select').setValue('en')

    expect(first.get('textarea').attributes('aria-label')).toBe('Message')
    expect(second.get('textarea').attributes('aria-label')).toBe('消息')
    first.unmount()
    second.unmount()
  })

  it('switches to a registered custom locale from the shared selector', async () => {
    const i18n = createAiChatI18n()
    i18n.global.setLocaleMessage('fr', {
      ...i18n.global.getLocaleMessage('en'),
      promptInput: { ...i18n.global.getLocaleMessage('en').promptInput, label: 'Votre message' },
    })
    const wrapper = mount(
      defineComponent({
        setup() {
          provideAiChatI18n(i18n)
          return () => [
            h(LanguageToggle, {
              locales: [
                { value: 'zh-CN', label: '简体中文' },
                { value: 'fr', label: 'Français' },
              ],
            }),
            h(Chat),
          ]
        },
      }),
    )

    expect(wrapper.findAll('option').map((option) => option.text())).toEqual([
      '简体中文',
      'Français',
    ])
    await wrapper.get('select').setValue('fr')

    expect(i18n.global.locale.value).toBe('fr')
    expect(wrapper.get('textarea').attributes('aria-label')).toBe('Votre message')

    i18n.global.setLocaleMessage('fr', { promptInput: { label: 'Message en français' } })
    await nextTick()
    expect(wrapper.get('textarea').attributes('aria-label')).toBe('Message en français')

    const { setAiChatLocale } = i18n
    setAiChatLocale('zh-CN')
    await nextTick()

    expect(wrapper.get('select').element.value).toBe('zh-CN')
    expect(wrapper.get('textarea').attributes('aria-label')).toBe('消息')
    wrapper.unmount()
  })

  it('emits a requested locale while the host controls the selected value', async () => {
    const i18n = createAiChatI18n()
    const wrapper = mount(LanguageToggle, {
      props: { modelValue: 'zh-CN' },
      global: { provide: { [aiChatI18nKey]: i18n } },
    })

    await wrapper.get('select').setValue('en')

    expect(wrapper.emitted('update:modelValue')).toEqual([['en']])
    expect(wrapper.get('select').element.value).toBe('zh-CN')
    expect(i18n.global.locale.value).toBe('zh-CN')

    await wrapper.setProps({ modelValue: 'en' })

    expect(wrapper.get('select').element.value).toBe('en')
    expect(i18n.global.locale.value).toBe('zh-CN')
    wrapper.unmount()
  })

  it('renders the selected option on the server', async () => {
    const app = createSSRApp({
      setup: () => () => h(LanguageToggle, { modelValue: 'en' }),
    })

    const html = await renderToString(app)
    expect(html).toMatch(/<option(?=[^>]*value="en")(?=[^>]*selected)/)
    expect(html).not.toMatch(/<option(?=[^>]*value="zh-CN")(?=[^>]*selected)/)
  })

  it('keeps scoped message overrides out of other instances and SSR requests', async () => {
    const configured = defineComponent({
      setup() {
        const i18n = createAiChatI18n({ locale: 'en' })
        i18n.global.mergeLocaleMessage('en', { promptInput: { label: 'Ask a question' } })
        provideAiChatI18n(i18n)
        return () => h(Chat)
      },
    })
    const [custom, defaults] = await Promise.all([
      renderToString(createSSRApp(configured)),
      renderToString(createSSRApp(Chat)),
    ])

    expect(custom).toContain('aria-label="Ask a question"')
    expect(defaults).toContain('aria-label="消息"')
    expect(createAiChatI18n({ locale: 'en' }).global.t('promptInput.label')).toBe('Message')
  })

  it('reacts to programmatic changes and preserves explicit props', async () => {
    const i18n = createAiChatI18n()
    const wrapper = mount(InputArea, {
      props: { placeholder: 'Custom placeholder' },
      global: { provide: { [aiChatI18nKey]: i18n } },
    })

    i18n.global.locale.value = 'en'
    await nextTick()

    expect(wrapper.get('textarea').attributes('aria-label')).toBe('Message')
    expect(wrapper.get('textarea').attributes('placeholder')).toBe('Custom placeholder')
    wrapper.unmount()
  })
})
