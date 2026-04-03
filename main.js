import './style.css';

// Éléments du DOM
const videoUpload = document.querySelector('#video-upload');
const emptyState = document.querySelector('#empty-state');
const videoContainer = document.querySelector('#video-container');
const controlsPanel = document.querySelector('#controls-panel');
const topBar = document.querySelector('#top-bar');
const backBtn = document.querySelector('#back-btn');

const themeBtn = document.querySelector('#theme-btn');
const themeKnob = document.querySelector('#theme-knob');

const playBtn = document.querySelector('#play-btn');
const playIcon = document.querySelector('#play-icon');
const pauseIcon = document.querySelector('#pause-icon');

const progressWrapper = document.querySelector('#progress-wrapper');
const progressBar = document.querySelector('#progress-bar');
const progressFill = document.querySelector('#progress-fill');
const bufferFill = document.querySelector('#buffer-fill');
const timeTooltip = document.querySelector('#time-tooltip');

const volumeBar = document.querySelector('#volume-bar');
const muteBtn = document.querySelector('#mute-btn');
const volHighIcon = document.querySelector('#vol-high');
const volMuteIcon = document.querySelector('#vol-mute');

const pipBtn = document.querySelector('#pip-btn');
const theaterBtn = document.querySelector('#theater-btn');
const settingsBtn = document.querySelector('#settings-btn');
const settingsMenu = document.querySelector('#settings-menu');
const fullscreenBtn = document.querySelector('#fullscreen-btn');

const currentTimeEl = document.querySelector('#current-time');
const totalTimeEl = document.querySelector('#total-time');
const sourceVideo = document.querySelector('#source-video');
const centerPlayAnim = document.querySelector('#center-play-anim');
const centerPauseAnim = document.querySelector('#center-pause-anim');

// État de l'application
let isTheaterMode = false;
let hideControlsTimeout;

// 1. Stockage Local : Chargement des préférences
let currentTheme = localStorage.getItem('nicevi-theme') || 'theme-blue';
const savedVolume = localStorage.getItem('nicevi-volume');

if (currentTheme === 'theme-bordeaux') {
    document.body.classList.replace('theme-blue', 'theme-bordeaux');
    themeKnob.classList.remove('translate-x-0', 'bg-[#3b82f6]');
    themeKnob.classList.add('translate-x-7', 'bg-[#9b111e]');
}
if (savedVolume !== null) {
    sourceVideo.volume = parseFloat(savedVolume);
    volumeBar.value = savedVolume;
}

// Fonction utilitaire de formatage du temps
const formatTime = (seconds) => {
    if (isNaN(seconds)) return "00:00";
    const m = Math.floor(seconds / 60) || 0;
    const s = Math.floor(seconds % 60) || 0;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// Chargement de la vidéo
videoUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const objectURL = URL.createObjectURL(file);
    sourceVideo.src = objectURL;

    // Transition de l'interface
    emptyState.style.display = 'none';
    videoContainer.classList.remove('hidden');
    backBtn.classList.remove('hidden');

    document.body.classList.replace('bg-themeBg', 'bg-[#050505]');

    sourceVideo.load();
    sourceVideo.play().catch(err => console.error('Lecture automatique bloquée', err));
    updatePlayPauseUI(true);
});

// Bouton Retour (Retour au menu de chargement)
backBtn.addEventListener('click', () => {
    sourceVideo.pause();
    sourceVideo.src = "";
    sourceVideo.load();

    videoContainer.classList.add('hidden');
    backBtn.classList.add('hidden');
    emptyState.style.display = 'flex';

    document.body.classList.replace('bg-[#050505]', 'bg-themeBg');
    videoUpload.value = '';

    // Réinitialiser le mode cinéma s'il est actif
    if (isTheaterMode) theaterBtn.click();

    updatePlayPauseUI(false);
});

