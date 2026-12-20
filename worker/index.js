const JSON_HEADERS={'content-type':'application/json; charset=utf-8','cache-control':'no-store'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:JSON_HEADERS});
const enc=new TextEncoder(),dec=new TextDecoder();
const base64=x=>btoa(String.fromCharCode(...new Uint8Array(x)));
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const endpoint='https://ai-gateway.vercel.sh/v1/chat/completions';
function sameOrigin(request){const origin=request.headers.get('origin');return !!origin&&origin===new URL(request.url).origin}
async function encryptionKey(env){if(!env.WAINK_ENCRYPTION_KEY)throw Error('Server encryption unavailable');return crypto.subtle.importKey('raw',bytes(env.WAINK_ENCRYPTION_KEY),{name:'AES-GCM'},false,['encrypt','decrypt'])}
async function getKey(env,user){if(env.AI_GATEWAY_API_KEY)return env.AI_GATEWAY_API_KEY;if(!env.DB)return null;const row=await env.DB.prepare('SELECT ciphertext, iv FROM waink_gateway_credentials WHERE user_id = ?').bind(user).first();if(!row)return null;const secret=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(row.iv),additionalData:enc.encode(user)},await encryptionKey(env),bytes(row.ciphertext));return dec.decode(secret)}
async function putKey(env,user,key){const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(user)},await encryptionKey(env),enc.encode(key));await env.DB.prepare('INSERT INTO waink_gateway_credentials(user_id,ciphertext,iv,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET ciphertext=excluded.ciphertext,iv=excluded.iv,updated_at=excluded.updated_at').bind(user,base64(cipher),base64(iv),new Date().toISOString()).run()}
const VISION_MODEL='openai/gpt-4o-mini';
async function gateway(key,model,messages,max=650){
 const resp=await fetch(endpoint,{method:'POST',headers:{authorization:'Bearer '+key,'content-type':'application/json'},body:JSON.stringify({model,messages,max_tokens:max,temperature:0.2}),signal:AbortSignal.timeout(model===VISION_MODEL?25000:10000)});
 if(!resp.ok){
  const status=resp.status;let detail='',type='';try{const error=await resp.json();detail=String(error.error?.message||error.message||'').toLowerCase();type=String(error.error?.type||error.type||error.error?.code||error.code||'').toLowerCase()}catch{}
  let reason='upstream',message='AI service temporarily unavailable.',code=502;
  if(status===401){reason='key';message='Vercel rejected the key. Check that it is active and not expired.';code=403}
  else if(status===403){
   code=403;
   if(type==='customer_verification_required'||/valid payment method|customer verification|verify your|add a payment method|credit card/.test(detail)){reason='verification_required';message='Vercel requires payment-method verification for this AI Gateway team. If a card is already saved, contact Vercel support.'}
   else if(/restricted access|due to abuse|free credits.*restrict|free credits.*disabled|free credits.*unavailable/.test(detail)){reason='free_credit_restricted';message='Vercel has restricted access to its free AI credits. The available balance may still show $5. Contact Vercel support; do not buy credits just to troubleshoot.'}
   else if(/free tier|free-tier|model.*credit|model.*not.*available/.test(detail)){reason='model_access';message='Vercel blocked this model on your account tier. Check the AI Gateway model permissions.'}
   else if(/team restriction|allowlist|provider.*not allowed|model.*not allowed/.test(detail)){reason='team_restriction';message='Vercel team model or provider access rules block this request.'}
   else if(/budget|quota/.test(detail)){reason='budget';message='Vercel reports a spending-budget restriction. Verify the key budget and team budget.'}
   else{reason='permission';message='Vercel blocked this AI request (403). If your balance and payment method are valid, ask Vercel support to check AI Gateway access.'}
  }
  else if(status===402){code=402;reason=type==='quota_for_entity_exceeded'?'budget':'no_credits';message=reason==='budget'?'Vercel reports the spending budget is reached. Check the key and team budgets.':'Vercel reports no usable AI Gateway credits.'}
  else if(status===429){code=429;reason='rate_limit';message='Vercel rate limit reached. Wait briefly before trying again.'}
  else if(status===400){reason='invalid_request';message='The AI service could not process this request.'}
  console.warn(JSON.stringify({event:'gateway_rejected',model,status,reason}));
  throw Object.assign(Error(message),{status:code,reason,gatewayStatus:status})
 }
 return await resp.json()
}
function parse(text){if(typeof text!=='string')throw Error('No model result');let t=text.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');let start=t.indexOf('{'),end=t.lastIndexOf('}');if(start<0||end<start)throw Error('No structured result');return JSON.parse(t.slice(start,end+1))}
const clean=(v,n=70)=>typeof v==='string'?v.trim().slice(0,n):'';
function price(v){return Number.isFinite(v)&&v>=100&&v<=100000000?Math.round(v/100)*100:null}
function range(low,mid,high){low=price(low);mid=price(mid);high=price(high);return low&&mid&&high&&low<=mid&&mid<=high?{low,mid,high}:null}
function url(v){try{let u=new URL(v);return u.protocol==='https:'&&u.username===''&&u.password===''?u.href:null}catch{return null}}
const visionPrompt='You identify vehicles for a consumer car-spotting app. Inspect the supplied image. Ignore people, license plates, and other personal identifying information. If there is more than one vehicle focus on the closest central vehicle. Return ONLY JSON: {"vehicle":true,"make":"","model":"","year_range":"","trim":"","body":"","confidence":"high|medium|low","notes":"","estimate_low":null,"estimate_mid":null,"estimate_high":null}. Vehicle is false if no identifiable car. Use likely model-year range rather than a fabricated exact year; trim only when visible. Confidence reflects uncertainty, not guaranteed accuracy. If unsure indicate low and leave unknown fields blank. For the approximate US used-car retail price at average mileage and good condition, use your knowledge to estimate a broad USD numeric range, or null if insufficient information. Do not claim market research or exact price.';
const pricingPrompt='Search current US used-car retail listings or valuation guides for the exact requested make/model/year range and trim when specified. Compare representative matching listings and use good condition/typical mileage. Exclude unrelated models and very different years. Return ONLY JSON: {"low":number|null,"mid":number|null,"high":number|null,"note":"brief assumptions"}; return null amounts if you cannot substantiate a range. Use live search, and no invented prices. Source URLs should appear in the API citations.';
async function scan(env,key,img){
 const answer=await gateway(key,VISION_MODEL,[{role:'system',content:visionPrompt},{role:'user',content:[{type:'text',text:'Identify the central vehicle and approximate its value.'},{type:'image_url',image_url:{url:img}}]}],900);
 const data=parse(answer.choices?.[0]?.message?.content);
 if(data.vehicle!==true||!clean(data.make)||!clean(data.model))return {vehicle:false,message:'No recognizable vehicle. Take another picture with the whole car in frame.'};
 const identification={make:clean(data.make),model:clean(data.model),year_range:clean(data.year_range,30),trim:clean(data.trim),body:clean(data.body),confidence:['high','medium','low'].includes(data.confidence)?data.confidence:'low',notes:clean(data.notes,180)};
 let valuation=range(data.estimate_low,data.estimate_mid,data.estimate_high),pricingSource=valuation?'AI estimate · not live market data':'Unavailable';let sources=[],pricingNote='Assumes typical mileage and good condition; actual value can vary.';
 if(identification.confidence!=='low'){try{
 const descriptor=[identification.make,identification.model,identification.year_range,identification.trim].filter(Boolean).join(' ');
 const priced=await gateway(key,'perplexity/sonar',[{role:'system',content:pricingPrompt},{role:'user',content:'Find current US retail prices: '+descriptor}],650);
 const content=priced.choices?.[0]?.message?.content||'';
 const p=parse(content),pr=range(p.low,p.mid,p.high);
 const candidates=[...(Array.isArray(priced.citations)?priced.citations:[]),...(Array.isArray(priced.search_results)?priced.search_results.map(x=>x.url):[]),...(Array.isArray(priced.choices?.[0]?.message?.annotations)?priced.choices[0].message.annotations.map(x=>x.url_citation?.url):[])];
 sources=[...new Set(candidates.map(url).filter(Boolean))].slice(0,4);
 if(pr&&sources.length){valuation=pr;pricingSource='AI-assisted live web price estimate';pricingNote=clean(p.note,200)||pricingNote}
 }catch(e){/* Retain clearly labeled model estimate if independently priced results are unavailable. */}}
 if(identification.confidence==='low'){valuation=null;pricingSource='Identification uncertain';sources=[]}
 return {vehicle:true,...identification,valuation,pricingSource,pricingNote,sources};
}
export default {async fetch(request,env){
 const u=new URL(request.url),path=u.pathname;
 if(path.startsWith('/api/')){
  const user=request.headers.get('oai-authenticated-user-id');if(!user)return json({error:'Sign in to Waink first.'},401);
  if(path==='/api/config'&&request.method==='GET'){try{return json({configured:!!(await getKey(env,user))})}catch{return json({configured:false,error:'Credential storage unavailable.'},503)}}
  if(request.method!=='POST'||!sameOrigin(request)){console.warn(JSON.stringify({event:'request_origin_rejected'}));return json({error:'Request not authorized. Reopen Waink in Safari and try again.'},403);}
  const len=Number(request.headers.get('content-length')||'0');if(len>2200000)return json({error:'Photo is too large.'},413);
  try{
   const raw=await request.text();if(raw.length>2200000)return json({error:'Request too large.'},413);const data=JSON.parse(raw);
   if(path==='/api/setup'){
    if(!env.DB||!env.WAINK_ENCRYPTION_KEY)return json({error:'Secure storage is not available yet.'},503);
    const key=typeof data.key==='string'?data.key.trim():'';
    if(!/^[A-Za-z0-9_-]{20,256}$/.test(key))return json({error:'Enter a valid AI Gateway API key.'},400);
    const check=await fetch('https://ai-gateway.vercel.sh/v1/credits',{headers:{authorization:'Bearer '+key},signal:AbortSignal.timeout(12000)});if(!check.ok)return json({error:'Key could not be validated. Check your dashboard.'},400);
    await putKey(env,user,key);return json({configured:true});
   }
   if(path==='/api/remove-key'){if(env.DB)await env.DB.prepare('DELETE FROM waink_gateway_credentials WHERE user_id = ?').bind(user).run();return json({configured:!!env.AI_GATEWAY_API_KEY})}
   if(path==='/api/diagnose'){
    const key=await getKey(env,user);if(!key)return json({error:'Connect your AI Gateway key first.',setup:true},412);
    let balance=null,creditsStatus=null;
    try{const credits=await fetch('https://ai-gateway.vercel.sh/v1/credits',{headers:{authorization:'Bearer '+key},signal:AbortSignal.timeout(12000)});creditsStatus=credits.status;if(credits.ok){const value=(await credits.json()).balance;if((typeof value==='string'||typeof value==='number')&&String(value).trim()&&Number.isFinite(Number(value)))balance=Number(value)}}catch{}
    try{await gateway(key,VISION_MODEL,[{role:'user',content:'Reply OK.'}],8);return json({ok:true,balance,creditsStatus,message:'AI Gateway accepted a test request. Try a vehicle scan.'})}
    catch(e){return json({ok:false,balance,creditsStatus,gatewayStatus:e.gatewayStatus||null,reason:e.reason||'connection',message:e.status?e.message:'Could not reach the AI service.'})}
   }
   if(path==='/api/scan'){
    const key=await getKey(env,user);if(!key)return json({error:'Connect your AI Gateway key once in Waink setup.',setup:true},412);
    const img=data.image;if(typeof img!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img)||img.length>2000000)return json({error:'Invalid or oversized JPEG photo.'},400);
    return json(await scan(env,key,img));
   }
   return json({error:'Not found'},404);
  }catch(e){return json({error:e.status?e.message:'Unable to finish this request. Try another photo or check setup.',reason:e.reason||null,gatewayStatus:e.gatewayStatus||null},e.status||502)}
 }
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
 const resource=ASSETS[path==='/'?'/index.html':path];if(!resource)return new Response('Not found',{status:404});
 const payload=bytes(resource.base64),headers={'content-type':resource.type,'cache-control':'no-cache','x-content-type-options':'nosniff','content-length':String(payload.length)};
 if(resource.type==='audio/wav'){
  headers['accept-ranges']='bytes';
  const match=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')||'');
  if(match&&(match[1]||match[2])){
   const start=match[1]?Number(match[1]):Math.max(0,payload.length-Number(match[2])),end=match[1]&&match[2]?Math.min(payload.length-1,Number(match[2])):payload.length-1;
   if(start>end||start>=payload.length)return new Response(null,{status:416,headers:{'content-range':'bytes */'+payload.length}});
   return new Response(request.method==='HEAD'?null:payload.slice(start,end+1),{status:206,headers:{...headers,'content-range':'bytes '+start+'-'+end+'/'+payload.length,'content-length':String(end-start+1)}})
  }
 }
 return new Response(request.method==='HEAD'?null:payload,{headers});
}};
