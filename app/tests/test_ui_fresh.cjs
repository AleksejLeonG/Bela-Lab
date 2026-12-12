// Optional real-browser regression. Start Bela Lab against empty isolated storage.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.BELA_PLAYWRIGHT || 'playwright');
const base = process.env.BELA_UI_URL || 'http://127.0.0.1:8778';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.BELA_BROWSER ? { executablePath: process.env.BELA_BROWSER } : {})
  });
  try {
    const page = await browser.newPage({ viewport: { width: 780, height: 640 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const serverState = async () => (await page.request.get(base + '/api/state')).json();
    assert.equal((await serverState()).saved.length, 0, 'Use a new empty save directory');
    await page.addInitScript(() => {
      const original = window.setTimeout;
      window.setTimeout = (callback, delay, ...args) =>
        original(callback, [650, 1400, 1600, 2300].includes(delay) ? 60 : delay, ...args);
    });
    await page.goto(base + '/?desktop=1');
    await page.locator('#app-empty-new').waitFor();

    assert.ok(await page.locator('.game-mode-bar').isHidden());
    for(const theme of ['light','dark']){
      await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
      await page.keyboard.press('Tab');
      await page.locator('#app-empty-demo').focus();
      const visible=await page.locator('#app-empty-demo').evaluate(node=>{
        const style=getComputedStyle(node);
        return style.textDecorationLine.includes('underline') && style.outlineStyle==='solid';
      });
      assert.ok(visible,'Demo link must be underlined and visibly focused');
    }
    await page.locator('#app-empty-manual').click();
    assert.ok(await page.locator('#setup-dialog').isVisible());
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#new-match').isHidden());

    let creates = 0;
    page.on('request', request => { if (request.url().endsWith('/api/bot/new')) creates++; });
    async function deal(trigger) {
      if(trigger==='#new-match')await page.locator('#app-session-context').click();
      await page.locator(trigger).click();
      const submit = page.locator('#bot-dialog button[type=submit]');
      await submit.focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.locator('#bot-dialog').waitFor({ state: 'hidden' });
    }
    await deal('#app-empty-new');
    await page.locator('#my-hand .talon-card').first().waitFor();
    assert.equal(await page.locator('#my-hand .talon-card').count(), 2);
    assert.equal(await page.locator('#my-hand .playing-card img').count(), 6);
    let saved = await serverState();
    assert.equal(saved.saved.length, 1);
    assert.equal(creates, 1);
    const firstMatch = saved.bot.id;
    await page.reload();
    await page.locator('#app-resume').click();
    await page.locator('#my-hand .talon-card').first().waitFor();
    assert.equal((await serverState()).bot.id, firstMatch);

    // Throw after acceptance to prove that the dialog closes and the saved match can be recovered.
    await page.evaluate(() => {
      const original = renderHand;
      renderHand = function () {
        renderHand = original;
        throw new Error('Test-only render failure');
      };
    });
    await deal('#new-match');
    await page.locator('#resume-saved').waitFor();
    saved = await serverState();
    assert.equal(saved.saved.length, 2);
    assert.equal(creates, 2);
    assert.notEqual(saved.bot.id, firstMatch);
    await page.locator('#resume-saved').click();
    await page.locator('#error-banner').waitFor({ state: 'hidden' });
    await page.locator('#my-hand .talon-card').first().waitFor();
    assert.ok(await page.locator('#error-banner').isHidden());
    assert.equal((await serverState()).bot.id, saved.bot.id);


    // Play every human turn of this first deal; the server still drives all bot turns.
    await page.locator('#table-phase-controls [data-bot-call="H"]').click();
    await page.waitForFunction(() => state.bot.declarations_pending || !state.bot.calling);
    if (await page.locator('#bot-start-play').count()) await page.locator('#bot-start-play').click();
    for (let turn = 0; turn < 8; turn++) {
      const legal = page.locator('#my-hand button.legal:not(:disabled)').first();
      await legal.waitFor();
      const revision = (await serverState()).bot.revision;
      await legal.click();
      await page.waitForFunction(rev => state.bot.revision > rev && !busy, revision);
    }
    await page.locator('#table-scene .app-result').waitFor();
    assert.equal(await page.evaluate(() => Boolean(state.bot.awaiting_trick || busy)), false,
      'Result actions must wait until the eighth trick has settled');
    assert.equal((await serverState()).match.completed_tricks.length, 8);

    await page.locator('#app-session-context').click();
    await page.locator('[data-game-mode="manual"]').click();
    await page.locator('#app-empty-demo').waitFor();
    await page.locator('.app-tools-toggle').click();
    await page.locator('.app-advanced-tools summary').click();
    await page.locator('#demo').click();
    await page.locator('#my-hand button.legal:not(:disabled)').first().waitFor();
    assert.equal(await page.locator('.app-tools-toggle').getAttribute('aria-expanded'), 'false');
    const originalRevision = (await serverState()).match.revision;
    await page.locator('#my-hand [data-card="H_K"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'submit-play');
    await page.keyboard.press('Enter');
    await page.waitForFunction(rev => state.match.revision === rev + 1, originalRevision);
    assert.ok(await page.evaluate(() => !!document.activeElement.closest('#play-picker')));
    await page.locator('#play-picker [data-card="D_7"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'submit-play');
    await page.keyboard.press('Enter');
    await page.waitForFunction(rev => state.match.revision === rev + 2, originalRevision);

    await page.locator('#undo').click();
    await page.waitForFunction(rev => state.match.revision === rev + 3, originalRevision);
    await page.locator('#table-inspector-open').click();
    await page.locator('#inspector-tab-events').click();
    const download = page.waitForEvent('download');
    await page.locator('#export').click();
    const archive = await download;
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+3');
    await page.locator('#import-file').setInputFiles(await archive.path());
    await page.waitForFunction(() => currentView === 'table' && !busy);

    await page.keyboard.press('Control+2');
    await page.locator('#review-next').waitFor();
    for (const width of [780, 390]) {
      await page.setViewportSize({ width, height: width === 780 ? 640 : 844 });
      await page.locator('#review-compare').click();
      assert.ok(await page.locator('#review-tools-sheet #review-engine').isVisible());
      await page.keyboard.press('Escape');
    }
    await page.locator('#review-next').focus();
    while (await page.locator('#review-next').isEnabled()) {
      assert.equal(await page.evaluate(() => document.activeElement.id), 'review-next');
      await page.keyboard.press('Enter');
    }
    assert.equal(await page.evaluate(() => document.activeElement.id), 'review-prev');
    assert.equal(await page.locator('#review-compare').count(),0);
    await page.locator('#review-flag-toggle').click();
    assert.ok(await page.locator('#review-note').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('#review-jump-decision').click();
    assert.ok(await page.locator('#review-compare').isVisible());
    await page.locator('#review-flag-toggle').click();
    const noteFrame = await page.evaluate(() => reviewFrame);
    const note = 'React replay · <test> & Croatian č';
    await page.locator('#review-note').fill(note);
    await page.locator('#review-note-form button[type=submit]').click();
    await page.waitForFunction(() => !reviewDirty && !reviewSaving);
    assert.ok(await page.locator('#review-note-status').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('nav > [data-view=saved]').click();
    await page.locator('.library-resume').waitFor();
    await page.locator('nav > [data-view=review]').click();
    await page.locator('#review-next').waitFor();
    for(let i=0;i<noteFrame;i++) await page.locator('#review-next').click();
    await page.locator('#review-flag-toggle').click();
    assert.equal(await page.locator('#review-note').inputValue(), note);
    assert.deepEqual(errors, []);
    console.log('PASS fresh storage, single-save bot setup, recovery, keyboard recording, undo, import and replay');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
