// Local production container only. No customer accounts, checkout or external services.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
const base="http://127.0.0.1:8080";
const screenshotDir=process.env.RFC_SCREENSHOT_DIR;
if(screenshotDir) await mkdir(screenshotDir,{recursive:true});
const browser=await chromium.launch({headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try {
 // Verify the actual generated XML, not just the sitemap source configuration.
 const seo=await browser.newContext({serviceWorkers:"block"});
 try {
  const response=await seo.request.get(base+"/sitemap.xml",{maxRedirects:0});
  assert.equal(response.status(),200);
  assert.match(response.headers()["content-type"] ?? "", /^(?:application|text)\/xml\b/i);
  const xml=await response.text();
  const page=await seo.newPage();
  const entries=await page.evaluate(xml=>{
   const doc=new DOMParser().parseFromString(xml,"application/xml");
   const parseError=doc.querySelector("parsererror div");
   if(doc.querySelector("parsererror")) throw new Error(`Invalid sitemap XML: ${parseError?.textContent?.trim() || "no parser details"}`);
   return Array.from(doc.getElementsByTagNameNS("*","url")).map(entry=>({
    loc:entry.getElementsByTagNameNS("*","loc")[0]?.textContent,
    links:Array.from(entry.getElementsByTagNameNS("*","link")).map(link=>[link.getAttribute("hreflang"),link.getAttribute("href")])
   }));
  },xml);
  const locs=entries.map(e=>e.loc);
  assert.equal(new Set(locs).size,locs.length,"Duplicate sitemap URLs");
  const hindi=entries.find(e=>new URL(e.loc).pathname==="/hi/gym");
  assert.ok(hindi,"Hindi landing page absent");
  const home=entries.find(e=>new URL(e.loc).pathname==="/");
  assert.ok(home,"English homepage absent");
  for(const entry of [home,hindi]){
   const links=Object.fromEntries(entry.links);
   assert.equal(links["en-IN"],home.loc);
   assert.equal(links["hi-IN"],hindi.loc);
   assert.equal(links["x-default"],home.loc);
  }
  assert.ok(entries.some(e=>new URL(e.loc).pathname==="/health/premium"),"Online coaching absent");
  const healthResponse=await seo.request.get(base+"/health/sitemap.xml",{maxRedirects:0});
  assert.equal(healthResponse.status(),200);
  assert.match(healthResponse.headers()["content-type"] ?? "", /^(?:application|text)\/xml\b/i);
  const healthUrls=await page.evaluate(xml=>{
   const doc=new DOMParser().parseFromString(xml,"application/xml");
   const error=doc.querySelector("parsererror");
   if(error) throw new Error(`Invalid health sitemap XML: ${error.textContent}`);
   return Array.from(doc.getElementsByTagNameNS("http://www.sitemaps.org/schemas/sitemap/0.9","loc"),loc=>loc.textContent);
  },await healthResponse.text());
  assert.equal(new Set(healthUrls).size,healthUrls.length,"Duplicate health sitemap URLs");
  assert.ok(healthUrls.includes(new URL("/health",home.loc).href));
  assert.ok(healthUrls.includes(new URL("/health/premium",home.loc).href));
  assert.ok(healthUrls.every(loc=>locs.includes(loc)),"Health sitemap URLs missing from the main sitemap");
  const robots=await seo.request.get(base+"/robots.txt",{maxRedirects:0});
  assert.equal(robots.status(),200);
  const rules=await robots.text();
  assert.match(rules,/Disallow:\s*\/admin/);
  assert.match(rules,/Disallow:\s*\/api\//);
  const blockedPrefixes = Array.from(rules.matchAll(/^Disallow:\s*(\/\S*)$/gm), match => match[1]);
  for (const loc of locs) {
   const {pathname}=new URL(loc);
   const blocked=blockedPrefixes.find(prefix=>pathname.startsWith(prefix));
   assert.equal(blocked,undefined,`Sitemap lists ${pathname}, blocked by robots.txt rule ${blocked}`);
  }
  for (const entry of [home,hindi]){
   const pathname=new URL(entry.loc).pathname;
   const response=await page.goto(base+pathname,{waitUntil:"domcontentloaded"});
   assert.equal(response?.status(),200,pathname);
   assert.equal(new URL(page.url()).pathname,pathname);
   const canonical=await page.locator('link[rel="canonical"]').getAttribute("href");
   assert.ok(canonical,pathname);
   assert.equal(new URL(canonical).href,entry.loc);
   const robotsMeta=await page.evaluate(()=>document.querySelector('meta[name="robots"]')?.getAttribute("content"));
   assert.doesNotMatch(robotsMeta ?? "",/\bnoindex\b/i,pathname);
  }
  assert.ok(rules.includes("Sitemap: "+new URL("/sitemap.xml",home.loc).href));
  assert.ok(rules.includes("Sitemap: "+new URL("/health/sitemap.xml",home.loc).href));
  console.log("Both XML sitemaps, reciprocal language alternates and crawler rules OK");
 }finally{await seo.close();}
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:"block"});
  await context.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  const page=await context.newPage();
  const go=async path=>{const response=await page.goto(base+path,{waitUntil:"domcontentloaded",timeout:60000});assert.equal(response?.status(),200,path);};
  const see=async locator=>{await locator.waitFor({state:"visible",timeout:15000});};
  const press=async (scope,name)=>{const button=scope.getByRole("button",{name,exact:true});await button.click();};
  await go("/");
  const heroPhoto=page.locator("img.rfc-cinematic-photo");
  await see(heroPhoto);
  assert.equal(await heroPhoto.getAttribute("alt"), "");
  assert.equal(await heroPhoto.evaluate(async image=>{
   await image.decode();
   return image.naturalWidth > 0 && image.src.includes("royal-fitness-hero-web.webp");
  }),true,"Homepage hero image did not load");
  if(width<1024){
   const photo=await heroPhoto.evaluate(image=>({
    width:image.getBoundingClientRect().width,
    height:image.getBoundingClientRect().height,
    ratio:image.naturalWidth/image.naturalHeight,
    viewport:document.documentElement.clientWidth,
    top:image.getBoundingClientRect().top,
    headerBottom:document.querySelector("header").getBoundingClientRect().bottom,
    bottom:image.getBoundingClientRect().bottom,
    headingTop:image.closest("section").querySelector("h1").getBoundingClientRect().top,
   }));
   assert.equal(photo.width,photo.viewport,"Mobile hero should span the viewport");
   assert.ok(Math.abs(photo.height-photo.width/photo.ratio)<1,"Mobile hero should retain the full image ratio");
   assert.ok(photo.top>=photo.headerBottom-1,"Mobile header should not cover the hero image");
   assert.ok(photo.headingTop>=photo.bottom,"Mobile headline should sit below the image");
  }
  if(screenshotDir){
   await page.evaluate(async()=>{
    await document.fonts.ready;
    // Wait for the local hero image rather than capturing an intermittent blank image.
    const img=document.querySelector("img.rfc-cinematic-photo");
    if(img instanceof HTMLImageElement) await img.decode().catch(()=>{});
   });
   await page.screenshot({path:screenshotDir+"/home-"+width+".png",animations:"disabled"});
  }
  // Decorative chapter lighting must not intercept input or obscure content.
  const chapters=page.locator(".rfc-chapter-light");
  assert.equal(await chapters.count(),3);
  for(const chapter of await chapters.all()){
   const style=await chapter.evaluate(el=>{
    const s=getComputedStyle(el,"::before");
    return {pointerEvents:s.pointerEvents,animation:s.animationName,opacity:Number(s.opacity)};
   });
   assert.equal(style.pointerEvents,"none");
   assert.ok(style.opacity>=0 && style.opacity<=1);
   if(width<1024) assert.equal(style.animation,"none");
   else if(await page.evaluate(()=>CSS.supports("animation-timeline: view()"))) assert.equal(style.animation,"rfc-chapter-glow");
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const chapter of await chapters.all()){
   const style=await chapter.evaluate(el=>{const s=getComputedStyle(el,"::before");return {animation:s.animationName,opacity:Number(s.opacity)};});
   assert.equal(style.animation,"none");
   assert.ok(Math.abs(style.opacity-.65)<.01);
  }
  await page.emulateMedia({reducedMotion:"no-preference"});
  console.log(width+"px cinematic chapter lighting OK");
  // The current homepage mounts the WebGL scene only after an explicit opt-in.
  const showcase=page.locator('section[aria-labelledby="rfc-immersive-heading"]');
  const open3D=showcase.getByRole("button",{name:"Explore interactive 3D",exact:true});
  const canvas=showcase.locator("[data-hero-3d] canvas");
  const fallback=showcase.locator("[data-showcase-fallback]");
  await see(fallback);
  await see(open3D);
  assert.equal(await open3D.getAttribute("aria-pressed"),"false");
  assert.equal(await canvas.count(),0);
  await see(showcase.getByText("PERFORMANCE STUDIO",{exact:true}));
  await open3D.click();
  const close3D=showcase.getByRole("button",{name:"Close 3D",exact:true});
  await see(close3D);
  assert.equal(await close3D.getAttribute("aria-pressed"),"true");
  await canvas.waitFor({state:"visible",timeout:45000});
  assert.equal(await canvas.getAttribute("aria-hidden"),"true");
  await page.waitForFunction(()=>{const c=document.querySelector("[data-hero-3d] canvas");return c && c.width>1 && c.height>1;});
  await see(showcase.getByText("INTERACTIVE 3D",{exact:true}));
  await fallback.waitFor({state:"detached"});
  // Synthetic events test application recovery handlers, not a physical GPU reset.
  await canvas.evaluate(c=>c.dispatchEvent(new Event("webglcontextlost",{cancelable:true})));
  await canvas.waitFor({state:"hidden"});
  await see(fallback);
  await see(showcase.getByText("STUDIO PREVIEW",{exact:true}));
  await canvas.evaluate(c=>c.dispatchEvent(new Event("webglcontextrestored")));
  await see(canvas);
  await fallback.waitFor({state:"detached"});
  if(screenshotDir){
   await showcase.scrollIntoViewIfNeeded();
   await showcase.screenshot({path:screenshotDir+"/studio-"+width+".png",animations:"disabled"});
  }
  await close3D.click();
  await see(fallback);
  await canvas.waitFor({state:"detached"});
  await see(open3D);
  assert.equal(await open3D.getAttribute("aria-pressed"),"false");
  await see(showcase.getByText("PERFORMANCE STUDIO",{exact:true}));
  console.log(width+"px on-demand 3D activation, graphics recovery and cleanup OK");
  const global=page.getByRole("link",{name:"Online coaching from home",exact:true});
  await see(global);
  assert.equal(new URL(await global.getAttribute("href"),base).pathname,"/health/premium");
  const start=page.locator("#fitness-start");
  await see(start.getByRole("heading",{name:"Build your strength foundation"}));
  await press(start,"General wellness");
  await press(start,"Starting again");
  await see(start.getByRole("heading",{name:"Rediscover your routine"}));
  const help=page.locator("#fitness-help");
  await press(help,"हिन्दी");
  await see(help.getByRole("heading",{name:"फिटनेस सहायता",exact:true}));
  await press(help,"Hinglish");
  await press(help,"Kaunsi membership loon?");
  await see(help.getByRole("heading",{name:"Kaunsi membership loon?",exact:true}));
  assert.equal(await help.getByRole("link",{name:"Next step dekhein"}).getAttribute("href"),"/membership");
  console.log(width+"px homepage interactions OK");
  await go("/workout-planner");
  const workout=page.locator('section[aria-labelledby="session-prep-title"]');
  await press(workout,"Cardio session");
  await workout.getByRole("checkbox").first().check();
  await see(workout.getByText("1 of 4 steps checked",{exact:true}));
  await press(workout,"Reset checklist");
  await see(workout.getByText("0 of 4 steps checked",{exact:true}));
  console.log(width+"px workout checklist OK");
  await go("/nutrition");
  const meal=page.locator('section[aria-labelledby="meal-builder-heading"]');
  await see(meal.getByText("545 kcal",{exact:true}));
  await meal.getByRole("combobox").first().selectOption("2");
  await see(meal.getByText("655 kcal",{exact:true}));
  await press(meal,"Reset servings");
  await see(meal.getByText("545 kcal",{exact:true}));
  await press(meal,"Egg-based");
  await see(meal.getByRole("button",{name:"Egg breakfast plate",exact:true}));
  await see(meal.getByText("310 kcal",{exact:true}));
  console.log(width+"px meal calculator OK");
  await go("/membership");
  if(screenshotDir) await page.screenshot({path:screenshotDir+"/membership-"+width+".png",animations:"disabled"});
  const budget=page.getByPlaceholder("No budget limit");
  await budget.fill("1");
  await page.getByRole("button",{name:"Commit to 6 months",exact:true}).click();
  await see(page.getByText("No eligible recommendation matches your selections. Adjust your budget or speak with our team.",{exact:true}));
  const fallbackTrial=page.getByRole("link",{name:"Explore a free trial",exact:true});
  await see(fallbackTrial);
  const trialUrl=new URL(await fallbackTrial.getAttribute("href"),base);
  assert.equal(trialUrl.hash,"#trial");
  assert.equal(trialUrl.searchParams.get("utm_source"),"plan_finder");
  assert.equal(trialUrl.searchParams.get("utm_medium"),"budget_fallback");
  await budget.fill("-1");
  await see(page.getByText("Enter a positive budget or leave it blank.",{exact:true}));
  assert.equal(await fallbackTrial.count(),0);
  await budget.fill("1");
  await see(fallbackTrial);
  await fallbackTrial.click();
  await page.waitForURL(trialUrl.href);
  await see(page.locator("#trial"));
  console.log(width+"px membership budget guard and free trial destination OK");
  await go("/progress");
  const planner=page.locator("#transformation-planner");
  const habit=planner.getByRole("checkbox",{name:"Planned balanced meals"});
  await habit.check();
  await page.reload({waitUntil:"domcontentloaded"});
  await see(planner.getByRole("heading",{name:"Build a routine that lasts"}));
  await page.waitForFunction(()=>document.querySelector("#transformation-planner fieldset")?.disabled===false);
  assert.equal(await habit.isChecked(),true);
  await habit.uncheck();
  console.log(width+"px transformation planner persistence OK");
  await go("/library");
  const finder=page.locator('section[aria-labelledby="product-finder-heading"]');
  await press(finder,"Strength & muscle");
  await see(finder.getByRole("heading",{name:"Hypertrophy Decoded",exact:true}));
  await finder.getByRole("spinbutton").fill("1");
  await see(finder.getByText("No matches. Try a different goal or budget.",{exact:true}));
  console.log(width+"px product finder OK");
  await context.clearCookies();
  await go("/health/premium?utm_source=youtube&utm_campaign=beginner_fitness_academy");
  await page.waitForFunction(() => document.cookie.includes("rfc_attr="));
  const attributionCookie = (await context.cookies(base)).find(cookie => cookie.name === "rfc_attr");
  assert.ok(attributionCookie);
  const attribution = JSON.parse(decodeURIComponent(attributionCookie.value));
  assert.equal(attribution.first.source, "youtube");
  assert.equal(attribution.first.campaign, "beginner_fitness_academy");
  const inquiry=page.getByRole("link",{name:"Ask about international coaching",exact:true});
  await see(inquiry);
  assert.equal(new URL(await inquiry.getAttribute("href"),base).pathname,"/health/consultation");
  await see(page.getByText("International payment availability is not guaranteed.",{exact:false}));
  await inquiry.click();
  await page.waitForURL(url=>url.pathname==="/health/consultation");
  await see(page.getByRole("main").getByRole("heading", { level: 1 }));
  console.log(width+"px global coaching enquiry destination OK");
  await context.close();
 }
 // Coaching card discovery, organic attribution and safe trial recovery.
 const funnels=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:"block"});
 try {
  let attempts=0;
  let requestBody;
  await funnels.route("**/*",route=>{
   const req=route.request();
   const url=new URL(req.url());
   if(url.origin!==base) return route.abort();
   if(url.pathname!=="/api/leads"||req.method()!=="POST") return route.continue();
   requestBody=req.postDataJSON();
   attempts++;
   if(attempts===1) return route.fulfill({status:409,json:{
    code:"trial_slot_unavailable",error:"Please pick another or request a callback.",
    slots:[{date:"2099-12-02",label:"Replacement date",times:["18:00"]}]
   }});
   return route.fulfill({json:{ok:true,trialAt:attempts===3?"2099-12-02T12:30:00.000Z":null}});
  });
  const page=await funnels.newPage();
  await page.goto(base+"/contact?utm_source=facebook&utm_medium=social&utm_campaign=fixture_organic&fbclid=fixture#trial",
   {referer:"https://www.facebook.com/",waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>document.cookie.includes("rfc_attr="));
  const form=page.locator("#trial form");
  const name=form.getByPlaceholder("e.g. Rahul Sharma");
  const phone=form.getByPlaceholder("10-digit mobile");
  const day=form.getByLabel("Trial day",{exact:false});
  const time=form.getByLabel(/^Time/);
  const send=form.getByRole("button",{name:"Book My Free Trial"});
  async function inputTrial() {
   await name.fill("Fixture Visitor");
   await phone.fill("0000000000");
   const bookable=day.locator('option:not([value="call"])').first();
   await bookable.waitFor({state:"attached"});
   await day.selectOption(await bookable.getAttribute("value"));
   const firstTime=time.locator('option:not([value=""])').first();
   await firstTime.waitFor({state:"attached"});
   await time.selectOption(await firstTime.getAttribute("value"));
  }
  await inputTrial();
  await send.click();
  const trialError=page.getByRole("alert").filter({hasText:"Please pick another or request a callback."});
  await trialError.waitFor();
  assert.equal(await name.inputValue(),"Fixture Visitor");
  assert.equal(await day.inputValue(),"call");
  assert.equal(await day.locator('option[value="2099-12-02"]').count(),1);
  await send.click();
  await page.getByRole("heading",{name:"Trial request received"}).waitFor();
  assert.equal(requestBody.trialDate,undefined);
  assert.equal(await page.getByRole("link",{name:"Add to calendar"}).count(),0);
  // The original document and its external referrer persist across Next.js navigation.
  await page.evaluate(()=>{window.rfcOriginalDocument=true;});
  await page.getByRole("link",{name:"Tools",exact:true}).filter({visible:true}).first().click();
  await page.waitForURL(url=>url.pathname==="/tools");
  assert.equal(await page.evaluate(()=>window.rfcOriginalDocument),true);
  const attr=JSON.parse(decodeURIComponent((await funnels.cookies(base)).find(c=>c.name==="rfc_attr").value));
  for(const touch of [attr.first,attr.last]){
   assert.equal(touch.campaign,"fixture_organic");
   assert.equal(touch.landing,"/contact");
   assert.equal(touch.channel,"social");
  }
  await page.getByRole("link",{name:/Fitness, nutrition & baby care/}).click();
  await page.waitForURL(url=>url.pathname==="/coaching-cards");
  assert.equal(await page.locator("article[id]").count(),20);
  await page.waitForFunction(()=>document.querySelector('link[rel="canonical"]')?.getAttribute("href")?.endsWith("/coaching-cards"));
  async function assertHeroBelowNavigation() {
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.waitForFunction(()=>window.scrollY===0);
   const clear=await page.evaluate(()=>{
    const navigation=document.querySelector("header.fixed");
    const hero=document.querySelector("main h1")?.closest("header");
    return !!navigation&&!!hero&&hero.getBoundingClientRect().top>=navigation.getBoundingClientRect().bottom;
   });
   assert.equal(clear,true,"Coaching cards header is overlapped by the site navigation");
  }
  await assertHeroBelowNavigation();
  await page.getByRole("navigation",{name:"Fitness goals"}).getByRole("link",{name:"Glutes",exact:true}).click();
  await page.waitForURL(url=>url.hash==="#glute-bridge");
  assert.equal(await page.locator("#glute-bridge ol li").count(),3);
  await page.getByRole("navigation",{name:"Card categories"}).getByRole("link",{name:"Nutrition"}).click();
  await page.waitForURL(url=>url.hash==="#nutrition");
  const recipe=page.locator("article#paneer-rice-bowl");
  assert.equal(await recipe.getByRole("list").count(),2);
  await recipe.getByText("Makes 1 bowl · serves 1 adult.",{exact:true}).waitFor();
  assert.equal(await recipe.getByRole("link",{name:"Log this meal"}).getAttribute("href"),"/nutrition");
  await page.getByRole("navigation",{name:"Nutrition goals"}).getByRole("link",{name:"Fibre-focused meal prep"}).click();
  await page.waitForURL(url=>url.hash==="#chickpea-barley-bowls");
  await page.locator("#chickpea-barley-bowls").getByText("Makes 2 bowls · serves 2 adults.",{exact:true}).waitFor();
  await page.getByRole("navigation",{name:"Card categories"}).getByRole("link",{name:"Baby care"}).click();
  await page.locator("article#face-to-face-talk").getByRole("link",{name:"See the next baby-care activity"}).click();
  await page.waitForURL(url=>url.hash==="#mirror-play");
  await page.setViewportSize({width:390,height:844});
  await assertHeroBelowNavigation();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator("aside").getByRole("link",{name:"Book a free trial",exact:true}).click();
  await page.waitForURL(url=>url.pathname==="/contact"&&url.searchParams.get("from")==="coaching-cards"&&url.hash==="#trial");
  await inputTrial();
  await send.click();
  const calendar=page.getByRole("link",{name:"Add to calendar"});
  await calendar.waitFor();
  assert.match(await calendar.getAttribute("href"),/20991202T123000Z/);
  assert.equal(attempts,3);
  assert.equal(requestBody.source,"coaching_cards");
  console.log("Coaching cards, organic attribution through navigation, stale trial recovery and confirmed calendar link OK");
 }finally{await funnels.close();}
 // Explicitly simulate a device without WebGL, retaining 2D canvas support.
 const unsupported=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
 try {
  await unsupported.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  await unsupported.addInitScript(()=>{
   const original=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    if(["webgl","webgl2","experimental-webgl"].includes(type)){
     document.documentElement.dataset.webglAttempted="true";
     return null;
    }
    return original.call(this,type,...args);
   };
  });
  const page=await unsupported.newPage();
  assert.equal((await page.goto(base+"/",{waitUntil:"domcontentloaded"}))?.status(),200);
  const showcase=page.locator('section[aria-labelledby="rfc-immersive-heading"]');
  await showcase.getByRole("button",{name:"Explore interactive 3D",exact:true}).click();
  await page.waitForFunction(()=>document.documentElement.dataset.webglAttempted==="true");
  await showcase.locator("[data-showcase-fallback]").waitFor({state:"visible"});
  await showcase.getByText("STUDIO PREVIEW",{exact:true}).waitFor({state:"visible"});
  assert.equal(await showcase.locator("[data-hero-3d] canvas").count(),0);
  await showcase.getByRole("button",{name:"Close 3D",exact:true}).click();
  await showcase.getByText("PERFORMANCE STUDIO",{exact:true}).waitFor({state:"visible"});
  console.log("WebGL unavailable: static showcase retained and close works");
 }finally{await unsupported.close();}
}finally{await browser.close();}
