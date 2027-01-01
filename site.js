
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],audio=new Audio(),dlg=$('dialog'),video=$('video')
const routes=['support','privacy','terms','menu']
let i=0,L,playing=false
audio.loop=true
const scenes=['01-train','02-plateau','03-ember','04-silk','05-orbit'].map(name=>{
 const img=new Image();img.className='scene';img.alt='';img.src=name+'.jpg';video.after(img);return img
})
function label(){
 $('.sound span:last-child').textContent=L.text[playing?5:i?4:3]
 $('.sound').setAttribute('aria-pressed',playing)
}
function play(){audio.play().catch(e=>{if(e.name!=='AbortError'){playing=false;label()}})}
$('.sound').onclick=()=>{playing=!playing;if(playing)play();else audio.pause();label()}
function show(n){
 i=(n+6)%6
 $('main').classList.toggle('dark',i>0)
 scenes.forEach((s,k)=>s.style.opacity=+(k===i-1))
 if(i||matchMedia('(prefers-reduced-motion: reduce)').matches)video.pause();else video.play().catch(()=>{})
 const src=['Ocean','Sleeper','Sleeper','Stream','Stream','Orbit'][i]+'.m4a'
 if(audio.getAttribute('src')!==src){audio.src=src;if(playing)play()}
 $('.count span').textContent='0'+(i+1)
 $('.track').style.setProperty('--v',(i+1)*100/6+'%')
 $('#sceneName').textContent=L.names[i];label()
}
const picker=$('.lang select')
for(const [id,l] of Object.entries(locales))picker.add(new Option(l.text[0],id))
function matchLocale(tag){
 if(!tag)return
 const [base]=tag.toLowerCase().split('-')
 if(base==='zh')return /hant|-(tw|mo|hk)\b/i.test(tag)?'zh-Hant':'zh-Hans'
 if(base==='pt')return 'pt-BR'
 if(base==='no')return 'nb'
 return Object.hasOwn(locales,base)?base:undefined
}
function language(id){
 L=locales[id]
 document.documentElement.lang=picker.value=id
 $('.lang span').textContent=({'zh-Hans':'简中','zh-Hant':'繁中','pt-BR':'PT','nb':'NO'})[id]||id.toUpperCase()
 picker.setAttribute('aria-label',L.lang)
 all('nav a:not(.menu)').forEach((a,k)=>a.textContent=L.labels[k])
 $('.menu').ariaLabel=L.labels[3]
 all('.controls button').forEach((b,k)=>b.ariaLabel=L.text[6+k])
 $('.row button').ariaLabel=L.close
 show(i);page()
}
picker.onchange=()=>{
 const id=picker.value
 try{localStorage.setItem('sleeeep.locale',id)}catch{}
 const url=new URL(location.href)
 url.searchParams.set('lang',id)
 history.replaceState(null,'',url)
 language(id)
}
function closePage(){
 history.replaceState(null,'',location.href.split('#')[0])
 page()
}
function add(tag,txt,parent=$('article')){
 const el=document.createElement(tag)
 el.textContent=txt
 parent.append(el)
 return el
}
function page(){
 const k=routes.indexOf(location.hash.slice(1))
 document.title=k<0?'sleeeep':'sleeeep · '+L.labels[k]
 if(k<0){dlg.close();return}
 $('#title').textContent=L.labels[k]
 $('article').replaceChildren()
 const email='sleeeep@bigred.vip'
 function contact(){add('a',email+' ↗').href='mailto:'+email}
 if(k===3){
  L.labels.slice(0,3).forEach((l,j)=>{
   const a=add('a',l+' ↗')
   a.href='#'+routes[j];a.className='navitem'
  })
 }else if(k===0){
  add('p',L.text[8]);contact();add('h3',L.text[9])
  for(let j=10;j<16;j+=2){
   const item=add('details','')
   add('summary',L.text[j],item);add('p',L.text[j+1],item)
  }
 }else{
  for(const line of L.legal[k-1].split('\n').filter(Boolean)){
   if(line.startsWith('# '))add('h3',line.slice(2))
   else add('p',line)
  }
  contact()
 }
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
 $('.row button').focus({preventScroll:true})
}
dlg.oncancel=e=>{e.preventDefault();closePage()}
dlg.onclick=e=>{if(e.clientX<dlg.getBoundingClientRect().left)closePage()}
onhashchange=page
onkeydown=e=>{if(!dlg.open&&e.target!==picker&&['ArrowLeft','ArrowRight'].includes(e.key))show(i+(e.key==='ArrowLeft'?-1:1))}
let pref
try{pref=localStorage.getItem('sleeeep.locale')}catch{}
language(matchLocale(new URLSearchParams(location.search).get('lang'))||matchLocale(pref)||navigator.languages.map(matchLocale).find(Boolean)||'en')
