class TextToSpeech {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.utterance = null;
        this.voices = [];
        this.currentSentenceIndex = 0;
        this.sentences = [];
        this.isPlaying = false;
        this.isPaused = false;
        
        this.initializeElements();
        this.loadVoices();
        this.setupEventListeners();
    }

    initializeElements() {
        this.textInput = document.getElementById('textInput');
        this.voiceSelect = document.getElementById('voiceSelect');
        this.voiceWarning = document.getElementById('voiceWarning');
        this.speedRange = document.getElementById('speedRange');
        this.speedValue = document.getElementById('speedValue');
        this.playBtn = document.getElementById('playBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resumeBtn = document.getElementById('resumeBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.status = document.getElementById('status');
        this.progress = document.getElementById('progress');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.textDisplay = document.getElementById('textDisplay');
    }

    loadVoices() {
        // Tải danh sách giọng đọc khi trang được load
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => {
                this.populateVoices();
            };
        }
        
        // Tải ngay lập tức nếu có sẵn
        this.populateVoices();
    }

    populateVoices() {
        this.voices = this.synthesis.getVoices();
        const vietnameseVoices = this.voices.filter(voice => voice.lang === 'vi-VN');
        
        this.voiceSelect.innerHTML = '';
        
        if (vietnameseVoices.length > 0) {
            this.voiceWarning.classList.add('hidden');
            
            vietnameseVoices.forEach((voice, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = `${voice.name} (${voice.lang})`;
                this.voiceSelect.appendChild(option);
            });
        } else {
            // Nếu không có giọng tiếng Việt, hiển thị tất cả giọng có sẵn
            this.voiceWarning.classList.remove('hidden');
            
            this.voices.forEach((voice, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = `${voice.name} (${voice.lang})`;
                this.voiceSelect.appendChild(option);
            });
        }
    }

    setupEventListeners() {
        // Tốc độ đọc
        this.speedRange.addEventListener('input', (e) => {
            this.speedValue.textContent = e.target.value;
        });

        // Nút điều khiển
        this.playBtn.addEventListener('click', () => this.startReading());
        this.pauseBtn.addEventListener('click', () => this.pauseReading());
        this.resumeBtn.addEventListener('click', () => this.resumeReading());
        this.stopBtn.addEventListener('click', () => this.stopReading());

        // Lắng nghe sự kiện từ speech synthesis
        this.synthesis.addEventListener('start', () => this.onSpeechStart());
        this.synthesis.addEventListener('end', () => this.onSpeechEnd());
        this.synthesis.addEventListener('pause', () => this.onSpeechPause());
        this.synthesis.addEventListener('resume', () => this.onSpeechResume());
    }

    splitIntoSentences(text) {
        // Chia văn bản thành các câu
        const sentences = text.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);
        return sentences.map(sentence => sentence.trim());
    }

    createUtterance(text, voice, rate) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.rate = parseFloat(rate);
        utterance.lang = 'vi-VN';
        
        return utterance;
    }

    startReading() {
        const text = this.textInput.value.trim();
        if (!text) {
            this.updateStatus('Vui lòng nhập văn bản để đọc');
            return;
        }

        if (this.voiceSelect.value === '') {
            this.updateStatus('Vui lòng chọn giọng đọc');
            return;
        }

        this.stopReading(); // Dừng đọc hiện tại nếu có
        
        const selectedVoice = this.voices[parseInt(this.voiceSelect.value)];
        const rate = this.speedRange.value;
        
        this.sentences = this.splitIntoSentences(text);
        this.currentSentenceIndex = 0;
        
        this.displayText(text);
        this.readNextSentence(selectedVoice, rate);
        
        this.isPlaying = true;
        this.isPaused = false;
        this.updateControls(false, true, false, true);
        this.updateStatus('Đang đọc văn bản...');
        this.showProgress();
    }

    readNextSentence(voice, rate) {
        if (this.currentSentenceIndex >= this.sentences.length) {
            this.onSpeechEnd();
            return;
        }

        const sentence = this.sentences[this.currentSentenceIndex];
        this.utterance = this.createUtterance(sentence, voice, rate);
        
        this.utterance.onstart = () => {
            this.highlightCurrentSentence();
            this.scrollToCurrentSentence();
        };

        this.utterance.onend = () => {
            this.currentSentenceIndex++;
            this.updateProgress();
            
            // Kiểm tra nếu đã bị dừng hoặc tạm dừng
            if (!this.isPlaying || this.isPaused) {
                return;
            }
            
            this.readNextSentence(voice, rate);
        };

        this.synthesis.speak(this.utterance);
    }

    pauseReading() {
        if (this.synthesis.speaking && !this.synthesis.paused) {
            this.synthesis.pause();
            this.isPaused = true;
            this.updateControls(false, false, true, true);
            this.updateStatus('Đã tạm dừng');
        }
    }

    resumeReading() {
        if (this.synthesis.paused) {
            this.synthesis.resume();
            this.isPaused = false;
            this.isPlaying = true;
            this.updateControls(false, true, false, true);
            this.updateStatus('Đang đọc văn bản...');
        } else if (this.isPaused && !this.synthesis.speaking) {
            // Nếu đã tạm dừng và không còn đang đọc, tiếp tục từ câu hiện tại
            const selectedVoice = this.voices[parseInt(this.voiceSelect.value)];
            const rate = this.speedRange.value;
            this.isPaused = false;
            this.isPlaying = true;
            this.updateControls(false, true, false, true);
            this.updateStatus('Đang đọc văn bản...');
            this.readNextSentence(selectedVoice, rate);
        }
    }

    readFromSentence(sentenceIndex) {
        const text = this.textInput.value.trim();
        if (!text) {
            this.updateStatus('Vui lòng nhập văn bản để đọc');
            return;
        }

        if (this.voiceSelect.value === '') {
            this.updateStatus('Vui lòng chọn giọng đọc');
            return;
        }

        // Kiểm tra nếu văn bản chưa được hiển thị
        if (this.textDisplay.children.length === 0) {
            this.displayText(text);
        }

        // Dừng đọc hiện tại nếu có
        this.synthesis.cancel();
        
        const selectedVoice = this.voices[parseInt(this.voiceSelect.value)];
        const rate = this.speedRange.value;
        
        this.sentences = this.splitIntoSentences(text);
        this.currentSentenceIndex = sentenceIndex;
        
        // Cập nhật progress bar
        this.updateProgress();
        
        // Bắt đầu đọc từ câu được chọn
        this.isPlaying = true;
        this.isPaused = false;
        this.updateControls(false, true, false, true);
        this.updateStatus(`Đang đọc từ câu ${sentenceIndex + 1}...`);
        this.showProgress();
        
        this.readNextSentence(selectedVoice, rate);
    }

    stopReading() {
        this.synthesis.cancel();
        this.isPlaying = false;
        this.isPaused = false;
        this.currentSentenceIndex = 0;
        this.utterance = null;
        this.updateControls(true, false, false, false);
        this.updateStatus('Sẵn sàng đọc văn bản');
        this.hideProgress();
        this.clearHighlights();
    }

    onSpeechStart() {
        this.isPlaying = true;
        this.isPaused = false;
        this.updateControls(false, true, false, true);
    }

    onSpeechEnd() {
        this.isPlaying = false;
        this.isPaused = false;
        this.currentSentenceIndex = 0;
        this.updateControls(true, false, false, false);
        this.updateStatus('Đã đọc xong văn bản');
        this.hideProgress();
        this.clearHighlights();
    }

    onSpeechPause() {
        this.isPaused = true;
        this.updateControls(false, false, true, true);
        this.updateStatus('Đã tạm dừng');
    }

    onSpeechResume() {
        this.isPaused = false;
        this.updateControls(false, true, false, true);
        this.updateStatus('Đang đọc văn bản...');
    }

    displayText(text) {
        this.textDisplay.innerHTML = '';
        const sentences = this.splitIntoSentences(text);
        
        sentences.forEach((sentence, index) => {
            const span = document.createElement('span');
            span.textContent = sentence;
            span.className = 'sentence clickable';
            span.dataset.index = index;
            
            // Thêm dấu câu nếu cần
            if (index < sentences.length - 1) {
                span.textContent += '. ';
            }
            
            // Thêm event listener để click vào câu
            span.addEventListener('click', () => {
                this.readFromSentence(index);
            });
            
            this.textDisplay.appendChild(span);
        });
    }

    highlightCurrentSentence() {
        this.clearHighlights();
        
        const currentSentence = this.textDisplay.querySelector(`[data-index="${this.currentSentenceIndex}"]`);
        if (currentSentence) {
            currentSentence.classList.add('highlight');
        }
    }

    clearHighlights() {
        const highlightedElements = this.textDisplay.querySelectorAll('.highlight');
        highlightedElements.forEach(element => {
            element.classList.remove('highlight');
        });
    }

    scrollToCurrentSentence() {
        const currentSentence = this.textDisplay.querySelector(`[data-index="${this.currentSentenceIndex}"]`);
        if (currentSentence) {
            currentSentence.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    }

    updateProgress() {
        const progress = (this.currentSentenceIndex / this.sentences.length) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${Math.round(progress)}%`;
    }

    showProgress() {
        this.progress.classList.remove('hidden');
        this.updateProgress();
    }

    hideProgress() {
        this.progress.classList.add('hidden');
        this.progressFill.style.width = '0%';
        this.progressText.textContent = '0%';
    }

    updateControls(playEnabled, pauseEnabled, resumeEnabled, stopEnabled) {
        this.playBtn.disabled = !playEnabled;
        this.pauseBtn.disabled = !pauseEnabled;
        this.resumeBtn.disabled = !resumeEnabled;
        this.stopBtn.disabled = !stopEnabled;
    }

    updateStatus(message) {
        this.status.textContent = message;
    }
}

// Khởi tạo ứng dụng khi trang được load
document.addEventListener('DOMContentLoaded', () => {
    new TextToSpeech();
}); 