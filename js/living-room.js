const linkedElements = document.querySelectorAll('[data-link]');

function highlightMatches(element) {
    const link = element.dataset.link;

    const matches = document.querySelectorAll(`[data-link="${link}"]`);

    matches.forEach(match => {
        match.classList.add('highlight');
    });
}

function removeHighlights(element) {
    const link = element.dataset.link;

    document.querySelectorAll(`[data-link="${link}"]`)
        .forEach(match => match.classList.remove('highlight'));
}

linkedElements.forEach(element => {
    element.addEventListener('pointerenter', () => highlightMatches(element));
    element.addEventListener('pointerleave', () => removeHighlights(element));

    element.addEventListener('focus', () => highlightMatches(element));
    element.addEventListener('blur', () => removeHighlights(element));
});