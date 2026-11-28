import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { descriptions, education, github, languages, linkedin, localizedPath, projects, site, summary, titles, words } from '../src/content.js';

const html = await readFile('dist/index.html','utf8');
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const locales = {en:'en_IN',mr:'mr_IN',hi:'hi_IN'};
const routes = [];
for (const language of Object.keys(languages)) {
  for (const resume of [false,true]) {
    const text = value => words(language,value);
    const title = (resume ? text(['Résumé','रेझ्युमे','रिज़्यूमे'])+' | ' : '') + text(titles);
    const description = text(descriptions);
    const route = localizedPath(language,resume);
    const url = site+route;
    routes.push(route);
    const alternative = Object.keys(languages).map(key => '<link rel="alternate" hreflang="'+key+'" href="'+site+localizedPath(key,resume)+'">');
    alternative.push('<link rel="alternate" hreflang="x-default" href="'+site+localizedPath('en',resume)+'">');
    const json = JSON.stringify({ '@context':'https://schema.org','@graph':[
      { '@type':'Person','@id':site+'/#shubham', name:'Shubham Jadhav', url:site, image:site+'/portrait.jpg',
        jobTitle:'Software Engineer', alumniOf:{'@type':'CollegeOrUniversity',name:'Savitribai Phule Pune University'},
        address:{'@type':'PostalAddress',addressLocality:'Pune',addressRegion:'Maharashtra',addressCountry:'IN'},
        sameAs:[github,linkedin] },
      { '@type':'WebSite', url:site,name:'Shubham Jadhav Portfolio',inLanguage:Object.keys(languages), author:{'@id':site+'/#shubham'} },
    ] }).replace(/</g,'\\u003c');
    const head = [
      '<title>'+escape(title)+'</title>',
      '<meta name="description" content="'+escape(description)+'">',
      '<link rel="canonical" href="'+url+'">',
      ...alternative,
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="'+escape(title)+'">',
      '<meta property="og:description" content="'+escape(description)+'">',
      '<meta property="og:url" content="'+url+'">',
      '<meta property="og:locale" content="'+locales[language]+'">',
      '<meta property="og:image" content="'+site+'/social-preview.jpg">',
      '<meta property="og:image:alt" content="Shubham Jadhav, Software Engineer in Pune">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<script type="application/ld+json">'+json+'</script>',
    ].join('\n    ');
    const fallback = '<main class="seo-fallback"><h1>'+escape(text(['Shubham Jadhav','शुभम जाधव','शुभम जाधव']))+'</h1><p>'+escape(text(summary))+
      '</p><h2>'+escape(text(['Education','शिक्षण','शिक्षा']))+'</h2><ul>'+
      education.map(({degree,detail})=>'<li>'+escape(text(degree))+' · '+escape(text(detail))+'</li>').join('')+
      '</ul><h2>'+escape(text(['Projects','प्रकल्प','प्रोजेक्ट']))+'</h2><ul>'+
      projects.map(project=>'<li><a href="'+github+'/'+project.repo+'">'+escape(project.name)+'</a> · '+escape(text(project.description))+'</li>').join('')+
      '</ul><p><a href="'+localizedPath(language,!resume)+'">'+escape(resume ? text(['Portfolio','पोर्टफोलिओ','पोर्टफोलियो']) : text(['Résumé','रेझ्युमे','रिज़्यूमे']))+'</a> · '+
      '<a href="mailto:shubhamjadhav0715@gmail.com">shubhamjadhav0715@gmail.com</a></p></main>';
    const path='dist'+route;
    await mkdir(path,{recursive:true});
    await writeFile(path+'index.html',html.replace('lang="en"','lang="'+language+'"')
      .replace('<!-- page-metadata -->',head)
      .replace('<!-- portrait-preload -->',resume ? '' : '<link rel="preload" as="image" href="/portrait.jpg" fetchpriority="high">')
      .replace('<div id="root"></div>','<div id="root">'+fallback+'</div>'));
  }
}
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+
  routes.map(route => '<url><loc>'+site+route+'</loc>'+
    Object.keys(languages).map(language => '<xhtml:link rel="alternate" hreflang="'+language+'" href="'+site+localizedPath(language,route.includes('/resume/'))+'"/>').join('')+'</url>').join('\n')+'\n</urlset>\n';
await writeFile('dist/sitemap.xml',xml);
const assets=(await readdir('dist/assets')).filter(path=>/\.(js|css)$/.test(path)).map(path=>'/assets/'+path);
const essentials=[...routes,...assets,'/offline.html','/portrait.jpg','/icon.svg','/app-icon-192.png','/app-icon-512.png','/manifest.webmanifest'];
const hashes=await Promise.all(essentials.map(path=>readFile(path.endsWith('/') ? 'dist'+path+'index.html' : 'dist'+path)));
const version=createHash('sha256').update(Buffer.concat(hashes)).digest('hex').slice(0,16);
const worker=await readFile('scripts/worker.js','utf8');
await writeFile('dist/sw.js',worker.replace('__VERSION__',JSON.stringify('sj-v3-'+version)).replace('__ASSETS__',JSON.stringify(essentials)).replace('__PAGES__',JSON.stringify(routes)));
