{
const cab = document.getElementById('cab');
const rolou = () => cab.classList.toggle('solido', !document.querySelector('.hero') || scrollY > 60 || menu.classList.contains('aberto'));
const hamb = document.getElementById('hamb'), menu = document.getElementById('menu');
const fecha = () => { menu.classList.remove('aberto'); hamb.setAttribute('aria-expanded','false'); hamb.setAttribute('aria-label','Abrir menu'); document.body.style.overflow=''; rolou(); };
hamb.addEventListener('click', () => { const abre = !menu.classList.contains('aberto'); if (!abre) return fecha(); menu.classList.add('aberto'); hamb.setAttribute('aria-expanded','true'); hamb.setAttribute('aria-label','Fechar menu'); document.body.style.overflow='hidden'; rolou(); });
menu.addEventListener('click', e => { if (e.target.closest('a')) fecha(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fecha(); hamb.focus(); } });
addEventListener('scroll', rolou, { passive: true }); rolou();

const obs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('ok'); obs.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.revela,.cortina').forEach(el => obs.observe(el));
}
