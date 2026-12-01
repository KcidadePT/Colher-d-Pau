(() => {
 'use strict';
 const languages=['pt','en','fr','es','de','it','ru'];
 const request=new URLSearchParams(location.search).get('lang');
 const lang=languages.includes(request)?request:'pt';
 const ix=languages.indexOf(lang);
 const l10n=[
 ['Por aqui','O que fazer por aqui','Um passeio por Braga, a partir da nossa mesa.','GUIA LOCAL · BRAGA','Da Praça Velha à cidade','Descobre monumentos, jardins e miradouros, do mais próximo ao mais distante.','Todos','A pé','De carro','locais','Como chegar','Distâncias e tempos aproximados desde o Colher d’Pau. O trânsito, o estacionamento e o ritmo da caminhada podem mudar o tempo.','Fotografias e fontes','Creditado a','Navegação principal','Escolher idioma','Saltar para o conteúdo','Tempo e distância: Google Maps.'],
 ['Nearby','Things to do nearby','Explore Braga from our table.','LOCAL GUIDE · BRAGA','From Praça Velha into the city','Discover landmarks, gardens and viewpoints, from nearest to farthest.','All','On foot','By car','places','Get directions','Approximate times and distances from Colher d’Pau. Traffic, parking and walking pace may affect travel time.','Photo credits and sources','Credit','Main navigation','Choose language','Skip to content','Times and distances: Google Maps.'],
 ['À proximité','À voir à proximité','Découvrez Braga depuis notre table.','GUIDE LOCAL · BRAGA','De Praça Velha à la ville','Découvrez monuments, jardins et belvédères, du plus proche au plus éloigné.','Tout','À pied','En voiture','lieux','Itinéraire','Temps et distances approximatifs depuis le Colher d’Pau. Circulation, stationnement et allure peuvent modifier la durée.','Crédits photo et sources','Crédit','Navigation principale','Choisir la langue','Aller au contenu','Temps et distances : Google Maps.'],
 ['Por aquí','Qué hacer por aquí','Explora Braga desde nuestra mesa.','GUÍA LOCAL · BRAGA','De Praça Velha a la ciudad','Descubre monumentos, jardines y miradores, del más cercano al más lejano.','Todos','A pie','En coche','lugares','Cómo llegar','Tiempos y distancias aproximados desde Colher d’Pau. El tráfico, el aparcamiento y el ritmo a pie pueden cambiar la duración.','Créditos y fuentes','Crédito','Navegación principal','Elegir idioma','Saltar al contenido','Tiempos y distancias: Google Maps.'],
 ['In der Nähe','Was gibt es hier zu entdecken?','Entdecke Braga von unserem Tisch aus.','STADTFÜHRER · BRAGA','Von der Praça Velha in die Stadt','Entdecke Bauwerke, Gärten und Aussichtspunkte, nach Entfernung sortiert.','Alle','Zu Fuß','Mit dem Auto','Orte','Route öffnen','Ungefähre Zeiten und Entfernungen ab Colher d’Pau. Verkehr, Parkplatzsuche und Gehtempo können die Dauer beeinflussen.','Bildnachweise und Quellen','Bildnachweis','Hauptnavigation','Sprache wählen','Zum Inhalt springen','Zeiten und Entfernungen: Google Maps.'],
 ['Qui vicino','Cosa fare qui vicino','Esplora Braga partendo dalla nostra tavola.','GUIDA LOCALE · BRAGA','Da Praça Velha alla città','Scopri monumenti, giardini e belvedere, dal più vicino al più lontano.','Tutti','A piedi','In auto','luoghi','Come arrivare','Tempi e distanze indicativi da Colher d’Pau. Traffico, parcheggio e ritmo a piedi possono cambiare la durata.','Crediti e fonti','Credito','Navigazione principale','Scegli lingua','Vai al contenuto','Tempi e distanze: Google Maps.'],
 ['Рядом','Что посмотреть рядом','Откройте для себя Брагу, начав с нашего ресторана.','ПУТЕВОДИТЕЛЬ · БРАГА','От Праса-Велья по городу','Памятники, сады и смотровые площадки — от ближайших к дальним.','Все','Пешком','На машине','мест','Как добраться','Время и расстояние от Colher d’Pau указаны приблизительно. Учитывайте пробки, парковку и темп ходьбы.','Фото и источники','Автор','Главная навигация','Выбор языка','К содержанию','Время и расстояния: Google Maps.']
 ][ix];
 const [nav,title,subtitle,kicker,heading,intro,all,walking,driving,places,directions,footnote,credits,credit,mainNav,flags,skip,routeSource]=l10n;
 const anchor=(path,code=lang)=>path+'?lang='+code;
 const menuPage=document.body.classList.contains('guide-page');
 for(const el of document.querySelectorAll('[data-guide-link]')){
   el.href=anchor('guia.html'); el.textContent=nav;
 }
 if(!menuPage) return;
 const preview=Boolean(window.guidePreviewImages);
 const base=preview?'https://kcidadept.github.io/Colher-d-Pau/':'';
 const put=(id,value)=>{document.getElementById(id).textContent=value;};
 document.documentElement.lang=lang;
 document.title=title+' · Colher d’Pau';
 for(const [id,val] of Object.entries({guideTitle:title,guideSubtitle:subtitle,guideKicker:kicker,guideHeading:heading,guideIntro:intro,guideAll:all,guideWalking:walking,guideDriving:driving,guideFootnote:footnote,guideCredits:credits,guideSkip:skip,guideRouteSource:routeSource})) put(id,val);
 for(const el of document.querySelectorAll('[data-guide-nav]')) el.setAttribute('aria-label',mainNav);
 document.querySelector('[data-guide-flags]').setAttribute('aria-label',flags);
 const translations=[
 ['Início','A nossa carta','Sobre nós','Contactos'],
 ['Home','Menu','About us','Contact'],
 ['Accueil','La carte','À propos','Contact'],
 ['Inicio','La carta','Sobre nosotros','Contacto'],
 ['Start','Speisekarte','Über uns','Kontakt'],
 ['Home','Il menù','Chi siamo','Contatti'],
 ['Главная','Меню','О нас','Контакты']
 ][ix];
 // The shared header uses the same Portuguese captions as the existing menu, except the
 // About link, whose caption already follows the selected language on the menu.
 const [homeLabel,menuLabel,,contactLabel]=['Início','A nossa carta',translations[2],translations[3]];
 for(const [sel,label,href] of [
   ['[data-guide-home]',homeLabel,base+'index.html'],
   ['[data-guide-menu]',menuLabel,base+anchor('menu.html')],
   ['[data-guide-about]',translations[2],base+anchor('about.html')],
   ['[data-guide-contact]',contactLabel,base+anchor('menu.html')+'#contactos']
 ]) for(const el of document.querySelectorAll(sel)){el.textContent=label;el.href=href;}
 const logo=document.querySelector('.nav-logo'); if(logo) logo.href=base+'index.html';
 for(const el of document.querySelectorAll('[data-guide-language]')){
   const active=el.dataset.guideLanguage===lang;
   if(preview){const u=new URL(location.href);u.searchParams.set('lang',el.dataset.guideLanguage);el.href=u.href;}
   else el.href=anchor('guia.html',el.dataset.guideLanguage);
   el.classList.toggle('active',active);
   if(active)el.setAttribute('aria-current','page'); else el.removeAttribute('aria-current');
 }
 if(preview) for(const el of document.querySelectorAll('.guide-page [data-guide-link]')) el.href=location.href.split('#')[0];
 const creditList=document.getElementById('guideCreditList'), grid=document.getElementById('guideGrid');
 const tag=(name,cls,text)=>{const n=document.createElement(name);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const link=(text,href,cls)=>{const a=tag('a',cls,text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const records=[...window.bragaGuide].sort((a,b)=>a[2]-b[2]);
 const pmeters=new Intl.NumberFormat(lang);
 const pkms=new Intl.NumberFormat(lang,{maximumFractionDigits:1});
 records.forEach(([id,name,meters,min,mode,destination,file,author,cc,desc],index)=>{
   const card=tag('li','guide-card');card.dataset.mode=mode;card.dataset.distance=meters;
   const art=tag('article');art.className='guide-copy';
   const photo=tag('div','guide-image');const img=tag('img');img.src=preview?window.guidePreviewImages[id]:'assets/guia/'+(id==='arco'?'arco-vlach-pavel':id)+'.webp';img.alt='';img.dataset.image=id;img.decoding='async';if(index>2)img.loading='lazy';photo.append(img);
   const distance=meters<1000?pmeters.format(meters)+' m':pkms.format(meters/1000)+' km';
   const time=lang==='ru'?min+' мин':min+' min';
   const badge=tag('span','guide-badge',(mode==='walking'?walking:driving)+' · ~'+time+' · '+distance);badge.dataset.mode=mode;
   const url=new URL('https://www.google.com/maps/dir/');
   url.search=new URLSearchParams({api:'1',origin:"Colher d'Pau, Largo da Praça Velha 17, Braga",destination:destination+', Braga',travelmode:mode}).toString();
   const way=link(directions,url.href,'guide-route');way.setAttribute('aria-label',directions+': '+name+' (Google Maps)');
   art.append(badge,tag('h3',null,name),tag('p',null,desc[ix]),way);
   card.append(photo,art);grid.append(card);
   const creditItem=tag('li');
   creditItem.append(link(name,'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)), ' · '+credit+': '+author+' · ',link(cc==='zero/1.0'?'CC0 1.0':'CC '+cc.replace('/',' ').toUpperCase(),cc==='zero/1.0'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/'+cc+'/'));
   creditList.append(creditItem);
 });
 const filters=[...document.querySelectorAll('button[data-guide-filter]')];const select=(mode)=>{
   let n=0;
   filters.forEach(btn=>btn.setAttribute('aria-pressed',String(mode===btn.dataset.guideFilter)));
   for(const card of grid.children){card.hidden=mode!=='all'&&mode!==card.dataset.mode;if(!card.hidden)n++;}
   put('guideCount',n+' '+places);
 };
 filters.forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.guideFilter)));
 select('all');
})();
