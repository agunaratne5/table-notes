// Only Ashen adds to the journal. This keeps visitors out of the controls. It isn't real security: the page runs in the visitor's own browser.
// On Claude the page is already private to its owner, so there's nothing to unlock.
const KEY='a46fa4b154078c875a6f5df5b9ff94ba',OPEN='table-notes-owner'
let opened=false;try{opened=localStorage.getItem(OPEN)===KEY}catch{}
const mineToEdit=()=>Store.hosted||opened
const digest=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('table notes '+t)))].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,32)
let afterUnlock=null
const lockForm=()=>`<form class="lock" onsubmit="event.preventDefault();unlock(this)"><label>Password<input name="word" type="password" autocomplete="current-password" autocapitalize="none" required></label><button class="primary">Unlock</button><p class="error" role="alert"></p></form>`
const lockScreen=()=>`<section class="journal"><h2>Ashen’s only</h2><p class="meta">This is where he logs what he ate. The full list and the map are open to everyone.</p>${lockForm()}</section>`
function unlockFirst(then){show('Unlock',`<h2>Ashen’s only</h2><p>Adding places and logging visits needs the password.</p>${lockForm()}`);afterUnlock=then;$('.body .lock input').focus()}
async function unlock(f){
 if(await digest(f.word.value.trim().toLowerCase())!==KEY){f.querySelector('.error').textContent='That’s not it.';f.word.select();return}
 opened=true;try{localStorage.setItem(OPEN,KEY)}catch{}
 const next=modal.open&&modal.contains(f)?afterUnlock:null;afterUnlock=null;if(modal.open)modal.close();render();toast('Unlocked on this device');next?.()
}
function lockUp(){opened=false;try{localStorage.removeItem(OPEN)}catch{}render();window.scrollTo(0,0)}