// Mise à jour des métadonnées et du temps de la vidéo
sourceVideo.addEventListener('loadedmetadata', () => {
    totalTimeEl.textContent = formatTime(sourceVideo.duration);
    progressBar.max = sourceVideo.duration;
});

// Calculer et mettre à jour l'affichage visuel de la mise en mémoire tampon
const updateBuffer = () => {
    const { duration, buffered, currentTime } = sourceVideo;
    if (duration > 0 && buffered.length > 0) {
        let bufferedEnd = 0;
        
        // Trouver si nous sommes actuellement dans une zone de mémoire tampon
        for (let i = 0; i < buffered.length; i++) {
            if (buffered.start(i) <= currentTime && buffered.end(i) >= currentTime) {
                bufferedEnd = buffered.end(i);
                break;
            }
        }

        // Si non trouvé dans la zone actuelle, prendre la plus haute mise en mémoire tampon de la zone
        if (bufferedEnd === 0) {
            bufferedEnd = buffered.end(buffered.length - 1);
        }

        const percentage = (bufferedEnd / duration) * 100;
        bufferFill.style.width = `${percentage}%`;
    }
};

sourceVideo.addEventListener('progress', updateBuffer);

sourceVideo.addEventListener('timeupdate', () => {
    const { currentTime, duration } = sourceVideo;
    currentTimeEl.textContent = formatTime(currentTime);
    progressBar.value = currentTime;

    const percentage = (currentTime / duration) * 100;
    progressFill.style.width = `${percentage}%`;

    // Appel à updateBuffer ici également pour assurer un alignement correct pendant la lecture
    updateBuffer();
});

sourceVideo.addEventListener('ended', () => updatePlayPauseUI(false));

const updatePlayPauseUI = (isPlaying) => {
    playIcon.classList.toggle('hidden', isPlaying);
    pauseIcon.classList.toggle('hidden', !isPlaying);
};

const togglePlay = () => {
    if (!sourceVideo.src) return;
    if (sourceVideo.paused) {
        sourceVideo.play();
        updatePlayPauseUI(true);
        triggerCenterAnim(centerPlayAnim);
    } else {
        sourceVideo.pause();
        updatePlayPauseUI(false);
        triggerCenterAnim(centerPauseAnim);
    }
};

const triggerCenterAnim = (element) => {
    element.classList.replace('opacity-0', 'opacity-100');
    element.classList.replace('scale-50', 'scale-100');

    setTimeout(() => {
        element.classList.replace('opacity-100', 'opacity-0');
        element.classList.replace('scale-100', 'scale-150');
        setTimeout(() => {
            element.classList.replace('scale-150', 'scale-50');
        }, 300);
    }, 500);
};

// Plein Écran
const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
        videoContainer.requestFullscreen().catch(err => console.warn(`Erreur Plein Écran:`, err));
    } else {
        document.exitFullscreen();
    }
};

// Interactions de l'utilisateur
sourceVideo.addEventListener('click', togglePlay);
sourceVideo.addEventListener('dblclick', toggleFullscreen);
playBtn.addEventListener('click', togglePlay);

// Survol et barre de progression
progressWrapper.addEventListener('mousemove', (e) => {
    if (!sourceVideo.duration) return;
    const { left, width } = progressWrapper.getBoundingClientRect();
    const percent = Math.min(Math.max(0, e.clientX - left), width) / width;
    const hoverTime = percent * sourceVideo.duration;

    timeTooltip.style.left = `${percent * 100}%`;
    timeTooltip.textContent = formatTime(hoverTime);
    timeTooltip.classList.remove('opacity-0');
});

progressWrapper.addEventListener('mouseleave', () => timeTooltip.classList.add('opacity-0'));

// Fonctionnalité de recherche (Calcul du pourcentage selon le clic)
const seek = (e) => {
    if (!sourceVideo.duration) return;
    const { left, width } = progressWrapper.getBoundingClientRect();
    const percent = Math.min(Math.max(0, e.clientX - left), width) / width;

    sourceVideo.currentTime = percent * sourceVideo.duration;

    // Mise à jour explicite de l'affichage si la vidéo est en pause
    progressFill.style.width = `${percent * 100}%`;
    progressBar.value = sourceVideo.currentTime; 
};

