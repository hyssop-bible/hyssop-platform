const {chromium} = require('playwright')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const assert = require('node:assert/strict')
const file = require('node:url').pathToFileURL(path.resolve(__dirname, '..', '우슬초 통합 플랫폼.html')).href
const out = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'hyssop-login-'))
fs.mkdirSync(out, {recursive: true})

const sizes = [[1440, 956], [390, 870], [320, 720], [768, 1024], [1024, 870]]
const homes = {
  admin: 'A01',
  teacher: 'T01',
  'parent-a': 'P01',
  'parent-b': 'P01',
  'student-a': 'S01',
  'student-b': 'S01',
}

async function main() {
  const browser = await chromium.launch({headless: true, channel: 'chrome'})
  const errors = []
  try {
    for (const [width, height] of sizes) {
      const touch = width < 900
      const page = await browser.newPage({
        offline: true, viewport: {width, height},
        isMobile: touch, hasTouch: touch, reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(3500)
      page.on('pageerror', error => errors.push([width, 'pageerror', error.message]))
      page.on('console', message => {
        if (message.type() === 'error') errors.push([width, 'console', message.text()])
      })
      page.on('request', request => {
        if (/^https?:/i.test(request.url())) errors.push([width, 'request', request.url()])
      })

      const click = selector => page.locator(selector + ':visible').first()[touch ? 'tap' : 'click']()
      const act = name => click('[data-act="' + name + '"]')
      const wait = route => page.waitForSelector('main[data-route="' + route + '"]')
      const go = async (route, expected = route) => {
        await page.evaluate(route => new Promise(resolve => {
          if (location.hash === '#' + route) return resolve()
          window.addEventListener('hashchange', () => requestAnimationFrame(resolve), {once: true})
          location.hash = route
        }), route)
        await wait(expected)
      }
      const absent = async selector => assert.equal(await page.locator(selector).count(), 0, selector)
      const visible = async selector => assert(await page.locator(selector).first().isVisible(), selector)
      const text = async (selector, value) => assert((await page.innerText(selector)).includes(value), selector + ' / ' + value)
      const viewCheck = async label => {
        const bad = await page.evaluate(() => {
          const issues = []
          const html = document.documentElement
          if (html.scrollWidth > html.clientWidth + 1) issues.push('page overflow ' + html.scrollWidth)
          const dialog = document.querySelector('dialog[open]')
          if (dialog && dialog.scrollWidth > dialog.clientWidth + 1) issues.push('dialog overflow')
          if ([...document.querySelectorAll('svg.hy-icon')].some(el => el.innerHTML.includes('undefined'))) issues.push('missing icon')
          for (const el of document.querySelectorAll('button, a:not(.skip)')) {
            if (!el.checkVisibility()) continue
            const rect = el.getBoundingClientRect()
            if (rect.width && rect.height && !el.innerText.trim() && !el.getAttribute('aria-label') && !el.title) {
              issues.push('missing control label ' + el.outerHTML.slice(0, 100))
            }
          }
          return issues
        })
        assert.deepEqual(bad, [], width + 'px / ' + label)
      }
      const snap = async name => {
        await viewCheck(name)
        if (width === 1440 || width === 390) {
          await page.mouse.move(0, 0)
          await page.screenshot({path: path.join(out, name + '-' + width + '.png')})
        }
      }
      const ordinary = async (student = false) => {
        await absent('[data-act="ad:switch"], [data-act^="ad:open:"], [data-act="fm:family"]')
        if (student) await absent('[data-act="sd:exit"]')
      }
      const login = async (account, keyboard = false) => {
        await wait('login')
        await click('[data-demo="' + account + '"]')
        assert((await page.inputValue('#login-id')).trim(), account + ' id')
        assert((await page.inputValue('#login-code')).trim(), account + ' code')
        if (keyboard) await page.locator('#login-code').press('Enter')
        else await click('#login-submit')
        await wait(homes[account])
        if (account !== 'admin') await ordinary(account.startsWith('student'))
      }
      const logout = async (route, cancel = false) => {
        await act('auth:logout')
        await page.waitForSelector('dialog[open]')
        await visible('dialog[open] [data-act="auth:confirm"]')
        await viewCheck('logout confirmation')
        if (cancel) {
          const close = page.locator('dialog[open] [data-act="close"]:visible').first()
          if (await close.count()) await close.click()
          else await page.keyboard.press('Escape')
          await page.waitForSelector('dialog[open]', {state: 'hidden'})
          await wait(route)
          return
        }
        await click('dialog[open] [data-act="auth:confirm"]')
        await wait('login')
        await page.waitForSelector('dialog[open]', {state: 'hidden'})
      }

      try {
        await page.goto(file)
        await wait('login')
        await snap('login')
        await go('A03', 'login')
        await snap('signed-out-direct')
        await click('[data-demo="teacher"]')
        const demoCode = await page.inputValue('#login-code')
        const wrongCode = demoCode.replace(/./, first => /[0-9]/.test(first) ? (first === '0' ? '1' : '0') : (first === 'x' ? 'y' : 'x'))
        assert.notEqual(wrongCode, demoCode, 'demo code was not populated')
        await page.fill('#login-code', wrongCode)
        await page.locator('#login-code').press('Enter')
        await wait('login')
        await page.waitForFunction(() => {
          const error = document.querySelector('#login-error')
          return error && error.checkVisibility() && error.textContent.trim().length
        })
        await snap('login-error')
        await login('admin', true)
        await snap('admin')
        await logout('A01', true)

        // Administrator role previews remain available and return to the administrator.
        await act('ad:switch')
        await visible('dialog [data-act="ad:open:T:A"]')
        await act('ad:open:T:A')
        await wait('T01')
        await visible('[data-act="ad:switch"]')
        await snap('admin-teacher-preview')
        await act('ad:switch')
        await act('ad:open:P:A')
        await wait('P01')
        await visible('[data-act="fm:family"]')
        await act('ad:switch')
        await act('ad:open:A:A')
        await wait('A01')
        await go('A03')
        await act('ad:role:S')
        await act('ad:open:S:A')
        await wait('S01')
        await act('sd:menu')
        await visible('dialog [data-act="sd:exit"]')
        await snap('admin-student-preview')
        await click('dialog[open] [data-act="sd:exit"]')
        await wait('A03')

        // Check baseline student plans before changing role permissions.
        await logout('A03')
        await login('student-a')
        await snap('student-a')
        await act('sd:jump:S02')
        await wait('S02')
        for (const kind of ['pick', 'color', 'trace', 'video', 'music']) {
          await visible('[data-act="sd:start:' + kind + '"]')
        }
        await snap('student-a-activities')
        await act('sd:menu')
        await ordinary(true)
        await page.keyboard.press('Escape')
        await go('A03', 'S01')
        await go('P03', 'S01')
        await logout('S01')

        await login('student-b')
        await snap('student-b')
        await act('sd:jump:S02')
        await wait('S02')
        for (const kind of ['pick', 'color']) await visible('[data-act="sd:start:' + kind + '"]')
        for (const kind of ['trace', 'video', 'music']) await absent('[data-act="sd:start:' + kind + '"]')
        await snap('student-b-activities')
        await go('S05', 'S01')
        await logout('S01')

        await login('teacher')
        await snap('teacher')
        await act('menu')
        await ordinary()
        await page.keyboard.press('Escape')
        await go('A03', 'T01')
        await go('P03', 'T01')
        await logout('T01')

        // Read state belongs to the selected family and survives account switches in this tab.
        await login('parent-a')
        await text('body', '가정 A')
        await snap('parent-a')
        await act('fm:menu')
        await ordinary()
        await page.keyboard.press('Escape')
        await go('P01-letter')
        await act('fm:confirm:letter')
        await text('main', '확인했어요')
        await go('P01')
        await text('main', '통신문 다시 보기')
        await go('A03', 'P01')
        await go('T07-1', 'P01')
        await logout('P01')

        await login('parent-b')
        await text('body', '가정 B')
        assert(!(await page.innerText('main')).includes('통신문 다시 보기'), 'family A confirmation leaked to B')
        await snap('parent-b')
        await go('P01-letter')
        await text('main', '내용을 확인했어요')
        await go('A03', 'P01')
        await logout('P01')

        // Role permissions edited by the administrator apply to subsequent account logins.
        await login('admin')
        await go('A03')
        await act('ad:role:T')
        await act('ad:toggle:T06')
        await act('ad:role:P')
        await act('ad:toggle:P04')
        await act('ad:role:S')
        await act('ad:toggle:S05')
        await snap('permissions')
        await logout('A03')

        await login('teacher')
        await absent('a[href^="#T06"], [data-act="find"]')
        await go('T06-1', 'T01')
        await act('menu')
        await absent('dialog a[href^="#T06"]')
        await ordinary()
        await page.keyboard.press('Escape')
        await snap('teacher-limited')
        await logout('T01')

        await login('parent-a')
        await text('body', '가정 A')
        await absent('a[href="#P04"]')
        await go('P04', 'P01')
        await snap('parent-limited')
        await logout('P01')

        await login('student-a')
        await act('sd:jump:S02')
        await wait('S02')
        await absent('[data-act="sd:start:music"], [data-act="sd:start:video"]')
        await snap('student-limited')
        await go('S05', 'S01')
        await ordinary(true)

        // Reload preserves the active account and administrator restrictions.
        await page.reload()
        await wait('S01')
        await go('S05','S01')
        await logout('S01')
        await login('admin')
        await go('A03')
        for (const menu of ['T06','P04','S05']){
          await act('ad:role:'+menu[0])
          assert.equal(await page.getAttribute('[data-act="ad:toggle:'+menu+'"]','aria-checked'),'false')
          await act('ad:toggle:'+menu)
        }
        await logout('A03')
        await login('teacher')
        await visible('[data-act="find"]')
        await logout('T01')
        await login('parent-a')
        await text('body', '가정 A')
        await visible('.fm-shortcut[href="#P04"]')
        assert((await page.innerText('main')).includes('통신문 다시 보기'), 'confirmation lost on reload')
        await logout('P01')
        await login('student-a')
        await act('sd:jump:S02')
        await wait('S02')
        await visible('[data-act="sd:start:video"]')
        await viewCheck('reloaded activities')
        await logout('S02')
        await wait('login')

        if (width === 1440 || width === 390) {
          // Previewing a class must not sign the teacher in as the parent or student.
          await act('auth:demos')
          await text('dialog', '1234')
          await page.keyboard.press('Escape')
          await page.keyboard.press('Control+k')
          await absent('#finder')
          await click('[data-demo="teacher"]')
          await act('auth:reveal:login-code')
          assert.equal(await page.getAttribute('#login-code', 'type'), 'text')
          await act('auth:reveal:login-code')
          await click('#login-submit')
          await wait('T01')
          await go('T07-1')
          const field = key => '[data-pp-bind="notice.' + key + '"]'
          const subject = '가정 A 목자 수업 준비 안내'
          await page.fill(field('title'), subject)
          await page.fill(field('body'), '작은 양 인형을 가져와 주세요.')
          await page.selectOption(field('scope'), '가상 가정 A')
          await act('p:notice-full')
          await wait('P01-letter')
          await ordinary()
          await text('main', subject)
          await act('fm:confirm:letter')
          await snap('teacher-letter-preview')
          await act('auth:back')
          await wait('T07-1')
          await act('p:publish')
          await act('p:publish-confirm')
          await go('P01-letter', 'T01')
          await go('T03-5')
          await page.selectOption('#tool-profile', 'A')
          await page.uncheck('[data-plan="music"]')
          await act('prep:preview')
          await wait('S01')
          await act('sd:jump:S02')
          await wait('S02')
          await absent('[data-act="sd:start:music"]')
          await act('sd:menu')
          await click('dialog [data-act="sd:exit"]')
          await wait('T03-5')
          await go('S01', 'T01')
          await logout('T01')
          await page.goBack()
          await wait('login')
          await absent('#rail a, #mobile a, .ad-content, .student-root')
          await login('parent-a')
          await go('P01-letter')
          await text('main', subject)
          await text('main', '내용을 확인했어요')
          await absent('[data-act="fm:finish"],[data-act="auth:back"],a[href^="#T"]')
          await snap('letter-received')
          await logout('P01-letter')
          await login('parent-b')
          await go('P01-letter')
          assert(!(await page.innerText('main')).includes(subject), 'letter appeared for the wrong family')
          await logout('P01-letter')

          await login('student-a')
          await page.keyboard.press('Escape')
          await wait('S01')
          await act('sd:jump:S02')
          await wait('S02')
          await absent('[data-act="sd:start:music"]')
          await act('sd:start:color')
          await wait('S04')
          await act('art:ink:1')
          await click('[data-sa-region="sun"]')
          await act('art:save')
          await act('art:gallery')
          await wait('S06')
          await visible('.sa-work')
          await logout('S06')
          await login('student-b')
          await go('S06')
          await absent('.sa-work')
          await logout('S06')
          await login('student-a')
          await go('S06')
          await visible('.sa-work')
          await logout('S06')

          const setStatus = async state => {
            await login('admin')
            await act('am:detail:SA')
            await act('am:status:SA:' + state)
            if (state === 'active') await page.check('#am-verify')
            await page.fill('#am-reason', '학생과 보호자 계정 연결 확인')
            await act('am:commitStatus:SA:' + state)
            await logout('A01')
          }
          await setStatus('suspended')
          for (const account of ['student-a','parent-a']) {
            await click('[data-demo="' + account + '"]')
            await click('#login-submit')
            await wait('login')
            await text('#login-error', '사용이 중지')
          }
          await snap('suspended')
          await setStatus('active')
          await login('parent-a')
          await logout('P01')
          await login('student-a')
          await logout('S01')
        }
        console.log('✓', width)
      } finally {
        await page.close()
      }
    }
    assert.deepEqual(errors, [])
    console.log('All login tests passed', out)
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
