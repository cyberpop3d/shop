import {esc,mediaMarkup} from '/site.js';

export function cultsListing(value){
  try{
    const u=new URL(String(value||''));
    if(u.protocol==='https:'&&(u.hostname==='cults3d.com'||u.hostname==='www.cults3d.com')&&/^\/[a-z-]+\/3d-model\/[^/]+\/[^/]+\/?$/i.test(u.pathname))return u.href;
  }catch(_){}
  return '';
}
const normalize=v=>String(v||'').replace(/\s+Multipart\b.*$/i,'').replace(/\s+No[- ]?AMS\b.*$/i,'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'');
const assetKey=v=>{const s=String(v||'');const m=s.match(/\/illustration-file\/([^/]+)\//i);return m?m[1]:s.split('?')[0]};
export function findListing(product,items=[]){
  const direct=cultsListing(product.public_preview_url)||cultsListing(product.cults_url)||cultsListing(product.url);
  if(direct)return direct;
  const asset=assetKey(product.thumbnail_url||product.imageUrl);
  const title=normalize(product.public_title||product.display_label||product.title);
  const byAsset=asset?items.filter(i=>assetKey(i.imageUrl)===asset):[];
  const byTitle=title?items.filter(i=>normalize(i.title)===title):[];
  const match=byAsset.length===1?byAsset[0]:byTitle.length===1?byTitle[0]:null;
  return cultsListing(match?.url);
}
export function previewAttrs(label,media,url){
  return ' data-public-preview="1" data-preview-label="'+esc(label)+'" data-preview-media="'+esc(media||'')+'" data-preview-url="'+esc(cultsListing(url))+'"';
}
let dialog;
function ensureDialog(){
  if(dialog)return dialog;
  const style=document.createElement('style');
  style.textContent=`
  [data-public-preview]{cursor:zoom-in}
  button.store-product-media[data-public-preview]{display:block;width:100%;padding:0;border:0;text-align:left;color:inherit}
  [data-public-preview]:focus-visible{outline:2px solid #a18af9;outline-offset:3px}
  .public-model-preview{border:1px solid rgba(201,205,223,.23);border-radius:12px;background:#090b10;color:#f7f7f4;padding:0;width:min(780px,calc(100vw - 28px));max-height:calc(100dvh - 30px);overflow:auto;box-shadow:0 28px 90px #0009}
  .public-model-preview::backdrop{background:#030409c9;backdrop-filter:blur(12px)}
  .public-preview-top{display:flex;justify-content:space-between;align-items:center;padding:13px 18px;border-bottom:1px solid rgba(201,205,223,.13)}
  .public-preview-top small{font-size:11px;color:#a6adba;font-weight:650;letter-spacing:.08em}
  .public-preview-close{border:1px solid rgba(201,205,223,.23);background:transparent;color:white;border-radius:6px;width:34px;height:34px;font-size:23px;line-height:1}
  .public-preview-media{display:grid;place-items:center;background:#030405;min-height:140px}
  .public-preview-media img,.public-preview-media video{display:block;width:100%;max-height:65dvh;object-fit:contain}
  .public-preview-bottom{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px}
  .public-preview-bottom h2{font-size:clamp(17px,3vw,23px);letter-spacing:-.035em;line-height:1.2;margin:0;font-weight:700}
  .public-preview-bottom .btn{flex-shrink:0;min-height:42px;border-color:rgba(201,205,223,.23);font-weight:650;transition:transform .25s,background .25s}
  .public-preview-bottom .btn:hover{background:#252a38;transform:translateY(-2px)}
  @media(max-width:520px){.public-preview-bottom{align-items:flex-start;flex-direction:column}.public-preview-bottom .btn{width:100%}}
  @media(prefers-reduced-motion:reduce){.public-preview-bottom .btn{transition:none}}
  `;
  document.head.append(style);
  dialog=document.createElement('dialog');
  dialog.className='public-model-preview';
  dialog.setAttribute('aria-labelledby','public-preview-title');
  dialog.innerHTML='<div class="public-preview-top"><small>CYBERPOP STUDIO</small><button class="public-preview-close" type="button" aria-label="Close preview">×</button></div><div class="public-preview-media"></div><div class="public-preview-bottom"><h2 id="public-preview-title"></h2><a class="btn btn-ghost" target="_blank" rel="noopener noreferrer" hidden>View on Cults3D ↗</a></div>';
  document.body.append(dialog);
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener('close',()=>{dialog.querySelector('.public-preview-media').replaceChildren();});
  return dialog;
}
export function installPublicPreview(){
  document.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-public-preview]');
    if(!trigger||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const d=ensureDialog(),label=trigger.dataset.previewLabel||'CyberPop collectible',media=trigger.dataset.previewMedia,url=cultsListing(trigger.dataset.previewUrl);
    d.querySelector('h2').textContent=label;
    d.querySelector('.public-preview-media').innerHTML=media?mediaMarkup(media,label,{priority:true,controls:true}):'<span class="eyebrow">CYBERPOP STUDIO</span>';
    const link=d.querySelector('a');link.hidden=!url;if(url)link.href=url;else link.removeAttribute('href');
    if(!d.open)d.showModal();
  });
}
