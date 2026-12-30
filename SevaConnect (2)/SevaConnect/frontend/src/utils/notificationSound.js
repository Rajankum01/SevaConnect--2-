let ctx = null;

const getContext = () => {
    if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
    }
    return ctx;
};

export const unlockAudio = () => {
    const c = getContext();
    if (c && c.state === "suspended") c.resume().catch(() => { });
};

export const playBellSound = () => {
    const c = getContext();
    if (!c) return;
    if (c.state === "suspended") c.resume().catch(() => { });
    const now = c.currentTime;
    [[880, 0], [1318.5, 0.2]].forEach(([freq, delay]) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.3, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.7);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.75);
    });
};