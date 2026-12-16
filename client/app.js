
import { fetchPosts } from './api.js';

const CACHE_KEY = 'postsCache';
const PREF_KEY = 'dashboardPreferences';
const CACHE_DURATION = 5 * 60 * 1000;

const searchInput = document.getElementById('search-input');
const sortSelect = document.getElementById('sort-select');
const categoryTabs = document.getElementById('category-tabs');
const postsContainer = document.getElementById('posts-container');
const loadingState = document.getElementById('loading-state');
const errorBanner = document.getElementById('error-banner');
const emptyState = document.getElementById('empty-state');
const searchForm = document.getElementById('search-form');

let allPosts = [];
let activeCategory = 'all';

function readStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch {
        return null;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn('Storage unavailable:', error);
    }
}

function savePreferences() {
    saveStorage(PREF_KEY, {
        search: searchInput.value,
        category: activeCategory,
        sort: sortSelect.value
    });
}

function restorePreferences() {
    const preferences = readStorage(PREF_KEY);

    if (!preferences) return;

    searchInput.value = preferences.search || '';
    sortSelect.value = preferences.sort || 'asc';
    activeCategory = preferences.category || 'all';
}

function showLoading(show) {
    loadingState.hidden = !show;
}

function showError(message) {
    errorBanner.textContent = message;
    errorBanner.hidden = false;
}

function hideError() {
    errorBanner.hidden = true;
}

async function loadPosts() {
    showLoading(true);
    hideError();

    const cached = readStorage(CACHE_KEY);

    try {
        if (
            cached &&
            Array.isArray(cached.posts) &&
            Date.now() - cached.timestamp < CACHE_DURATION
        ) {
            allPosts = cached.posts;
        } else {
            allPosts = await fetchPosts();

            saveStorage(CACHE_KEY, {
                posts: allPosts,
                timestamp: Date.now()
            });
        }

        restorePreferences();
        renderCategories();
        renderPosts();

    } catch (error) {
        if (cached && Array.isArray(cached.posts)) {
            allPosts = cached.posts;
            restorePreferences();
            renderCategories();
            renderPosts();
            showError('Could not refresh data. Showing saved posts.');
        } else {
            showError('Unable to load posts. Please refresh and try again.');
        }

        console.error(error);
    } finally {
        showLoading(false);
    }
}

function renderCategories() {
    categoryTabs.replaceChildren();

    const categories = ['all', ...new Set(allPosts.map(post => post.userId))];

    categories.forEach(category => {
        const button = document.createElement('button');

        button.type = 'button';
        button.textContent =
            category === 'all' ? 'All Posts' : `User ${category}`;

        button.className =
            String(category) === String(activeCategory) ? 'active' : '';

        button.setAttribute(
            'aria-pressed',
            String(String(category) === String(activeCategory))
        );

        button.addEventListener('click', () => {
            activeCategory = category;
            savePreferences();
            renderCategories();
            renderPosts();
        });

        categoryTabs.appendChild(button);
    });
}

function renderPosts() {
    postsContainer.replaceChildren();

    const query = searchInput.value.trim().toLowerCase();

    let filteredPosts = allPosts.filter(post => {
        const matchesSearch =
            post.title.toLowerCase().includes(query) ||
            post.body.toLowerCase().includes(query);

        const matchesCategory =
            activeCategory === 'all' ||
            String(post.userId) === String(activeCategory);

        return matchesSearch && matchesCategory;
    });

    filteredPosts.sort((a, b) => {
        const comparison = a.title.localeCompare(b.title);

        return sortSelect.value === 'asc'
            ? comparison
            : -comparison;
    });

    emptyState.hidden = filteredPosts.length !== 0;

    filteredPosts.forEach(post => {
        const article = document.createElement('article');
        const heading = document.createElement('h3');
        const paragraph = document.createElement('p');
        const user = document.createElement('small');

        article.className = 'post-card';
        heading.textContent = post.title;
        paragraph.textContent = post.body;
        user.textContent = `Posted by User ${post.userId}`;

        article.append(heading, paragraph, user);
        postsContainer.appendChild(article);
    });
}

searchInput.addEventListener('input', () => {
    savePreferences();
    renderPosts();
});

searchForm.addEventListener('submit', event => {
    event.preventDefault();
    renderPosts();
});

sortSelect.addEventListener('change', () => {
    savePreferences();
    renderPosts();
});

loadPosts();

