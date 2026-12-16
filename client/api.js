
const API_URL = 'https://jsonplaceholder.typicode.com/posts';

async function fetchPosts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch data from server.');
        }

        return await response.json();

    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

async function fetchCategories() {
    const posts = await fetchPosts();

    return [...new Set(posts.map(post => post.userId))];
}