progressWrapper.addEventListener('click', seek);
progressBar.addEventListener('input', (e) => sourceVideo.currentTime = e.target.value);

// Gestion du Volume
const updateVolumeIcon = (vol) => {
    const isMuted = vol === 0 || sourceVideo.muted;
    volHighIcon.classList.toggle('hidden', isMuted);
    volMuteIcon.classList.toggle('hidden', !isMuted);
};

volumeBar.addEventListener('input', (e) => {
    const vol = parseFloat(e.target.value);
    sourceVideo.volume = vol;
    sourceVideo.muted = false;
    updateVolumeIcon(vol);
    localStorage.setItem('nicevi-volume', vol);
});

muteBtn.addEventListener('click', () => {
    sourceVideo.muted = !sourceVideo.muted;
    volumeBar.value = sourceVideo.muted ? 0 : (sourceVideo.volume || 1);
    updateVolumeIcon(sourceVideo.muted ? 0 : sourceVideo.volume);
});

// Mode Cinéma
theaterBtn.addEventListener('click', () => {
    isTheaterMode = !isTheaterMode;
    if (isTheaterMode) {
        videoContainer.classList.replace('p-4', 'p-0');
        videoContainer.classList.replace('sm:pt-20', 'sm:pt-0');
        videoContainer.classList.replace('sm:pb-28', 'sm:pb-0');
        sourceVideo.classList.replace('rounded-xl', 'rounded-none');
        topBar.classList.add('hidden'); // Cacher la barre supérieure
        theaterBtn.classList.add('text-themeAccent'); // Couleur active
    } else {
        videoContainer.classList.replace('p-0', 'p-4');
        videoContainer.classList.replace('sm:pt-0', 'sm:pt-20');
        videoContainer.classList.replace('sm:pb-0', 'sm:pb-28');
        sourceVideo.classList.replace('rounded-none', 'rounded-xl');
        topBar.classList.remove('hidden');
        theaterBtn.classList.remove('text-themeAccent');
    }
});

// Mode Image dans l'image (Picture in Picture)
pipBtn.addEventListener('click', async () => {
    try {
        if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
        } else if (sourceVideo.src) {
            await sourceVideo.requestPictureInPicture();
        }
    } catch (err) {
        console.error("Erreur avec le mode PiP", err);
    }
});

// Menu des paramètres (Roue Crantée)
settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Empêche la fermeture immédiate
    settingsMenu.classList.toggle('hidden');
    settingsMenu.classList.toggle('flex');
});

// Fermer le menu des paramètres lors d'un clic extérieur
document.addEventListener('click', (e) => {
    if (!settingsMenu.contains(e.target) && !settingsBtn.contains(e.target)) {
        settingsMenu.classList.add('hidden');
        settingsMenu.classList.remove('flex');
    }
});

// Gestionnaires de vitesse dans le menu
const speedOptions = document.querySelectorAll('.speed-opt');
speedOptions.forEach(opt => {
    opt.addEventListener('click', () => {
        const selectedSpeed = parseFloat(opt.dataset.speed);
        sourceVideo.playbackRate = selectedSpeed;

        // Réinitialisation des styles pour tous
        speedOptions.forEach(btn => {
            btn.classList.remove('text-themeAccent', 'font-bold', 'bg-white/5');
            btn.classList.add('text-white');
            btn.classList.replace('hover:bg-themeAccent/40', 'hover:bg-themeAccent/20');
        });

        // Style Actif
        opt.classList.remove('text-white');
        opt.classList.add('text-themeAccent', 'font-bold', 'bg-white/5');
        opt.classList.replace('hover:bg-themeAccent/20', 'hover:bg-themeAccent/40');

        // Fermer le menu
        settingsMenu.classList.add('hidden');
        settingsMenu.classList.remove('flex');
    });
});

