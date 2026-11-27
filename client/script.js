const searchForm = document.querySelector('form[role="search"]');
const searchInput = document.getElementById('search-input');

searchForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const query = searchInput.value.trim();

    if (query === '') {
        alert('Please enter a search topic.');
        searchInput.focus();
        return;
    }

    alert('You searched for: ' + query);
});
