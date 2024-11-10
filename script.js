const postsUrl = "https://jsonplaceholder.typicode.com/posts"; 
const usersUrl = "https://jsonplaceholder.typicode.com/users";
const commentsUrl = "https://jsonplaceholder.typicode.com/comments";

let posts = [];
let currentPage = 1;
let postsPerPage = 10;

// DOM Elements 
const userDropdown = document.getElementById('user_dropdown');
const sortOrder = document.getElementById('sort_order');
const searchInput = document.getElementById('search_input');
const postList = document.getElementById('postList');
const pageIndicator = document.getElementById('pageIndicator');
const previousPageBtn = document.getElementById('previousPage');
const nextPageBtn = document.getElementById('nextPage');

// Fetch data from API
async function fetchData() {
    try {
        const [postData, userData] = await Promise.all([
            fetch(postsUrl).then(res => res.json()),
            fetch(usersUrl).then(res => res.json())
        ]);
        posts = postData;
        populateUserDropdown(userData);
        displayPosts();
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

// Populate user dropdown for filtering
function populateUserDropdown(users) {
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        userDropdown.appendChild(option);
    });
}

// Display posts with pagination, sorting, filtering, and search
function displayPosts() {
    const filteredPosts = getFilteredPosts();
    const sortedPosts = getSortedPosts(filteredPosts);
    const paginatedPosts = getPaginatedPosts(sortedPosts);

    postList.innerHTML = '';
    paginatedPosts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.classList.add('post');
        postElement.textContent = post.title;
        postElement.addEventListener('click', () => openPostComments(post));
        postList.appendChild(postElement);
    });

    pageIndicator.textContent = `Page ${currentPage}`;
}

// Filter posts by user selection and search input
function getFilteredPosts() {
    const userId = userDropdown.value;
    const searchQuery = searchInput.value.toLowerCase();
    return posts.filter(post => {
        const matchUser = !userId || post.userId == userId;
        const matchSearch = post.title.toLowerCase().includes(searchQuery) || post.body.toLowerCase().includes(searchQuery);
        return matchUser && matchSearch;
    });
}

// Sort posts by title in the selected order
function getSortedPosts(posts) {
    const order = sortOrder.value;
    return [...posts].sort((a, b) => {
        if (a.title < b.title) return order === 'ascending' ? -1 : 1;
        if (a.title > b.title) return order === 'ascending' ? 1 : -1;
        return 0;
    });
}

// Paginate posts for the current page
function getPaginatedPosts(posts) {
    const start = (currentPage - 1) * postsPerPage;
    return posts.slice(start, start + postsPerPage);
}

// Open a new tab to display post content and comments
async function openPostComments(post) {
    const commentsData = await fetch(`${commentsUrl}?postId=${post.id}`).then(res => res.json());
    const commentsHtml = commentsData.map(comment => `<p><strong>${comment.name}</strong>: ${comment.body}</p>`).join('');

    const postHtml = `
        <h1>${post.title}</h1>
        <p>${post.body}</p>
        <h2>Comments:</h2>
        ${commentsHtml}
    `;
    const newWindow = window.open('', '_blank');
    newWindow.document.write(`<html><head><title>${post.title}</title></head><body>${postHtml}</body></html>`);
    newWindow.document.close();
}

// Pagination control
previousPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        displayPosts();
    }
});

nextPageBtn.addEventListener('click', () => {
    if (currentPage * postsPerPage < getFilteredPosts().length) {
        currentPage++;
        displayPosts();
    }
});

// Event listeners for dynamic features
userDropdown.addEventListener('change', displayPosts);
sortOrder.addEventListener('change', displayPosts);
searchInput.addEventListener('input', displayPosts);

// Initial data fetch
fetchData();
