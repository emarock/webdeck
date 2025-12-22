document.getElementById('back-btn').addEventListener('click', () => {
    window.webdeck.send('nav-back');
});

document.getElementById('home-btn').addEventListener('click', () => {
    window.webdeck.send('nav-home');
});

document.getElementById('recents-btn').addEventListener('click', () => {
    window.webdeck.send('nav-recents');
});
