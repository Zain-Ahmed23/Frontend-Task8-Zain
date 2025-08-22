// Simple Audio Generator for Quiz App
// This script generates basic audio tones for the quiz application

class AudioGenerator {
    constructor() {
        this.audioContext = null;
        this.initAudioContext();
    }
    
    initAudioContext() {
        try {
            // Check if Web Audio API is supported
            if (typeof (window.AudioContext || window.webkitAudioContext) === 'undefined') {
                console.log('Web Audio API not supported in this browser');
                return;
            }
            
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Resume audio context if it's suspended (required by some browsers)
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
        } catch (e) {
            console.log('Failed to initialize Web Audio API:', e);
        }
    }
    
    generateTone(frequency, duration, type = 'sine') {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
        
        return oscillator;
    }
    
    generateCorrectSound() {
        // Simple ascending tone sequence for correct answers
        this.generateTone(523.25, 0.1, 'sine'); // C5
        setTimeout(() => this.generateTone(659.25, 0.1, 'sine'), 100); // E5
        setTimeout(() => this.generateTone(783.99, 0.2, 'sine'), 200); // G5
    }
    
    generateWrongSound() {
        // Simple descending tone sequence for wrong answers
        this.generateTone(783.99, 0.1, 'sawtooth'); // G5
        setTimeout(() => this.generateTone(659.25, 0.1, 'sawtooth'), 100); // E5
        setTimeout(() => this.generateTone(523.25, 0.2, 'sawtooth'), 200); // C5
    }
    
    generateWinSound() {
        // "Tadaaaaa" sound for winning the quiz - ascending major chord with flourish
        this.generateTone(523.25, 0.2, 'sine'); // C5
        setTimeout(() => this.generateTone(659.25, 0.2, 'sine'), 50); // E5
        setTimeout(() => this.generateTone(783.99, 0.3, 'sine'), 100); // G5
        setTimeout(() => this.generateTone(1046.50, 0.4, 'sine'), 200); // C6
        setTimeout(() => this.generateTone(1318.51, 0.3, 'sine'), 400); // E6
        setTimeout(() => this.generateTone(1567.98, 0.5, 'sine'), 500); // G6
    }
    
    generateLoseSound() {
        // Dramatic "oa oa oa oaaaaa" sound for losing the quiz - descending minor scale with dramatic ending
        this.generateTone(440, 0.15, 'sawtooth'); // A4
        setTimeout(() => this.generateTone(415.30, 0.15, 'sawtooth'), 150); // Ab4
        setTimeout(() => this.generateTone(392.00, 0.15, 'sawtooth'), 300); // G4
        setTimeout(() => this.generateTone(369.99, 0.15, 'sawtooth'), 450); // F#4
        setTimeout(() => this.generateTone(349.23, 0.15, 'sawtooth'), 600); // F4
        setTimeout(() => this.generateTone(329.63, 0.15, 'sawtooth'), 750); // E4
        setTimeout(() => this.generateTone(311.13, 0.15, 'sawtooth'), 900); // Eb4
        setTimeout(() => this.generateTone(293.66, 0.15, 'sawtooth'), 1050); // D4
        setTimeout(() => this.generateTone(277.18, 0.15, 'sawtooth'), 1200); // C#4
        setTimeout(() => this.generateTone(261.63, 0.15, 'sawtooth'), 1350); // C4
        // Dramatic ending "oaaaaa"
        setTimeout(() => this.generateTone(220, 0.8, 'square'), 1500); // A3 - long dramatic note
        setTimeout(() => this.generateTone(196, 0.6, 'square'), 2300); // G3
        setTimeout(() => this.generateTone(174.61, 0.4, 'square'), 2900); // F3
    }
    
    generateTimeUpSound() {
        // Warning sound
        this.generateTone(440, 0.2, 'square'); // A4
        setTimeout(() => this.generateTone(440, 0.2, 'square'), 250);
        setTimeout(() => this.generateTone(440, 0.2, 'square'), 500);
    }
    
    generateTickSound() {
        // Ticking sound for countdown
        this.generateTone(800, 0.1, 'sine'); // High pitch tick
    }
    
    generateBackgroundMusic() {
        // Simple background melody
        const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25]; // C major scale
        let currentNote = 0;
        let isPlaying = true;
        
        const playNote = () => {
            if (!isPlaying) return;
            if (currentNote < notes.length) {
                this.generateTone(notes[currentNote], 0.3, 'sine');
                currentNote++;
                setTimeout(playNote, 400);
            } else {
                currentNote = 0;
                setTimeout(playNote, 2000); // Repeat after 2 seconds
            }
        };
        
        playNote();
        
        // Return control object
        return {
            stop: () => {
                isPlaying = false;
            }
        };
    }
}

// Export for use in main script
window.AudioGenerator = AudioGenerator;
