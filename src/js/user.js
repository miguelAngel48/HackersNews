async function fetchItem(id) {
  const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  return res.json();
}

async function loadSubmittedItems(user) {
  const container = document.getElementById('user-submissions');

  const last20 = (user.submitted || []).slice(0, 20);


  const promises = last20.map(id => fetchItem(id));

  const items = await Promise.all(promises);


  items.forEach(item => {
    const div = document.createElement('div');
    div.classList.add('submitted-item');

    if (!item) {
      div.innerHTML = `<p><em>Item no encontrado</em></p>`;
      container.appendChild(div);
      return;
    }

    const date = item.time ? new Date(item.time * 1000).toLocaleString() : 'No date';

    div.innerHTML = `
      <p>
        <strong>${item.type.toUpperCase()}</strong> — 
        ${item.title || item.text?.slice(0, 80) || '(sin contenido)'}
        <br>
        <small>ID: ${item.id} | ${date}</small>
      </p>
    `;

    container.appendChild(div);
  });
}

async function loadUser() {
  const params = new URLSearchParams(window.location.search);
  const username = params.get('id');
  if (!username) {
    document.getElementById('user-profile').innerText = 'No user id found.';
    return;
  }

  try {
    const res = await fetch(`https://hacker-news.firebaseio.com/v0/user/${username}.json?print=pretty`);
    if (!res.ok) throw new Error('Network response fail');
    const user = await res.json();

    if (!user) {
      document.getElementById('user-profile').innerText = 'User not found.';
      return;
    }

    const created = new Date(user.created * 1000).toLocaleDateString();
    document.getElementById('user-profile').innerHTML = `
      <h1>${user.id}</h1>
      <p><strong>Karma:</strong> ${user.karma}</p>
      <p><strong>Creado:</strong> ${created}</p>
      <p><strong>About:</strong><br>${user.about || 'No info'}</p>

      <h2>Últimos 20 comentarios</h2>
      <div id="user-submissions"></div>
    `;

    await loadSubmittedItems(user);

  } catch (e) {
    document.getElementById('user-profile').innerText = 'Error cargando usuario.';
    console.error(e);
  }
}

loadUser();
