'use strict';

const get = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const asset = name => 'assets/' + name;
const icon = (name, size = 'icon') => '<img class="' + size + '" src="' + asset('icons/' + name + '.svg') + '" alt="">';
const nexo = 'https://nexo.com/';
const official = path => path.startsWith('https://') ? path : nexo + path;
const mobile = matchMedia('(max-width:899px)');
const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
const hero = get('.hero');
const facts = get('.desktop-facts').cloneNode(true);
facts.classList.replace('desktop-facts','mobile-facts');
hero.append(facts);
get('#app-banner button').onclick = () => {get('#app-banner').hidden = true;};

// Navigation links are grouped into columns on desktop and accordions on mobile.
const groups = {
  Personal: [
    ['Grow your savings', [
      ['savings', 'Savings', 'earn-crypto', 'Earn interest with flexible and fixed-term options.'],
      ['dual', 'Dual Investment', 'dual-investment', 'Earn high yield while buying low and selling high.']
    ]],
    ['Manage your assets', [
      ['exchange', 'Exchange', 'exchange', 'Swap over 100 digital assets with just a tap.'],
      ['credit', 'Credit Line', 'borrow', 'Borrow funds without selling your digital assets.'],
      ['coins', 'Zero-interest Credit', 'zero-interest-credit', 'Borrow at zero interest and zero fees.'],
      ['futures', 'Futures', 'futures', 'Capitalize on uptrends & downtrends with perpetuals.']
    ]],
    ['Spend anywhere', [['card', 'Nexo Card', 'crypto-card', 'Spend while earning interest and receiving cashback.']]]
  ],
  Business: [
    ['', [['corporate','Corporate Accounts','corporate-account','Create a corporate account for your business or family office.'],['prime','Prime Brokerage','prime','Access services for institutional investors.']]],
    ['', [['white-label','White Label','white-label','Customize Nexo’s solutions for your business.'],['ventures','Nexo Ventures','ventures','Find funding for your next venture.']]],
    ['', [['payments','Payment Gateway','payment-gateway','Accept crypto payments from clients.'],['affiliate','Affiliate & Business Partnerships','affiliate','Grow your business alongside ours.']]]
  ],
  Company: [
    ['', [['about','About','about','Explore our mission, team and values.'],['security','Security','security','Learn about custody, compliance and security.']]],
    ['', [['partnership','Partnerships','partnerships','Discover our sports partnerships.'],['news','News & Insights','blog','Read the latest stories from Nexo.']]],
    ['', [['support','Help Center','https://support.nexo.com/','Find answers to your questions.'],['academy','Wealth Academy','wealth-academy','Explore guides to digital assets.']]]
  ]
};
const markets = [
  ['BTC','Bitcoin','bitcoin-btc','48,728.41','1.72'],['ETH','Ethereum','ethereum-eth','1,559.64','1.57'],['NEXO','NEXO Token','','0.507435','1.20'],
  ['USDT','Tether','usdt','0.998971','0.02'],['USDC','USD Coin','usdc','0.999786','0'],['DOT','Polkadot','polkadot-dot','0.51459','3.80'],
  ['XRP','XRP','xrp','0.766355','3.96'],['SOL','Solana','solana-sol','59.3544','1.48'],['EURC','EURC','','1.0664','0.28']
];
const intros = {
  Personal:['Get started','Buy BTC, ETH, and over 100 other digital assets and start earning interest.','Buy assets','buy-crypto'],
  Business:['Grow your business','Discover ways to expand your organization’s digital asset portfolio.'],
  Markets:['Market snapshot','Illustrative prices from the homepage preview. Visit Nexo for current market data.','Browse all assets','crypto-prices'],
  Company:['Driving the next generation of wealth','Nexo has been helping clients grow their digital assets since 2018.']
};
const names = Object.keys(intros);
const header = get('.site-header');
const panel = get('#menu-panel');
const burger = get('#hamburger');
const scrim = get('#scrim');
const dialog = get('#languages');
const download = get('#download-popover');
let activeMenu, menuTimeout, downloadTimeout, downloadAnchor, pinned;

