import { expect, test } from '@playwright/test'

test('发送并停止回复后，切换会话会保留消息和各自的草稿', async ({ page }) => {
  const sample = '设计 Vue 聊天输入区'
  const message = '验证会话切换'
  const draft = page.getByRole('textbox', { name: '消息' })
  const history = page.getByRole('navigation', { name: '会话历史' })
  const stop = page.getByRole('button', { name: '停止回复' })

  await page.goto('/playground')
  await expect(page.getByRole('heading', { name: sample })).toBeVisible()
  await expect(draft).toHaveValue('帮我补一版移动端的输入区。')
  await page.getByRole('button', { name: '新建对话' }).click()
  await expect(draft).toBeEmpty()
  await draft.fill(message)
  await page.getByRole('button', { name: '发送消息' }).click()
  await expect(history.getByRole('button', { name: message })).toHaveAttribute(
    'aria-current',
    'true',
  )
  await expect(stop).toBeVisible()
  await expect(page.getByText(/^收到，/)).toBeVisible()
  await stop.click()
  await expect(stop).toHaveCount(0)
  await expect(page.getByText(/^收到，/)).toBeVisible()
  await expect(page.getByText(/你可以继续输入草稿/)).toHaveCount(0)
  await expect(draft).toBeFocused()
  await draft.fill('这个草稿只属于新对话')

  await page.keyboard.press('Control+k')
  const search = page.getByRole('searchbox', { name: '搜索会话标题' })
  await expect(search).toBeFocused()
  await search.fill(sample)
  await search.press('Enter')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: sample })).toBeVisible()
  await expect(draft).toHaveValue('帮我补一版移动端的输入区。')
  await expect(page.getByRole('region', { name: '对话内容' })).toBeFocused()

  await history.getByRole('button', { name: message }).click()
  await expect(page.getByRole('heading', { name: message })).toBeVisible()
  await expect(draft).toHaveValue('这个草稿只属于新对话')
  await expect(page.getByText(/^收到，/)).toBeVisible()
})

test('旧入口的移动侧栏和输入菜单保持可操作', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 })
  await page.goto('/demo/playground')
  const sidebar = page.getByRole('button', { name: '打开侧栏' })

  await sidebar.click()
  await expect(page.getByRole('button', { name: '收起侧栏' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(sidebar).toBeFocused()
  await expect(sidebar).toHaveAttribute('aria-expanded', 'false')

  const attachment = page.getByRole('button', { name: '添加附件' })
  await attachment.click()
  const file = page.getByRole('button', { name: '添加示例文件' })
  await expect(file).toBeFocused()
  await file.click()
  await expect(page.getByText('项目需求.md')).toBeVisible()
  await expect(attachment).toBeFocused()
  await expect(attachment).toHaveAttribute('aria-expanded', 'false')

  const theme = page.getByRole('button', { name: '深色主题' })
  const previous = await theme.getAttribute('aria-pressed')
  await theme.click()
  await expect(theme).toHaveAttribute('aria-pressed', previous === 'true' ? 'false' : 'true')
})
