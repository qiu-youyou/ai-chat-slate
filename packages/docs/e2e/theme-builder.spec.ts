import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('实时预览分别编辑的亮暗变量，保存、复制、下载并回导同一份 CSS', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/theme-builder')

  const preview = page.locator('.theme-preview')
  const badge = page.locator('.theme-preview__mark')
  const search = page.getByRole('searchbox', { name: '搜索变量' })
  const accent = page.getByRole('textbox', { name: '主色', exact: true })

  await expect(preview).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: '自然绿' }).click()
  await expect(badge).toHaveCSS('background-color', 'rgb(5, 150, 105)')
  await accent.fill('#c2410c')
  await expect(badge).toHaveCSS('background-color', 'rgb(194, 65, 12)')

  await page.getByRole('button', { name: '暗色', exact: true }).click()
  await expect(preview).toHaveAttribute('data-theme', 'dark')
  await expect(badge).toHaveCSS('background-color', 'rgb(52, 211, 153)')
  await search.fill('--ai-chat-color-bg-primary')
  await page.getByRole('textbox', { name: '对话背景', exact: true }).fill('#252535')
  await expect(preview).toHaveCSS('background-color', 'rgb(37, 37, 53)')
  await page.getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.locator('.builder-status').getByRole('status')).toHaveText('已保存到此浏览器')
  await page.reload()
  await expect(preview).toHaveAttribute('data-theme', 'dark')
  await expect(preview).toHaveCSS('background-color', 'rgb(37, 37, 53)')

  await page.getByRole('button', { name: '复制 CSS', exact: true }).click()
  const css = await page.evaluate(() => navigator.clipboard.readText())
  expect(css).toContain('--ai-chat-color-accent-500: #c2410c;')
  expect(css).toContain('--ai-chat-color-bg-primary: #252535;')
  const pendingDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: '下载 CSS', exact: true }).click()
  const download = await pendingDownload
  expect(download.suggestedFilename()).toBe('chatslate-theme.css')
  expect(await readFile((await download.path())!, 'utf8')).toBe(css)

  await page.getByRole('button', { name: '恢复默认', exact: true }).click()
  await expect(preview).toHaveCSS('background-color', 'rgb(24, 28, 38)')
  await page.getByRole('button', { name: '导入 CSS', exact: true }).click()
  await page.getByRole('textbox', { name: '待导入的 CSS' }).fill(css)
  await page.getByRole('button', { name: '导入并预览' }).click()
  await expect(preview).toHaveCSS('background-color', 'rgb(37, 37, 53)')
  await page.getByRole('button', { name: '亮色', exact: true }).click()
  await expect(badge).toHaveCSS('background-color', 'rgb(194, 65, 12)')
  await expect(preview).toHaveCSS('background-color', 'rgb(255, 255, 255)')
})

test('导出的差量样式在宿主的独立主题容器中生效', async ({ page }) => {
  await page.goto('/theme-builder')
  const preview = page.locator('.theme-preview')
  await page.getByRole('searchbox', { name: '搜索变量' }).fill('--ai-chat-color-bg-primary')
  await page.getByRole('textbox', { name: '对话背景', exact: true }).fill('#eff6ff')
  await page.getByRole('button', { name: '查看 CSS', exact: true }).click()
  const source = page.getByRole('textbox', { name: '主题 CSS 源码' })
  const css = await source.inputValue()
  expect(css).toContain('--ai-chat-color-bg-primary: #eff6ff;')
  expect(css).toContain('--ai-chat-color-bg-primary: initial;')
  await page.getByRole('checkbox', { name: '导出全部变量' }).check()
  expect(await source.inputValue()).toContain('--ai-chat-code-copy-size: 44px;')

  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '恢复默认', exact: true }).click()
  await expect(preview).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await page.addStyleTag({ content: css })
  await expect(preview).toHaveCSS('background-color', 'rgb(239, 246, 255)')
  await page.getByRole('button', { name: '暗色', exact: true }).click()
  await expect(preview).toHaveCSS('background-color', 'rgb(24, 28, 38)')
})

test('桌面配置器铺满文档导航下方的视口', async ({ page }) => {
  await page.goto('/theme-builder')
  await expect(page.getByRole('banner').getByRole('link', { name: 'AI Chatslate' })).toBeVisible()

  for (const viewport of [
    { width: 1920, height: 1080 },
    { width: 900, height: 650 },
    { width: 1280, height: 560 },
  ]) {
    await page.setViewportSize(viewport)
    const layout = await page.locator('.theme-builder').evaluate((builder) => {
      const bounds = builder.getBoundingClientRect()
      const nav = document.querySelector('.VPNav')!.getBoundingClientRect()
      const workspace = builder.querySelector('.builder-workspace')!.getBoundingClientRect()
      return {
        top: Math.round(bounds.top),
        navBottom: Math.round(nav.bottom),
        bottom: Math.round(bounds.bottom),
        workspaceWidth: Math.round(workspace.width),
        pageHeight: document.documentElement.scrollHeight,
      }
    })

    expect(layout.top).toBe(layout.navBottom)
    expect(layout.bottom).toBe(viewport.height)
    expect(layout.workspaceWidth).toBe(viewport.width)
    expect(layout.pageHeight).toBe(viewport.height)
  }
})