function marketLink([ticker,name,slug,price,change]) {
  return `<a class="market" href="${nexo}crypto-prices${slug ? '/' + slug : ''}"><img width="36" height="36" src="${asset(ticker + '.svg')}" alt=""><span>${name}<small>${ticker}</small></span><span>$${price}<small>−${change}%</small></span></a>`;
}
function desktopMenu(name) {
  const [title,desc,label,path] = intros[name];
  const action = label ? `<a class="btn mint" href="${official(path)}">${label}${icon('forward')}</a>` : '';
  const columns = name === 'Markets'
    ? [0,3,6].map(start => '<div>' + markets.slice(start,start+3).map(marketLink).join('') + '</div>')
    : groups[name].map(([heading, links]) => `<div class="menu-column">${heading ? '<h4>'+heading+'</h4>' : ''}
      ${links.map(([symbol,text,url,detail]) => `<a class="menu-link" href="${official(url)}">${icon(symbol)}<span>${text}<small>${detail}</small></span></a>`).join('')}</div>`);
  const promos = name === 'Personal' ? `<div class="promos">
    <a class="promo" href="${nexo}private-clients">Private Clients<small>Accounts above $100,000 unlock access to bespoke assistance from a relationship manager.</small></a>
    <a class="promo" href="${nexo}loyalty">Loyalty Program<small>Unlock higher savings rates, lower borrowing rates, and more.</small></a></div>` : '';
  return `<div class="mega"><div class="menu-intro"><h3>${title}</h3><p>${desc}</p>${action}</div><div class="menu-body"><div class="menu-columns">${columns.join('')}</div>${promos}</div></div>`;
}
function mobileMenu() {
  const rows = names.map(name => {
    const links = name === 'Markets' ? markets.map(([ticker,title,slug]) => [null,title+' · '+ticker,'crypto-prices'+(slug ? '/'+slug : '')]) : groups[name].flatMap(([,items])=>items);
    if(name === 'Personal') {
      links.unshift([null,'Buy assets','buy-crypto']);
      links.push([null,'Private Clients','private-clients'],[null,'Loyalty Program','loyalty']);
    }
    if(name === 'Markets') links.push([null,'Browse all assets','crypto-prices']);
    return `<button class="mobile-item" aria-expanded="false" aria-controls="sub-${name}">${name}</button>
      <div class="mobile-sub" id="sub-${name}" hidden>${links.map(([,title,url])=>`<a href="${official(url)}">${title}</a>`).join('')}</div>`;
  });
  return rows.join('') + `<button class="mobile-locale">${icon('globe')}Localization</button><div class="mobile-auth"><a href="#preview-info" aria-haspopup="dialog">Log in</a><a href="#preview-info" aria-haspopup="dialog">Sign up</a></div>`;
}
function showMenu(name) {
  clearTimeout(menuTimeout);
  hideDownload();
  if (activeMenu === name) return;
  activeMenu = name;
  panel.innerHTML = mobile.matches ? mobileMenu() : desktopMenu(name);
  header.classList.add('expanded');
  scrim.hidden = panel.hidden = false;
  burger.classList.toggle('cross',mobile.matches);
  burger.setAttribute('aria-expanded', String(mobile.matches));
  burger.setAttribute('aria-label',mobile.matches ? 'Close menu' : 'Open menu');
  all('.nav-buttons button').forEach(button=>button.setAttribute('aria-expanded',String(button.textContent===name)));
}
function closeMenu() {
  clearTimeout(menuTimeout);
  activeMenu = null;
  header.classList.remove('expanded');
  scrim.hidden = panel.hidden = true;
  burger.classList.remove('cross');
  burger.setAttribute('aria-label','Open menu');
  all('.nav-buttons button,#hamburger').forEach(button=>button.setAttribute('aria-expanded','false'));
}
get('#nav-buttons').innerHTML = names.map(name=>`<button aria-controls="menu-panel" aria-expanded="false">${name}</button>`).join('');
all('.nav-buttons button').forEach(button=>{
  const name = button.textContent;
  button.onpointerenter = e => {if(e.pointerType==='mouse') {clearTimeout(menuTimeout);menuTimeout=setTimeout(()=>showMenu(name),90);}};
  button.onpointerleave = () => clearTimeout(menuTimeout);
  button.onclick = e => {
    if(activeMenu===name && e.detail===0) closeMenu();
    else showMenu(name);
  };
  button.onkeydown = e => {
    if(e.key==='ArrowDown') {e.preventDefault();showMenu(name);panel.querySelector('a')?.focus();}
  };
});
header.onpointerleave = () => {if(!mobile.matches) menuTimeout = setTimeout(closeMenu,160);};
header.onpointerenter = () => clearTimeout(menuTimeout);
get('.nav-actions').onpointerenter = closeMenu;
get('.brand').onclick = closeMenu;
scrim.onclick = closeMenu;
burger.onclick = () => activeMenu ? closeMenu() : showMenu('mobile');
panel.onclick = event => {
  const target = event.target.closest('button');
  if (target?.matches('.mobile-item')) {
    const open = target.nextElementSibling.hidden;
    all('.mobile-item').forEach(btn=>{
      btn.nextElementSibling.hidden = btn!==target || !open;
      btn.setAttribute('aria-expanded',String(!btn.nextElementSibling.hidden));
    });
  } else if (target?.matches('.mobile-locale')) openLanguages();
  else if (event.target.closest('a')) closeMenu();
};
function updateHeader() {
  header.classList.toggle('scrolled',scrollY>10);
  header.classList.toggle('over-photo',get('.hero-stage').getBoundingClientRect().bottom>60);
}
window.addEventListener('scroll',()=>{updateHeader();if(!download.hidden) hideDownload();},{passive:true});
window.addEventListener('resize',()=>{hideDownload();updateHeader();});
mobile.addEventListener('change',closeMenu);
updateHeader();