// Basculement du Thème
themeBtn.addEventListener('click', () => {
    if (currentTheme === 'theme-blue') {
        document.body.classList.replace('theme-blue', 'theme-bordeaux');
        currentTheme = 'theme-bordeaux';
        themeKnob.classList.replace('translate-x-0', 'translate-x-7');
        themeKnob.classList.replace('bg-[#3b82f6]', 'bg-[#9b111e]');
    } else {
        document.body.classList.replace('theme-bordeaux', 'theme-blue');
        currentTheme = 'theme-blue';
        themeKnob.classList.replace('translate-x-7', 'translate-x-0');
        themeKnob.classList.replace('bg-[#9b111e]', 'bg-[#3b82f6]');
    }
    localStorage.setItem('nicevi-theme', currentTheme);
});

fullscreenBtn.addEventListener('click', toggleFullscreen);

// Gestion de la disposition lors du changement de mode Plein Écran
document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        // Mode plein écran direct : on enlève les espaces pour un vrai plein écran
        videoContainer.classList.replace('p-4', 'p-0');
        videoContainer.classList.replace('sm:pt-20', 'sm:pt-0');
        videoContainer.classList.replace('sm:pb-28', 'sm:pb-0');
        sourceVideo.classList.replace('rounded-xl', 'rounded-none');
        topBar.classList.add('hidden');
    } else if (!isTheaterMode) {
        // Retour normal (à moins d'être en mode cinéma)
        videoContainer.classList.replace('p-0', 'p-4');
        videoContainer.classList.replace('sm:pt-0', 'sm:pt-20');
        videoContainer.classList.replace('sm:pb-0', 'sm:pb-28');
        sourceVideo.classList.replace('rounded-none', 'rounded-xl');
        topBar.classList.remove('hidden');
    }
});

// Raccourcis clavier
document.addEventListener('keydown', (e) => {
    if (videoContainer.classList.contains('hidden')) return;

    switch (e.code) {
        case 'Space':
            e.preventDefault();
            togglePlay();
            break;
        case 'ArrowRight':
            sourceVideo.currentTime = Math.min(sourceVideo.currentTime + 5, sourceVideo.duration);
            break;
        case 'ArrowLeft':
            sourceVideo.currentTime = Math.max(sourceVideo.currentTime - 5, 0);
            break;
        case 'KeyF':
            toggleFullscreen();
            break;
        case 'KeyM':
            muteBtn.click();
            break;
        case 'KeyT':
            theaterBtn.click();
            break;
    }
});

// Afficher / masquer les contrôles dynamiquement
const showControls = () => {
    controlsPanel.classList.remove('translate-y-full', 'opacity-0');
    if (!isTheaterMode) topBar.classList.remove('-translate-y-full', 'opacity-0');
    videoContainer.style.cursor = 'default';

    clearTimeout(hideControlsTimeout);

    if (!sourceVideo.paused) {
        hideControlsTimeout = setTimeout(() => {
            controlsPanel.classList.add('translate-y-full', 'opacity-0');
            if (!isTheaterMode) topBar.classList.add('-translate-y-full', 'opacity-0');
            videoContainer.style.cursor = 'none';
            // Auto fermeture des paramètres si ouverts et sans interaction
            settingsMenu.classList.add('hidden');
            settingsMenu.classList.remove('flex');
        }, 3500);
    }
};

videoContainer.addEventListener('mousemove', showControls);
controlsPanel.addEventListener('mouseenter', () => clearTimeout(hideControlsTimeout));
controlsPanel.addEventListener('mouseleave', showControls);
sourceVideo.addEventListener('pause', showControls);
sourceVideo.addEventListener('play', showControls);

// Initialisation de l'interface de volume
updateVolumeIcon(sourceVideo.volume);
