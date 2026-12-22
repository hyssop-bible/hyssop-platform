// Run after the unified build. Each viewport gets its own offline Chrome profile.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const file = pathToFileURL(path.resolve(__dirname, '..', '우슬초 통합 플랫폼.html')).href
const out = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'hyssop-signup-'))
fs.mkdirSync(out, { recursive: true })

const teacher = { role: 'T', name: '김하늘', id: 'skyteacher', code: 'hyssop842!' }
const parent = { role: 'P', name: '이새봄', id: 'springparent', code: 'morning123!' }
const student = { role: 'S', name: '박다솜', id: 'lovestudent', code: 'sunshine605!' }
const other = { role: 'T', name: '강가람', id: 'riverteacher', code: 'river512!' }
const action = name => '[data-act="' + name + '"]'

async function check(page, width) {
  const click = selector => page.locator(selector + ':visible').first()[width < 900 ? 'tap' : 'click']()
  const act = name => click(action(name))
  const wait = route => page.locator('main[data-route="' + route + '"]').waitFor()
  const closed = () => page.locator('dialog[open]').waitFor({ state: 'hidden' })
  const absent = async selector => assert.equal(await page.locator(selector).count(), 0, selector)
  const go = async (route, expected = route) => {
    await page.evaluate(route => new Promise(resolve => {
      if (location.hash === '#' + route) return resolve()
      window.addEventListener('hashchange', () => requestAnimationFrame(resolve), { once: true })
      location.hash = route
    }), route)
    await wait(expected)
    assert.equal(new URL(page.url()).hash, '#' + expected, 'URL / ' + route)
  }
  const capture = async label => {
    await page.evaluate(() => document.fonts.ready.then(() => {}))
    const issues = await page.evaluate(() => {
      const nodes = [document.documentElement, ...document.querySelectorAll('dialog[open]')]
      return nodes.filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => [el.nodeName, el.clientWidth, el.scrollWidth])
    })
    assert.deepEqual(issues, [], width + 'px / ' + label)
    await page.mouse.move(0, 0)
    await page.screenshot({ path: path.join(out, 'signup-' + label + '-' + width + '.png'),
      fullPage: !(await page.locator('dialog[open]').count()), animations: 'disabled' })
  }
  const error = async (form, pattern) => {
    const el = page.locator('#' + form + '-error')
    await el.filter({ hasText: /\S/ }).waitFor()
    if (pattern) assert.match(await el.innerText(), pattern)
    await wait(form === 'join' ? 'signup' : 'login')
  }
  const checkStorage = async () => {
    const stores = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))
    for (const user of [teacher, parent, student, other]) {
      assert(!stores.includes(user.code), 'plaintext password stored for ' + user.id)
    }
    assert(await page.evaluate(() => localStorage.length > 0), 'localStorage still empty')
  }
  const refresh = async route => {
    await page.reload()
    await wait(route)
    if (route === 'login') await absent('#rail a, #mobile a, .ad-content, .student-root')
    await checkStorage()
  }
  const register = async (user, duplicate = false) => {
    await act('auth:signup')
    await wait('signup')
    await absent('[name="join-role"][value="A"]')
    const role = page.locator('[name="join-role"][value="' + user.role + '"]')
    if (!await role.isChecked()) {
      const label = page.locator('label').filter({ has: role })
      if (await label.count()) await label.click()
      else await role.check()
    }
    assert(await role.isChecked(), user.role + ' role not selected')
    for (const [id, value] of Object.entries({ name: user.name, id: user.id, code: user.code, confirm: user.code })) {
      await page.fill('#join-' + id, value)
    }
    if (user === teacher && !duplicate) {
      for (const id of ['code', 'confirm']) assert.equal(await page.getAttribute('#join-' + id, 'type'), 'password')
      await capture('form')
      await page.fill('#join-confirm', user.code + 'x')
      await click('#join-submit')
      await error('join', /일치|같|확인|다[르른시]/)
      await page.fill('#join-confirm', user.code)
    }
    await click('#join-submit')
    if (duplicate) return error('join', /중복|이미|사용 중|등록된/)
    await wait('joined')
    if (user === teacher) await capture('joined')
    await checkStorage()
    await act('auth:login')
    await wait('login')
  }
  const login = async (user, reason, code = user.code) => {
    await wait('login')
    await page.fill('#login-id', user.id)
    await page.fill('#login-code', code)
    await click('#login-submit')
    if (reason) return error('login', reason)
    await wait(user.role + '01')
    await absent('[data-act="ad:switch"], [data-act^="am:review:"], [data-act="fm:family"]')
  }
  const demo = async (id, home) => {
    await click('[data-demo="' + id + '"]')
    await closed()
    await wait('login')
    assert.equal(await page.inputValue('#login-id'), id)
    assert(await page.inputValue('#login-code'))
    await click('#login-submit')
    await wait(home)
  }
  const admin = () => demo('admin', 'A01')
  const logout = async () => {
    await act('auth:logout')
    await click('dialog[open] ' + action('auth:confirm'))
    await closed()
    await wait('login')
  }
  const review = async (user, verb, grant, profile) => {
    await act('am:review:' + user.id)
    await page.locator('dialog[open]').waitFor()
    if (user.role === 'T') await absent('dialog[open] #am-profile')
    if (profile) await page.selectOption('#am-profile', profile)
    if (grant) {
      const checkbox = page.locator('dialog[open] [data-grant="' + grant + '"]')
      const allow = verb === 'save'
      assert.equal(await checkbox.isChecked(), !allow, user.id + ' / ' + grant + ' before ' + verb)
      await checkbox.setChecked(allow)
    }
    if (user === teacher && grant) await capture('review-' + verb)
    await act('am:' + verb + ':' + user.id)
    await closed()
    await wait('A01')
  }
  const limited = async () => {
    await absent('a[href^="#T06"], [data-act="find"], a[href="#T01-4"], a[href="#T03-4"]')
    await act('menu')
    await absent('dialog a[href^="#T06"], dialog a[href="#T01-4"], dialog a[href="#T03-4"]')
    await page.keyboard.press('Escape')
    await closed()
    await page.keyboard.press('Control+k')
    await absent('dialog[open], #finder')
    for (const route of ['T06', 'T06-1', 'T01-4', 'T03-4', 'A01', 'P01']) await go(route, 'T01')
  }
  const unrestricted = async () => {
    await page.keyboard.press('Control+k')
    await page.locator('dialog[open] #finder').waitFor()
    await page.keyboard.press('Escape')
    await closed()
    await go('T06-1')
  }

  await page.goto(file)
  await wait('login')
  await register(teacher)
  await login(teacher, /승인|대기|검토/)
  await capture('pending')
  await register(teacher, true)
  await go('login')
  await refresh('login')
  await login(teacher, /승인|대기|검토/)
  await admin()
  await capture('requests')
  await review(teacher, 'approve', 'T06')
  await refresh('A01')
  await logout()
  await refresh('login')
  await login(teacher, /비밀번호|일치|확인/, teacher.code + 'x')
  await login(teacher)
  await go('T02')
  await refresh('T02')
  await go('T01')
  await limited()
  await capture('limited')
  await go('T07-1')
  await page.fill('[data-pp-bind="notice.title"]', '하늘 선생님 개인 초안')
  await go('T01')
  await logout()
  if (width === 320) return

  // A restriction on a single account must leave the other teacher's search available.
  await demo('teacher', 'T01')
  await go('T07-1')
  assert.notEqual(await page.inputValue('[data-pp-bind="notice.title"]'), '하늘 선생님 개인 초안')
  await go('T01')
  await unrestricted()
  await logout()
  await admin()
  await review(teacher, 'save', 'T06')
  await logout()
  await login(teacher)
  await unrestricted()
  await logout()
  await admin()
  await review(teacher, 'suspend')
  await refresh('A01')
  await logout()
  await login(teacher, /정지|중지|중단|제한/)
  await admin()
  await review(teacher, 'approve')
  await logout()
  await login(teacher)
  await logout()

  await register(parent)
  await register(student)
  await register(other)
  await admin()
  await review(parent, 'approve', 'P03', 'B')
  await review(student, 'approve', 'S05', 'A')
  await review(other, 'reject')
  await go('A03')
  await act('ad:role:T')
  await act('ad:toggle:T06')
  await refresh('A03')
  await logout()
  await login(other, /거절|반려|거부|승인되지/)
  await login(parent)
  assert.match(await page.innerText('body'), /가정 B/)
  await absent('a[href^="#P03"], a[href="#P01-story"]')
  await go('P03', 'P01')
  await go('P01-story', 'P01')
  await go('A01', 'P01')
  await capture('parent')
  await logout()
  await login(student)
  await go('S02')
  await page.locator('[data-act="sd:start:trace"]').waitFor()
  await absent('[data-act="sd:start:video"], [data-act="sd:start:music"]')
  await capture('student')
  await go('S05', 'S01')
  await go('A01', 'S01')
  await logout()

  // A role-wide restriction still wins over the account grant restored above.
  await login(teacher)
  await limited()
  await logout()
  await demo('teacher', 'T01')
  await limited()
  await logout()
  await checkStorage()
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    for (const [width, height] of [[1440, 956], [390, 870], [320, 720]]) {
      const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 900,
        hasTouch: width < 900, offline: true, reducedMotion: 'reduce' })
      page.setDefaultTimeout(5000)
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
      page.on('request', req => { if (/^https?:/i.test(req.url())) errors.push(req.url()) })
      try {
        await check(page, width)
        assert.deepEqual(errors, [])
        console.log('✓ signup', width)
      } catch (e) {
        console.error(width, page.url(), errors)
        await page.screenshot({ path: path.join(out, 'signup-failure-' + width + '.png') }).catch(() => {})
        throw e
      } finally {
        await page.close()
      }
    }
    console.log('All signup checks passed', out)
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
