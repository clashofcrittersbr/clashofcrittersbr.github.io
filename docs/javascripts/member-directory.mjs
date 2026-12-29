import { getSupabase } from './site-auth.mjs';

const DAY = 24 * 60 * 60 * 1000;
const INACTIVE_AFTER = 15 * DAY;

function memberCard(member) {
  const item = document.createElement('li');
  const name = document.createElement('span');
  name.className = 'members-name';
  name.textContent = member.display_name;
  const uid = document.createElement('span');
  uid.className = 'members-uid';
  uid.textContent = `UID: ${member.game_uid}`;
  item.append(name, uid);
  if (Number.isInteger(member.trainer_level)) {
    const level = document.createElement('span'); level.className = 'members-uid';
    level.textContent = `Nível ${member.trainer_level}`; item.append(level);
  }
  for (const [label, value] of [['Disponibilidade', member.availability], ['Objetivo', member.event_goal]]) {
    if (!value) continue;
    const detail = document.createElement('span'); detail.className = 'members-uid';
    detail.textContent = `${label}: ${value}`; item.append(detail);
  }
  return item;
}

function renderGroup(target, countTarget, members, total, filtering) {
  countTarget.textContent = filtering ? `(${members.length} de ${total})` : `(${total})`;
  target.replaceChildren();
  if (!members.length) {
    const empty = document.createElement('li');
    empty.className = 'members-empty';
    empty.textContent = filtering ? 'Nenhum membro corresponde à busca.' : 'Nenhum membro nesta lista por enquanto.';
    target.append(empty);
    return;
  }
  members.forEach((member) => target.append(memberCard(member)));
}

async function initDirectory() {
  const root = document.querySelector('[data-members-directory]');
  if (!root) return;
  const status = root.querySelector('[data-members-status]');
  const finish = () => root.setAttribute('aria-busy', 'false');
  const supabase = getSupabase();
  if (!supabase) {
    status.textContent = 'A lista de membros está temporariamente indisponível.';
    status.dataset.kind = 'error';
    finish();
    return;
  }

  try {
    // A paginação evita que o limite padrão de linhas da API esconda membros.
    const members = [];
    const pageSize = 200;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await supabase.from('member_directory')
        .select('display_name, game_uid, last_seen_at, trainer_level, availability, event_goal')
        .order('display_name', { ascending: true })
        .range(offset, offset + pageSize - 1);
      if (error) throw error;
      members.push(...data);
      if (data.length < pageSize) break;
    }
    const now = Date.now();
    const active = [];
    const inactive = [];
    members.forEach((member) => {
      const lastSeen = Date.parse(member.last_seen_at);
      (Number.isFinite(lastSeen) && now - lastSeen < INACTIVE_AFTER ? active : inactive).push(member);
    });
    const byName = (a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR');
    active.sort(byName);
    inactive.sort(byName);
    const search = root.querySelector('[data-members-search]');
    const summary = root.querySelector('[data-members-summary]');
    // Normaliza acentos para encontrar "João" também ao digitar "joao".
    const normalize = (value) => String(value).normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
    const render = () => {
      const term = normalize(search.value.trim());
      const matching = (group) => term
        ? group.filter((member) => normalize(member.display_name).includes(term) || normalize(member.game_uid).includes(term) || normalize(member.availability || '').includes(term) || normalize(member.event_goal || '').includes(term))
        : group;
      const filteredActive = matching(active);
      const filteredInactive = matching(inactive);
      renderGroup(root.querySelector('[data-members-active]'), root.querySelector('[data-members-active-count]'), filteredActive, active.length, Boolean(term));
      renderGroup(root.querySelector('[data-members-inactive]'), root.querySelector('[data-members-inactive-count]'), filteredInactive, inactive.length, Boolean(term));
      const found = filteredActive.length + filteredInactive.length;
      summary.textContent = term ? `${found} de ${members.length} membros encontrados.` : `${members.length} membros cadastrados.`;
      summary.hidden = false;
    };
    search.disabled = false;
    search.addEventListener('input', render);
    render();
    status.hidden = true;
    finish();
  } catch {
    status.textContent = 'Não foi possível carregar a lista agora. Tente novamente mais tarde.';
    status.dataset.kind = 'error';
    finish();
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDirectory);
else initDirectory();
