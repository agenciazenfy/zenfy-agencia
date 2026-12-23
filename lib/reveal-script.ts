/**
 * Observador das animações de entrada (componentes em components/ui/Reveal.tsx).
 * Script inline e independente do React: começa a funcionar assim que o HTML chega,
 * sem esperar a hidratação, e acompanha as trocas de página pelo MutationObserver.
 *
 * - [data-rv]            elemento revelado sozinho ao entrar na tela
 * - [data-rv-group]      revela os seus [data-rv-item] em cascata (data-rv-stagger / data-rv-delay)
 * Ao revelar, recebe o atributo data-rv-in (o CSS faz a transição).
 */
export const revealScript = `(function(){
if(!('IntersectionObserver' in window)){document.documentElement.classList.add('rv-off');return}
var seen=new WeakSet();
function show(el){el.setAttribute('data-rv-in','')}
function group(g){var st=parseFloat(g.getAttribute('data-rv-stagger')||'0.08'),d=parseFloat(g.getAttribute('data-rv-delay')||'0'),i=0;
g.querySelectorAll('[data-rv-item]').forEach(function(it){if(it.closest('[data-rv-group]')!==g)return;it.style.setProperty('--rv-delay',(d+i*st).toFixed(3)+'s');i++;show(it)});show(g)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);if(el.hasAttribute('data-rv-group'))group(el);else show(el)})},{rootMargin:'0px 0px -10% 0px',threshold:0});
function scan(){document.querySelectorAll('[data-rv-group],[data-rv]').forEach(function(el){if(seen.has(el))return;seen.add(el);
if(el.hasAttribute('data-rv-item')&&el.closest('[data-rv-group]'))return;io.observe(el)})}
scan();var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;scan()})}).observe(document.body,{childList:true,subtree:true});
})();`;
