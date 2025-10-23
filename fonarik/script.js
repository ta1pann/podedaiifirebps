const yesButton = document.getElementById('yesButton');
const offButton = document.getElementById('offButton');
const statusEl = document.getElementById('status');
const card = document.querySelector('.wish-card');

let stream = null;
let track = null;
let isFlashlightOn = false;

async function enableFlashlight() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
            audio: false
        });

        track = stream.getVideoTracks()[0];

        if (!track || !track.getCapabilities || !track.getCapabilities().torch) {
            showFlashEffect();
            showOffButton();
            return false;
        }

        await track.applyConstraints({
            advanced: [{ torch: true }]
        });

        isFlashlightOn = true;
        showFlashEffect();
        showOffButton();
        return true;

    } catch (error) {
        console.error("Ошибка камеры:", error);
        showFlashEffect();
        showOffButton();
        return false;
    }
}

function disableFlashlight() {
    if (track && isFlashlightOn) {
        track.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
    }
    
    if (stream) {
        stream.getTracks().forEach(t => t.stop());
    }
    
    isFlashlightOn = false;
    showYesButton();
}

function showFlashEffect() {
    card.classList.add('flash-effect');
    setTimeout(() => {
        card.classList.remove('flash-effect');
    }, 400);
}

function showYesButton() {
    yesButton.style.display = 'block';
    offButton.style.display = 'none';
    statusEl.textContent = '';
}

function showOffButton() {
    yesButton.style.display = 'none';
    offButton.style.display = 'block';
    statusEl.textContent = '';
}

yesButton.addEventListener('click', async () => {
    await enableFlashlight();
});

offButton.addEventListener('click', () => {
    disableFlashlight();
});

window.addEventListener('beforeunload', () => {
    if (isFlashlightOn) disableFlashlight();
});