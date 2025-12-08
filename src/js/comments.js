async function fetchItem(id) {
  const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  return res.json();
}

// Render recursivo
async function renderComment(id, container, level = 0) {
  const comment = await fetchItem(id);
  if (!comment || comment.deleted) return;

 
  const div = document.createElement('div');
  div.classList.add('comment');
  div.style.marginLeft = `${level * 20}px`;  
    if (level === 0) div.classList.add('root');

  div.innerHTML = `
      <p><strong>${comment.by || 'anonymous'}</strong> — 
      <small>${new Date(comment.time * 1000).toLocaleString()}</small></p>
      <p>${comment.text || ''}</p>
      <hr>
  `;

  container.appendChild(div);

  // Si tiene hijos → render recursivo
  if (comment.kids && comment.kids.length > 0) {
    for (const childId of comment.kids) {
      await renderComment(childId, container, level + 1);
    }
  }
  
}

async function loadComments() {
  const params = new URLSearchParams(window.location.search);
  const storyId = params.get('id');

  if (!storyId) {
    document.getElementById('comments').innerText = 'No story ID provided.';
    return;
  }

  // Fetch de la story
  const story = await fetchItem(storyId);

  document.getElementById('story').innerHTML = `
    <h1>${story.title}</h1>
    <p>By: ${story.by}</p>
    <p>${story.descendants || 0} comentarios</p>
    <hr>
  `;

  const commentsContainer = document.getElementById('comments');


  if (story.kids) {
    for (const commentId of story.kids) {
      await renderComment(commentId, commentsContainer, 0);
    }
  } else {
    commentsContainer.innerHTML = '<p>No comments.</p>';
  }
}

loadComments();
