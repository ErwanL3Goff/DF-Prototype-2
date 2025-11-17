class GameControls {
    constructor(gamePhysics) {
        this.gamePhysics = gamePhysics;
        this.keys = {};
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.handleInput();
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.handleInputStop();
        });
    }

    handleInput() {
        const player1 = this.gamePhysics.player1;
        const player2 = this.gamePhysics.player2;

        // Désactiver les contrôles si un joueur est KO ou round inactif
        if (player1.isKO || player2.isKO) return;

        // Joueur 1 - Contrôles ZQSD
        if (this.keys['q']) {
            player1.moveLeft();
        }
        if (this.keys['d']) {
            player1.moveRight();
        }
        if (this.keys['z']) {
            player1.jump();
        }
        if (this.keys['m']) {
            player1.startAttack();
        }
        if (this.keys['a']) {
            player1.startGuard();
        }

        // Joueur 2 - Contrôles fléchés
        if (this.keys['arrowleft']) {
            player2.moveLeft();
        }
        if (this.keys['arrowright']) {
            player2.moveRight();
        }
        if (this.keys['arrowup']) {
            player2.jump();
        }
        if (this.keys['3']) {
            player2.startAttack();
        }
        if (this.keys['1']) {
            player2.startGuard();
        }
    }

    handleInputStop() {
        const player1 = this.gamePhysics.player1;
        const player2 = this.gamePhysics.player2;

        if (player1.isKO || player2.isKO) return;

        // Arrêt du mouvement et de la garde joueur 1
        if (!this.keys['q'] && !this.keys['d'] && !this.keys['a']) {
            player1.stopGuard();
            if (player1.state === 'moving') {
                player1.state = 'idle';
            }
        }

        // Arrêt du mouvement et de la garde joueur 2
        if (!this.keys['arrowleft'] && !this.keys['arrowright'] && !this.keys['1']) {
            player2.stopGuard();
            if (player2.state === 'moving') {
                player2.state = 'idle';
            }
        }
    }
}

class AI {
    constructor(aiPlayer, humanPlayer) {
        this.aiPlayer = aiPlayer;
        this.humanPlayer = humanPlayer;
        this.lastActionTime = 0;
        this.actionCooldown = 30;
    }

    update() {
        if (this.aiPlayer.isKO || this.humanPlayer.isKO) return;

        // Cooldown entre les actions
        this.lastActionTime++;
        if (this.lastActionTime < this.actionCooldown) return;

        const distance = Math.abs(this.aiPlayer.position.x - this.humanPlayer.position.x);
        
        // Stratégie de l'IA
        if (distance < 100) {
            // Proche - attaquer ou garder
            if (Math.random() < 0.3) {
                this.aiPlayer.startAttack();
            } else if (Math.random() < 0.4) {
                this.aiPlayer.startGuard();
            }
        } else if (distance > 200) {
            // Loin - s'approcher
            if (this.aiPlayer.position.x < this.humanPlayer.position.x) {
                this.aiPlayer.moveRight();
            } else {
                this.aiPlayer.moveLeft();
            }
        } else {
            // Distance moyenne - se déplacer aléatoirement
            if (Math.random() < 0.5) {
                if (this.aiPlayer.position.x < this.humanPlayer.position.x) {
                    this.aiPlayer.moveRight();
                } else {
                    this.aiPlayer.moveLeft();
                }
            }
            
            // Sauter occasionnellement
            if (Math.random() < 0.1) {
                this.aiPlayer.jump();
            }
        }

        this.lastActionTime = 0;
        this.actionCooldown = 20 + Math.random() * 40; // Cooldown aléatoire
    }
}