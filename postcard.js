const shortName=r=>r.name==='Leonardo’s Pizza Palace'?'Leonardo’s':r.name
const captionFor=r=>r.caption||(r.id==='0'?'Get the hot honey and a glass of orange wine.':'')
function dateLabel(r){
 if(!r.date||!Number.isFinite(Date.parse(r.date)))return ''
 return new Intl.DateTimeFormat('en-AU',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(r.date)).toUpperCase()
}
function heart(r){
 return `<button aria-pressed="${r.star==='yes'}" class="heart" aria-label="Favourite" onclick="likePlace('${r.id}',this)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-3 5 6-2 12 6 18-2 27 5 21 12Z"/></svg></button>`
}
async function likePlace(id,b){
 b.disabled=true
 try{let star=find(id).star==='yes'?'no':'yes';await save(rows.map(r=>r.id===id?{...r,star}:r));b.setAttribute('aria-pressed',String(star==='yes'));render()}
 catch{b.textContent='Try again'}finally{b.disabled=false}
}
function entry(r){
 const id=r.id,url=esc(mapsLink(r))
 const pair=(k,v)=>v?`<div class="pair"><dt>${k}</dt><dd>${esc(v)}</dd></div>`:''
 show(dateLabel(r)||'My journal',`<article class="spread">
 ${image(r)?photo(r):''}<div class="venue"><h2>${esc(shortName(r))}</h2><i>${esc(r.sub)}</i></div>
 ${captionFor(r)?`<p class="quote">${esc(captionFor(r))}</p>`:''}
 <dl>${pair('Order',r.dish)}${r.paid?pair('Paid','$'+r.paid):pair('Price',r.expected?'$'+r.expected:r.price)}${pair(score(r)?'My score':r.food?'Food':'Value',(mine(r)||r.value)?(mine(r)||r.value)+'/10':'')}${pair('Verdict',r.trip)}</dl>
 ${mineToEdit()?`<button class="primary make" onclick="postcard('${id}')">Make a postcard</button>`:''}
 <div class="between">${mineToEdit()?`<button onclick="edit('${id}')">Edit review</button>`:''}<a class="secondary" target="_blank" rel="noopener" href="${url}">Open in Maps</a></div>${tab!=='Map'&&locate(r)?`<button onclick="showOnMap('${id}')">Show on map</button>`:''}
 <p class="meta">${esc([r.name,r.address,r.type].filter(Boolean).join(' · '))}</p>
 ${r.photos.length>1?`<div class="gallery">${r.photos.slice(1).map(p=>`<img alt="Visit photo" src="${esc(p)}">`).join('')}</div>`:''}
 ${score(r)?`<p>Food ${esc(r.food)} · Value ${esc(r.value)}</p>`:''}
 ${r.skip?`<h3>Skip</h3><p>${esc(r.skip)}</p>`:''}${r.occasion?`<h3>Best for</h3><p>${esc(r.occasion)}</p>`:''}
 ${r.note&&mineToEdit()?`<h3>Private notes</h3><p style="white-space:pre-line">${esc(r.note)}</p>`:''}
 ${r.tip&&id!=='0'?`<p>${esc(r.tip)}</p>`:''}${hoursPanel(r)}${reviewPanel(r)}
 ${mineToEdit()?`<button onclick="move('${id}','Archive')">Archive place</button>`:''}</article>`,mineToEdit()?heart(r):'')
 modal.className='paper entry'
}
async function postcard(id){
 const r=find(id),art=!r.photos.length&&id==='0'
 show('Postcard',`<canvas width="1080" height="1680" class="print" role="img" aria-label="Postcard from ${esc(r.name)}"></canvas><div class="shareline">${Store.hosted?'<button id="sharecard" disabled>Copy image</button><button class="primary" id="savecard" disabled>Save image</button>':'<button id="savecard" disabled>Save image</button><button class="primary" id="sharecard" disabled>Share</button>'}</div>
 <p role="status" id="sharestatus" class="meta"></p><label>Postcard caption<input id="quote" maxlength="96" placeholder="Write a one-liner" value="${esc(captionFor(r))}"></label>
 <small>${art?'Sample artwork. Add your own photo in Edit review. ':''}Private notes and spending stay off the postcard.</small>`,`<button onclick="details('${id}')">Back</button>`)
 modal.className='paper card'
 const canvas=$('.print'),ctx=canvas.getContext('2d'),saveButton=$('#savecard'),share=$('#sharecard'),caption=$('#quote'),msg=$('#sharestatus')
 let img,blob,gen=0
 await document.fonts.load('700 40px Inter')
 const url=art?'slice.webp':r.photos[0]
 if(url){img=new Image();img.src=url;try{await img.decode()}catch{img=null}}
 function paint(){
   let current=++gen
   saveButton.disabled=share.disabled=true
   ctx.fillStyle='#1010bb';ctx.fillRect(0,0,1080,1680);ctx.fillStyle='#fff'
   function write(s,x,y,size,max,family='Inter,Arial,sans-serif',style='',align='left',space=0){
    ctx.letterSpacing=space+'px';ctx.textAlign=align;ctx.font=style+' '+size+'px '+family;ctx.fillText(s,x,y,max)
   }
   write('Table',50,115,98,250,'Inter,Arial,sans-serif','700','left',-6)
   let w=Math.min(250,ctx.measureText('Table').width)
   write('Notes',49+w,115,104,260,'Georgia,serif','italic','left',-6)
   write(dateLabel(r)||'Melbourne',1028,100,36,420,'Inter,Arial,sans-serif','500','right',1.5)
   let title=shortName(r)
   let size=Math.max(140,Math.min(450,1790/title.length))
   const titleY=175+size*.8
   write(title,40,titleY,size,990,'Inter,Arial,sans-serif','700','left',-size*.068)
   let top=titleY+(art?-65:40),h=1180-top
   if(img){
     if(art){
       const ratio=Math.min(1020/img.width,h/img.height),iw=img.width*ratio,ih=img.height*ratio
       ctx.save();ctx.shadowBlur=34;ctx.shadowOffsetY=35;ctx.shadowOffsetX=26;ctx.shadowColor='#01012785';ctx.drawImage(img,(1080-iw)/2,top+(h-ih)/2,iw,ih);ctx.restore()
     }else{
       const factor=Math.max(976/img.width,h/img.height),sw=976/factor,sh=h/factor
       ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,52,top,976,h)
     }
   }else{
      ctx.strokeStyle='white';ctx.lineWidth=5
      for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(540,top+h/2,440-55*i,h*.42-33*i,-.2,0,2*Math.PI);ctx.stroke()}
      write(r.type,540,top+h/2+30,90,600,'Georgia,serif','italic','center')
   }
   const words=(caption.value.trim()||r.trip||r.dish||r.type).split(/\s+/)
   let lines=[],sz=102
   for(;sz>=44;sz-=2){
    ctx.font='italic '+sz+'px Georgia,serif';ctx.letterSpacing='-2px';lines=['']
    for(let word of words){let last=lines.length-1,test=(lines[last]+' '+word).trim();if(lines[last]&&ctx.measureText(test).width>978)lines.push(word);else lines[last]=test}
    if(lines.length*sz<300)break
   }
   lines.forEach((s,i)=>write(s,48,1350+(i-(lines.length-1)/2)*sz,sz,980,'Georgia,serif','italic','left',-2))
   write(r.dish||r.type,52,1560,39,665)
   write(r.sub,1028,1560,39,290,'Inter,Arial,sans-serif','','right')
   write('Picked by Ashen',52,1620,32,650)
   if(art)write('Illustration',1028,1620,27,278,'Inter,Arial,sans-serif','','right')
   canvas.toBlob(file=>{if(current!==gen)return;blob=file;if(!blob){msg.textContent='Image unavailable. Try another photo.';return}saveButton.disabled=share.disabled=false},'image/png')
 }
 const fileName=r.name+' - Table Notes.png'
 paint();caption.oninput=()=>{msg.textContent='';paint()}
 saveButton.onclick=()=>download(fileName,blob,'image/png')
 share.onclick=async()=>{
   let file=new File([blob],fileName,{type:'image/png'})
   try{
    if(!Store.hosted&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}
    if(navigator.clipboard?.write&&window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);msg.textContent='Postcard copied. Paste it into a message.';return}
    await download(fileName,blob,'image/png')
   }catch(e){if(e.name!=='AbortError')msg.textContent='Use Save image to share from your device.'}
 }
}
