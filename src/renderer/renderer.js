document.getElementById('back-btn').addEventListener('click', () => {
    window.netLaunch.send('nav-back');
});

document.getElementById('home-btn').addEventListener('click', () => {
    window.netLaunch.send('nav-home');
});

document.getElementById('recents-btn').addEventListener('click', () => {
    window.netLaunch.send('nav-recents');
});