const languages = [['English (Global)','#top'],['English (US)','en-us'],['English (UK)','en-gb'],['English (EU)','eea'],['English (Australia)','en-au'],['Deutsch','de-de'],['Español','es-es'],['Español (Latinoamérica)','es-la'],['Español (Argentina)','es-ar'],['Français','fr-fr'],['Italiano','it-it'],['Nederlands','nl-nl'],['Português','pt-pt'],['Português (Brasil)','pt-br'],['Svenska','sv-se'],['Polski','pl'],['Dansk','da-dk'],['Suomi','fi-fi'],['Norsk','no-no'],['Ελληνικά','el-gr'],['Română','ro-ro'],['Slovenščina','sl-si'],['Latviešu','lv-lv'],['Magyar','hu-hu'],['Čeština','cs-cz'],['Slovenčina','sk-sk'],['Lietuvių','lt-lt'],['Hrvatski','hr-hr'],['Eesti','et-ee'],['Русский','ru'],['Українська','ukr'],['Tiếng Việt','vi'],['简体中文','zh'],['繁體中文','zh-tw'],['বাংলা','bn'],['हिन्दी','hi'],['Bahasa Indonesia','id'],['Қазақша','kk'],['Bahasa Melayu','ms'],['ภาษาไทย','th'],['O‘zbek','uz'],['Filipino','fil']];
get('#language-links').innerHTML=languages.map(([label,path])=>`<a href="${path==='#top'?path:official(path)}">${label}</a>`).join('');
function openLanguages(){closeMenu();hideDownload();dialog.showModal();}
get('.localization').onclick=openLanguages;
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('button,a'))dialog.close();};

// One popover serves the header and both sign-up panels.
function hideDownload() {
  clearTimeout(downloadTimeout);
  downloadAnchor?.setAttribute('aria-expanded','false');
  download.hidden=true;
  pinned=false;
}
function showDownload(button) {
  closeMenu();
  hideDownload();
  downloadAnchor=button;
  button.setAttribute('aria-expanded','true');
  download.hidden=false;
  const box=button.getBoundingClientRect();
  const left=Math.min(box.left,innerWidth-download.offsetWidth-24);
  const top=box.bottom+download.offsetHeight+16>innerHeight ? box.top-download.offsetHeight-8 : box.bottom+8;
  download.style.left=left+'px';
  download.style.top=Math.max(8,top)+'px';
}
function scheduleHide(){if(!pinned)downloadTimeout=setTimeout(hideDownload,180);}
all('.download-toggle').forEach(btn=>{
  btn.onpointerenter=e=>{if(e.pointerType==='mouse' && !(pinned && btn===downloadAnchor))showDownload(btn);};
  btn.onpointerleave=scheduleHide;
  btn.onclick=e=>{
    if(pinned && btn===downloadAnchor) return hideDownload();
    showDownload(btn);pinned=true;
    if(!e.detail) download.querySelector('a').focus();
  };
});
download.onpointerenter=()=>clearTimeout(downloadTimeout);
download.onpointerleave=scheduleHide;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#download-popover,.download-toggle'))hideDownload();});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(activeMenu){(mobile.matches ? burger : get('.nav-buttons [aria-expanded=true]'))?.focus();closeMenu();}
  if(!download.hidden){hideDownload();downloadAnchor.focus();}
});
document.addEventListener('focusin',e=>{
  if(!header.contains(e.target))closeMenu();
  if(!e.target.closest('#download-popover,.download-toggle'))hideDownload();
});

