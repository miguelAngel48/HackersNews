const content = document.querySelector('#content');
const topNews = document.querySelector('#tab1');
const bestNews = document.querySelector('#tab2');
const newsStorys = document.querySelector('#tab3');

let typeStorys = 'topstories';
let stories = [];   // IDs de historias cargadas
let page = 0;       // página actual (cada 10)
const perPage = 10;

const loadingIndicator = document.createElement('div');
loadingIndicator.innerText = 'Loading...';
loadingIndicator.style.textAlign = 'center';
loadingIndicator.style.margin = '1rem';
loadingIndicator.style.fontWeight = 'bold';

async function fetchStoryIds() {
    content.appendChild(loadingIndicator);
    const url = `https://hacker-news.firebaseio.com/v0/${typeStorys}.json?print=pretty`;
    const res = await fetch(url);
    const data = await res.json();
    stories = data;
    page = 0;
    content.innerHTML = '';
    await loadMoreStories();
    loadingIndicator.remove();
}

async function fetchStory(id) {
    const url = `https://hacker-news.firebaseio.com/v0/item/${id}.json?print=pretty`;
    const res = await fetch(url);
    return res.json();
}

async function loadMoreStories() {
    content.appendChild(loadingIndicator);
    const start = page * perPage;
    const end = Math.min(start + perPage, stories.length);
    const promises = stories.slice(start, end).map(id => fetchStory(id));
    const storyData = await Promise.all(promises);

 
    storyData.forEach(story => {
        const storyElement = document.createElement('div');
        storyElement.classList.add('story');
        storyElement.innerHTML = `
            <h3><a href="${story.url}" target="_blank">${story.title}</a></h3>
            <p>
                Score: ${story.score} | 
                By: <a href="src/user.html?id=${story.by}"> ${story.by}</a> |                                          
                Date: ${new Date(story.time * 1000).toLocaleString()} | 
                Comments: <a href="comments.html?id=${story.id}">${story.descendants || 0}</a>
            </p>
        `;
        content.appendChild(storyElement);
    });

    page++;
    loadingIndicator.remove();

   
    let btn = document.querySelector('#loadMore');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'loadMore';
        btn.innerText = 'Load more stories';
        btn.style.display = 'block';
        btn.style.margin = '1rem auto';
        btn.addEventListener('click', loadMoreStories);
    }
    content.appendChild(btn);

    
    btn.style.display = page * perPage >= stories.length ? 'none' : 'block';
}




topNews.addEventListener('click', () => {
    typeStorys = 'topstories';
    fetchStoryIds();
});

bestNews.addEventListener('click', () => {
    typeStorys = 'beststories';
    fetchStoryIds();
});

newsStorys.addEventListener('click', () => {
    typeStorys = 'newstories';
    fetchStoryIds();
});


fetchStoryIds();
