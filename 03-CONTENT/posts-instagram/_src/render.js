// Renderiza cada post (spec JSON) em PNG 1080x1350 com Playwright.
// uso: node render.js specs.json outdir
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [,, specFile, outDir] = process.argv;
const specs = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const FONTS = process.env.FONTS_DIR;
const fontFaces = [
  ['Anton','Anton-Regular.ttf','400'],['DMSerif','DMSerifDisplay-Regular.ttf','400'],
  ['Cinzel','Cinzel[wght].ttf','400 900'],['Cormorant','CormorantGaramond[wght].ttf','300 700'],
  ['Fira','FiraSans-Regular.ttf','400'],['Fira','FiraSans-Medium.ttf','500'],
  ['ArchivoN','ArchivoNarrow[wght].ttf','400 700'],['Oswald','Oswald[wght].ttf','200 700'],
  ['Playfair','PlayfairDisplay[wght].ttf','400 900'],['Caslon','LibreCaslonText[wght].ttf','400 700'],
].map(([f,file,w])=>`@font-face{font-family:'${f}';src:url('file://${FONTS}/${encodeURIComponent(file)}');font-weight:${w};}`).join('\n');
function html(s){
  const W=s.w, H=s.h, scale=Math.max(1080/W,1350/H);
  const ox=(1080-W*scale)/2, oy=(1350-H*scale)/2;
  const src='file://'+s.src;
  const patches=(s.patches||[]).map(p=>{
    if(p.clone){ return `<div style="position:absolute;left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;background:url('${src}') ${-(p.x+p.clone[0])}px ${-(p.y+p.clone[1])}px/${W}px ${H}px;${p.css||''}"></div>`; }
    return `<div style="position:absolute;left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;background:${p.fill};${p.css||''}"></div>`;
  }).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaces}
  html,body{margin:0;width:1080px;height:1350px;overflow:hidden;background:#000}
  #stage{position:absolute;left:${ox}px;top:${oy}px;width:${W}px;height:${H}px;transform:scale(${scale});transform-origin:0 0;overflow:hidden}
  #stage>img{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
  .t{position:absolute;white-space:nowrap;line-height:1}
  ${s.css||''}</style></head><body><div id="stage"><img src="${src}">${patches}${s.html||''}</div>
  <script>
  document.fonts.ready.then(()=>{
    document.querySelectorAll('[data-fitw]').forEach(el=>{ // ajusta a fonte para caber na largura
      const target=+el.dataset.fitw; let fs=200; el.style.fontSize=fs+'px';
      fs=fs*target/el.offsetWidth; el.style.fontSize=fs+'px';
    });
    document.querySelectorAll('[data-right]').forEach(el=>{ el.style.left=(+el.dataset.right - el.offsetWidth)+'px'; });
    window.__done=true; });
  </script></body></html>`;
}
(async()=>{
  const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
  fs.mkdirSync(outDir,{recursive:true});
  for(const s of specs){
    if(process.env.ONLY && !process.env.ONLY.split(',').includes(s.out)) continue;
    const f=path.join(outDir,'_tmp.html'); fs.writeFileSync(f,html(s));
    await pg.goto('file://'+f); await pg.waitForFunction(()=>window.__done===true);
    await pg.screenshot({path:path.join(outDir,s.out+'.png')});
    console.log('ok',s.out);
  }
  fs.unlinkSync(path.join(outDir,'_tmp.html')); await b.close();
})();
