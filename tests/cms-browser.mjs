import {createRequire} from 'node:module';
import {cp} from 'node:fs/promises';
const {chromium}=createRequire('/tmp/cms-browser-deps/package.json')('@playwright/test');
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:3100';
const password='ci-only-editor-password-no-real-data';
await cp('public','.next/standalone/public',{recursive:true});await cp('.next/static','.next/standalone/.next/static',{recursive:true});
const server=spawn(process.execPath,['.next/standalone/server.js'],{env:{...process.env,HOSTNAME:'127.0.0.1',PORT:'3100',SITE_URL:origin,GALLERY_ADMIN_PASSWORD:password},stdio:'inherit'});
let browser;
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(origin+'/api/health')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,500));}assert.ok(ready,'server starts');
 browser=await chromium.launch();const context=await browser.newContext();const page=await context.newPage();
 for(const route of ['/','/about','/services','/mobile','/events','/gallery','/connect','/items','/capobello','/recommended-tools']){const response=await page.goto(origin+route);assert.equal(response.status(),200,route);assert.ok(await page.locator('h1').count(),route+' has a heading');}
 await page.goto(origin+'/admin');await page.waitForURL('**/admin/login');
 await page.goto(origin+'/admin/preview/home');await page.waitForURL('**/admin/login');
 await page.getByLabel('Website password').fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL('**/admin');await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'editor fits a phone screen');await page.setViewportSize({width:1280,height:900});
 await page.getByText('Search & social sharing',{exact:true}).click();await page.getByRole('textbox',{name:'Search title',exact:true}).fill('CI private draft title');await page.getByRole('button',{name:'Save draft',exact:true}).click();await page.getByRole('status').filter({hasText:'Draft saved.'}).waitFor();
 const publicContext=await browser.newContext();const publicPage=await publicContext.newPage();await publicPage.goto(origin);assert.notEqual(await publicPage.title(),'CI private draft title');
 const preview=await page.context().newPage();await preview.goto(origin+'/admin/preview/home');await preview.getByText('Private saved draft',{exact:false}).waitFor();
 await page.getByRole('button',{name:'Publish changes',exact:true}).click();await page.getByRole('status').filter({hasText:'Published.'}).waitFor();await publicPage.reload();assert.equal(await publicPage.title(),'CI private draft title');
 await page.getByText('Restore an earlier published version',{exact:true}).click();await page.getByRole('button',{name:'Restore as draft',exact:true}).click();await page.getByRole('status').filter({hasText:'Previous version restored'}).waitFor();await publicPage.reload();assert.equal(await publicPage.title(),'CI private draft title');
 await page.getByRole('button',{name:'Publish changes',exact:true}).click();await page.getByRole('status').filter({hasText:'Published.'}).waitFor();await publicPage.reload();assert.notEqual(await publicPage.title(),'CI private draft title');
 await page.getByText('Upload a website photo',{exact:true}).click();await page.locator('input[name=photo]').setInputFiles({name:'cms-test.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=','base64')});await page.locator('form').filter({has:page.locator('input[name=photo]')}).getByLabel('Description',{exact:true}).fill('CI upload fixture');await page.getByRole('button',{name:'Upload photo',exact:true}).click();await page.getByRole('status').filter({hasText:'Photo uploaded.'}).waitFor();assert.ok(await page.getByRole('option',{name:'CI upload fixture',exact:true}).count());
 await page.getByRole('link',{name:'About Los',exact:true}).click();await page.locator('.cms-section').filter({has:page.locator('summary',{hasText:'About Los'})}).locator('summary').first().click();const photo=page.locator('.cms-photo-field').last();await photo.getByRole('combobox').selectOption({label:'CI upload fixture'});await photo.getByRole('textbox').fill('CMS test uploaded image');await page.getByRole('button',{name:'Publish changes',exact:true}).click();await page.getByRole('status').filter({hasText:'Published.'}).waitFor();await publicPage.goto(origin+'/about');const uploaded=publicPage.getByRole('img',{name:'CMS test uploaded image',exact:true});await uploaded.waitFor();assert.equal((await fetch(origin+await uploaded.getAttribute('src'))).status,200);
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await page.goto(origin+'/admin');await page.waitForURL('**/admin/login');
 console.log('Browser checks passed: public routes, protected login/preview, draft privacy, publish, restoration, upload, public media and sign-out.');
}finally{if(browser)await browser.close();server.kill('SIGTERM');}
