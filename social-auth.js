'use strict';
// Community and private storage share one authenticated identity.
const RDCloud = (() => {
  const storageKey = 'rd-community-auth';
  let client, starting, user = null;

  function updateUser(next) {
    if ((user?.id || null) === (next?.id || null) && (next || RDStore.scope==='guest' || !navigator.onLine || localStorage.getItem(storageKey))) return;
    user = next || null;
    dispatchEvent(new Event('rd-auth'));
  }

  async function init() {
    if (starting) return starting;
    if (client) return;
    starting = (async () => {
      if (!window.supabase) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = './supabase.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.append(script);
        });
      }
      client = supabase.createClient(RDConfig.url, RDConfig.key, {
        auth: {storageKey, detectSessionInUrl:false}
      });
      client.auth.onAuthStateChange((event, session) => {
        setTimeout(() => updateUser(session?.user), 0);
      });
      const {data,error} = await client.auth.getSession();
      if (error) throw error;
      updateUser(data.session?.user);
    })();
    try { await starting; } finally { starting = null; }
  }

  const loginEmail = login => login.includes('@') ? login : 'rduser-' + login + '@login.rd.invalid';
  async function authenticate(mode, fields) {
    await init();
    const login = fields.login.trim().toLowerCase();
    const password = fields.password;
    if (mode === 'invite' || mode === 'request') {
      const code = (fields.code||'').trim().toLowerCase().replaceAll('-', '');
      if (!/^[a-z0-9_]{3,24}$/.test(login)) throw Error('Для логина подойдут 3–24 латинские буквы, цифры и знак _.');
      if (mode==='invite' && !/^[0-9a-f]{32}$/.test(code)) throw Error('Вставь код приглашения целиком.');
      if (new TextEncoder().encode(password).length > 72) throw Error('Выбери более короткий пароль.');
      const response = await fetch(RDConfig.url + '/functions/v1/rd-join', {
        method:'POST', headers:{apikey:RDConfig.key, 'Content-Type':'application/json'},
        body: JSON.stringify({login, password, mode, code}), signal:AbortSignal.timeout(20000)
      });
      if (!response.ok) {
        const {result} = await response.json();
        throw Error(({
          limit:'Слишком много регистраций. Попробуй позже.',
          taken:'Логин занят. Выбери другой или войди в существующий аккаунт.',
          format:'Проверь логин, код и длину пароля.',
          password:'Попробуй другой пароль длиной от 10 символов.',
          invitation:'Код уже использован или истёк. Если ты уже создал аккаунт, выбери «Войти».'
        })[result] || 'Регистрация сейчас недоступна. Попробуй ещё раз.');
      }
    }
    const credentials = {email:loginEmail(login), password};
    const result = await client.auth.signInWithPassword(credentials);
    if (result.error) {
      if (mode !== 'login') throw Error('Аккаунт создан. Нажми «Войти» и введи логин и пароль.');
      if (result.error.status === 429) throw Error('Слишком много попыток. Попробуй позже.');
      if (result.error.code === 'email_not_confirmed') throw Error('Подтверди почту по ссылке из письма и войди снова.');
      if (!result.error.status || result.error.status >= 500) throw Error('Нет связи с сервером RD. Повтори вход.');
      throw Error('Проверь логин и пароль.');
    }
    if (!result.data.session) throw Error('Не удалось начать сеанс. Войди ещё раз.');
    updateUser(result.data.user);
    return true;
  }

  async function rpc(name, args = {}) {
    const id = user?.id;
    if (!id) throw Error('Войди в аккаунт.');
    const {data, error} = await client.rpc(name, args).abortSignal(AbortSignal.timeout(15000));
    if (error) throw error;
    if (user?.id !== id) throw Error('Аккаунт изменился');
    return data;
  }

  async function logout() {
    await RDAlerts.detach(true);
    const {error} = await client.auth.signOut({scope:'local'});
    if (error) throw error;
    updateUser(null);
  }

  addEventListener('rd-ready', () => {
    if (localStorage.getItem(storageKey)) init().catch(() => {});
  });
  return {init, authenticate, logout, rpc, get user(){return user}, get client(){return client}};
})();
