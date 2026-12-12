{
// Endereço da agenda do escritório (Google Agenda). Vazio: o pedido segue pelo WhatsApp.
const AGENDA = '';
const form = document.getElementById('form'), conf = document.getElementById('confirma');
const botao = form.querySelector('button[type=submit]'), campo = form.periodo;
const nomes = { video: 'videochamada', presencial: 'conversa presencial', whatsapp: 'conversa pelo WhatsApp' };
let comHorarios = false;

const carrega = async () => {
 const r = await fetch(AGENDA);
 const { horarios } = await r.json();
 if (!horarios || !horarios.length) throw new Error('sem horários');
 const dias = new Map();
 horarios.forEach(iso => {
  const d = new Date(iso), fuso = { timeZone: 'America/Sao_Paulo' };
  const dia = d.toLocaleDateString('pt-BR', { ...fuso, weekday: 'long', day: 'numeric', month: 'long' });
  const hora = d.toLocaleTimeString('pt-BR', { ...fuso, hour: '2-digit', minute: '2-digit' });
  if (!dias.has(dia)) dias.set(dia, []);
  dias.get(dia).push(new Option(dia + ', ' + hora, iso));
 });
 campo.replaceChildren(...[...dias].map(([dia, ops]) => { const g = document.createElement('optgroup'); g.label = dia; g.append(...ops); return g; }));
 document.getElementById('l-periodo').textContent = 'Dia e horário';
 comHorarios = true;
};
if (AGENDA) carrega().catch(() => {});

const avisa = (texto, link) => {
 conf.textContent = texto;
 if (link) { const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Enviar pelo WhatsApp'; a.style.cssText = 'text-decoration:underline;text-underline-offset:4px;font-weight:600'; conf.append(' ', a); }
 conf.classList.add('ver');
};
const peloWhatsApp = (inicio) => {
 const quando = campo.selectedOptions[0].textContent;
 const msg = 'Olá, meu nome é ' + form.nome.value.trim() + '. Quero agendar uma ' + nomes[form.formato.value] + '. Melhor horário: ' + quando + '.';
 avisa(inicio, 'https://wa.me/5531997761739?text=' + encodeURIComponent(msg));
};

form.addEventListener('submit', async e => {
 e.preventDefault();
 const nome = form.nome.value.trim(), zap = form.zap.value.replace(/\D/g, '');
 document.getElementById('c-nome').classList.toggle('invalido', nome.length < 2);
 document.getElementById('c-zap').classList.toggle('invalido', zap.length < 10);
 if (nome.length < 2) return form.nome.focus();
 if (zap.length < 10) return form.zap.focus();
 if (!comHorarios) return peloWhatsApp('Seu pedido está pronto. Falta enviar a mensagem ao escritório.');
 botao.disabled = true; avisa('Reservando o seu horário...');
 const quando = campo.selectedOptions[0].textContent;
 try {
  const r = await fetch(AGENDA, { method: 'POST', body: JSON.stringify({ nome, zap, formato: form.formato.value, inicio: campo.value }) });
  const d = await r.json();
  if (d.ok) { avisa('Horário reservado: ' + nomes[form.formato.value] + ', ' + quando + ' (horário de Brasília). O escritório vai falar com você pelo WhatsApp informado.'); carrega().catch(() => {}); form.nome.value = form.zap.value = ''; }
  else if (d.erro === 'ocupado') { await carrega(); avisa('Esse horário acabou de ser reservado. Escolha outro, a lista já está atualizada.'); }
  else throw new Error(d.erro);
 } catch (err) { peloWhatsApp('A agenda não respondeu. Você pode enviar o pedido ao escritório por mensagem.'); }
 botao.disabled = false;
});
}
