
document.addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-toggle]');
    if (!toggle) return;

    const item = toggle.closest('.item');
    const details = item.querySelector('.details');

    const isOpen = item.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen);
    details.inert = !isOpen;
});

// One shared audio element drives both the track buttons and the sticky player.
(() => {
    const audio = new Audio();
    audio.preload = 'none';
    const player = document.getElementById('player');
    const pToggle = document.getElementById('player-toggle');
    const pTitle = document.getElementById('player-title');
    const pRelease = document.getElementById('player-release');
    const pSeek = document.getElementById('player-seek');
    const pTime = document.getElementById('player-time');
    const pDur = document.getElementById('player-duration');

    let current = null;   // the track button that is loaded
    let seeking = false;

    const fmt = (t) => {
        if (!isFinite(t)) return '0:00';
        const m = Math.floor(t / 60), s = Math.floor(t % 60);
        return m + ':' + String(s).padStart(2, '0');
    };

    const setBtn = (btn, playing) => {
        btn.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + btn.dataset.title);
        btn.classList.toggle('is-playing', playing);
    };

    const sync = () => {
        const playing = !audio.paused && !audio.ended;
        if (current) setBtn(current, playing);
        pToggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    };
    const showPlayer = () => {
        player.inert = false;
        player.classList.add('is-active');
        document.body.classList.add('has-player');
    };

    const play = () => audio.play().catch(() => {
        pTitle.textContent = 'Couldn\u2019t load ' + (current ? current.dataset.title : 'track');
        sync();
    });

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.track-btn');
        if (!btn) return;

        // Same track: toggle pause / resume
        if (btn === current) {
            audio.paused ? play() : audio.pause();
            return;
        }

        // Different track: end the current one, start the new one
        if (current) {
            audio.pause();
            audio.currentTime = 0;
            setBtn(current, false);
        }
        current = btn;
        audio.src = btn.dataset.src;
        pTitle.textContent = btn.dataset.title;
        const rel = btn.closest('.item')?.querySelector('h2');
        pRelease.textContent = rel ? rel.textContent : '';
        pSeek.value = 0;
        pTime.textContent = '0:00';
        pDur.textContent = '0:00';
        showPlayer();
        play();
    });

    // Player bar controls
    pToggle.addEventListener('click', () => {
        if (!current) return;
        audio.paused ? play() : audio.pause();
    });

    pSeek.addEventListener('pointerdown', () => { seeking = true; });
    pSeek.addEventListener('pointerup', () => { seeking = false; });
    pSeek.addEventListener('input', () => {
        if (audio.duration) audio.currentTime = (pSeek.value / 100) * audio.duration;
        pTime.textContent = fmt(audio.currentTime);
    });

    // Audio events
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);
    audio.addEventListener('ended', sync);
    audio.addEventListener('error', sync);
    audio.addEventListener('loadedmetadata', () => { pDur.textContent = fmt(audio.duration); });
    audio.addEventListener('timeupdate', () => {
        pTime.textContent = fmt(audio.currentTime);
        if (!seeking && audio.duration) pSeek.value = (audio.currentTime / audio.duration) * 100;
    });
})();