test('按令牌层级分组，展开后可同时使用数值框和滑块', async ({ page }) => {
  await page.goto('/theme-builder')
  await page.getByText('原始·圆角', { exact: true }).click()
  const radius = page.getByRole('textbox', { name: '小圆角', exact: true })
  const slider = page.getByRole('slider', { name: '小圆角滑块', exact: true })
  await expect(radius).toBeVisible()
  await expect(slider).toBeVisible()
  await expect(page.getByRole('textbox', { name: '等宽字体', exact: true })).toBeHidden()
  await slider.press('ArrowRight')
  await expect(radius).toHaveValue('9px')

  await page.getByRole('searchbox', { name: '搜索变量' }).fill('语义·背景')
  await expect(page.getByRole('textbox', { name: '对话背景', exact: true })).toBeVisible()
})

test('用户和助手气泡圆角均可通过滑块实时调整', async ({ page }) => {
  await page.goto('/theme-builder')
  const search = page.getByRole('searchbox', { name: '搜索变量' })
  await search.fill('气泡圆角')

  const preview = page.locator('.theme-preview')
  const assistantBubble = preview.locator('.ai-chat-bubble--assistant .ai-chat-bubble__content')
  const userBubble = preview.locator('article.ai-chat-message--user .ai-chat-message-content')
  const assistantSlider = page.getByRole('slider', { name: '助手气泡圆角滑块' })
  const userSlider = page.getByRole('slider', { name: '用户气泡圆角滑块' })
  const userRadius = page.getByRole('textbox', { name: '用户气泡圆角', exact: true })

  await expect(assistantSlider).toHaveValue('12')
  await expect(userSlider).toHaveValue('17')
  await assistantSlider.press('ArrowRight')
  await expect(assistantBubble).toHaveCSS('border-radius', '13px')
  await userSlider.press('ArrowRight')
  await expect(userRadius).toHaveValue('18px')
  await expect(userBubble).toHaveCSS('border-radius', '18px')

  await userRadius.fill('20px 20px 6px 20px')
  await expect(userSlider).toHaveValue('20')
  await expect(userBubble).toHaveCSS('border-radius', '20px 20px 6px')
  await page.getByRole('button', { name: '恢复用户气泡圆角默认值' }).click()
  await expect(userSlider).toHaveValue('17')
  await expect(userBubble).toHaveCSS('border-bottom-right-radius', '5px')
})

test('动画、响应式断点和状态色在真实预览中生效', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/theme-builder')
  const preview = page.locator('.theme-preview')
  const search = page.getByRole('searchbox', { name: '搜索变量' })
  await expect(preview).toHaveAttribute('data-ai-chat-size', 'md')

  await search.fill('--ai-chat-breakpoint-lg')
  await page.getByRole('textbox', { name: 'lg 起始宽度', exact: true }).fill('800px')
  await expect(preview).toHaveAttribute('data-ai-chat-size', 'lg')
  await page.getByLabel('预览宽度').selectOption('sm')
  await expect(preview).toHaveCSS('width', '480px')
  await expect(preview).toHaveAttribute('data-ai-chat-size', 'sm')
  await expect(preview.locator('article.ai-chat-message--assistant')).toHaveAttribute(
    'data-layout',
    'stacked',
  )

  await search.fill('原始·动画')
  await page.getByRole('textbox', { name: '动画 快', exact: true }).fill('0.3s')
  await page.getByRole('textbox', { name: '动画 常规', exact: true }).fill('0.8s')
  await page.getByRole('textbox', { name: '缓动函数', exact: true }).fill('linear')
  const motion = page.getByRole('button', { name: '预览动画', exact: true })
  await motion.click()
  await expect(motion).toHaveAttribute('aria-pressed', 'true')
  await expect(motion.locator('i')).toHaveCSS('transition-duration', '0.8s')
  await expect(preview.getByRole('button', { name: '清空' })).toHaveCSS(
    'transition-duration',
    '0.3s, 0.3s, 0.3s',
  )
  await expect(motion.locator('i')).toHaveCSS('transition-timing-function', 'linear')

  await search.fill('--ai-chat-color-error')
  await page.getByRole('textbox', { name: '错误色', exact: true }).fill('#7c3aed')
  await expect(preview.getByText('错误', { exact: true })).toHaveCSS('color', 'rgb(124, 58, 237)')
  await page.getByRole('button', { name: '查看 CSS', exact: true }).click()
  const css = await page.getByRole('textbox', { name: '主题 CSS 源码' }).inputValue()
  expect(css).toContain('--ai-chat-breakpoint-lg: 800px;')
  expect(css).toContain('--ai-chat-duration-normal: 0.8s;')
  expect(css).toContain('--ai-chat-color-error: #7c3aed;')

  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '恢复默认', exact: true }).click()
  await page.getByLabel('预览宽度').selectOption('auto')
  await expect(preview).toHaveAttribute('data-ai-chat-size', 'md')
  await page.addStyleTag({ content: css })
  await expect(preview).toHaveAttribute('data-ai-chat-size', 'lg')
  await expect(motion.locator('i')).toHaveCSS('transition-duration', '0.8s')
  await expect(preview.getByText('错误', { exact: true })).toHaveCSS('color', 'rgb(124, 58, 237)')
})

