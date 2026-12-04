import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const answer=JSON.parse(readFileSync(new URL('../src/assets/wordlist.json',import.meta.url))).words[0].toLowerCase()
async function setup(page){await page.addInitScript(()=>{Math.random=()=>0});await page.goto('./');await expect(page.getByRole('heading',{name:'Wordle',exact:true})).toBeVisible()}
async function guess(page,word){await page.keyboard.type(word);await page.keyboard.press('Enter')}
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:320,height:568},{width:844,height:390},{width:568,height:320},{width:667,height:375}]){
 test(`board and keyboard fit ${viewport.width}x${viewport.height}`,async({page})=>{
  await page.setViewportSize(viewport);await setup(page);await expect(page.locator('.word-grid')).toBeInViewport({ratio:1});await expect(page.locator('.simple-keyboard')).toBeInViewport({ratio:1});
  expect(await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight])).toEqual([viewport.width,viewport.height]);
  await page.keyboard.type('crane');await expect(page.locator('.word-row').first()).toHaveText('crane');
  const tile=await page.locator('.word-tile').first().evaluate(e=>({width:e.clientWidth,height:e.clientHeight,fontSize:parseFloat(getComputedStyle(e).fontSize)}));
  expect(tile.width).toBeGreaterThanOrEqual(28);expect(tile.height).toBeGreaterThanOrEqual(28);expect(tile.height).toBeGreaterThan(tile.fontSize);
 })
}
test('physical and on-screen input, winning, ignored finished input and restart',async({page})=>{
 await setup(page);await page.locator('[data-skbtn="a"]').click();await expect(page.locator('.word-row').first()).toHaveText('a');await page.keyboard.press('Backspace');
 await guess(page,answer);await expect(page.getByRole('status')).toHaveText('Solved in 1 guess.');await page.keyboard.type('wrong');await expect(page.locator('.word-row').nth(1)).toHaveText('');
 await page.getByRole('button',{name:'New game',exact:true}).click();await expect(page.getByRole('status')).toContainText('Guess 1 of 6');await expect(page.locator('.word-row').first()).toHaveText('');await expect(page.locator('.simple-keyboard')).toHaveCount(1);
})
test('six wrong guesses end the game and reveal the answer',async({page})=>{
 await setup(page);const wrong=answer==='zzzzz'?'xxxxx':'zzzzz';for(let i=0;i<6;i++)await guess(page,wrong);await expect(page.getByRole('status')).toHaveText(`Out of tries. The word was ${answer.toUpperCase()}.`);await page.keyboard.type('extra');await expect(page.locator('.word-row').last()).toHaveText(wrong);
})
test('hard-mode confirmation traps focus, cancels safely and starts a new dictionary-only round',async({page})=>{
 await setup(page);await page.keyboard.type('crane');await page.getByRole('button',{name:'Hard mode: off'}).click();const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await expect(dialog.getByRole('button',{name:'Cancel'})).toBeFocused();
 await page.keyboard.press('Shift+Tab');await expect(dialog.getByRole('button',{name:'New game',exact:true})).toBeFocused();await page.keyboard.press('Tab');await expect(dialog.getByRole('button',{name:'Cancel'})).toBeFocused();
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(page.locator('.word-row').first()).toHaveText('crane');
 await page.getByRole('button',{name:'Hard mode: off'}).click();await dialog.getByRole('button',{name:'New game',exact:true}).click();await expect(page.getByRole('button',{name:'Hard mode: on'})).toHaveAttribute('aria-pressed','true');await expect(page.locator('.word-row').first()).toHaveText('');
 await guess(page,'zzzzz');await expect(page.getByRole('status')).toContainText('Real Words only');await expect(page.locator('.word-row').nth(1)).toHaveText('');
})
test('SVG favicon, reduced motion and local game resources',async({page})=>{
 const external=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:3194'))external.push(r.url())});await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await guess(page,answer);
 expect(await page.locator('.word-tile').first().evaluate(e=>getComputedStyle(e).animationName)).toBe('none');await expect(page.locator('link[rel=icon]')).toHaveAttribute('href',/favicon\.svg/);expect(external).toEqual([]);
})
