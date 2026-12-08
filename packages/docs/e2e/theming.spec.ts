import { expect, test } from '@playwright/test'

test('组件主题读取默认值和宿主覆盖，按钮文字独立于用户气泡', async ({ page }) => {
  await page.goto('/guide/theming')
  const button = page.getByRole('button', { name: '品牌色按钮' })
  await expect(button).toHaveCSS('background-color', 'rgb(15, 118, 110)')

  await button.evaluate((element) => {
    const host = element.parentElement!
    host.style.setProperty('--ai-chat-primary', 'initial')
    host.style.setProperty('--ai-chat-user-bubble-text-color', '#000000')
  })
  await expect(button).toHaveCSS('background-color', 'rgb(98, 101, 241)')
  await expect(button).toHaveCSS('color', 'rgb(255, 255, 255)')

  await button.evaluate((element) => {
    element.parentElement!.style.setProperty('--ai-chat-button-text-color', '#111827')
  })
  await expect(button).toHaveCSS('color', 'rgb(17, 24, 39)')
})
