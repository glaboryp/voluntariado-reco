import type { Mail } from './mail';
import type { Activity } from './rules';
import { formatRange } from './time';

type Person = { fullName: string; email: string };

// Provisional copy: edit freely
const COPY = {
  confirmation: {
    subject: (t: string) => `¡Estás dentro! ${t}`,
    title: '¡Te esperamos!',
    intro: (name: string) => `Hola ${name}, gracias por sumarte a este voluntariado de Navidad. Tu plaza está confirmada.`,
    outro: 'Si al final no puedes venir, avísanos liberando tu plaza para que otra persona pueda ocuparla.',
    button: 'Ver mis voluntariados',
  },
  change: {
    subject: (t: string) => `Cambios en ${t}`,
    title: 'Ha cambiado algo de tu voluntariado',
    intro: (name: string) => `Hola ${name}, hemos tenido que cambiar algunos detalles del voluntariado al que estás apuntada.`,
    outro: 'Si con el cambio ya no puedes venir, libera tu plaza desde la web.',
    button: 'Ver mis voluntariados',
  },
  cancellation: {
    subject: (t: string) => `Cancelado: ${t}`,
    title: 'Este voluntariado se ha cancelado',
    intro: (name: string) => `Hola ${name}, sentimos contarte que este voluntariado se ha cancelado. Gracias de corazón por querer ayudar.`,
    outro: 'Puedes echar un vistazo a los demás voluntariados de la campaña.',
    button: 'Ver voluntariados',
  },
  reminder: {
    subject: (t: string) => `Mañana: ${t}`,
    title: '¡Nos vemos mañana!',
    intro: (name: string) => `Hola ${name}, te recordamos que mañana tienes este voluntariado de Navidad. ¡Gracias por apuntarte!`,
    outro: 'Si al final no puedes venir, libera tu plaza desde la web para que otra persona pueda ocuparla.',
    button: 'Ver mis voluntariados',
  },
  removed: {
    subject: (t: string) => `Ya no estás apuntada a ${t}`,
    title: 'Te hemos dado de baja de este voluntariado',
    intro: (name: string) => `Hola ${name}, la organización te ha dado de baja de este voluntariado. Si crees que es un error, escríbenos.`,
    outro: '¡Seguro que hay otro voluntariado de Navidad que encaja contigo!',
    button: 'Ver voluntariados',
  },
};

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Row = { label: string; value: string };

const detailRows = (a: Activity): Row[] => [
  { label: 'Fecha y hora', value: formatRange(a.startsAt, a.endsAt) },
  { label: 'Lugar', value: a.location },
];

function render(
  to: string,
  copy: (typeof COPY)[keyof typeof COPY],
  a: Activity,
  name: string,
  rows: Row[],
  link: string,
): Mail {
  const site = process.env.SITE_URL ?? '';
  const url = `${site}${link}`;
  const htmlRows = rows
    .map((r) => `<tr><td style="padding:4px 12px 4px 0;color:#4a5d5f;white-space:nowrap;vertical-align:top">${esc(r.label)}</td>
      <td style="padding:4px 0;color:#12292b;font-weight:600">${esc(r.value)}</td></tr>`)
    .join('');
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f3f7f6;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f7f6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;padding:28px">
<tr><td><img src="${site}/email-logo.png" alt="Recoletos" width="180" style="display:block;margin-bottom:20px"></td></tr>
<tr><td style="color:#0b7a85;font-size:22px;font-weight:700;padding-bottom:12px">${esc(copy.title)}</td></tr>
<tr><td style="color:#12292b;font-size:15px;line-height:1.5;padding-bottom:16px">${esc(copy.intro(name))}</td></tr>
<tr><td style="background:#eaf5f2;padding:14px 16px">
  <div style="font-size:17px;font-weight:700;color:#12292b;padding-bottom:6px">${esc(a.title)}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px">${htmlRows}</table>
</td></tr>
<tr><td style="color:#12292b;font-size:15px;line-height:1.5;padding:16px 0">${esc(copy.outro)}</td></tr>
<tr><td><a href="${esc(url)}" style="display:inline-block;background:#0b7a85;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px">${esc(copy.button)}</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    copy.title, '', copy.intro(name), '', a.title, ...rows.map((r) => `${r.label}: ${r.value}`), '', copy.outro, '',
    `${copy.button}: ${url}`,
  ].join('\n');
  return { to, subject: copy.subject(a.title), html, text };
}

