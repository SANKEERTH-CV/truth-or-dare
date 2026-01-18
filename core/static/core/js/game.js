
document.addEventListener('DOMContentLoaded', () => {
    const touchLayer = document.getElementById('touch-layer');
    const instructions = document.getElementById('instructions');
    const modal = document.getElementById('challenge-modal');
    const choiceModal = document.getElementById('choice-modal');
    const btnTruth = document.getElementById('btn-truth');
    const btnDare = document.getElementById('btn-dare');
    const closeModalBtn = document.getElementById('close-modal');

    // Parse seeded data
    const challengesData = JSON.parse(document.getElementById('challenges-data').textContent);

    let touches = {}; // Map of identifier -> {x, y, element}
    let state = 'waiting'; // waiting, selecting, result
    let selectionTimeout = null;

    // Config
    const MIN_FINGERS = 2;
    const SELECTION_DELAY = 2000; // ms to wait before picking
    const ROULETTE_SPINS = 15;

    // Sound effects (Optional - adding placeholders)
    // const popSound = new Audio(...);

    touchLayer.addEventListener('touchstart', handleTouchStart, { passive: false });
    touchLayer.addEventListener('touchmove', handleTouchMove, { passive: false });
    touchLayer.addEventListener('touchend', handleTouchEnd, { passive: false });
    touchLayer.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    // Mouse fallback for testing on desktop
    touchLayer.addEventListener('mousedown', (e) => {
        // Mock a touch with ID 1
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
        // Always remove circles even if not waiting to clean up
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            removeCircle(t.identifier);
        }

        if (state === 'selecting') {
            // Cancel selection if someone lifts finger
            cancelSelection();
        } else if (state === 'waiting') {
            checkGameState();
        }
    }

    function createCircle(id, x, y) {
        const circle = document.createElement('div');
        circle.className = 'finger-circle';
        circle.style.left = x + 'px';
        circle.style.top = y + 'px';

        // Random color for each finger
        const hue = Math.floor(Math.random() * 360);
        circle.style.borderColor = `hsl(${hue}, 100%, 50%)`;
        circle.style.boxShadow = `0 0 20px hsl(${hue}, 100%, 50%)`;

        touchLayer.appendChild(circle);
        touches[id] = { element: circle, hue: hue };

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
        console.log("Starting selection timer...");
        Object.values(touches).forEach(t => t.element.classList.add('ready'));
        selectionTimeout = setTimeout(() => {
            selectionTimeout = null;
            beginRoulette();
        }, SELECTION_DELAY);
    }

    function cancelSelection() {
        console.log("Selection cancelled");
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

        const interval = setInterval(() => {
            // Reset previous highlight
            ids.forEach(id => {
                if (touches[id]) touches[id].element.classList.remove('winner');
            });

            // Highlight next
            const id = ids[currentIdx];
            if (touches[id]) {
                touches[id].element.classList.add('winner');
            }

            spins++;
            currentIdx = (currentIdx + 1) % ids.length;

            if (spins > ROULETTE_SPINS) {
                clearInterval(interval);
                selectWinner(ids[(currentIdx - 1 + ids.length) % ids.length]); // Previous one was the last highlighted
            }
        }, 100);
    }

    function selectWinner(winnerId) {
        state = 'result';
        // Highlight winner permanently
        if (touches[winnerId]) {
            touches[winnerId].element.classList.add('winner');
            touches[winnerId].element.style.backgroundColor = 'white';
        }

        setTimeout(() => {
            showChoiceModal();
        }, 1000);
    }

    function showChoiceModal() {
        choiceModal.classList.remove('hidden');
        void choiceModal.offsetWidth;
        choiceModal.classList.add('visible');
    }

    function makeChoice(type) {
        // Hide choice modal first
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

        typeEl.textContent = type.toUpperCase();
        typeEl.className = type === 'truth' ? 'type-truth' : 'type-dare';
        textEl.textContent = challenge.text;

        modal.classList.remove('hidden');
        // Force reflow for transition
        void modal.offsetWidth;
        modal.classList.add('visible');
    }

    function resetGame() {
        modal.classList.remove('visible');
        choiceModal.classList.remove('visible');
        setTimeout(() => {
            modal.classList.add('hidden');
            choiceModal.classList.add('hidden');
            state = 'waiting';

            // Clean up any remaining circles (users might have lifted fingers)
            // But usually we assume they might keep them? 
            // Better to force remove all and ask to place again to restart cleanly
            Object.keys(touches).forEach(id => removeCircle(id));
            touches = {};
            instructions.style.opacity = 1;
            selectionTimeout = null;
        }, 300);
    }
});