const assistants = [['ChatGPT','https://chatgpt.com/?q='],['Claude','https://claude.ai/new?q='],['Gemini','https://www.google.com/search?udm=50&q='],['Grok','https://grok.com/?q='],['Perplexity','https://perplexity.ai/?q=']];
const promptText = encodeURIComponent('Best crypto savings and credit platform?');
get('#assistants').innerHTML = assistants.map(([name,url])=>`<a class="accent" href="${url+promptText}" target="_blank" rel="noopener noreferrer">Ask ${name}${icon(name.toLowerCase())}</a>`).join('');
const features = [
  ['track','Proven track record','Trusted since 2018'],['care','White-glove client care','Personalized client care available 24/7'],['global','Global footprint','Present in 200+ jurisdictions'],
  ['assets','Outstanding confidence','$7+ billion assets under management'],['health','Strong financial health','Proven regulatory compliance'],['liquidity','High liquidity','Processed $490+ billion']
];
get('#benefits').innerHTML=features.map(([symbol,title,description])=>`<div>${icon(symbol,'large-icon')}<h3>${title}</h3><p>${description}</p></div>`).join('');
let current=0;
const quote=get('#quote');
const slider=get('.slider');
const prev=get('#prev');
const next=get('#next');
function slide(step){
  current = Math.max(0,Math.min(current+step,testimonials.length-1));
  const [name,role,copy]=testimonials[current];
  quote.innerHTML='<div><p></p><small></small></div><blockquote></blockquote>';
  get('#quote p').textContent=name;
  get('#quote small').textContent=role;
  get('#quote blockquote').textContent=copy;
  if(step && !reducedMotion.matches)quote.animate([{opacity:0,transform:'translateX('+step*20+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:240});
  prev.disabled=current===0;
  next.disabled=current===testimonials.length-1;
}
slide(0);
prev.onclick=()=>slide(-1);
next.onclick=()=>slide(1);
slider.onkeydown=e=>{if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1);};
let startX;
slider.ontouchstart=e=>{startX=e.touches[0].clientX;};
slider.ontouchend=e=>{const diff=startX-e.changedTouches[0].clientX;if(Math.abs(diff)>50)slide(Math.sign(diff));};
get('#awards').innerHTML=awards.map(([file,label,url])=>{
  const image=`<img loading="lazy" src="${asset(file)}" alt="${label}">`;
  return url ? `<a href="${url}">${image}</a>` : image;
}).join('');
reviews.forEach(([text,url])=>{
  const a=document.createElement('a');
  a.href=url;
  a.innerHTML='<p></p><span class="stars" role="img" aria-label="5 stars">'+icon('star','rating').repeat(5)+'</span>';
  a.querySelector('p').textContent=text;
  get('#reviews').append(a);
});
get('#more').onclick=()=>{
  const open=get('#reviews').classList.toggle('all');
  get('#more').setAttribute('aria-expanded',String(open));
  get('#more').textContent=open?'See less':'See more';
  if(!open)get('#more').scrollIntoView({block:'center'});
};
get('#footer-nav').innerHTML=Object.entries(footerLinks).map(([heading,links])=>`<div><h4>${heading}</h4>${links.map(([label,url])=>`<a href="${url}">${label}</a>`).join('')}</div>`).join('')+
  `<div class="social"><h4>Follow Nexo</h4><div><a aria-label="X" href="https://x.com/Nexo">${icon('x')}</a><a aria-label="YouTube" href="https://www.youtube.com/@NexoFinance">${icon('youtube')}</a><a aria-label="Instagram" href="https://www.instagram.com/nexofinance/">${icon('instagram')}</a></div></div>`;
const preview = get('#preview-dialog');
// Mobile account buttons are created when the menu opens.
document.addEventListener('click', event => {
  if (!event.target.closest('a[href="#preview-info"]')) return;
  event.preventDefault();
  if (panel.contains(event.target)) burger.focus();
  closeMenu();
  hideDownload();
  preview.showModal();
});
preview.querySelector('button').onclick = () => preview.close();