test('窄屏可直接跳到可操作的聊天预览', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/theme-builder')
  await page.getByRole('link', { name: '查看预览', exact: true }).click()
  const preview = page.getByRole('region', { name: '主题预览对话' })
  await expect(preview.getByText('帮我给春日露台配一组自然的颜色。')).toBeInViewport()
  await page.getByRole('textbox', { name: '预览消息' }).fill('移动端预览')
  await page.getByRole('button', { name: '发送消息', exact: true }).click()
  await expect(preview.getByText('移动端预览')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test.describe('Mermaid 配色', () => {
  test.beforeEach(async ({ page }) => {
    // Keep these checks independent of the preview server's compression of the large iframe document.
    const html = await readFile(new URL('../.vitepress/dist/mermaid-preview.html', import.meta.url))
    await page.route('**/mermaid-preview.html', (route) =>
      route.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }),
    )
  })

  test('已展开的 Mermaid 图示跟随主色和独立的图表强调色', async ({ page }) => {
    await page.goto('/theme-builder')
    await page.getByRole('button', { name: '预览图示', exact: true }).click()

    const diagram = page.frameLocator('iframe[title="Mermaid 图示预览"]')
    const node = diagram.locator('.node rect').first()
    const edge = diagram.locator('.flowchart-link').first()
    await expect(node).toHaveCSS('stroke', 'rgb(98, 101, 241)')
    const path = await edge.getAttribute('d')

    const search = page.getByRole('searchbox', { name: '搜索变量' })
    await search.fill('--ai-chat-color-accent-500')
    const primary = page.getByRole('textbox', { name: '主色', exact: true })
    await primary.fill('#0f766e')
    await expect(node).toHaveCSS('fill', 'rgb(226, 239, 238)')
    await expect(edge).toHaveCSS('stroke', 'rgb(15, 118, 110)')
    await expect(edge).toHaveAttribute('d', path!)

    await search.fill('--ai-chat-diagram-accent')
    await page.getByRole('textbox', { name: '图表强调色', exact: true }).fill('#b45309')
    await expect(node).toHaveCSS('stroke', 'rgb(180, 83, 9)')
    await search.fill('--ai-chat-color-accent-500')
    await primary.fill('#7c3aed')
    await expect(edge).toHaveCSS('stroke', 'rgb(180, 83, 9)')
    await search.fill('--ai-chat-diagram-accent')
    await page.getByRole('button', { name: '恢复图表强调色默认值', exact: true }).click()
    await expect(edge).toHaveCSS('stroke', 'rgb(124, 58, 237)')
  })

  test('图源声明的 Mermaid 颜色优先于主题默认色', async ({ page }) => {
    await page.goto('/theme-builder')
    await page.evaluate(() => {
      const frame = document.createElement('iframe')
      frame.title = '显式配色图示'
      frame.sandbox.add('allow-scripts')
      frame.src = '/mermaid-preview.html'
      frame.addEventListener(
        'load',
        () => {
          const channel = new MessageChannel()
          frame.contentWindow!.postMessage(
            {
              type: 'aichatslate:mermaid:init',
              theme: 'light',
              accent: '#0f766e',
              source: [
                'flowchart LR',
                '  A[布艺] --> B[器皿]',
                '  classDef featured fill:#ffeeaa,stroke:#aa5500',
                '  class A featured',
                '  linkStyle 0 stroke:#cc1177',
              ].join('\n'),
            },
            '*',
            [channel.port2],
          )
        },
        { once: true },
      )
      document.body.append(frame)
    })

    const diagram = page.frameLocator('iframe[title="显式配色图示"]')
    await expect(diagram.locator('.node.featured > rect.label-container')).toHaveCSS(
      'fill',
      'rgb(255, 238, 170)',
    )
    await expect(diagram.locator('.node.featured > rect.label-container')).toHaveCSS(
      'stroke',
      'rgb(170, 85, 0)',
    )
    await expect(diagram.locator('.node:not(.featured) > rect.label-container')).toHaveCSS(
      'stroke',
      'rgb(15, 118, 110)',
    )
    await expect(diagram.locator('.flowchart-link')).toHaveCSS('stroke', 'rgb(204, 17, 119)')
  })
})
