import { expect, test } from '@playwright/test'

test('语言下拉框默认中文，切换后同步更新界面并保留草稿', async ({ page }) => {
  await page.goto('/playground')
  const language = page.getByRole('combobox')
  await expect(language).toHaveValue('zh-CN')
  await expect(page.getByRole('heading', { name: '设计 Vue 聊天输入区' })).toBeVisible()

  const draft = page.getByRole('textbox', { name: '消息' })
  await draft.fill('保留这条草稿')
  await language.selectOption('en')

  await expect(page.getByRole('heading', { name: 'Design a Vue chat composer' })).toBeVisible()
  const englishDraft = page.getByRole('textbox', { name: 'Message' })
  await expect(englishDraft).toHaveValue('保留这条草稿')
  await expect(englishDraft).toHaveAttribute('placeholder', 'Type a message to continue…')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Standard reply' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible()
  await page.getByRole('button', { name: 'Search conversations' }).click()
  await expect(page.getByRole('searchbox', { name: 'Search conversation titles' })).toBeFocused()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'New chat' }).click()
  await expect(
    page.getByRole('heading', { name: 'What would you like to chat about?' }),
  ).toBeVisible()

  await page.reload()
  await expect(language).toHaveValue('en')
  await language.selectOption('zh-CN')
  await expect(page.getByRole('heading', { name: '设计 Vue 聊天输入区' })).toBeVisible()
})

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

test('旧入口的移动侧栏、文件选择和输入菜单保持可操作', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 })
  await page.goto('/demo/playground')
  const sidebar = page.getByRole('button', { name: '打开侧栏' })

  await sidebar.click()
  await expect(page.getByRole('button', { name: '收起侧栏' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(sidebar).toBeFocused()
  await expect(sidebar).toHaveAttribute('aria-expanded', 'false')

  const attachment = page.getByRole('button', { name: '添加附件' })
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), attachment.click()])
  await chooser.setFiles({
    name: '项目需求.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from('需求'),
  })
  await expect(page.getByRole('list', { name: '待发送附件' })).toContainText('项目需求.md')
  const textarea = page.getByRole('textbox', { name: '消息' })
  const send = page.getByRole('button', { name: '发送消息' })
  const textareaBox = (await textarea.boundingBox())!
  const sendBox = (await send.boundingBox())!
  const toolsBox = (await attachment.boundingBox())!
  expect(sendBox.x + sendBox.width).toBeCloseTo(textareaBox.x + textareaBox.width, 0)
  expect(sendBox.y).toBeGreaterThanOrEqual(textareaBox.y + textareaBox.height)
  expect(toolsBox.y).toBeCloseTo(sendBox.y, 0)
  for (const label of ['标准回复', 'Slate Mock'] as const) {
    const button = page.getByRole('button', { name: new RegExp(label) }).first()
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  }
  await expect(page.locator('.VPNav')).toBeVisible()

  const theme = page.getByRole('button', { name: '深色主题' })
  const previous = await theme.getAttribute('aria-pressed')
  await theme.click()
  await expect(theme).toHaveAttribute('aria-pressed', previous === 'true' ? 'false' : 'true')
})

test('本地图片可放大，粘贴和拖拽追加附件，发送时保留消息图片', async ({ page }) => {
  await page.goto('/playground')
  await page.getByRole('button', { name: '新建对话' }).click()
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="blue"/></svg>'
  const [imageChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: '添加图片' }).click(),
  ])
  expect(imageChooser.isMultiple()).toBe(true)
  await imageChooser.setFiles(
    ['缩略图.svg', '第二张.svg'].map((name) => ({
      name,
      mimeType: 'image/svg+xml',
      buffer: Buffer.from(svg),
    })),
  )

  const staged = page.getByRole('list', { name: '待发送附件' })
  await expect(staged.getByRole('listitem')).toHaveCount(2)
  const preview = staged.getByRole('button', { name: '查看大图：缩略图.svg' })
  const thumbnail = (await preview.boundingBox())!
  const remove = (await staged.getByRole('button', { name: '移除 缩略图.svg' }).boundingBox())!
  expect(thumbnail.width).toBeLessThan(56)
  expect(remove.x + remove.width).toBeLessThanOrEqual(thumbnail.x + thumbnail.width)
  const send = page.getByRole('button', { name: '发送消息' })
  await expect(send).toHaveCSS('height', '38px')
  await preview.click()
  const dialog = page.getByRole('dialog', { name: '图片预览' })
  await expect(dialog.getByRole('img', { name: '缩略图.svg' })).toBeVisible()
  await expect(dialog.getByText('1 / 2')).toBeVisible()
  await dialog.getByRole('button', { name: '下一张' }).click()
  await expect(dialog.getByRole('img', { name: '第二张.svg' })).toBeVisible()
  await expect(dialog.getByText('2 / 2')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('img', { name: '缩略图.svg' })).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.getByRole('img', { name: '第二张.svg' })).toBeVisible()
  await dialog.getByRole('button', { name: '上一张' }).click()
  await expect(dialog.getByRole('img', { name: '缩略图.svg' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(preview).toBeFocused()

  const textarea = page.getByRole('textbox', { name: '消息' })
  await textarea.evaluate((element, source) => {
    const clipboard = new DataTransfer()
    clipboard.items.add(new File([source], '粘贴图片.svg', { type: 'image/svg+xml' }))
    element.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: clipboard, bubbles: true, cancelable: true }),
    )
  }, svg)
  await expect(staged.getByRole('listitem')).toHaveCount(3)
  await textarea.evaluate((element) => {
    const drop = new DataTransfer()
    drop.items.add(new File(['正文'], '拖入文件.txt', { type: 'text/plain' }))
    element.dispatchEvent(
      new DragEvent('drop', { dataTransfer: drop, bubbles: true, cancelable: true }),
    )
  })
  await expect(staged.getByRole('listitem')).toHaveCount(4)
  await staged.getByRole('button', { name: '移除 第二张.svg' }).click()
  await expect(staged.getByRole('listitem')).toHaveCount(3)

  const history = page.getByRole('navigation', { name: '会话历史' })
  await history.getByRole('button', { name: '设计 Vue 聊天输入区' }).click()
  await expect(staged).toBeHidden()
  await page.getByRole('button', { name: '新建对话' }).click()
  await expect(staged.getByRole('listitem')).toHaveCount(3)
  await textarea.fill('  多行代码')
  await textarea.press('End')
  await textarea.press('Enter')
  await textarea.pressSequentially('line 2')
  await expect(textarea).toHaveValue('  多行代码\nline 2')
  await textarea.press('Alt+Enter')
  await expect(staged).toBeHidden()
  const thread = page.getByRole('region', { name: '对话内容' })
  const sentImage = thread.getByRole('img', { name: '缩略图.svg' })
  await expect
    .poll(() => sentImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(16)
  await expect(thread.getByText('拖入文件.txt', { exact: true })).toBeVisible()
  await history.getByRole('button', { name: '设计 Vue 聊天输入区' }).click()
  await history.getByRole('button', { name: /多行代码/ }).click()
  await expect
    .poll(() => sentImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(16)
})
