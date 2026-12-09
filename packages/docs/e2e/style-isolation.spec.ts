import { expect, test } from '@playwright/test'

test('宿主主题属性只改变聊天组件的亮暗外观', async ({ page }) => {
  await page.goto('/theme-builder')
  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'dark'
    const fixture = document.createElement('section')
    fixture.innerHTML = `
      <input id="host-input">
      <button id="standalone-chat-button" class="ai-chat-button">Standalone</button>
      <div data-theme="light" data-ai-chat-theme>
        <button id="light-chat-button" class="ai-chat-button">Light</button>
        <div data-theme="dark">
          <button id="dark-chat-button" class="ai-chat-button">Dark</button>
        </div>
      </div>
    `
    document.body.append(fixture)
  })

  await expect(page.locator('html')).toHaveCSS('color-scheme', 'normal')
  await expect(page.locator('#host-input')).toHaveCSS('color-scheme', 'normal')
  await expect(page.locator('#standalone-chat-button')).toHaveCSS('color-scheme', 'dark')
  await expect(page.locator('#light-chat-button')).toHaveCSS('color-scheme', 'light')
  await expect(page.locator('#dark-chat-button')).toHaveCSS('color-scheme', 'dark')

  const preview = page.locator('.theme-preview')
  await expect(preview).toHaveCSS('color-scheme', 'light')
  await page.getByRole('button', { name: '暗色', exact: true }).click()
  await expect(preview).toHaveCSS('color-scheme', 'dark')
})

test('公式样式和计数器限制在 Markdown 内', async ({ page }) => {
  await page.goto('/playground')
  await page.getByRole('button', { name: '公式和图示', exact: true }).click()
  const formula = page.locator('.ai-chat-math .katex').first()
  await expect(formula).toHaveCSS('font-family', /AIChat-KaTeX_Main/)

  await page.evaluate(() => {
    const host = document.createElement('span')
    host.id = 'host-math'
    host.className = 'katex'
    host.textContent = 'Host'
    document.body.append(host)
  })

  await expect(page.locator('#host-math')).not.toHaveCSS('font-family', /AIChat-KaTeX_Main/)
  await expect(page.locator('body')).not.toHaveCSS('counter-reset', /katexEqnNo/)
  const renderer = page
    .locator('.ai-chat-markdown')
    .filter({ has: page.locator('.ai-chat-math .katex') })
  await expect(renderer.first()).toHaveCSS('counter-reset', /katexEqnNo/)
})

test('聊天重置限于组件子树，宿主可以覆盖组件属性和令牌', async ({ page }) => {
  await page.goto('/theme-builder')
  const preview = page.locator('.theme-preview')
  const button = preview.getByRole('button', { name: '清空' })
  await expect(button).toHaveCSS('min-height', '40px')
  await preview.evaluate((element) => {
    const child = document.createElement('span')
    child.id = 'chat-box'
    element.append(child)
    const host = document.createElement('span')
    host.id = 'host-box'
    host.className = 'ai-button'
    element.after(host)
  })
  await page.addStyleTag({
    content: `
      @layer vitepress-reset {
        #host-box, #chat-box { box-sizing: content-box; }
      }
      #host-box { min-height: 11px; }
      .theme-preview { --ai-chat-button-radius: 23px; }
      .theme-preview button { min-height: 31px; }
    `,
  })

  const host = page.locator('#host-box')
  await expect(host).toHaveCSS('box-sizing', 'content-box')
  await expect(host).toHaveCSS('min-height', '11px')
  await expect(page.locator('#chat-box')).toHaveCSS('box-sizing', 'border-box')
  await expect(button).toHaveCSS('border-radius', '23px')
  await expect(button).toHaveCSS('min-height', '31px')
})
