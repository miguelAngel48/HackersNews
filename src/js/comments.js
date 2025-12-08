async function fetchItem(id) {
  const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  return res.json();
}



async function loadComments(storyId) {
  const story = await fetchItem(storyId);
  const container = document.getElementById("comments");
  container.innerHTML = "";

  if (!story?.kids) {
    container.innerHTML = "<p>No hay comentarios.</p>";
    return;
  }


  const parents = await Promise.all(story.kids.map(id => fetchItem(id)));

  parents.forEach(parent => {
    renderComment(parent, container);
  });
}

function renderComment(comment, container) {
  if (!comment) return;

  const div = document.createElement("div");
  div.classList.add("comment");

  const date = new Date(comment.time * 1000).toLocaleString();

  div.innerHTML = `
    <p class="comment-meta">
      👤 <strong>${comment.by || "unknown"}</strong> — ${date}
    </p>
    <div class="comment-text">${comment.text || ""}</div>
  `;

  container.appendChild(div);


  if (!comment.kids || comment.kids.length === 0) return;


  const firstChild = document.createElement("div");
  firstChild.classList.add("child-comment");
  div.appendChild(firstChild);

  fetchItem(comment.kids[0]).then(firstKidData => {
    renderComment(firstKidData, firstChild);
  });

  
  if (comment.kids.length > 1) {
    const btn = document.createElement("button");
    btn.innerText = `Mostrar ${comment.kids.length - 1} respuestas más`;
    btn.classList.add("show-more-btn");

    div.appendChild(btn);

    const moreContainer = document.createElement("div");
    moreContainer.classList.add("more-children");
    moreContainer.style.display = "none";
    div.appendChild(moreContainer);

    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.innerText = "Cargando...";

     
      const remainingKids = comment.kids.slice(1);

      const kidsData = await Promise.all(
        remainingKids.map(id => fetchItem(id))
      );

      kidsData.forEach(k => renderComment(k, moreContainer));

      moreContainer.style.display = "block";
      btn.remove();
    });
  }
}


const params = new URLSearchParams(window.location.search);
const id = params.get("id");
loadComments(id);
let lastCommentState = {};


