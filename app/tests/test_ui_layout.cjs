// Optional browser check for a seeded live turn plus review at the same sizes.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.BELA_PLAYWRIGHT || 'playwright');
const base = process.env.BELA_UI_URL || 'http://127.0.0.1:8778';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.BELA_BROWSER ? { executablePath: process.env.BELA_BROWSER } : {})
  });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const expected = Number(process.env.BELA_HAND_SIZE);
    const mode = process.env.BELA_FIXTURE_MODE;
    if (mode === "empty-hand") {
      await page.goto(base+'/?desktop=1');
      await page.locator('#app-resume').click();
      await page.locator('#my-hand .empty-hand').waitFor();
      for(const theme of ['light','dark']){
        await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
        await testContrast(page,"#table-board","#my-hand .empty-hand");
      }
      console.log("PASS empty-hand contrast in both themes");
      return;
    }
    if (mode === 'declarations') {
      await page.addInitScript(({ lang, theme }) => {
        localStorage.setItem('bela.language', lang);
        localStorage.setItem('bela.theme', theme);
      }, { lang:process.env.BELA_LANG, theme:process.env.BELA_THEME });
      await page.goto(base+'/?desktop=1');
      await page.locator('#app-resume').click();
      await page.locator('.table-declaration-stage').waitFor();
      await testContrast(page, '.table-declaration-stage', 'h3,strong,.declaration-presence span,p,.declaration-reveal span');
      if (process.env.BELA_CAPTURE_DIR && process.env.BELA_LANG === 'en' && process.env.BELA_THEME === 'light') {
        await page.screenshot({path: process.env.BELA_CAPTURE_DIR+'/declarations.png'});
      }
      console.log("PASS declarations contrast "+process.env.BELA_LANG+" "+process.env.BELA_THEME);
      return;
    }
    await page.goto(base+'/?desktop=1');
      await page.locator('#app-resume').click();
    await page.waitForFunction(() => typeof appLoaded !== 'undefined' && appLoaded && !busy);
    await page.evaluate(()=>Promise.all([...document.querySelectorAll("#my-hand img")].map(image=>image.decode())));
    assert.equal(await page.locator('#my-hand .playing-card').count(), expected);
    assert.ok(await page.locator('#my-hand button.legal:not(:disabled)').count() > 0);
    if(mode==='bot' && expected===8) {
      await page.locator('#my-hand .card-odds strong').first().waitFor();
      assert.equal(await page.locator('#my-hand .card-odds strong').count(), await page.locator('#my-hand button.legal').count());
    }
    for (const [w,h] of [[1440,900],[1366,768],[1024,700],[780,640],[768,598],[390,844]]) {
      await page.setViewportSize({width:w,height:h});
      if(mode==="manual")await page.waitForFunction(()=>document.querySelector("#submit-play").getClientRects().length);
      const bounds = await page.evaluate(() => {
        const box = node => { const {top,left,bottom,right}=node.getBoundingClientRect(); return {top,left,bottom,right}; };
        const hits = [...document.querySelectorAll('#table-scene .seat:not(.bottom),#table-scene .trick-card')].map(box);
        const cards = [...document.querySelectorAll('#my-hand .playing-card,#my-hand .card-odds strong')].map(box);
        const overlap = (a,b) => Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
        const limit = innerWidth<=760?document.querySelector('.sidebar').getBoundingClientRect().top:innerHeight;
        const act = document.querySelector('#submit-play');
        return {overlap:cards.some(card=>hits.some(region=>overlap(card,region))), above:cards.every(card=>card.bottom<=Math.min(limit,box(document.querySelector("#table-board")).bottom)+1), horizontal:document.documentElement.scrollWidth<=innerWidth+1,
          action: act.getClientRects().length ? box(act) : null, limit};
      });
      assert.ok(!bounds.overlap && bounds.above && bounds.horizontal, mode+' '+expected+' @ '+w+'x'+h+': '+JSON.stringify(bounds));
      if(mode==='manual') assert.ok(bounds.action && bounds.action.bottom <= bounds.limit+1, 'Recorder should be in reach '+w+'x'+h+': '+JSON.stringify(bounds));
      if(process.env.BELA_CAPTURE_DIR && (w===1440 || w===390 || w===780)){
        await page.screenshot({path:process.env.BELA_CAPTURE_DIR+'/'+mode+'-'+expected+'-'+w+'.png'});
      }
    }
    if(mode==='bot' && expected===8){
      await page.locator('#table-coach-open').click();
      const list=page.locator('#table-inspector-sheet .coach-list li');
      await list.first().waitFor();
      assert.equal(await list.count(), await page.locator('#my-hand button.legal').count());
      await page.setViewportSize({width:1366,height:768});
      await page.locator('#bot-live-advice .button.full').click();
      await page.locator('#live-details-dialog .bot-advice-scroll').waitFor();
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await page.locator('#table-inspector-sheet').waitFor({state:'hidden'});
    }
    if(mode==='manual' && expected===7){
      await page.keyboard.press('Control+2');
      await page.locator('#review-recorded-move').waitFor();
      for(const theme of ['light','dark']){
        for(const [w,h] of [[1440,900],[780,640],[390,844]]){
          await page.setViewportSize({width:w,height:h});
          await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
          await testContrast(page,'.analysis-recorded','#review-recorded-move,strong,.review-quality,button');
          assert.ok(await page.locator('#review-recorded-move').evaluate(node=>node.getBoundingClientRect().bottom<innerHeight));
          if(process.env.BELA_CAPTURE_DIR && theme==='light') await page.screenshot({path:process.env.BELA_CAPTURE_DIR+'/review-'+w+'.png'});
          if(w<1000){
            await page.locator('#review-compare').click();
            assert.ok(await page.locator('#review-tools-sheet #review-engine').isVisible());
            await page.keyboard.press('Escape');
          }
        }
      }
      await page.evaluate(()=>localStorage.setItem("bela.language","hr"));
      await page.reload();
      await page.locator("#app-resume").click();
      await page.waitForFunction(()=>typeof appLoaded !== "undefined" && appLoaded);
      await page.keyboard.press('Control+2');
      await page.locator('#review-recorded-move').waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'),'hr');
      for(const theme of ['light','dark']){
        await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
        await testContrast(page,'.analysis-recorded','#review-recorded-move,strong,.review-quality,button');
      }
      console.log('PASS review contrast in English and Croatian');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS '+mode+' '+expected+' cards across six content sizes');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });

async function testContrast(page, surface, selector){
  const ratios=await page.locator(surface).evaluate((element, selector)=>{
    const color=css=>css.match(/[\d.]+/g).map(Number);
    const luminance=rgb=>rgb.slice(0,3).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
    const opaque=node=>{
      for(let current=node;current;current=current.parentElement){
        const style=getComputedStyle(current);
        if(style.backgroundImage.includes("gradient") && current.id==="table-board")
          return color(style.getPropertyValue("--felt-center").trim().replace(/#(..)(..)(..)/,(_,r,g,b)=>[r,g,b].map(channel=>parseInt(channel,16)).join(",")));
        const rgb=color(style.backgroundColor);
        if(rgb.length===3||rgb[3]>=.99)return rgb;
      }
      return [255,255,255];
    };
    return [...element.querySelectorAll(selector)].filter(node=>node.getClientRects().length&&node.textContent.trim()).map(node=>{
      const a=luminance(color(getComputedStyle(node).color)),b=luminance(opaque(node));
      return { text:node.textContent.trim(), value:(Math.max(a,b)+.05)/(Math.min(a,b)+.05) };
    });
  }, selector);
  assert.ok(ratios.length>0);
  assert.deepEqual(ratios.filter(pair=>pair.value<4.5),[]);
}