export const confirmationEmail = (a: Activity, p: Person): Mail =>
  render(p.email, COPY.confirmation, a, p.fullName, detailRows(a), '/mis-voluntariados');

export const cancellationEmail = (a: Activity, p: Person): Mail =>
  render(p.email, COPY.cancellation, a, p.fullName, detailRows(a), '/');

export const reminderEmail = (a: Activity, p: Person): Mail =>
  render(p.email, COPY.reminder, a, p.fullName, [...detailRows(a), ...(a.mapsUrl ? [{ label: 'Mapa', value: a.mapsUrl }] : [])], '/mis-voluntariados');

export const removedEmail = (a: Activity, p: Person): Mail =>
  render(p.email, COPY.removed, a, p.fullName, detailRows(a), '/');

export function changeEmail(before: Activity, after: Activity, p: Person): Mail {
  const rows = detailRows(after).map((r, i) => {
    const old = detailRows(before)[i].value;
    return old === r.value ? r : { label: r.label, value: `${old} → ${r.value}` };
  });
  return render(p.email, COPY.change, after, p.fullName, rows, '/mis-voluntariados');
}

export function adminSignupEmail(a: Activity, p: Person & { phone: string; referredBy: string | null }, to: string): Mail {
  const url = `${process.env.SITE_URL ?? ''}/admin/voluntariados/${a.id}`;
  const intro = `${p.fullName} se ha apuntado a ${a.title}.`;
  const rows: Row[] = [
    { label: 'Email', value: p.email },
    { label: 'Teléfono', value: p.phone },
    { label: 'Invitada por', value: p.referredBy ?? '—' },
    ...detailRows(a),
    { label: 'Plazas', value: `${a.taken} de ${a.capacity} ocupadas` },
  ];
  const htmlRows = rows
    .map((r) => `<tr><td style="padding:5px 14px 5px 0;color:#8aa5a8;font-size:12px;text-transform:uppercase;letter-spacing:.5px;white-space:nowrap;vertical-align:top">${esc(r.label)}</td>
      <td style="padding:5px 0;color:#12292b;font-size:14px;font-weight:600">${esc(r.value)}</td></tr>`)
    .join('');
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#12292b;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#12292b;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0b7a85;padding:12px 28px;color:#ffffff;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Panel de admins · Nueva inscripción</td></tr>
<tr><td style="padding:24px 28px 0;color:#12292b;font-size:20px;font-weight:700;line-height:1.3">${esc(intro)}</td></tr>
<tr><td style="padding:20px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-left:4px solid #0b7a85;background:#f3f7f6;padding:12px 16px">${htmlRows}</table></td></tr>
<tr><td style="padding:0 28px 28px"><a href="${esc(url)}" style="display:inline-block;background:#12292b;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px">Ver inscritos</a></td></tr>
</table>
<p style="color:#8aa5a8;font-size:12px;margin:16px 0 0">Te llega porque eres admin de Recoletos Voluntariado.</p>
</td></tr></table></body></html>`;
  const text = [
    'NUEVA INSCRIPCIÓN (aviso para admins)', '', intro, '', ...rows.map((r) => `${r.label}: ${r.value}`), '',
    `Ver inscritos: ${url}`, '', 'Te llega porque eres admin de Recoletos Voluntariado.',
  ].join('\n');
  return { to, subject: `Nueva inscripción: ${p.fullName} → ${a.title}`, html, text };
}
