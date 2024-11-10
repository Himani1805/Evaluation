const postsUrl = "https://jsonplaceholder.typicode.com/posts";
const usersUrl = "https://jsonplaceholder.typicode.com/users";
const commentsUrl = "https://jsonplaceholder.typicode.com/comments";

let posts = [];
let currentPage = 1;
let postsAsPage = 10;

// DOM Elements 
const user_dropDown = document.getElementById('user_dropdown');
const sort_order = document.getElementById('sort_order');
const search_input = document.getElementById('search_input');
const postList = document.getElementById('postList');
const pageIndicator = document.getAnimations('pageIndicator');
const previousPageBtn = document.getElementById('previousPage');
const nextPageBtn = document.getElementById('nextPage');

async function fetchData(){
    try {
        const [postData, userData]
        = await Promise.all([
            fetch(postsUrl).then(res=>res.json()),
            fetch(usersUrl).then(res => res.json())
        ]);
        posts = postData;

        populateUserDropdown(userData);
        displaysPosts();
        
    } catch (error) {
        console.error('Error fetching dta:', error)
        
    }
}
//Populate the user dropdown for filtering
function populateUserDropdown(users){
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent= user.name;
        user_dropDown.appendChild(option)
    });
}

// Display posts with pagination, sorting, filtering, and search
function displaysPosts(){
    const filterPosts = getFilterPosts();
    const sortPosts = getSortPosts(filterPosts);
    const paginatePosts = getPaginatePosts(sortPosts);

    postList.innerHTML ='';
    paginatePosts.forEach(post => {
        const postElement = document.createElement('div')

        postElement.classList.add('post');
        postElement.textContent = post.title;

        postElement.addEventListener('click', ()=> openPostComments(post));

        postList.appendChild(postElement);
    });

    pageIndicator.textContent = 'Page ${currentPage}'
}

//Filter posts by user selection and search input
function getFilterPosts(){
    const userId = user_dropDown.value;
    const searchQuery = search_input.value.toLowerCase();
    return posts.filter(post => {
        const matchUser = !userId || post.user.Id == userId;
        const matchSearch = post.title.toLowerCase().includes(searchQuery) || post.body.toLowerCase().includes(searchQuery);

        return matchUser && matchSearch
    })
}

// Sort posts by title in the selected order
function getSortedPosts(posts){
    const order = setOrder.value;
    return [...posts].sort((a,b) => {
        if (a.title < b.title) return order === 'ascending' ? -1 : 1;
        if (a.title > b.title) return order === 'ascending' ? 1 : -1;
        return 0;
    })
}
//Paginate posts for the current page

function getPaginatePosts(posts){
    const start = (currentPage - 1) * postsAsPage;
    return posts.slice(start, start + postsAsPage)
}
// open new tab current page 


//pagination Regulates
previousPageBtn.addEventListener('click', ()=>{
    if (currentPage > 1){
        currentPage--;
        displaysPosts();
    }
})

nextPageBtn.addEventListener('click', ()=> {
    if (currentPage * postsAsPage < getFilterPosts().length){
        currentPage++;
        displaysPosts()
    }
})



//Event listerns for dynamic features
user_dropDown.addEventListener('change', displaysPosts);
sort_order.addEventListener('change', displaysPosts);
search_input.addEventListener('input', displaysPosts)


//Initial data fetch
fetchData()