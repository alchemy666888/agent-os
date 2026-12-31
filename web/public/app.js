import {peakRates, quote} from './pricing.js'

const docs={},rev='da1bb2542a2def4efb75cd9c70cc9589157f0724'
const $=id=>document.getElementById(id)
const icons={plus:'M12 5v14M5 12h14',search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',panel:'M3 4h18v16H3zM9 4v16',more:'M5 12h.2M12 12h.2M19 12h.2',gear:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',plan:'M4 4h16v16H4zM8 9h8M8 13h8M8 17h4',compare:'M3 7h18l-4-4M21 17H3l4 4',check:'M5 3h14v18H5zM8 12l3 3 5-6'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(b.id==='actions'?4:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[b.dataset.icon]+'"/></svg>'))
function loadPrivate(){
 show('Load guidance','Select Agent-OS-Private.json from your device. It is verified and read in this tab only. Reloading clears it. You can also use plain prompts without guidance.')
 let input=node('input','');input.type='file';input.accept='.json';input.setAttribute('aria-label','Private guidance file')
 let msg=node('p','');msg.setAttribute('role','status')
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  try{
   if(file.size!==12330)throw Error()
   const bytes=await file.arrayBuffer()
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
   if(digest!=='45f9ed2061d728bfbd39d7eebe7317a7fc7d46584dcfac6c5365f3e9e73ba564')throw Error()
   Object.assign(docs,JSON.parse(new TextDecoder().decode(bytes)))
   render()
   if(input.isConnected&&modal.open)$('library').click()
  }catch{msg.textContent='File does not match the private pack. Use the original file over HTTPS or localhost.'}
 }
}
function sunrise(){
 const el=$('art'),ctx=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight
 if(!w)return
 el.width=w*2;el.height=h*2;ctx.scale(2,2)
 let r=h*.31,grad=ctx.createLinearGradient(0,h*.08,0,h*.73)
 grad.addColorStop(0,'#ed6126');grad.addColorStop(1,'#ffc584')
 ctx.fillStyle=grad;ctx.beginPath();ctx.arc(w/2,h*.43,r,0,Math.PI*2);ctx.fill()
 for(let j=0;j<4;j++){
  let path=new Path2D()
  for(let i=0;i<=w;i++){
   let x=i/w,y=h*(.55+j*.095+.082*Math.sin(10*x+2*j)+.05*Math.sin(21*x+j)+.008*Math.sin(55*x+2*j))
   path.lineTo(i,y)
  }
  let fill=new Path2D(path);fill.lineTo(w,h);fill.lineTo(0,h);ctx.fillStyle='#fdfcf9';ctx.fill(fill)
  ctx.strokeStyle=['#f3a36d','#df7d42','#ad5528','#773c23'][j];ctx.lineWidth=.85
  for(let k=0;k<18;k++){ctx.save();ctx.translate(0,k*3.4);ctx.stroke(path);ctx.restore()}
 }
 ctx.globalCompositeOperation='destination-in'
 for(let dir of [0,1]){
 let g=ctx.createLinearGradient(0,0,dir?w:0,dir?0:h)
 for(let [pos,a] of (dir?[[0,0],[.25,1],[.75,1],[1,0]]:[[0,1],[.77,1],[1,0]]))g.addColorStop(pos,'rgba(0,0,0,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
}
window.addEventListener('resize',sunrise)
const chats=[],keys=["AGENTS.md", "protocols/IMPROVEMENT.md", "protocols/MEMORY.md", "protocols/ROUTING.md", "protocols/VERIFICATION.md"],modal=$('modal'),content=$('content')
let current,preferred='',enter=false
const rates=new Map()
const labels=new Map([['deepseek-flash','DeepSeek V4.1 Flash'],['deepseek-v4-pro','DeepSeek V4 Pro']])
const modelLabel=id=>labels.get(id)||id
const storageKey='agent-os.deepseek.preferences.v1'
function node(tag,text,parent=content,cls=''){let n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n}
function btn(text,fn,parent=content,cls=''){let n=node('button',text,parent,cls);n.type='button';n.onclick=fn;return n}
function show(title,desc){$('heading').textContent=title;content.replaceChildren();if(desc)node('p',desc);if(!modal.open)modal.showModal()}
function close(){modal.close();document.body.classList.remove('open')}
$('closeModal').onclick=close
$('menu').onclick=()=>{document.body.classList.toggle(innerWidth<=780?'open':'fold');sunrise()}
$('shade').onclick=close
function fresh(){current={name:'New chat',provider:'DeepSeek',model:preferred,thinking:false,files:[keys[0]],messages:[],draft:''};select(current)}
function select(c){current=c;close();$('prompt').value=c.draft;render();$('prompt').focus()}
let account
function loadModels(){
 const models=account.providers.filter(p=>p.provider==='DeepSeek')
 if(!models.length)return
 const picker=$('model')
 picker.replaceChildren()
 let prefs
 try{prefs=JSON.parse(localStorage.getItem(storageKey))}catch{}
 if(prefs?.model==='deepseek-v4-flash')prefs.model='deepseek-flash'
 for(const {model} of models){
  picker.add(new Option(modelLabel(model),model))
  const values=prefs?.rates?.[model]??(model==='deepseek-flash'?prefs?.rates?.['deepseek-v4-flash']:undefined)
  if(validRates(values))rates.set(model,values)
 }
 preferred=models.some(p=>p.model===prefs?.model)?prefs.model:models[0].model
 current.model=preferred
 picker.disabled=models.length<2
}
function validRates(values){
 return Array.isArray(values)&&values.length===3&&values.every(n=>Number.isFinite(n)&&n>=0&&n<=1000000)
}
function pricing(m){return quote(m,rates.get(m.model))}
function costText(value){
 return value>0&&value<0.000001?'<$0.000001':'$'+value.toFixed(6)
}
function usageText(m){
 if(!m.usage)return 'Usage unavailable'
 const {cost,label}=pricing(m)
 return m.usage.input+' in · '+m.usage.output+' out · '+label+' · '+(cost==null?'Cost unavailable':'Est. '+costText(cost))
}
function chatTotal(){
 const turns=current.messages.filter(m=>m.model&&!m.pending)
 if(!turns.length)return ''
 const priced=turns.map(m=>pricing(m).cost).filter(Number.isFinite)
 const tokens=turns.reduce((sum,m)=>sum+(m.usage?m.usage.input+m.usage.output:0),0)
 if(!turns.some(m=>m.usage))return ''
 return ' · '+tokens.toLocaleString()+' reported tokens'+(priced.length?' · Est. '+costText(priced.reduce((a,b)=>a+b,0))+(priced.length<turns.length?' (partial)':''):'')
}
function accountDetails(){
 if(!account) return show('Local mode','No authenticated API session is available. Only manual copy and paste is enabled. Export your chats before refreshing to sign in again.')
 show('Account',account.username)
 node('p',account.providers.map(p=>modelLabel(p.model)).join(' · ')||'Manual only')
 node('p','Reloading or signing out clears tab history. Review may include earlier turns and private guidance. Sending a request can incur charges.')
 btn('Sign out',signOut,content,'primary')
}
async function signOut(){
 try{
  const response=await fetch('/api/logout',{method:'POST',redirect:'error'})
  if(response.status===204){location.replace('/login');return}
 }catch{}
 node('p','Sign out failed. Please try again or clear site cookies.')
}
window.addEventListener('pageshow',event=>{if(event.persisted&&account)location.reload()})
async function connect(){
 try{
  const response=await fetch('/api/session',{redirect:'error',cache:'no-store'})
  if(!response.ok)return
  const session=await response.json()
  if(typeof session.username!=='string'||!Array.isArray(session.providers))return
  account=session
  $('local').textContent='Account'
  loadModels()
  describe()
 }catch{ /* A standalone static deployment retains manual mode. */ }
}
function selectedRoute(){
 return account?.providers.find(p=>p.provider==='DeepSeek'&&p.model===current.model)
}
function describe(){
 const route=selectedRoute()
 $('model').value=current.model
 $('thinking').hidden=!route?.thinkingSupported
 $('thinking').setAttribute('aria-pressed',String(current.thinking))
 $('mode').textContent=route?'Review before sending'+chatTotal():'Manual mode · Copy and paste only'
}
function turnStatus(m){
 if(!m.model)return m.reply?'Pasted reply':'Prompt prepared'
 const parts=[modelLabel(m.model)]
 if(m.thinking)parts.push('Thinking')
 if(m.pending)parts.push('Receiving…')
 else if(m.failure)parts.push(m.failure)
 else if(m.truncated)parts.push('Output limit reached')
 return parts.join(' · ')
}
function requestBody(m,model){
 return JSON.stringify({provider:m.provider,model,prompt:m.body,thinking:m.thinking})
}
async function transmit(c,m,model){
 const controller=new AbortController()
 m.pending=controller
 m.model=model
 render()
 const update=()=>{
  if(c!==current)return
  const h=$('history')
  const atBottom=h.scrollHeight-h.scrollTop-h.clientHeight<65
  $('stream').textContent=m.reply
  if(atBottom)h.scrollTop=h.scrollHeight
 }
 try{
  m.sentAt=Date.now()
  const response=await fetch('/api/chat',{
   method:'POST',redirect:'error',signal:controller.signal,
   headers:{'Content-Type':'application/json','X-Agent-OS':'reviewed'},
   body:requestBody(m,model)
  })
  if(!response.ok){
   const detail=await response.json().catch(()=>null)
   m.failure=typeof detail?.error==='string'?detail.error:({401:'Sign in again',403:'Access denied',409:'Model changed',413:'Prompt too long',429:'Rate limited',504:'Timed out'})[response.status]||'Service unavailable'
   return
  }
  if(!response.headers.get('content-type')?.startsWith('application/x-ndjson'))throw Error()
  const reader=response.body.pipeThrough(new TextDecoderStream()).getReader()
  let pending=''
  while(true){
   const {value,done}=await reader.read()
   if(done)throw Error()
   const lines=(pending+value).split('\n')
   pending=lines.pop()
   for(const line of lines){
    const part=JSON.parse(line)
    if(part.done){m.truncated=part.truncated;m.usage=part.usage;return}
    if(part.error){m.failure=part.error;return}
    if(typeof part.text!=='string')throw Error()
    m.reply+=part.text
    update()
   }
  }
 }catch{
  m.failure=controller.signal.aborted?'Stopped':'Interrupted or session expired'
 }finally{
  m.pending=null
  if(c===current)render()
 }
}

function render(){
 describe()
 const busy=current.messages.some(m=>m.pending)
 $('compose').querySelector('[type=submit]').disabled=busy

 let c=current,history=$('history'),has=c.messages.length>0
 $('hero').hidden=$('cards').hidden=has;$('title').textContent=c.name
 $('count').textContent=docs[keys[0]]?'Guidance · '+c.files.length:'Load guidance'
 $('notice').textContent=''
 $('recent').replaceChildren()
 if(!chats.length)node('small','No chats yet',$('recent')).style.marginLeft='12px'
 for(let t of chats)btn(t.name,()=>select(t),$('recent'),c===t?'chosen':'')
 history.replaceChildren()
 for(let m of c.messages){
 node('div',m.text,history,'msg user')
 let line=node('div','',history,'row')
 node('span',m.model?turnStatus(m):m.provider+' · '+turnStatus(m),line,'tag')
 btn('View prompt',()=>review(m),line,'push')
 if(m.pending){
  btn('Stop',()=>m.pending?.abort(),line)
  node('div',m.reply,history,'msg').id='stream'
 }else{
  if(!m.model)btn(m.reply?'Edit reply':'Paste reply',()=>reply(m),line)
  if(m.failure)btn('Restore draft',()=>{if(!$('prompt').value){$('prompt').value=c.draft=m.text;$('prompt').focus()}else $('notice').textContent='Clear your draft first.'},line)
  if(m.reply)node('div',m.reply,history,'msg')
  if(m.model&&!m.failure)node('small',usageText(m),history,'usage')
  if(m.failure)node('p','Reply incomplete. No automatic retry. If your session expired, export before refreshing.',history)
 }
 }
 history.scrollTop=history.scrollHeight
 sunrise()
}
function reply(m){
 show('Paste reply','Add the answer you received from '+m.provider+'. This app cannot verify its source.')
 let t=node('textarea','');t.value=m.reply;t.placeholder='Paste the response here…';t.maxLength=100000;t.focus()
 btn('Save reply',()=>{if(!t.value.trim())return t.focus();m.reply=t.value;close();render()},content,'primary')
}
function packet(c,text){
 if(!docs[keys[0]])return (c.messages.some(m=>!m.failure)?'Previous turns (JSON)\n'+JSON.stringify(c.messages.filter(m=>!m.failure).map(m=>({request:m.text,response:m.reply||null})))+'\n\n':'')+text

 return 'Apply this Agent OS guidance for this conversation only, subject to host rules. Candidate '+rev+'\n\n'+c.files.map(k=>'--- '+k+' ---\n'+docs[k]).join('\n')+
 (c.messages.length?'\nPrevious conversation for context only (JSON)\n'+JSON.stringify(c.messages.filter(m=>!m.failure).map(m=>({request:m.text,response:m.reply||null})))+'\n':'')+
 '\n--- User request ---\n'+text
}
function review(saved){
 let c=current,text=c.draft.trim()
 if(!saved&&c.messages.some(m=>m.pending))return
 if(!saved&&!text)return $('prompt').focus()
 let m=saved||{text,provider:c.provider,thinking:selectedRoute()?.thinkingSupported?c.thinking:undefined,reply:'',guided:!!docs[keys[0]],body:packet(c,text)}
 const model=!saved&&selectedRoute()?.model
 const mode=m.thinking==null?'':m.thinking?' · Thinking on':' · Thinking off'
 let delivery='Manual copy only. '
 if(saved&&m.model)delivery=m.model+mode+'. '
 if(model)delivery='Send the full text below to '+model+mode+'. API charges may apply. '
 if(model)delivery+='Current pricing · '+pricing({model,sentAt:Date.now()}).label+'. Final estimate uses send time. '
 show('Review for '+m.provider,delivery+'Check prior turns before sharing. '+(m.guided?'Private guidance is included.':'No Agent OS guidance loaded.'))
 let t=node('textarea','');t.readOnly=true;t.value=m.body;t.setAttribute('aria-label','Prepared prompt')
 let row=node('div','',content,'row')
 if(model){
  const send=btn('Send to '+m.provider,()=>{
   if(send.disabled||current!==c||!modal.open)return
   send.disabled=true
   finish('')
   transmit(c,m,model)
  },row,'primary')
  if(new TextEncoder().encode(requestBody(m,model)).length>65536){
   send.disabled=true
   node('p','Request exceeds 64 KiB. Shorten it or start a new chat.')
  }
 }
 btn('Copy prompt',async()=>{
 t.focus();t.select()
 try{await navigator.clipboard.writeText(t.value)}catch{if(!document.execCommand('copy')){node('p','Use ⌘C or Ctrl+C to copy the selected text.');return}}
 if(modal.open&&content.contains(t))finish('Prompt copied. Paste it into '+m.provider+' manually.')
 },row,model?'':'primary')
 if(!saved)btn('Save locally',()=>finish('Prompt saved for this session. Nothing was sent.'),row)
 function finish(msg){
 if(!saved&&!c.messages.includes(m)){
 c.messages.push(m);c.draft='';$('prompt').value=''
 if(!chats.includes(c)){c.name=text.replace(/\s+/g,' ').slice(0,55);chats.unshift(c)}
 }
 close();render();$('notice').textContent=msg
 }
}
$('compose').onsubmit=e=>{e.preventDefault();review()}
$('prompt').oninput=e=>{current.draft=e.target.value}
$('prompt').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&(enter||e.ctrlKey||e.metaKey)){e.preventDefault();review()}}
$('fresh').onclick=fresh
document.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();fresh()}}
$('model').onchange=e=>{
 current.model=e.target.value
 current.thinking=false
 describe()
}
$('thinking').onclick=()=>{
 if(selectedRoute()?.thinkingSupported)current.thinking=!current.thinking
 describe()
}
$('guidance').onclick=$('library').onclick=()=>{
 if(!docs[keys[0]])return loadPrivate()
 show('Guidance library','Agent OS · da1bb25. The core is always included. Choose additional protocols for the next prompt. Expand a document to read it.')
 let selected=new Set(current.files)
 for(let k of keys){
 let line=node('div','',content,'row'),box=node('input','',line);box.type='checkbox';box.checked=selected.has(k);box.disabled=k===keys[0];box.setAttribute('aria-label',k)
 box.onchange=()=>box.checked?selected.add(k):selected.delete(k)
 let d=node('details','',line);d.style.flex='1';d.style.minWidth='0';node('summary',k,d);node('pre',docs[k],d)
 }
 btn('Apply guidance',()=>{current.files=keys.filter(k=>selected.has(k));close();render()},content,'primary').style.marginTop='16px'
}
$('find').onclick=()=>{
 show('Search chats')
 let input=node('input','');input.placeholder='Search this session…';input.focus()
 let results=node('div','');results.id='results'
 input.oninput=()=>{results.replaceChildren();for(let c of chats)if([c.name,...c.messages.flatMap(m=>[m.text,m.reply])].join(' ').toLowerCase().includes(input.value.toLowerCase()))btn(c.name,()=>select(c),results)
 if(!results.children.length)node('p','No matching chats.',results)}
 input.oninput()
}
$('local').onclick=accountDetails
$('settings').onclick=()=>{
 show('Preferences','The default model and optional prices are saved in this browser. Chats stay in this tab.')
 const fields=new Map()
 let picker
 if(preferred){
  const label=node('label','Default model for new chats')
  picker=$('model').cloneNode(true)
  picker.removeAttribute('id')
  picker.setAttribute('aria-label','Default model for new chats')
  picker.value=preferred
  label.append(picker)
  node('p','USD per million tokens. Leave a row blank for automatic pricing. Enter all three values for fixed rates at all hours. Changes recalculate this tab’s estimates using original send times.')
  if([...picker.options].some(o=>peakRates.has(o.value))){
   node('p','Peak hours are 01–04 and 06–10 UTC on weekdays. Off-peak is half price, including weekends and Chinese holidays. Calendar covers 2026–27.')
  }
  for(const option of picker.options){
   node('strong',option.text)
   const defaults=peakRates.get(option.value)
   node('small',defaults?' · Automatic peak rates shown in empty fields':' · Manual rates only')
   const group=node('div','',content,'rates')
   fields.set(option.value,['Input (miss)','Input (hit)','Output'].map((name,i)=>{
    const label=node('label',name,group)
    const input=node('input','',label)
    input.type='number';input.min='0';input.max='1000000';input.step='any'
    if(defaults)input.placeholder=String(defaults[i])
    input.value=rates.get(option.value)?.[i]??''
    return input
   }))
  }
 }
 let label=node('label',''),b=node('input','',label);b.type='checkbox';b.checked=enter;label.append('Review with Enter in this tab')
 const error=node('p','');error.setAttribute('role','alert')
 btn('Save preferences',()=>{
  const prices={}
  for(const [id,inputs] of fields){
   if(inputs.every(i=>i.value===''&&!i.validity.badInput))continue
   const values=inputs.map(i=>i.valueAsNumber)
   if(!validRates(values)){error.textContent='Enter three valid rates for '+modelLabel(id)+' or clear the row.';return}
   prices[id]=values
  }
  let warning=''
  if(picker){
   preferred=picker.value
   rates.clear()
   for(const [id,values] of Object.entries(prices))rates.set(id,values)
   try{localStorage.setItem(storageKey,JSON.stringify({model:preferred,rates:prices}))}
   catch{warning='Storage unavailable. Preferences apply to this tab only.'}
  }
  enter=b.checked;close();render();$('notice').textContent=warning
 },content,'primary')
}
$('actions').onclick=()=>{
 let c=current
 show('Chat options')
 if(!c.messages.length){node('p','Review and save a prompt to rename, export or delete the chat.');return}
 let input=node('input','');input.value=c.name;input.maxLength=80;input.select()
 btn('Rename',()=>{if(input.value.trim()){c.name=input.value.trim();close();render()}})
 btn('Export Markdown',()=>{
 const body='# '+c.name+'\n\nAgent OS '+rev+'\n'+c.messages.map(m=>{
  const title=m.model?turnStatus(m):m.provider+' · '+turnStatus(m)
  const usage=m.usage?'\n\n'+usageText(m):''
  return '\n## Request\n\n'+m.text+'\n\n## '+title+'\n\n'+(m.reply||'No reply recorded.')+usage+'\n'
 }).join('')
 let url=URL.createObjectURL(new Blob([body],{type:'text/markdown'})),a=document.createElement('a');a.href=url;a.download='agent-os-chat.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);close()
 })
 btn('Delete chat',()=>{show('Delete this chat?','This clears the chat from this session permanently.');btn('Delete permanently',()=>{for(const m of c.messages)m.pending?.abort();chats.splice(chats.indexOf(c),1);fresh()},content,'primary')})
}
const starters=[
 ['Create a project plan with milestones, dependencies, risks and acceptance checks. Ask about missing constraints first.\n\nGoal: ',['ROUTING','VERIFICATION']],
 ['Compare these options using the supplied evidence. Identify uncertainties, comparable costs and what would change your recommendation.\n\nOptions: ',['ROUTING']],
 ['Review the draft for accuracy, scope and clarity. Flag unsupported statements and suggest specific revisions.\n\nDraft: ',['VERIFICATION']]
]
document.querySelectorAll('#cards button').forEach((b,i)=>b.onclick=()=>{
 let [text,files]=starters[i];current.files=keys.filter(k=>current.files.includes(k)||files.some(s=>k.includes(s)))
 $('prompt').value=current.draft=text+current.draft;render();$('prompt').focus()
})
fresh()
connect()
