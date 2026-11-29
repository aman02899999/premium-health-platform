// Local production container only. No customer accounts, checkout or external services.
import assert from "node:assert/strict";
import { chromium } from "playwright";
const base="http://127.0.0.1:8080";
const browser=await chromium.launch({headless:true});
try {
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:"block"});
  await context.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  const page=await context.newPage();
  const go=async path=>{const response=await page.goto(base+path,{waitUntil:"domcontentloaded",timeout:60000});assert.equal(response?.status(),200,path);};
  const see=async locator=>{await locator.waitFor({state:"visible",timeout:15000});};
  const press=async (scope,name)=>{const button=scope.getByRole("button",{name,exact:true});await button.click();};
  await go("/");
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
  await go("/library");
  const finder=page.locator('section[aria-labelledby="product-finder-heading"]');
  await press(finder,"Strength & muscle");
  await see(finder.getByRole("heading",{name:"Hypertrophy Decoded",exact:true}));
  await finder.getByRole("spinbutton").fill("1");
  await see(finder.getByText("No matches. Try a different goal or budget.",{exact:true}));
  console.log(width+"px product finder OK");
  await context.close();
 }
}finally{await browser.close();}
