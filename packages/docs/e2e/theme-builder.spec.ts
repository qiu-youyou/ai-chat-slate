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
