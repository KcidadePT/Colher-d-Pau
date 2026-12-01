/* Menu PDFs: local generation, using current published menu data only. */
(() => {
  'use strict';
  const enc = new TextEncoder();
  const bytes = s => enc.encode(s);
  const decode = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const hex = (n, size=4) => n.toString(16).padStart(size, '0');
  const num = n => Number(n.toFixed(2));
  const languages = {
    pt: ['Português','Couvert','Entradas','Vegetariano','Peixes','Carnes','Sobremesas'],
    en: ['English','Couvert','Starters','Vegetarian','Fish','Meat','Desserts'],
    fr: ['Français','Couvert','Entrées','Végétarien','Poissons','Viandes','Desserts'],
    es: ['Español','Couvert','Entradas','Vegetariano','Pescado','Carne','Postres'],
    de: ['Deutsch','Gedeck','Vorspeisen','Vegetarisch','Fisch','Fleisch','Desserts'],
    it: ['Italiano','Coperto','Antipasti','Vegetariano','Pesce','Carne','Dessert'],
    ru: ['Русский','Куверт','Закуски','Вегетарианские блюда','Рыбные блюда','Мясные блюда','Десерты']
  };
  // Footer wording carried over from the four supplied Word models.
  const sourceFooters = {
    beverages: ['I.V.A. Incluído à taxa em vigor de 23%'],
    exterior: ['Iva incluído à taxa em vigor'],
    chef: ['IVA incluído à taxa em vigor'],
    languages: {
      pt: [
        'IVA incluído à taxa em vigor',
        'Se tem alguma alergia alimentar p.f. informe o colaborador.',
        'Lembramos que os nossos produtos são preparados em ambientes que não são totalmente',
        'livres de alergénicos pelo que há sempre o risco potencial de contaminação cruzada. Nenhum',
        'prato, produto alimentar ou bebida incluindo a couvert pode ser cobrado se não for solicitado',
        'pelo cliente (Decreto-Lei nº10/2015).'
      ],
      en: ['VAT included at the current rate'],
      fr: ['TVA comprise au taux en vigueur'],
      es: ['IVA incluido a la tasa actual vigente'],
      de: ['TVA enthalten'],
      it: ['Iva inclusa all’aliquota in vigore'],
      ru: ['НДС включен по применимой ставке']
    }
  };
  const foodOrder = ['couvert','starters','vegetarian','fish','meat','desserts'];
  const drinkLabels = {
    wine_green_white:'Vinhos Verdes Brancos',wine_white:'Vinhos Maduros Brancos',wine_green_red:'Vinhos Verdes Tintos',
    wine_red:'Vinhos Maduros Tintos',rose:'Vinhos Rosé',sparkling:'Espumantes',soft:'Águas e Refrigerantes',
    beer:'Cervejas',sangria:'Sangrias',digestif:'Aperitivos / Digestivos',hot:'Quentes'
  };
  const chefOrder = ['Entrada','Peixe','Carne'];
  const titles = {beverages:'Bebidas', exterior:'Menu Exterior', languages:'Menu Línguas', chef:'Sugestão do Chefe'};
  const money = new Intl.NumberFormat('pt-PT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const price = v => v == null || v === '' || !Number.isFinite(Number(v)) ? '' : '€ '+money.format(Number(v));
  const value = v => String(v ?? '').trim();
  const localized = (v,lang) => typeof v === 'string' ? value(v) : value(v?.[lang]) || value(v?.pt);
  const available = rows => (Array.isArray(rows) ? rows : []).filter(x=>x && x.available!==false);
  function groups(rows, key, order) {
    const m = new Map();
    for (const x of rows) {
      const k = value(x[key]) || 'Outros';
      if (!m.has(k)) m.set(k,[]);
      m.get(k).push(x);
    }
    return [...new Set([...order,...m.keys()])].filter(k=>m.has(k)).map(k=>[k,m.get(k)]);
  }

  // Small PDF writer: one local TrueType subset per weight, Unicode text, standard A4/A5.
  // Catalogue content is only emitted as hex-encoded glyphs, never as PDF syntax.
  function writer(assets) {
    const objects = [null];
    const add = body => {objects.push(body);return objects.length-1;};
    const ref = id => id+' 0 R';
    const stream = (data,options='') => [bytes('<< /Length '+data.length+' '+options+' >>\nstream\n'),data,bytes('\nendstream')];
    const root=add(''), pages=add(''), pageIds=[];
    const fonts = assets.fonts.map((font,i) => {
      const fontName = '/ColherMenuSerif'+(i ? '-Bold' : '-Regular');
      const fontData = add(stream(decode(font.b64),'/Filter /FlateDecode /Length1 '+font.length));
      const descriptor=add('<< /Type /FontDescriptor /FontName '+fontName+' /Flags 34 /FontBBox ['+font.bbox.join(' ')+'] /ItalicAngle 0 /Ascent 891 /Descent -216 /CapHeight 654 /StemV '+(i ? 100 : 75)+' /FontFile2 '+ref(fontData)+' >>');
      const mappings = new Map();
      for (const [cp,[gid,w]] of Object.entries(font.glyphs)) if (!mappings.has(gid)) mappings.set(gid,[Number(cp),w]);
      const widths = [...mappings].sort((a,b)=>a[0]-b[0]).map(([gid,[,w]])=>gid+' ['+w+']').join(' ');
      const descendant=add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont '+fontName+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+ref(descriptor)+' /CIDToGIDMap /Identity /DW 500 /W ['+widths+'] >>');
      const map=[...mappings].map(([gid,[cp]])=>'<'+hex(gid)+'> <'+hex(cp)+'>');
      const blocks=[];
      for(let j=0;j<map.length;j+=100){const part=map.slice(j,j+100);blocks.push(part.length+' beginbfchar\n'+part.join('\n')+'\nendbfchar');}
      const cmap=add(stream(bytes('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /ColherUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n'+blocks.join('\n')+'\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend')));
      const id=add('<< /Type /Font /Subtype /Type0 /BaseFont '+fontName+' /Encoding /Identity-H /DescendantFonts ['+ref(descendant)+'] /ToUnicode '+ref(cmap)+' >>');
      return {id,glyphs:font.glyphs};
    });
    function imageXObject(data,w,h){
      return add(stream(decode(data),'/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'));
    }
    const logo=imageXObject(assets.logo,160,160);
    const flagIds=Object.fromEntries(Object.entries(assets.flags).map(([lang,f])=>[lang,imageXObject(f.data,f.w,f.h)]));
    function page(w,h,ops,flagLocale) {
      const content=add(stream(bytes(ops.join('\n'))));
      const flag=flagLocale ? ' /Flag '+ref(flagIds[flagLocale]) : '';
      pageIds.push(add('<< /Type /Page /Parent '+ref(pages)+' /MediaBox [0 0 '+w+' '+h+'] /Resources << /Font << /F0 '+ref(fonts[0].id)+' /F1 '+ref(fonts[1].id)+' >> /XObject << /Logo '+ref(logo)+flag+' >> >> /Contents '+ref(content)+' >>'));
    }
    function finish() {
      objects[root]='<< /Type /Catalog /Pages '+ref(pages)+' >>';
      objects[pages]='<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(ref).join(' ')+'] >>';
      const header=Uint8Array.from([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]);
      const parts=[header], offsets=[0]; let length=header.length;
      const push=p=>{const b=typeof p==='string'?bytes(p):p;parts.push(b);length+=b.length;};
      for(let i=1;i<objects.length;i++){
        offsets[i]=length;push(i+' 0 obj\n');
        for(const p of [].concat(objects[i])) push(p);
        push('\nendobj\n');
      }
      const xref=length;
      push('xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root '+ref(root)+' >>\nstartxref\n'+xref+'\n%%EOF\n');
      return new Blob(parts,{type:'application/pdf'});
    }
    function glyphs(s,f) {
      const g=fonts[f].glyphs;
      return [...value(s).normalize('NFC').replace(/\s+/gu,' ')].map(c=>g[c.codePointAt(0)] || g[63]);
    }
    return {page,finish,width:(s,size,f)=>glyphs(s,f).reduce((a,v)=>a+v[1],0)*size/1000,encode:(s,f)=>glyphs(s,f).map(([id])=>hex(id)).join('')};
  }

  function build(kind, data, assets=window.ColherPdfAssets) {
    if (!titles[kind] || !assets) throw new Error('Não foi possível iniciar a exportação.');
    const pdf=writer(assets), small=kind==='chef';
    // Word Page Setup values, in twips: sheet width, height, left, right, top, bottom.
    // These are fixed document margins, not mirrored per-page margins.
    const setup={
      beverages:[11906,16838,2410,424,1418,765],
      exterior:[11906,16838,567,397,899,180],
      languages:[11906,16838,2268,2267,1276,284],
      chef:[8391,11906,1701,1700,1418,3774]
    };
    const [W,H,L,right,topMargin,bottomMargin]=setup[kind].map(n=>n/20);
    const pageRight=W-right;
    // The original beverages table is narrower than its Word text area.
    const R=kind==='beverages'? Math.min(pageRight,L+356) : pageRight;
    const bodyWidth=R-L, mid=()=> (L+R)/2;
    const headerInset={beverages:45.1,exterior:8.2,languages:27.1,chef:33}[kind];
    const contentGap={beverages:32,exterior:24,languages:34,chef:117}[kind];
    const ink='0.14 0.11 0.08', soft='0.34 0.29 0.24', line='0.78 0.72 0.64';
    let ops=[], y=0, locale='pt';
    const width=(s,size,bold)=>pdf.width(s,size,bold?1:0);
    function draw(s,x,y,size,opts={}) {
      if (!s) return;
      const f=opts.bold?1:0;
      if(opts.align==='right')x-=pdf.width(s,size,f);
      if(opts.align==='center')x-=pdf.width(s,size,f)/2;
      ops.push('BT /F'+f+' '+num(size)+' Tf '+(opts.color||ink)+' rg 1 0 0 1 '+num(x)+' '+num(y)+' Tm <'+pdf.encode(s,f)+'> Tj ET');
    }
    function rule(a,b,yy){ops.push(line+' RG 0.45 w '+num(a)+' '+num(yy)+' m '+num(b)+' '+num(yy)+' l S');}
    function wrap(source,max,sz,bold=false) {
      if (!source) return [];
      const chunks=[];
      for (const word of value(source).split(/\s+/u)) {
        if(width(word,sz,bold)<=max){chunks.push(word);continue;}
        let run='';
        for(const ch of word){if(run&&width(run+ch,sz,bold)>max){chunks.push(run);run='';}run+=ch;}
        if(run)chunks.push(run);
      }
      const result=[]; let current='';
      for(const token of chunks) {
        const next=current ? current+' '+token : token;
        if(current&&width(next,sz,bold)>max){result.push(current);current=token;} else current=next;
      }
      if(current)result.push(current);
      return result;
    }
    function fit(s,max,sz,bold=false) {return Math.max(6,Math.min(sz,sz*max/Math.max(1,width(s,sz,bold))));}
    function close(){
      if(!ops.length)return;
      const footer=kind==='languages'?sourceFooters.languages[locale]:sourceFooters[kind];
      const firstY=footer.length>1 ? 66 : kind==='beverages' ? 45.5 : small ? 36 : 38;
      footer.forEach((s,i)=>draw(s,(L+pageRight)/2,firstY-i*9,fit(s,pageRight-L,8),{align:'center',bold:kind==='beverages'}));
      pdf.page(W,H,ops,kind==='languages'?locale:null);ops=[];
    }
    function open(lang){
      close(); locale=lang;
      const top=H-headerInset, d=38;
      ops.push('q '+d+' 0 0 '+d+' '+num(L)+' '+num(top-d)+' cm /Logo Do Q');
      if(small) draw('Sugestão do chefe',mid(),H-128,19,{align:'center',bold:true});
      if(kind==='languages'){
        const f=assets.flags[lang], scale=Math.min(56/f.w,35/f.h);
        const fw=f.w*scale, fh=f.h*scale;
        ops.push('q '+num(fw)+' 0 0 '+num(fh)+' '+num(R-fw)+' '+num(top-(35+fh)/2)+' cm /Flag Do Q');
      }
      if(kind==='exterior'){
        draw('Menu in italiano all’interno',R,top-10,7.7,{align:'right',color:soft});
        draw('Menü auf Deutsch im Restaurant',R,top-22,7.7,{align:'right',color:soft});
      }
      y=H-topMargin-contentGap;
    }
    const minY=()=>Math.max(bottomMargin,kind==='languages'&&locale==='pt'?78:kind==='beverages'?57:53);
    function section(label,opts={}) {
      const {table=false,region=false,serving='Preço',glass=false,font=12,gap=20}=opts;
      const x=table?L:mid(), size=fit(label,table?(R-L)*.48:R-L,font,true);
      draw(label,x,y,size,{align:table?'left':'center',bold:true});
      if (table) {
        if(region) draw('Região',drinkRegionX(),y,9,{bold:true});
        draw(serving,glass?R-69:R,y,9,{bold:true,align:'right'});
        if(glass) draw('Copo',R,y,9,{bold:true,align:'right'});
        rule(L,R,y-4);
      } else {
        const half=width(label,size,true)/2;
        rule(x-half,x+half,y-3);
      }
      y-=gap;
    }
    function menuFood(lang,side=false){
      const ext=['pt','en','fr','es'];
      const F=side?8.7:10.15, leading=side?10.3:12.0, pad=side?2.45:3.0, head=side?16:18;
      const textX=L+28;
      for(const [key,items] of groups(available(data.food),'category',foodOrder)){
        const k=foodOrder.indexOf(key)+1;
        const label=k ? (side?ext.map(l=>languages[l][k]).join(' / '):languages[lang][k]) : key;
        const options={font:side?10.2:11.2,gap:head};
        const rows=items.map(x=>{
          const labels=side?[...new Set(ext.map(l=>localized(x.name,l)).filter(Boolean))].join(' / '):localized(x.name,lang);
          const title=wrap(labels,R-47-textX,F);
          return {x,title,space:Math.max(title.length,1)*leading+pad};
        });
        if(y-head-rows[0].space<minY())open(lang);
        section(label,options);
        for(const {x,title,space} of rows){
          if(y-space<minY()){open(lang);section(label,options);}
          draw(x.code,L,y,F-0.15,{color:soft});
          title.forEach((s,i)=>draw(s,textX,y-leading*i,F));
          draw(price(x.price),R,y,F,{align:'right'});
          y-=space;
        }
        y-=side?4.7:7;
      }
    }
    const drinkRegionX=()=>L+bodyWidth*.53;
    if(kind==='beverages'){
      open('pt');
      for(const [key,items] of groups(available(data.beverages),'category',Object.keys(drinkLabels))){
        const label=drinkLabels[key]||key;
        const region=items.some(x=>value(x.region)), glass=items.some(x=>x.glass!=null && x.glass!=='');
        const serving=/^wine_|^(rose|sparkling)$/.test(key)?'Garrafa':'Preço';
        const options={table:true,region,glass,serving,gap:21,font:12};
        const rows=items.map(x=>{
          const names=wrap(x.name,(region?bodyWidth*.53:bodyWidth-(glass?130:56))-13,10.6), regions=wrap(x.region,bodyWidth*(1-.53)-(glass?120:58),9.5);
          return {x,names,regions,step:Math.max(names.length,regions.length,1)*12.2+2.35};
        });
        if(y-options.gap-rows.slice(0,3).reduce((n,r)=>n+r.step,0)<minY())open('pt');
        section(label,options);
        for(const {x,names,regions,step} of rows){
          if(y-step<minY()){open('pt');section(label,options);}
          names.forEach((s,i)=>draw(s,L,y-i*12.2,10.6));
          regions.forEach((s,i)=>draw(s,drinkRegionX(),y-i*12.2,9.5,{color:soft}));
          draw(price(x.bottle),glass?R-69:R,y,10.6,{align:'right'});
          draw(price(x.glass),R,y,10.6,{align:'right'});
          y-=step;
        }
        y-=12;
      }
    } else if(kind==='exterior'){
      open('pt');menuFood('pt',true);
    } else if(kind==='languages'){
      for(const l of Object.keys(languages)){open(l);menuFood(l);}
    } else {
      const chef=data.chefSuggestion;
      const items=chef?.enabled===false?[]:available(chef?.items);
      if(!items.length)throw new Error('Não há sugestões do chefe disponíveis na carta.');
      open('pt');
      for(const [key,itemsInGroup] of groups(items,'type',chefOrder)){
        const options={font:14,gap:24};
        const rows=itemsInGroup.map(x=>({x,names:wrap(localized(x.name,'pt'),R-L-66,12)}));
        if(y-options.gap-Math.max(rows[0].names.length,1)*15-8<minY())open('pt');
        section(key,options);
        for(const {x,names} of rows){
          const step=Math.max(names.length,1)*15+8;
          if(y-step<minY()){open('pt');section(key,options);}
          names.forEach((s,i)=>draw(s,L,y-i*15,12));
          draw(price(x.price),R,y,12,{align:'right'});
          y-=step;
        }
        y-=24;
      }
    }
    close();return pdf.finish();
  }
  window.ColherMenuPdf={build};
  const exportBox=document.getElementById('adminPrintButtons');
  if(!exportBox)return;
  const status=document.getElementById('adminPrintStatus');
  const files={beverages:'Bebidas',exterior:'Menu-Exterior',languages:'Menu-Linguas',chef:'Sugestao-do-Chefe'};
  const buttons=[...exportBox.querySelectorAll('button[data-menu-print]')];
  for(const button of buttons)button.addEventListener('click',async()=>{
    const kind=button.dataset.menuPrint;
    for(const b of buttons)b.disabled=true;
    status.dataset.error='false';
    status.textContent='A gerar o PDF…';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const api=window.COLHERDPAU_AUTH?.apiUrl||'https://colherdpau-admin-api.joao-c-veloso93.workers.dev';
      const response=await fetch(api+'/menu-data?print='+Date.now(),{cache:'no-store',signal:controller.signal});
      const json=await response.json();
      if(!response.ok||!json?.ok||!Array.isArray(json.data?.food)||!Array.isArray(json.data?.beverages))
        throw new Error('Não foi possível consultar a carta publicada. Tenta novamente.');
      const pdf=build(kind,json.data);
      const url=URL.createObjectURL(pdf), link=document.createElement('a');
      link.href=url;link.download='Colher-dPau-'+files[kind]+'.pdf';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent=titles[kind]+': transferência iniciada.';
    }catch(error){
      status.dataset.error='true';
      status.textContent=error instanceof TypeError||error.name==='AbortError'||error instanceof SyntaxError
        ? 'Não foi possível consultar a carta publicada. Tenta novamente.'
        : error.message||'Não foi possível gerar o PDF.';
    }finally{
      clearTimeout(timeout);
      for(const b of buttons)b.disabled=false;
    }
  });
})();
