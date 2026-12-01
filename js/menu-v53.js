(()=>{
  "use strict";
  const WORKER_DATA_URL="https://colherdpau-admin-api.joao-c-veloso93.workers.dev/menu-data";
  const params=new URLSearchParams(location.search);
  const supported=["pt","en","fr","es","de","it","ru"];
  const lang=supported.includes(params.get("lang"))?params.get("lang"):"pt";
  let data=validData(window.MENU_DATA)?window.MENU_DATA:{food:[],beverages:[]};
  let type=params.get("view")==="beverages"?"beverages":"food";
  let cat="all",refreshPromise=null,lastRefresh=0,frame=0;
  const $=id=>document.getElementById(id);
  const euro=v=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR"}).format(Number(v)||0);
  const labels={
    pt:{food:"Comida",drinks:"Bebidas",all:"Todos",title:"A nossa carta",sub:"Sabores portugueses, à sua mesa.",introText:"O melhor início para uma grande refeição.",chooseDrinks:"O que deseja beber?"},
    en:{food:"Food",drinks:"Drinks",all:"All",title:"Our menu",sub:"Portuguese flavours, at your table.",introText:"The perfect beginning to a great meal.",chooseDrinks:"What would you like to drink?"},
    fr:{food:"Plats",drinks:"Boissons",all:"Tous",title:"Notre carte",sub:"Saveurs portugaises, à votre table.",introText:"Le meilleur début pour un excellent repas.",chooseDrinks:"Que souhaitez-vous boire ?"},
    es:{food:"Comida",drinks:"Bebidas",all:"Todos",title:"Nuestra carta",sub:"Sabores portugueses, en su mesa.",introText:"El mejor comienzo para una gran comida.",chooseDrinks:"¿Qué le apetece beber?"},
    de:{food:"Speisen",drinks:"Getränke",all:"Alle",title:"Unsere Speisekarte",sub:"Portugiesische Aromen, an Ihrem Tisch.",introText:"Der beste Start in ein großartiges Essen.",chooseDrinks:"Was möchten Sie trinken?"},
    it:{food:"Cibo",drinks:"Bevande",all:"Tutti",title:"Il nostro menu",sub:"Sapori portoghesi, alla vostra tavola.",introText:"Il miglior inizio per un ottimo pasto.",chooseDrinks:"Cosa desidera bere?"},
    ru:{food:"Еда",drinks:"Напитки",all:"Все",title:"Наше меню",sub:"Португальские вкусы к вашему столу.",introText:"Лучшее начало отличной трапезы.",chooseDrinks:"Что вы хотите выпить?"}
  };
  const L=labels[lang]||labels.pt;
  const chefTitleParts={pt:{main:"SUGESTÃO",script:"do Chefe"},en:{main:"CHEF'S",script:"Suggestion"},fr:{main:"SUGGESTION",script:"du Chef"},es:{main:"SUGERENCIA",script:"del Chef"},de:{main:"EMPFEHLUNG",script:"des Küchenchefs"},it:{main:"SUGGERIMENTO",script:"dello Chef"},ru:{main:"РЕКОМЕНДАЦИЯ",script:"шеф-повара"}};
  const foodCats={couvert:"Couvert",starters:{pt:"Entradas",en:"Starters",fr:"Entrées",es:"Entradas",de:"Vorspeisen",it:"Antipasti",ru:"Закуски"}[lang]||"Entradas",vegetarian:{pt:"Vegetariano",en:"Vegetarian",fr:"Végétarien",es:"Vegetariano",de:"Vegetarisch",it:"Vegetariano",ru:"Вегетарианские блюда"}[lang]||"Vegetariano",fish:{pt:"Peixes",en:"Fish",fr:"Poissons",es:"Pescado",de:"Fisch",it:"Pesce",ru:"Рыбные блюда"}[lang]||"Peixes",meat:{pt:"Carnes",en:"Meat",fr:"Viandes",es:"Carne",de:"Fleisch",it:"Carne",ru:"Мясные блюда"}[lang]||"Carnes",desserts:{pt:"Sobremesas",en:"Desserts",fr:"Desserts",es:"Postres",de:"Nachtisch",it:"Dessert",ru:"Десерты"}[lang]||"Sobremesas"};
  const drinkCats={wine_green_white:"Vinhos Verdes Brancos",wine_white:"Vinhos Maduros Brancos",wine_green_red:"Vinhos Verdes Tintos",wine_red:"Vinhos Maduros Tintos",rose:"Vinhos Rosé",sparkling:"Espumantes",soft:"Águas, Sumos e Refrigerantes",beer:"Cervejas",sangria:"Sangrias",digestif:"Aperitivos / Digestivos",hot:"Bebidas Quentes"};
  const cats={...foodCats,...drinkCats};
  const familyLabels={
    wine:{pt:"Vinhos e Espumantes",en:"Wines & Sparkling",fr:"Vins & Effervescents",es:"Vinos y Espumosos",de:"Weine & Schaumweine",it:"Vini e Spumanti",ru:"Вина и игристые"},
    soft:{pt:"Águas e Refrigerantes",en:"Water & Soft Drinks",fr:"Eaux & Softs",es:"Aguas y Refrescos",de:"Wasser & Softdrinks",it:"Acque e Bibite",ru:"Вода и напитки"},
    beer:{pt:"Cervejas e Sangrias",en:"Beers & Sangrias",fr:"Bières & Sangrias",es:"Cervezas y Sangrías",de:"Bier & Sangria",it:"Birre e Sangrie",ru:"Пиво и сангрия"},
    spirits:{pt:"Aperitivos e Digestivos",en:"Aperitifs & Digestifs",fr:"Apéritifs & Digestifs",es:"Aperitivos y Digestivos",de:"Aperitifs & Digestifs",it:"Aperitivi e Digestivi",ru:"Аперитивы и дижестивы"},
    hot:{pt:"Bebidas Quentes",en:"Hot Drinks",fr:"Boissons Chaudes",es:"Bebidas Calientes",de:"Heißgetränke",it:"Bevande Calde",ru:"Горячие напитки"}
  };
  const families=[
    {key:"wine",cats:["wine_green_white","wine_white","wine_green_red","wine_red","rose","sparkling"]},
    {key:"soft",cats:["soft"]},
    {key:"beer",cats:["beer","sangria"]},
    {key:"spirits",cats:["digestif"]},
    {key:"hot",cats:["hot"]}
  ];
  const validFamily=k=>families.some(f=>f.key===k);
  let drinkFamily=type==="beverages"&&validFamily(params.get("family"))?params.get("family"):null;
  const escapeAttr=s=>String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const text=value=>escapeAttr(value);

  const bar=$("floatingCategoryBar"),list=$("floatingCategoryButtons"),familyNav=$("drinkFamilyNav");
  if(!bar||!list||!familyNav||!$("menuContent"))return;
  const reducedMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth=()=>reducedMotion()?"instant":"smooth";
  let lastData=JSON.stringify(data);

  function validData(value){return !!value&&Array.isArray(value.food)&&Array.isArray(value.beverages);}
  const drinkIcons={
    wine:`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 3h8v3c0 2.8-1.7 5.2-4 6.1V18m0 0v3m-3 0h6"/></svg>`,
    soft:`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 3h4M12 3v3m-3 2h6l-1 11a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2L9 8Z"/></svg>`,
    beer:`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 8h8a1 1 0 0 1 1 1v7a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1Z"/><path d="M16 10h1.5A2.5 2.5 0 0 1 20 12.5v1A2.5 2.5 0 0 1 17.5 16H16"/><path d="M8.5 6.5c.3-.9 1.1-1.5 2-1.5.8 0 1.5.4 1.9 1 .4-.6 1.1-1 1.9-1 1.3 0 2.2 1 2.2 2.2 0 .3 0 .5-.1.8"/></svg>`,
    spirits:`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 9h10l-1 8a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2L7 9Z"/><path d="M6 9h12M9 5h6"/></svg>`,
    hot:`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 9h8a1 1 0 0 1 1 1v3.5A4.5 4.5 0 0 1 11.5 18h-1A4.5 4.5 0 0 1 6 13.5V10a1 1 0 0 1 1-1Z"/><path d="M16 10h1a2 2 0 0 1 0 4h-1"/><path d="M9 4c0 1-.8 1.4-.8 2.3S9 7.7 9 8m3-4c0 1-.8 1.4-.8 2.3S12 7.7 12 8"/></svg>`
  };
  function drinkIcon(key){return drinkIcons[key]||"";}
  function familyDefinition(){return families.find(f=>f.key===drinkFamily)||null;}
  function currentItems(){
    const arr=type==="food"?data.food:data.beverages;
    if(type!=="beverages"||!drinkFamily)return type==="beverages"?[]:arr;
    const allowed=new Set(familyDefinition()?.cats||[]);
    return arr.filter(x=>allowed.has(x.category));
  }
  function categories(){return [...new Set(currentItems().filter(x=>x.available!==false).map(x=>x.category))];}
  function imageSource(value,fallback){const s=String(value||"").trim();if(!s)return fallback;try{const u=new URL(s,document.baseURI);if(["https:","http:"].includes(u.protocol))return s;if(/^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(s))return s;}catch{}return fallback;}
  const beveragePhotos=new Map([["wine_green_white:Solar das Bouças Escolha",["assets/bebidas/solar-das-boucas-escolha.webp",16871,580000246]],["wine_green_white:Encosta do Xisto",["assets/bebidas/encosta-do-xisto-branco.webp",16187,2683512487]],["wine_green_white:Vinha dos 9 (Alvarinho/Chardonnay)",["assets/bebidas/vinha-dos-9.webp",6935,2220823091]],["wine_green_white:Regueiro Trajadura (Alvarinho)",["assets/bebidas/regueiro-trajadura.webp",13995,790266187]],["digestif:Licor Beirão",["assets/bebidas/licor-beirao.webp",0,2166136261]],["wine_red:Monte da Peceguina",["assets/bebidas/monte-da-peceguina-tinto.webp",0,2166136261]],["wine_white:Conde D’Ervideira Reserva",["assets/bebidas/conde-dervideira-reserva-branco.webp",0,2166136261]],["wine_red:Bafarela Colheita",["assets/bebidas/bafarela-colheita.webp",0,2166136261]],["wine_red:Bafarela Grande Reserva",["assets/bebidas/bafarela-grande-reserva.webp",0,2166136261]],["wine_red:Bafarela Reserva",["assets/bebidas/bafarela-reserva.webp",0,2166136261]],["wine_white:Castello D’Alba Reserva",["assets/bebidas/castello-dalba-reserva-branco.webp",0,2166136261]],["wine_red:Castello D’Alba Reserva",["assets/bebidas/castello-dalba-reserva-tinto.webp",0,2166136261]],["wine_red:Cem Reis Reserva (Syrah)",["assets/bebidas/cem-reis-reserva-syrah.webp",0,2166136261]],["wine_green_white:Portal do Fidalgo (Alvarinho)",["assets/bebidas/portal-do-fidalgo-alvarinho.webp",0,2166136261]],["wine_green_white:Solar das Bouças Premium (Alvarinho)",["assets/bebidas/solar-das-boucas-premium-alvarinho.webp",0,2166136261]],["wine_white:Pacheca Superior",["assets/bebidas/pacheca-superior-branco.webp",0,2166136261]],["wine_red:Pacheca Superior",["assets/bebidas/pacheca-superior-tinto.webp",0,2166136261]],["wine_red:Periquita Reserva",["assets/bebidas/periquita-reserva-tinto.webp",0,2166136261]],["wine_red:Pasmados",["assets/bebidas/pasmados-tinto.webp",0,2166136261]],["wine_red:Vinha do Mouro",["assets/bebidas/vinha-do-mouro-tinto.webp",0,2166136261]],["wine_red:Sexy",["assets/bebidas/sexy-tinto.webp",0,2166136261]],["wine_red:José de Sousa Mayor",["assets/bebidas/jose-de-sousa-mayor.webp",0,2166136261]],["rose:Espadeiro Xisto",["assets/bebidas/encosta-do-xisto-espadeiro.webp",0,2166136261]],["rose:Beyra Tempranillo",["assets/bebidas/beyra-rose.webp",0,2166136261]],["rose:Monte Peceguina",["assets/bebidas/monte-da-peceguina-rose.webp",0,2166136261]],["digestif:Vinho do Porto Graham’s 20 years old",["assets/bebidas/grahams-tawny-20-anos.webp",0,2166136261]],["wine_white:Soque",["assets/bebidas/soque-branco.webp",0,2166136261]],["wine_white:Quinta de Cidrô Reserva (Chardonnay)",["assets/bebidas/quinta-de-cidro-chardonnay.webp",0,2166136261]],["wine_white:Santos Lima (Arinto/Chardonnay)",["assets/bebidas/santos-lima-arinto-chardonnay.webp",0,2166136261]],["wine_white:Vinha D’Ervideira",["assets/bebidas/vinha-dervideira-branco.webp",0,2166136261]],["wine_white:Monte da Peceguina",["assets/bebidas/monte-da-peceguina-branco.webp",0,2166136261]],["wine_red:Soque",["assets/bebidas/soque-tinto.webp",0,2166136261]],["wine_red:Quinta das Brôlhas (Fusion VII)",["assets/bebidas/quinta-das-brolhas-fusion-vii.webp",0,2166136261]],["wine_red:Quinta das Brôlhas (Touriga Nacional)",["assets/bebidas/quinta-das-brolhas-touriga-nacional.webp",0,2166136261]],["wine_red:Quinta de La Rosa",["assets/bebidas/quinta-de-la-rosa-tinto.webp",0,2166136261]],["wine_red:Vinha da Paz",["assets/bebidas/vinha-da-paz.webp",0,2166136261]],["wine_red:Sobro",["assets/bebidas/sobro-tinto.webp",0,2166136261]],["wine_red:Encosta do Guadiana (Touriga Nacional/Syrah)",["assets/bebidas/encosta-do-guadiana.webp",0,2166136261]],["wine_red:Conde D’Ervideira",["assets/bebidas/conde-dervideira-tinto.webp",0,2166136261]],["wine_red:Fita Preta",["assets/bebidas/fitapreta-tinto.webp",0,2166136261]],["rose:Dez Tostões",["assets/bebidas/dez-tostoes-rose.webp",0,2166136261]],["sparkling:Terras de Demo Rosé Bruto",["assets/bebidas/terras-do-demo-rose-bruto.webp",0,2166136261]],["sparkling:Terras de Demo Bruto",["assets/bebidas/terras-do-demo-bruto.webp",0,2166136261]],["sparkling:Bruto Qta Poço do Lobo",["assets/bebidas/quinta-poco-do-lobo-bruto.webp",0,2166136261]],["wine_white:Fronteira Reserva",["assets/bebidas/fronteira-reserva-branco.webp",0,2166136261]],["sparkling:Casa Senhorial do Reguengo Meio-Seco",["assets/bebidas/casa-senhorial-do-reguengo-meio-seco.webp",0,2166136261]],["sangria:Sangria Frutos Vermelhos",["assets/bebidas/sangria-frutos-vermelhos-original.webp",0,2166136261]],["sangria:½ Sangria Frutos Vermelhos",["assets/bebidas/meia-sangria-frutos-vermelhos-original.webp",0,2166136261]]]);
  const beveragePhotoHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
  function beverageImage(x,fallback){
    const photo=beveragePhotos.get(x.category+":"+x.name), original=String(x.image||"");
    if(photo&&(!original||(original.length===photo[1]&&beveragePhotoHash(original)===photo[2])))return photo[0];
    return imageSource(x.image,fallback);
  }
  const revisedDishDescriptions=new Map([["001",["Pão d’alho","",{"pt":"Fatias de pão barradas com manteiga de alho da casa e finalizadas com ervas aromáticas.","en":"Slices of bread spread with house-made garlic butter and topped with herbs.","fr":"Tranches de pain tartinées de beurre à l’ail maison et garnies d’herbes aromatiques.","es":"Rebanadas de pan untadas con mantequilla de ajo casera y rematadas con hierbas aromáticas.","de":"Brotscheiben mit hausgemachter Knoblauchbutter, verfeinert mit Kräutern.","it":"Fette di pane spalmate con burro all’aglio fatto in casa e guarnite con erbe aromatiche.","ru":"Ломтики хлеба с домашним чесночным маслом и ароматными травами."}]],["002",["Pão, manteiga, patê e azeitonas","",{"pt":"Pão servido com manteiga, patê de atum da casa e azeitonas.","en":"Bread served with butter, house-made tuna pâté and olives.","fr":"Pain servi avec du beurre, du pâté de thon maison et des olives.","es":"Pan servido con mantequilla, paté de atún casero y aceitunas.","de":"Brot mit Butter, hausgemachter Thunfischpastete und Oliven.","it":"Pane servito con burro, paté di tonno fatto in casa e olive.","ru":"Хлеб со сливочным маслом, домашним паштетом из тунца и оливками."}]],["003",["Sopa do dia","Sopa preparada diariamente.",{"pt":"Sopa à base de batata, com legumes que variam conforme o dia.","en":"Potato-based soup with a selection of vegetables that changes daily.","fr":"Soupe à base de pommes de terre, avec des légumes qui varient selon le jour.","es":"Sopa a base de patata, con verduras que varían según el día.","de":"Suppe auf Kartoffelbasis mit täglich wechselndem Gemüse.","it":"Zuppa a base di patate con verdure che cambiano di giorno in giorno.","ru":"Суп на основе картофеля с овощами, состав которых меняется каждый день."}]],["004",["Orelha de porco c/ molho vinagrete","",{"pt":"Orelha de porco com cebola, salsa e molho vinagrete.","en":"Pork ear with onion, parsley and vinaigrette.","fr":"Oreille de porc avec oignon, persil et vinaigrette.","es":"Oreja de cerdo con cebolla, perejil y vinagreta.","de":"Schweineohr mit Zwiebeln, Petersilie und Vinaigrette.","it":"Orecchio di maiale con cipolla, prezzemolo e vinaigrette.","ru":"Свиное ухо с луком, петрушкой и винегретной заправкой."}]]]);
  function dishDescription(x){
    const original=x.description||{};
    const revised=revisedDishDescriptions.get(x.code);
    if(!revised||x.name?.pt!==revised[0]||(original.pt||"")!==revised[1])return original[lang]||original.pt||"";
    return (lang!=="pt"&&original[lang])||revised[2][lang]||revised[2].pt;
  }
  function itemKey(x,i,prefix){return prefix+":"+(x.id||x.code||((x.category||"")+":"+(typeof x.name==="string"?x.name:x.name?.pt||i)));}
  function compatible(a,b){return a&&a.nodeType===b.nodeType&&(a.nodeType!==1||(a.tagName===b.tagName&&(a.getAttribute("data-key")||"")===(b.getAttribute("data-key")||"")));}
  function patchNode(a,b){if(a.nodeType===3){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return;}if(a.nodeType!==1)return;for(const attr of [...a.attributes])if(!b.hasAttribute(attr.name))a.removeAttribute(attr.name);for(const attr of [...b.attributes])if(a.getAttribute(attr.name)!==attr.value)a.setAttribute(attr.name,attr.value);patchChildren(a,b);}
  function patchChildren(parent,next){let at=parent.firstChild;for(const fresh of [...next.childNodes]){let node=at;const key=fresh.nodeType===1?fresh.getAttribute("data-key"):null;if(key&&!compatible(node,fresh))node=[...parent.children].find(el=>el.getAttribute("data-key")===key&&el.tagName===fresh.tagName)||null;if(!compatible(node,fresh)){node=fresh.cloneNode(true);parent.insertBefore(node,at);}else{if(node!==at)parent.insertBefore(node,at);patchNode(node,fresh);}at=node.nextSibling;}while(at){const next=at.nextSibling;parent.removeChild(at);at=next;}}
  function patchHTML(target,html){const t=document.createElement("template");t.innerHTML=html;patchChildren(target,t.content);}

  const contactCopy={
    pt:["Contactos","Telefone","Ver no mapa","Sobre nós","Encontre-nos online","Como foi a sua visita?","Partilhe a sua experiência com quem está a planear uma visita à nossa taberna.","Deixar uma avaliação no Tripadvisor"],
    en:["Contact","Phone","View on map","About us","Find us online","How was your visit?","Share your experience with people planning a visit to our tavern.","Leave a review on Tripadvisor"],
    fr:["Contact","Téléphone","Voir sur la carte","À propos","Retrouvez-nous en ligne","Comment s’est passée votre visite ?","Partagez votre expérience avec les personnes qui prévoient de venir dans notre taverne.","Laisser un avis sur Tripadvisor"],
    es:["Contacto","Teléfono","Ver en el mapa","Sobre nosotros","Encuéntrenos en internet","¿Qué tal su visita?","Comparta su experiencia con quienes estén planeando visitar nuestra taberna.","Dejar una opinión en Tripadvisor"],
    de:["Kontakt","Telefon","Auf der Karte ansehen","Über uns","Online finden","Wie war Ihr Besuch?","Teilen Sie Ihre Erfahrung mit Menschen, die einen Besuch in unserer Taverne planen.","Eine Bewertung auf Tripadvisor schreiben"],
    it:["Contatti","Telefono","Vedi sulla mappa","Chi siamo","Ci trovi anche online","Com’è stata la sua visita?","Condivida la sua esperienza con chi sta pensando di visitare la nostra taverna.","Lasciare una recensione su Tripadvisor"],
    ru:["Контакты","Телефон","Смотреть на карте","О нас","Мы в интернете","Как прошёл ваш визит?","Поделитесь впечатлениями с теми, кто собирается посетить нашу таверну.","Оставить отзыв на Tripadvisor"]
  };
  function localizeContacts(){
    const keys=["title","phone","map","about","social","reviewTitle","reviewText","reviewAction"];
    const copy=contactCopy[lang];
    keys.forEach((key,i)=>{const node=document.querySelector('[data-contact-copy="'+key+'"]');if(node)node.textContent=copy[i];});
    document.querySelectorAll('nav a[href="#contactos"]').forEach(nav=>nav.textContent=copy[0]);
  }
  function applyHeader(){localizeContacts();document.documentElement.lang=lang;$("pageTitle").textContent=L.title;$("pageSubtitle").textContent=L.sub;$("foodBtn").textContent=L.food;$("drinkBtn").textContent=L.drinks;document.querySelectorAll(".menu-language-flags a").forEach(a=>a.classList.toggle("active",a.dataset.lang===lang));}
  function allergenValues(x){return Array.isArray(x.allergens)?x.allergens.filter(a=>typeof a==="string").map(a=>a.trim()).filter(Boolean):[];}
  function dishPhotoAttrs(x){return ` data-dish-photo="true" data-allergens="${text(JSON.stringify(allergenValues(x)))}" tabindex="0" role="button"`;}
  function renderChefSuggestion(){
    const block=data.chefSuggestion,section=$("chefSuggestion"),items=(block?.items||[]).filter(x=>x.available!==false);
    section.hidden=type!=="food"||!block||block.enabled===false||!items.length;if(section.hidden)return;
    const parts=chefTitleParts[lang]||chefTitleParts.pt;$("chefTitleMain").textContent=parts.main;$("chefTitleScript").textContent=parts.script;
    const names={Entrada:{pt:"ENTRADA",en:"STARTER",fr:"ENTRÉE",es:"ENTRADA",de:"VORSPEISE",it:"ANTIPASTO",ru:"ЗАКУСКА"},Peixe:{pt:"PEIXE",en:"FISH",fr:"POISSON",es:"PESCADO",de:"FISCH",it:"PESCE",ru:"РЫБА"},Carne:{pt:"CARNE",en:"MEAT",fr:"VIANDE",es:"CARNE",de:"FLEISCH",it:"CARNE",ru:"МЯСО"}};
    patchHTML($("chefGrid"),items.map((x,i)=>{const name=x.name?.[lang]||x.name?.pt||"",desc=x.description?.[lang]||x.description?.pt||"",image=imageSource(x.image,"assets/dish-placeholder.svg");return `<article class="chef-card" data-key="${text(itemKey(x,i,"chef"))}"><div class="chef-card-header"><span class="chef-type">${text(names[x.type]?.[lang]||x.type)}</span><h3>${text(name)}</h3></div><div class="chef-image-wrap"><img class="chef-image zoomable" src="${text(image)}" data-full="${text(image)}" data-caption="${text(name)}" alt="${text(name)}" data-fallback="assets/dish-placeholder.svg"${dishPhotoAttrs(x)}><div class="chef-price">${euro(x.price)}</div></div><div class="chef-card-body"><p>${text(desc)}</p></div></article>`;}).join(""));
  }
  function renderFamilyNav(){
    familyNav.hidden=type!=="beverages";
    if(familyNav.hidden){familyNav.innerHTML="";return;}
    familyNav.innerHTML=`<div class="drink-family-head"><h2>${text(L.chooseDrinks)}</h2></div><div class="drink-family-grid">${families.map(f=>`<button type="button" class="drink-family-card${drinkFamily===f.key?" active":""}" data-family="${f.key}" aria-pressed="${drinkFamily===f.key}"><span class="drink-family-icon" aria-hidden="true">${drinkIcon(f.key)}</span><span>${text(familyLabels[f.key]?.[lang]||familyLabels[f.key]?.pt||f.key)}</span></button>`).join("")}</div>`;
  }
  function renderCats(){
    const choices=categories().map(k=>[k,cats[k]||k]);
    if(type==="food")choices.unshift(["all",L.all]);
    if(cat!=="all"&&!choices.some(([k])=>k===cat))cat="all";
    const buttons=(className)=>choices.map(([key,name])=>`<button type="button" class="${className}${cat===key?" active":""}" data-key="${text(key)}" data-c="${text(key)}" aria-pressed="${cat===key}">${text(name)}</button>`).join("");
    const x=list.scrollLeft;patchHTML(list,buttons("floating-cat-btn"));list.scrollLeft=x;patchHTML($("categoryStrip"),buttons("cat-btn"));updateArrows();
  }
  function drinkPlaceholder(key){return `<span class="drink-item-icon" aria-hidden="true">${drinkIcon(key)}</span>`;}
  function renderMenu(){
    const grouped=new Map();
    currentItems().forEach((x,i)=>{if(x.available===false)return;if(!grouped.has(x.category))grouped.set(x.category,[]);grouped.get(x.category).push({x,i});});
    const markup=[...grouped].map(([key,items],index)=>{
      const rows=items.map(({x,i})=>{
        const isFood=type==="food",name=isFood?(x.name?.[lang]||x.name?.pt||""):(x.name||""),desc=isFood?dishDescription(x):(x.region||"");
        const fallback=isFood?"assets/dish-placeholder.svg":"assets/drink-placeholder.svg";
        const source=isFood?imageSource(x.image,fallback):beverageImage(x,fallback);
        const image=isFood&&x.code==="015"&&source==="assets/dishes/015.jpg"?source+"?v=3":source;
        const drinkKey=isFood?"":(families.find(f=>f.cats.includes(x.category))?.key||"");
        const visual=!isFood&&drinkKey&&image===fallback?drinkPlaceholder(drinkKey):`<img class="dish-image${isFood?"":" drink-image"} zoomable" src="${text(image)}" data-full="${text(image)}" data-caption="${text(name)}" alt="${text(name)}" data-fallback="${fallback}"${isFood?dishPhotoAttrs(x):drinkKey?` data-drink-icon="${drinkKey}"`:""}>`;
        return `<article class="dish" data-key="${text(itemKey(x,i,type))}">${visual}<div><h3>${text(name)}</h3>${desc?`<p>${text(desc)}</p>`:""}</div><div class="price"><span class="price-value">${euro(isFood?x.price:x.bottle)}</span>${!isFood&&x.glass?`<div class="tiny">Copo ${euro(x.glass)}</div>`:""}</div></article>`;}).join("");
      return `<section class="section${index===0?" first-menu-section":""}" data-key="section:${text(type+":"+key)}" data-category="${text(key)}"><div class="section-heading"><h2>${text(cats[key]||key)}</h2>${index===0&&type==="food"?`<span>${text(L.introText)}</span><i></i>`:""}</div>${rows}</section>`;
    }).join("");
    patchHTML($("menuContent"),markup);
  }
  function render(){document.body.dataset.menuView=type;document.body.dataset.menuCategory=cat;document.body.dataset.drinkFamily=drinkFamily||"";$("foodBtn").classList.toggle("active",type==="food");$("drinkBtn").classList.toggle("active",type==="beverages");renderChefSuggestion();renderFamilyNav();renderCats();renderMenu();scheduleBar();}
  function updateArrows(){const max=Math.max(0,list.scrollWidth-list.clientWidth);$("floatingCategoryPrev").disabled=list.scrollLeft<=1;$("floatingCategoryNext").disabled=list.scrollLeft>=max-1;}
  function ensureActiveVisible(){const active=list.querySelector(".floating-cat-btn.active");if(active)active.scrollIntoView({behavior:reducedMotion()?"auto":"smooth",block:"nearest",inline:"nearest"});}
  function setActiveCategory(value,keepVisible=true){if(cat===value)return;cat=value;document.body.dataset.menuCategory=cat;renderCats();if(keepVisible)ensureActiveVisible();}
  function updateActiveCategoryFromScroll(){if(!bar.classList.contains("is-visible")){if(cat!=="all")setActiveCategory("all",false);return;}const top=(parseFloat(getComputedStyle(bar).top)||12)+bar.offsetHeight+18;const sections=[...document.querySelectorAll("#menuContent .section[data-category]")];let active=sections[0]?.dataset.category||"all";for(const section of sections){if(section.getBoundingClientRect().top<=top)active=section.dataset.category;else break;}setActiveCategory(active,true);}
  function updateBar(){frame=0;const top=parseFloat(getComputedStyle(bar).top)||12,chef=$("chefSuggestion"),pastChef=chef.hidden||chef.getBoundingClientRect().bottom<=top+1,inMenu=$("menuArea").getBoundingClientRect().top<=top+bar.offsetHeight+8,visible=list.children.length>0&&pastChef&&inMenu&&!$("imageLightbox").classList.contains("open");bar.classList.toggle("is-visible",visible);bar.setAttribute("aria-hidden",String(!visible));bar.inert=!visible;document.body.classList.toggle("category-bar-visible",visible);updateActiveCategoryFromScroll();updateArrows();}
  function scheduleBar(){if(!frame)frame=requestAnimationFrame(updateBar);}
  function targetScrollY(target){const top=parseFloat(getComputedStyle(bar).top)||12;return Math.max(0,target.getBoundingClientRect().top+window.scrollY-top-bar.offsetHeight-10);}
  function chooseCategory(value){if(!categories().includes(value)&&!(type==="food"&&value==="all"))return;const target=value==="all"?$("menuArea"):document.querySelector(`#menuContent .section[data-category="${CSS.escape(value)}"]`);if(!target)return;setActiveCategory(value,true);window.scrollTo({top:targetScrollY(target),behavior:smooth()});}
  $("categoryStrip").addEventListener("click",e=>{const b=e.target.closest("button[data-c]");if(b)chooseCategory(b.dataset.c);});
  list.addEventListener("click",e=>{const b=e.target.closest("button[data-c]");if(b)chooseCategory(b.dataset.c);});
  list.addEventListener("scroll",updateArrows,{passive:true});
  $("floatingCategoryPrev").onclick=()=>list.scrollBy({left:-Math.max(160,list.clientWidth*.7),behavior:smooth()});
  $("floatingCategoryNext").onclick=()=>list.scrollBy({left:Math.max(160,list.clientWidth*.7),behavior:smooth()});
  familyNav.addEventListener("click",e=>{const b=e.target.closest("button[data-family]");if(!b)return;drinkFamily=b.dataset.family;cat="all";list.scrollLeft=0;render();requestAnimationFrame(()=>{const first=$("menuContent").querySelector(".section");if(first)window.scrollTo({top:first.getBoundingClientRect().top+window.scrollY-24,behavior:smooth()});});});
  function switchType(next){if(type===next)return;type=next;cat="all";if(next!=="beverages")drinkFamily=null;else drinkFamily=null;list.scrollLeft=0;render();requestAnimationFrame(updateBar);}
  $("foodBtn").onclick=()=>switchType("food");$("drinkBtn").onclick=()=>switchType("beverages");
  const photoLabels={
    pt:["Alergénios","Para informação sobre os alergénios deste prato, consulte a nossa equipa antes de pedir.","Fechar imagem"],
    en:["Allergens","For allergen information about this dish, please ask our team before ordering.","Close image"],
    fr:["Allergènes","Pour connaître les allergènes de ce plat, veuillez consulter notre équipe avant de commander.","Fermer l’image"],
    es:["Alérgenos","Para conocer los alérgenos de este plato, consulte a nuestro equipo antes de pedir.","Cerrar imagen"],
    de:["Allergene","Bitte fragen Sie vor der Bestellung unser Team nach den Allergenen dieses Gerichts.","Bild schließen"],
    it:["Allergeni","Per informazioni sugli allergeni di questo piatto, chieda al nostro personale prima di ordinare.","Chiudi immagine"],
    ru:["Аллергены","Перед заказом уточните у наших сотрудников информацию об аллергенах в этом блюде.","Закрыть изображение"]
  }[lang];
  $("lightboxClose").setAttribute("aria-label",photoLabels[2]);
  const photoHistoryKey="colherdpauPhoto";
  let lastPhoto=null, nextPhotoId=0, closingPhoto=false;
  function hideLightbox(){$("imageLightbox").classList.remove("open");$("imageLightbox").setAttribute("aria-hidden","true");document.body.classList.remove("modal-open");if(lastPhoto?.trigger?.isConnected&&lastPhoto.trigger.tabIndex>=0)lastPhoto.trigger.focus({preventScroll:true});scheduleBar();}
  function showLightbox(photo){
    $("lightboxImage").src=photo.src;
    $("lightboxImage").alt=photo.alt;
    $("lightboxCaption").textContent=photo.caption;
    const details=photo.details;
    $("imageLightbox").classList.toggle("has-details",Boolean(details));
    $("lightboxDetails").hidden=!details;
    if(details){
      for(const [id,value] of [["lightboxPrice",details.price],["lightboxDescription",details.description]]){
        const row=$(id);row.hidden=!value;row.textContent=value;
      }
      $("lightboxAllergenTitle").textContent=photoLabels[0];
      $("lightboxAllergenText").textContent=details.allergens.length?details.allergens.join(", "):photoLabels[1];
    }
    $("lightboxPanel").scrollTop=0;
    if(photo.credit){const credit=document.createElement("a");credit.href="assets/bebidas/licor-beirao-credito.html";credit.target="_blank";credit.rel="noopener";credit.style.color="inherit";credit.textContent=" · Kolforn, CC BY-SA 4.0";$("lightboxCaption").append(credit);}
    $("imageLightbox").classList.add("open");$("imageLightbox").setAttribute("aria-hidden","false");document.body.classList.add("modal-open");$("lightboxClose").focus({preventScroll:true});updateBar();
  }
  function closeLightbox(){
    if(!$("imageLightbox").classList.contains("open")||closingPhoto)return;
    if(lastPhoto&&history.state?.[photoHistoryKey]===lastPhoto.id){
      closingPhoto=true;
      try{history.back();return;}catch{closingPhoto=false;}
    }
    hideLightbox();
  }
  window.addEventListener("popstate",e=>{
    closingPhoto=false;
    if(lastPhoto&&e.state?.[photoHistoryKey]===lastPhoto.id)showLightbox(lastPhoto);
    else if($("imageLightbox").classList.contains("open"))hideLightbox();
  });
  document.addEventListener("click",e=>{
    const img=e.target.closest("img.zoomable");
    if(!img||closingPhoto||$("imageLightbox").classList.contains("open"))return;
    const state=history.state, id=++nextPhotoId;
    const card=img.dataset.dishPhoto?img.closest("article"):null;
    const content=selector=>card?.querySelector(selector)?.textContent?.trim()||"";
    const details=card?{description:content(".chef-card-body p, .dish > div > p"),price:content(".chef-price, .price-value"),allergens:JSON.parse(img.dataset.allergens||"[]")}:null;
    lastPhoto={id,src:img.dataset.full||img.src,alt:img.alt,caption:content("h3")||img.dataset.caption||img.alt||"",credit:img.getAttribute("src")==="assets/bebidas/licor-beirao.webp",details,trigger:img};
    try{
      const photoState={...state,[photoHistoryKey]:id};
      if(state?.[photoHistoryKey])history.replaceState(photoState,"");
      else history.pushState(photoState,"");
    }catch{}
    showLightbox(lastPhoto);
  });
  document.addEventListener("error",e=>{const img=e.target;if(!(img instanceof HTMLImageElement))return;const key=img.dataset.drinkIcon;if(key&&drinkIcon(key)){const t=document.createElement("template");t.innerHTML=drinkPlaceholder(key);img.replaceWith(t.content.firstElementChild);return;}if(img.dataset.fallback&&img.getAttribute("src")!==img.dataset.fallback){img.src=img.dataset.fallback;img.dataset.full=img.dataset.fallback;}},true);
  $("lightboxClose").onclick=closeLightbox;$("imageLightbox").onclick=e=>{if(e.target===$("imageLightbox"))closeLightbox();};document.addEventListener("keydown",e=>{
    if($("imageLightbox").classList.contains("open")){
      if(e.key==="Escape")closeLightbox();
      if(e.key==="Tab"){
        const controls=Array.from($("imageLightbox").querySelectorAll("button, a[href]"));
        if(!controls.includes(document.activeElement)||(!e.shiftKey&&document.activeElement===controls.at(-1))||(e.shiftKey&&document.activeElement===controls[0])){
          e.preventDefault();(e.shiftKey?controls.at(-1):controls[0]).focus();
        }
      }
    }else if((e.key==="Enter"||e.key===" ")&&e.target.matches?.("img.zoomable[role=button]")){
      e.preventDefault();e.target.click();
    }
  });
  function applyFreshData(next){const signature=JSON.stringify(next);if(signature===lastData)return;const scrollY=window.scrollY,anchor=[...document.querySelectorAll("#menuContent .dish,#chefGrid .chef-card")].find(el=>el.getBoundingClientRect().bottom>100),key=anchor?.dataset.key,screenY=anchor?.getBoundingClientRect().top;data=next;window.MENU_DATA=next;lastData=signature;render();if(!document.body.classList.contains("modal-open")){const updated=[...document.querySelectorAll("[data-key]")].find(el=>el.dataset.key===key),desired=updated&&screenY!==undefined?window.scrollY+updated.getBoundingClientRect().top-screenY:scrollY;if(Math.abs(window.scrollY-desired)>1)window.scrollTo({top:desired,behavior:"instant"});}updateBar();}
  async function refreshFromServer(force=false){if(refreshPromise)return refreshPromise;if(!force&&Date.now()-lastRefresh<1000)return;lastRefresh=Date.now();refreshPromise=(async()=>{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);try{const res=await fetch(WORKER_DATA_URL+"?_="+Date.now(),{cache:"no-store",signal:controller.signal});if(!res.ok)throw new Error("HTTP "+res.status);const body=await res.json();if(!body?.ok||!validData(body.data))throw new Error("Invalid menu data");applyFreshData(body.data);}catch(e){console.warn("Menu: latest data unavailable; keeping displayed content.",e.message);}finally{clearTimeout(timeout);refreshPromise=null;}})();return refreshPromise;}
  window.addEventListener("scroll",scheduleBar,{passive:true});window.addEventListener("resize",scheduleBar);window.addEventListener("focus",()=>refreshFromServer());window.addEventListener("pageshow",scheduleBar);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshFromServer();});window.addEventListener("storage",e=>{if(e.key==="colherdpau_menu_data")refreshFromServer();});document.addEventListener("load",scheduleBar,true);
  if(window.ResizeObserver){const ro=new ResizeObserver(scheduleBar);ro.observe($("menuArea"));ro.observe($("chefSuggestion"));ro.observe(familyNav);}
  applyHeader();render();updateBar();refreshFromServer(true);
})();
