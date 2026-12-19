// The exported HTML is complete. Let it paint before Next hydration competes
// with the portrait and fonts. Leave every script in place for the bundle gate.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const start = `<script>
(() => {
 const bootstrap = document.currentScript;
 const intro = document.querySelector('.eye-intro');
 try {
   if (intro && !location.hash && scrollY === 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('portfolio-intro')) {
     intro.hidden = false;
     const skip = () => {
       if (intro.dataset.intro === 'pending') {
         intro.hidden = true;
         sessionStorage.setItem('portfolio-intro','1');
       }
     };
     for (const event of ['pointerdown','keydown','scroll']) addEventListener(event,skip,{once:true,passive:true});
     setTimeout(skip,3600);
   }
 } catch {}

 let started = false;
 function hydrate() {
   if (started) return;
   started = true;
   removeEventListener('pointerdown', hydrate);
   removeEventListener('keydown', hydrate);
   document.querySelectorAll('template[data-hydrate]').forEach(slot => {
     const script = document.createElement('script');
     for (const attr of slot.content.firstElementChild.attributes) script.setAttribute(attr.name, attr.value);
     slot.replaceWith(script);
   });
   bootstrap.remove();
 }
 addEventListener('pointerdown', hydrate);
 addEventListener('keydown', hydrate);
 requestAnimationFrame(() => requestAnimationFrame(hydrate));
})();
</script>`;

export function paintFirst(html: string) {
  if (html.includes('template data-hydrate')) return html;
  const result = html
    .replace(/<link\b[^>]*\bas="script"[^>]*\bhref="\/_next\/static\/[^"]+\.js"[^>]*>/g, '')
    .replace(/<script src="\/_next\/static\/[^"]+\.js" async=""><\/script>/g, '<template data-hydrate>$&</template>');
  if (!result.includes('<template data-hydrate>') || !result.includes('</body>'))
    throw Error('Unexpected Next export markup');
  return result.replace('</body>', start + '</body>');
}
if (import.meta.main) {
  const pages = [
    'index.html',
    ...readdirSync('out/projects', { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => join('projects', e.name, 'index.html')),
  ];
  for (const file of pages) {
    const path = join('out', file);
    writeFileSync(path, paintFirst(readFileSync(path, 'utf8')));
  }
}
