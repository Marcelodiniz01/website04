

class PasswordGenerator {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.loadTheme();
        this.loadPalette();
    }

    initializeElements() {

        this.form = document.getElementById('password-form');
        this.lengthSlider = document.getElementById('password-length');
        this.lengthValue = document.getElementById('length-value');
        this.uppercaseCheck = document.getElementById('uppercase');
        this.lowercaseCheck = document.getElementById('lowercase');
        this.numbersCheck = document.getElementById('numbers');
        this.symbolsCheck = document.getElementById('symbols');
        this.excludeAmbiguousCheck = document.getElementById('exclude-ambiguous');
        this.generateBtn = document.getElementById('generate-btn');

        this.resultSection = document.getElementById('result-section');
        this.passwordOutput = document.getElementById('generated-password');
        this.copyBtn = document.getElementById('copy-btn');
        this.strengthFill = document.getElementById('strength-fill');
        this.strengthText = document.getElementById('strength-text');
        this.downloadBtn = document.getElementById('download-btn');
        this.regenerateBtn = document.getElementById('regenerate-btn');

        this.themeToggle = document.getElementById('theme-toggle');
        this.paletteSelect = document.getElementById('color-palette');
        this.notification = document.getElementById('notification');

        this.charSets = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };

        this.ambiguousChars = 'lI1oO0';
    }

    bindEvents() {

        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.lengthSlider.addEventListener('input', () => this.updateLengthValue());
        this.generateBtn.addEventListener('click', () => this.generatePassword());
        
        this.copyBtn.addEventListener('click', () => this.copyPassword());
        this.downloadBtn.addEventListener('click', () => this.downloadPassword());
        this.regenerateBtn.addEventListener('click', () => this.generatePassword());

        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.paletteSelect.addEventListener('change', () => this.changePalette());

        document.addEventListener('keydown', (e) => this.handleKeydown(e));
    }

    handleFormSubmit(e) {
        e.preventDefault();
        this.generatePassword();
    }

    updateLengthValue() {
        this.lengthValue.textContent = this.lengthSlider.value;
    }

    generatePassword() {
        
        this.generateBtn.classList.add('loading');
        
        setTimeout(() => {
            const options = this.getPasswordOptions();
            const password = this.createSecurePassword(options);
            
            if (password.startsWith('Erro:')) {
                this.showNotification(password, 'error');
                this.generateBtn.classList.remove('loading');
                return;
            }

            this.displayPassword(password);
            this.updateStrengthIndicator(password);
            this.showResultSection();
            this.generateBtn.classList.remove('loading');
            
            this.showNotification('Senha gerada com sucesso!', 'success');
        }, 300);
    }

    getPasswordOptions() {
        return {
            length: parseInt(this.lengthSlider.value),
            uppercase: this.uppercaseCheck.checked,
            lowercase: this.lowercaseCheck.checked,
            numbers: this.numbersCheck.checked,
            symbols: this.symbolsCheck.checked,
            excludeAmbiguous: this.excludeAmbiguousCheck.checked
        };
    }

    createSecurePassword(options) {
        let charset = '';

        if (options.uppercase) charset += this.charSets.uppercase;
        if (options.lowercase) charset += this.charSets.lowercase;
        if (options.numbers) charset += this.charSets.numbers;
        if (options.symbols) charset += this.charSets.symbols;

        if (!charset) {
            return 'Erro: Pelo menos um tipo de caractere deve ser selecionado.';
        }

        if (options.excludeAmbiguous) {
            charset = charset.split('').filter(char => 
                !this.ambiguousChars.includes(char)
            ).join('');
        }

        const password = [];
        const array = new Uint32Array(options.length);
        crypto.getRandomValues(array);

        for (let i = 0; i < options.length; i++) {
            const randomIndex = array[i] % charset.length;
            password.push(charset[randomIndex]);
        }

        return password.join('');
    }

    calculatePasswordStrength(password) {
        let score = 0;
        const length = password.length;

        const hasUppercase = /[A-Z]/.test(password);
        const hasLowercase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSymbols = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password);

        if (length >= 8) score += 1;
        if (length >= 12) score += 1;
        if (length >= 16) score += 1;

        if (hasUppercase) score += 1;
        if (hasLowercase) score += 1;
        if (hasNumbers) score += 1;
        if (hasSymbols) score += 1;

        if (score <= 2) return { level: 'weak', text: 'Fraca' };
        if (score <= 4) return { level: 'medium', text: 'Média' };
        return { level: 'strong', text: 'Forte' };
    }

    displayPassword(password) {
        this.passwordOutput.value = password;
        
        this.passwordOutput.style.opacity = '0';
        setTimeout(() => {
            this.passwordOutput.style.opacity = '1';
        }, 100);
    }

    updateStrengthIndicator(password) {
        const strength = this.calculatePasswordStrength(password);
        
        this.strengthFill.className = 'strength-fill';
        this.strengthText.className = 'strength-text';
        
        this.strengthFill.classList.add(strength.level);
        this.strengthText.classList.add(strength.level);
        this.strengthText.textContent = strength.text;
    }

    showResultSection() {
        this.resultSection.style.display = 'block';
        this.resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    async copyPassword() {
        try {
            await navigator.clipboard.writeText(this.passwordOutput.value);
            this.showNotification('Senha copiada para a área de transferência!', 'success');
            
            this.copyBtn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.copyBtn.style.transform = 'scale(1)';
            }, 150);
        } catch (err) {

            this.passwordOutput.select();
            document.execCommand('copy');
            this.showNotification('Senha copiada!', 'success');
        }
    }

    downloadPassword() {
        const password = this.passwordOutput.value;
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const filename = `senha-segura-${timestamp}.txt`;
        
        const content = `Senha Gerada: ${password}\nData: ${new Date().toLocaleString('pt-BR')}\nComprimento: ${password.length} caracteres\nForça: ${this.strengthText.textContent}`;
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Arquivo baixado com sucesso!', 'success');
    }

    toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        const themeIcon = this.themeToggle.querySelector('.theme-icon');
        themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        
        this.themeToggle.style.transform = 'rotate(180deg)';
        setTimeout(() => {
            this.themeToggle.style.transform = 'rotate(0deg)';
        }, 300);
    }

    changePalette() {
        const palette = this.paletteSelect.value;
        document.body.setAttribute('data-palette', palette);
        localStorage.setItem('palette', palette);
        
        this.showNotification(`Paleta alterada para ${this.getPaletteName(palette)}`, 'success');
    }

    getPaletteName(palette) {
        const names = {
            'pastel': 'Pastel',
            'tech': 'Tech',
            'warm': 'Quente'
        };
        return names[palette] || 'Desconhecida';
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.setAttribute('data-theme', savedTheme);
        
        const themeIcon = this.themeToggle.querySelector('.theme-icon');
        themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    }

    loadPalette() {
        const savedPalette = localStorage.getItem('palette') || 'pastel';
        document.body.setAttribute('data-palette', savedPalette);
        this.paletteSelect.value = savedPalette;
    }

    showNotification(message, type = 'info') {
        this.notification.textContent = message;
        this.notification.className = `notification ${type}`;
        this.notification.classList.add('show');
        
        setTimeout(() => {
            this.notification.classList.remove('show');
        }, 3000);
    }

    handleKeydown(e) {

        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'Enter':
                    e.preventDefault();
                    this.generatePassword();
                    break;
                case 'c':
                    if (this.passwordOutput.value && document.activeElement === this.passwordOutput) {

                        return;
                    }
                    break;
                case 'd':
                    if (this.passwordOutput.value) {
                        e.preventDefault();
                        this.downloadPassword();
                    }
                    break;
            }
        }
        
        if (e.key === 'Escape') {
            this.notification.classList.remove('show');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PasswordGenerator();
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {

    });
}

