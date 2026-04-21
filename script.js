document.addEventListener('DOMContentLoaded', () => {
    // Herní prvky
    const target = document.getElementById('target');
    const canvas = document.getElementById('game-canvas');
    const uiPanel = document.getElementById('ui-panel');
    
    // HUD prvky
    const scoreEl = document.getElementById('score');
    const livesEl = document.getElementById('lives');
    const levelEl = document.getElementById('level-num');
    
    // Game Over prvky
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalScoreEl = document.getElementById('final-score');
    const finalLevelEl = document.getElementById('final-level');
    const restartBtn = document.getElementById('restart-btn');

    // Herní stav
    let score = 0;
    let lives = 3;
    let currentLevel = 1;
    let isGameOver = false;

    // Funkce pro aktualizaci obtížnosti a vizuálu
    function updateDifficulty() {
        let newLevel = 1;
        if (score >= 10) {
            newLevel = 3;
        } else if (score >= 5) {
            newLevel = 2;
        }

        // Změna nastane pouze pokud postoupíme do nového levelu
        if (newLevel !== currentLevel) {
            currentLevel = newLevel;
            
            // Aktualizace HUD
            levelEl.textContent = currentLevel;
            
            // Plynulá změna tříd pro CSS přechody
            canvas.className = `lvl-${currentLevel}`;
            target.className = `target-lvl-${currentLevel}`;
            
            // Krátké bliknutí badge pro zvýraznění postupu
            levelEl.parentElement.style.animation = "pulse 0.5s ease";
            setTimeout(() => levelEl.parentElement.style.animation = "", 500);
        }
    }

    // Funkce pro přesun terče na náhodnou pozici
    function moveTarget() {
        if (isGameOver) return;

        // Nutno odečíst velikost terče, aby nevyjel z obrazovky
        const maxWidth = canvas.clientWidth - target.offsetWidth;
        const maxHeight = canvas.clientHeight - target.offsetHeight;

        // Ochrana proti záporným hodnotám (pokud by bylo okno moc malé)
        if (maxWidth < 0 || maxHeight < 0) return;

        const newX = Math.floor(Math.random() * maxWidth);
        const newY = Math.floor(Math.random() * maxHeight);

        target.style.left = `${newX}px`;
        target.style.top = `${newY}px`;
    }

    // --- Event Listeners (Logika klikání) ---

    // 1. Úspěšný klik na terč
    target.addEventListener('mousedown', (e) => {
        if (isGameOver) return;
        
        e.stopPropagation(); // Zabrání propadnutí kliku na pozadí
        
        score++;
        scoreEl.textContent = score;
        
        updateDifficulty();
        moveTarget();
    });

    // 2. Kliknutí vedle (chyba)
    canvas.addEventListener('mousedown', (e) => {
        // Kontrola, že klikáme opravdu na prázdnou plochu
        if (e.target !== canvas || isGameOver) return;

        lives--;
        livesEl.textContent = lives;
        
        // VIZUÁLNÍ ZPĚTNÁ VAZBA PŘI CHYBĚ
        // Změníme barvu spodního okraje panelu na červenou
        uiPanel.style.borderBottomColor = "var(--clr-error)";
        uiPanel.style.boxShadow = "0 0 20px var(--clr-error)";
        
        // Po 150ms vrátíme původní styl
        setTimeout(() => {
            uiPanel.style.borderBottomColor = "";
            uiPanel.style.boxShadow = "";
        }, 150);

        if (lives <= 0) {
            endGame();
        }
    });

    // Funkce pro konec hry
    function endGame() {
        isGameOver = true;
        target.style.display = 'none'; // Schováme terč
        
        // Vyplníme statistiky v Game Over menu
        finalScoreEl.textContent = score;
        finalLevelEl.textContent = currentLevel;
        
        // Zobrazíme overlay
        gameOverScreen.classList.remove('hidden');
    }

    // Tlačítko pro restart
    restartBtn.addEventListener('click', () => {
        // Resetujeme interní stav
        score = 0;
        lives = 3;
        currentLevel = 1;
        isGameOver = false;
        
        // Resetujeme HUD
        scoreEl.textContent = "0";
        livesEl.textContent = "3";
        levelEl.textContent = "1";
        
        // Resetujeme vizuál na Level 1
        canvas.className = "lvl-1";
        target.className = "target-lvl-1";
        target.style.display = 'flex'; // Znovu zobrazíme terč
        
        // Schováme Game Over menu
        gameOverScreen.classList.add('hidden');
        
        // První tah
        moveTarget();
    });

    // --- Inicializace ---
    // Přidáme CSS animaci pro pulzování (pro JS)
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); box-shadow: 0 0 0 0 var(--clr-lvl2-glow); }
            50% { transform: scale(1.1); box-shadow: 0 0 20px 10px transparent; }
            100% { transform: scale(1); box-shadow: 0 0 0 0 transparent; }
        }
    `;
    document.head.appendChild(style);

    // Spustíme hru prvním tahem
    moveTarget();
});