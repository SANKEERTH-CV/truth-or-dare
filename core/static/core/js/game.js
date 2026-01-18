
document.addEventListener('DOMContentLoaded', () => {
    const touchLayer = document.getElementById('touch-layer');
    const instructions = document.getElementById('instructions');
    const modal = document.getElementById('challenge-modal');
    const choiceModal = document.getElementById('choice-modal');
    const btnTruth = document.getElementById('btn-truth');
    const btnDare = document.getElementById('btn-dare');
    const closeModalBtn = document.getElementById('close-modal');

    const challengesData = JSON.parse(document.getElementById('challenges-data').textContent);

    let touches = {};
    let state = 'waiting';
    let selectionTimeout = null;
    const MIN_FINGERS = 2;
    const SELECTION_DELAY = 1500;
    const ROULETTE_SPINS = 40;

    // Neon colors palette
    const NEON_COLORS = ['#00f2ea', '#ff0050', '#4d4dff', '#ffff00', '#ff00ff'];

    touchLayer.addEventListener('touchstart', handleTouchStart, { passive: false });
    touchLayer.addEventListener('touchmove', handleTouchMove, { passive: false });
    touchLayer.addEventListener('touchend', handleTouchEnd, { passive: false });
    touchLayer.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    // Mouse fallback
    touchLayer.addEventListener('mousedown', (e) => {
        handleTouchStart({
            preventDefault: () => { },
            changedTouches: [{ identifier: 1, pageX: e.pageX, pageY: e.pageY }]
        });
    });
    touchLayer.addEventListener('mouseup', (e) => {
        handleTouchEnd({
            preventDefault: () => { },
            changedTouches: [{ identifier: 1 }]
        });
    });

    closeModalBtn.addEventListener('click', resetGame);
    btnTruth.addEventListener('click', () => makeChoice('truth'));
    btnDare.addEventListener('click', () => makeChoice('dare'));

    function handleTouchStart(e) {
        if (e.preventDefault) e.preventDefault();
        if (state !== 'waiting') return;

        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            createCircle(t.identifier, t.pageX, t.pageY);
        }

        checkGameState();
    }

    function handleTouchMove(e) {
        if (e.preventDefault) e.preventDefault();
        if (state !== 'waiting') return;

        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            updateCircle(t.identifier, t.pageX, t.pageY);
        }
    }

    function handleTouchEnd(e) {
        if (e.preventDefault) e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            removeCircle(t.identifier);
        }

        if (state === 'selecting') {
            cancelSelection();
        } else if (state === 'waiting') {
            checkGameState();
        }
    }

    function createCircle(id, x, y) {
        const circle = document.createElement('div');
        circle.className = 'finger-marker';
        const color = NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)];

        // Apply neon styles
        circle.style.borderColor = color;
        circle.style.boxShadow = `0 0 20px ${color}, inset 0 0 20px ${color}`;
        circle.style.left = x + 'px';
        circle.style.top = y + 'px';

        touchLayer.appendChild(circle);
        touches[id] = { element: circle, color: color };

        if (selectionTimeout) {
            circle.classList.add('ready');
        }
    }

    function updateCircle(id, x, y) {
        if (touches[id]) {
            touches[id].element.style.left = x + 'px';
            touches[id].element.style.top = y + 'px';
        }
    }

    function removeCircle(id) {
        if (touches[id]) {
            touches[id].element.remove();
            delete touches[id];
        }
    }

    function checkGameState() {
        const fingerCount = Object.keys(touches).length;

        if (fingerCount > 0) {
            instructions.style.opacity = 0;
        } else {
            instructions.style.opacity = 1;
        }

        if (fingerCount >= MIN_FINGERS && state === 'waiting') {
            if (!selectionTimeout) startSelectionTimer();
        } else if (fingerCount < MIN_FINGERS && state === 'waiting' && selectionTimeout) {
            cancelSelection();
        }
    }

    function startSelectionTimer() {
        Object.values(touches).forEach(t => t.element.classList.add('ready'));
        selectionTimeout = setTimeout(() => {
            selectionTimeout = null;
            beginRoulette();
        }, SELECTION_DELAY);
    }

    function cancelSelection() {
        clearTimeout(selectionTimeout);
        selectionTimeout = null;
        Object.values(touches).forEach(t => t.element.classList.remove('ready'));
        state = 'waiting';
    }

    function beginRoulette() {
        if (Object.keys(touches).length < MIN_FINGERS) return;

        state = 'selecting';
        const ids = Object.keys(touches);
        let spins = 0;
        let currentIdx = 0;
        let speed = 20;

        const runSpin = () => {
            ids.forEach(id => {
                if (touches[id]) {
                    touches[id].element.classList.remove('winner');
                    touches[id].element.style.backgroundColor = 'transparent';
                }
            });

            const id = ids[currentIdx];
            if (touches[id]) {
                touches[id].element.classList.add('winner');
            }

            spins++;
            currentIdx = (currentIdx + 1) % ids.length;

            if (spins < ROULETTE_SPINS) {
                // Decelerate
                if (spins > ROULETTE_SPINS - 15) speed *= 1.1;
                setTimeout(runSpin, speed);
            } else {
                selectWinner(ids[(currentIdx - 1 + ids.length) % ids.length]);
            }
        };

        runSpin();
    }

    function selectWinner(winnerId) {
        state = 'result';
        if (touches[winnerId]) {
            const el = touches[winnerId].element;
            const color = touches[winnerId].color;
            el.classList.add('winner');
            el.style.backgroundColor = color;
            el.style.boxShadow = `0 0 50px ${color}, 0 0 100px white`;

            // "Electric Shock" Confetti
            const rect = el.getBoundingClientRect();
            confetti({
                particleCount: 100,
                spread: 360,
                startVelocity: 30,
                origin: { x: (rect.left + 40) / window.innerWidth, y: (rect.top + 40) / window.innerHeight },
                colors: [color, '#ffffff'],
                zIndex: 200
            });
        }

        setTimeout(() => {
            showChoiceModal();
        }, 1500);
    }

    function showChoiceModal() {
        choiceModal.classList.remove('hidden');
        choiceModal.classList.add('visible');
    }

    function makeChoice(type) {
        choiceModal.classList.remove('visible');
        setTimeout(() => {
            choiceModal.classList.add('hidden');
            showChallenge(type);
        }, 300);
    }

    function showChallenge(type) {
        const list = challengesData[type];
        const challenge = list[Math.floor(Math.random() * list.length)];

        const typeEl = document.getElementById('challenge-type');
        const textEl = document.getElementById('challenge-text');

        typeEl.textContent = type;
        typeEl.className = type === 'truth' ? 'type-truth' : 'type-dare';
        textEl.textContent = challenge.text;

        modal.classList.remove('hidden');
        modal.classList.add('visible');
    }

    function resetGame() {
        modal.classList.remove('visible');
        choiceModal.classList.remove('visible');
        setTimeout(() => {
            modal.classList.add('hidden');
            choiceModal.classList.add('hidden');
            state = 'waiting';

            Object.keys(touches).forEach(id => removeCircle(id));
            touches = {};
            instructions.style.opacity = 1;
            selectionTimeout = null;
        }, 300);
    }
});
