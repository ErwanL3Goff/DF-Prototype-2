class Char {
    constructor(name, hp, moveSpeed, attackDamage, special, isPlayer1 = true) {
        this.name = name;
        this.hp = hp;
        this.maxHp = hp;
        this.hitbox = { x: 0, y: 0, width: 50, height: 100 };
        this.hurtbox = { x: 0, y: 0, width: 40, height: 90 };
        this.move = {
            speed: moveSpeed,
            isMoving: false,
            direction: 1,
            isJumping: false,
            velocityY: 0
        };
        this.attack = {
            damage: attackDamage,
            isAttacking: false,
            attackFrame: 0,
            attackDuration: 20,
            cooldown: 0
        };
        this.special = special;
        this.isGuarding = false;
        this.isGrounded = true;
        this.position = { x: isPlayer1 ? 150 : 650, y: 400 };
        this.facingRight = isPlayer1;
        this.isPlayer1 = isPlayer1;
        this.state = 'idle';
        this.wins = 0;
        this.isKO = false;
        this.color = isPlayer1 ? '#ff6b6b' : '#4ecdc4';
        this.specialMeter = 0;
        this.maxSpecialMeter = 100;
    }

    update() {
        if (this.isKO) return;

        // Mettre à jour les hitboxes
        this.hitbox.x = this.position.x - this.hitbox.width / 2;
        this.hitbox.y = this.position.y - this.hitbox.height;
        this.hurtbox.x = this.position.x - this.hurtbox.width / 2;
        this.hurtbox.y = this.position.y - this.hurtbox.height;

        // Gestion de l'attaque
        if (this.attack.isAttacking) {
            this.attack.attackFrame++;
            if (this.attack.attackFrame >= this.attack.attackDuration) {
                this.stopAttack();
            }
        }

        // Recharge spéciale graduelle
        if (this.specialMeter < this.maxSpecialMeter) {
            this.specialMeter += 0.2;
        }

        // Cooldown de l'attaque
        if (this.attack.cooldown > 0) {
            this.attack.cooldown--;
        }
    }

    moveLeft() {
        if (!this.isGuarding && !this.attack.isAttacking && !this.isKO && this.attack.cooldown === 0) {
            this.position.x -= this.move.speed;
            this.facingRight = false;
            this.move.direction = -1;
            this.state = 'moving';
            this.move.isMoving = true;
        }
    }

    moveRight() {
        if (!this.isGuarding && !this.attack.isAttacking && !this.isKO && this.attack.cooldown === 0) {
            this.position.x += this.move.speed;
            this.facingRight = true;
            this.move.direction = 1;
            this.state = 'moving';
            this.move.isMoving = true;
        }
    }

    stopMoving() {
        this.move.isMoving = false;
        if (this.state === 'moving' && !this.isGuarding) {
            this.state = 'idle';
        }
    }

    jump() {
        if (this.isGrounded && !this.isGuarding && !this.attack.isAttacking && !this.isKO && this.attack.cooldown === 0) {
            this.move.isJumping = true;
            this.move.velocityY = -15;
            this.isGrounded = false;
            this.state = 'jumping';
        }
    }

    startAttack() {
        if (!this.attack.isAttacking && !this.isGuarding && !this.isKO && this.attack.cooldown === 0) {
            this.attack.isAttacking = true;
            this.attack.attackFrame = 0;
            this.attack.cooldown = 10;
            this.state = 'attacking';
            this.specialMeter += 5;
        }
    }

    stopAttack() {
        this.attack.isAttacking = false;
        this.attack.attackFrame = 0;
        this.state = this.move.isMoving ? 'moving' : 'idle';
    }

    startGuard() {
        if (!this.attack.isAttacking && !this.isKO && this.attack.cooldown === 0) {
            this.isGuarding = true;
            this.state = 'guarding';
            this.move.isMoving = false;
        }
    }

    stopGuard() {
        this.isGuarding = false;
        this.state = this.move.isMoving ? 'moving' : 'idle';
    }

    takeDamage(damage) {
        if (!this.isGuarding && !this.isKO) {
            this.hp -= damage;
            if (this.hp < 0) {
                this.hp = 0;
                this.knockout();
            }
            // Gain de jauge spéciale quand on prend des dégâts
            this.specialMeter += damage * 2;
        } else if (this.isGuarding) {
            // Gain réduit de jauge spéciale en gardant
            this.specialMeter += damage * 0.5;
        }
    }

    useSpecial() {
        if (this.specialMeter >= this.maxSpecialMeter && !this.isKO) {
            this.specialMeter = 0;
            // Effet spécial selon le personnage
            if (this.special === 'Rocket') {
                this.attack.damage *= 1.5;
                setTimeout(() => {
                    this.attack.damage /= 1.5;
                }, 3000);
            } else if (this.special === 'MilleOiseaux') {
                this.move.speed *= 1.3;
                setTimeout(() => {
                    this.move.speed /= 1.3;
                }, 3000);
            }
            return true;
        }
        return false;
    }

    knockout() {
        this.isKO = true;
        this.state = 'ko';
    }

    resetForNewRound() {
        this.hp = this.maxHp;
        this.isKO = false;
        this.isGuarding = false;
        this.attack.isAttacking = false;
        this.position.x = this.isPlayer1 ? 150 : 650;
        this.position.y = 400;
        this.state = 'idle';
        this.isGrounded = true;
        this.move.velocityY = 0;
        this.specialMeter = 0;
        this.attack.cooldown = 0;
    }

    applyGravity(gravity) {
        if (!this.isGrounded && !this.isKO) {
            this.move.velocityY += gravity;
            this.position.y += this.move.velocityY;
        }
    }

    checkGround(groundLevel) {
        if (this.position.y >= groundLevel && !this.isKO) {
            this.position.y = groundLevel;
            this.isGrounded = true;
            this.move.isJumping = false;
            this.move.velocityY = 0;
            if (this.state === 'jumping') {
                this.state = 'idle';
            }
        } else if (!this.isKO) {
            this.isGrounded = false;
        }
    }
}

class GamePhysics {
    constructor(canvas) {
        this.canvas = canvas;
        this.gravity = 0.8;
        this.groundLevel = 400;
        this.players = [];
        this.collisions = new CollisionSystem();
    }

    setPlayers(player1, player2) {
        this.player1 = player1;
        this.player2 = player2;
        this.players = [player1, player2];
    }

    update() {
        this.players.forEach(player => {
            if (!player.isKO) {
                player.applyGravity(this.gravity);
                player.checkGround(this.groundLevel);
                player.update();
            }
        });

        this.handlePlayerCollisions();
        this.handleAttacks();
        this.keepPlayersFacing();
        this.handleStageBounds();
    }

    handlePlayerCollisions() {
        const p1 = this.player1;
        const p2 = this.player2;

        if (p1.isKO || p2.isKO) return;

        if (this.collisions.checkCollision(p1.hurtbox, p2.hurtbox)) {
            const overlap = (p1.hurtbox.x + p1.hurtbox.width) - p2.hurtbox.x;
            
            // Empêcher les joueurs de se traverser
            if (p1.move.isMoving && !p2.move.isMoving) {
                p2.position.x += overlap * 0.5;
                p1.position.x -= overlap * 0.5;
            } else if (!p1.move.isMoving && p2.move.isMoving) {
                p1.position.x -= overlap * 0.5;
                p2.position.x += overlap * 0.5;
            } else {
                p1.position.x -= overlap * 0.25;
                p2.position.x += overlap * 0.25;
            }
        }
    }

    handleStageBounds() {
        this.players.forEach(player => {
            // Empêcher de sortir de l'écran
            player.position.x = Math.max(50, Math.min(this.canvas.width - 50, player.position.x));
        });
    }

    handleAttacks() {
        const p1 = this.player1;
        const p2 = this.player2;

        if (p1.isKO || p2.isKO) return;

        // Vérifier les attaques du joueur 1
        if (p1.attack.isAttacking && this.collisions.checkCollision(p1.hitbox, p2.hurtbox)) {
            if (!p2.isGuarding) {
                p2.takeDamage(p1.attack.damage);
                // Effet de recul
                p2.position.x += p1.facingRight ? 10 : -10;
            }
        }

        // Vérifier les attaques du joueur 2
        if (p2.attack.isAttacking && this.collisions.checkCollision(p2.hitbox, p1.hurtbox)) {
            if (!p1.isGuarding) {
                p1.takeDamage(p2.attack.damage);
                // Effet de recul
                p1.position.x += p2.facingRight ? 10 : -10;
            }
        }
    }

    keepPlayersFacing() {
        if (this.player1.isKO || this.player2.isKO) return;
        
        this.player1.facingRight = this.player1.position.x < this.player2.position.x;
        this.player2.facingRight = this.player2.position.x < this.player1.position.x;
    }
}

class CollisionSystem {
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
}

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

        if (player1.isKO || player2.isKO) return;

        // Joueur 1 - Contrôles QDZ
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
        if (this.keys['e']) {
            player1.useSpecial();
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
        if (this.keys['2']) {
            player2.useSpecial();
        }
    }

    handleInputStop() {
        const player1 = this.gamePhysics.player1;
        const player2 = this.gamePhysics.player2;

        if (!this.keys['q'] && !this.keys['d']) {
            player1.stopMoving();
        }
        if (!this.keys['arrowleft'] && !this.keys['arrowright']) {
            player2.stopMoving();
        }

        if (!this.keys['a']) {
            player1.stopGuard();
        }
        if (!this.keys['1']) {
            player2.stopGuard();
        }
    }
}

class FightingGame {
    constructor(gameMode, characters, stage) {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'loading';
        this.gameMode = gameMode;
        this.selectedCharacters = characters;
        this.selectedStage = stage;
        
        this.loadedAssets = 0;
        this.totalAssets = 8;
        this.assets = {};
        
        this.currentRound = 1;
        this.maxRounds = 3;
        this.roundTimer = 99;
        this.roundActive = false;
        this.frameCount = 0;
        
        this.init();
    }

    async init() {
        await this.loadAssets();
        this.setupGame();
        this.gameLoop();
    }

    async loadAssets() {
        this.gameState = 'loading';
        
        // Simulation du chargement des assets
        const assetsToLoad = [
            'player1', 'player2', 'background', 'effects',
            'sounds', 'ui', 'characters', 'stage'
        ];
        
        for (let i = 0; i < assetsToLoad.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 300));
            this.loadedAssets++;
            this.updateLoadingScreen();
        }
    }

    updateLoadingScreen() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = '30px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('CHARGEMENT...', this.canvas.width / 2, this.canvas.height / 2 - 50);
        
        const progress = (this.loadedAssets / this.totalAssets) * 100;
        
        // Barre de chargement
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(200, this.canvas.height / 2, 400, 30);
        this.ctx.fillStyle = '#ff6b6b';
        this.ctx.fillRect(200, this.canvas.height / 2, (progress / 100) * 400, 30);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText(`${Math.round(progress)}%`, this.canvas.width / 2, this.canvas.height / 2 + 80);
    }

    setupGame() {
        // Créer les personnages selon la sélection
        const p1Char = this.selectedCharacters.player1;
        const p2Char = this.gameMode === '1player' ? 
            (this.selectedCharacters.player1 === 'ike' ? 'jane' : 'ike') : 
            this.selectedCharacters.player2;

        this.player1 = new Char(
            p1Char === 'ike' ? 'Ike' : 'Jane',
            p1Char === 'ike' ? 50 : 40,
            p1Char === 'ike' ? 5 : 6,
            p1Char === 'ike' ? 4 : 3,
            p1Char === 'ike' ? 'Rocket' : 'MilleOiseaux',
            true
        );

        this.player2 = new Char(
            p2Char === 'ike' ? 'Ike' : 'Jane',
            p2Char === 'ike' ? 50 : 40,
            p2Char === 'ike' ? 5 : 6,
            p2Char === 'ike' ? 4 : 3,
            p2Char === 'ike' ? 'Rocket' : 'MilleOiseaux',
            false
        );

        this.physics = new GamePhysics(this.canvas);
        this.physics.setPlayers(this.player1, this.player2);

        this.controls = new GameControls(this.physics);

        this.gameState = 'fighting';
        this.startRound();
    }

    startRound() {
        this.roundActive = true;
        this.roundTimer = 99;
        this.frameCount = 0;
        this.player1.resetForNewRound();
        this.player2.resetForNewRound();
        
        this.showRoundMessage(`ROUND ${this.currentRound}`);
    }

    showRoundMessage(message) {
        this.roundActive = false;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(message, this.canvas.width / 2, this.canvas.height / 2);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px Arial';
        this.ctx.fillText('Préparez-vous au combat !', this.canvas.width / 2, this.canvas.height / 2 + 50);
        
        setTimeout(() => {
            this.roundActive = true;
        }, 2000);
    }

    gameLoop() {
        if (this.gameState !== 'stopped') {
            this.update();
            this.render();
            requestAnimationFrame(() => this.gameLoop());
        }
    }

    stopGame() {
        this.gameState = 'stopped';
    }

    update() {
        if (this.gameState === 'fighting' && this.roundActive) {
            this.physics.update();
            this.updateRoundTimer();
            this.checkRoundEnd();
            
            // IA simple pour le mode 1 joueur
            if (this.gameMode === '1player') {
                this.updateAI();
            }
        }
    }

    updateAI() {
        const ai = this.player2;
        const player = this.player1;
        
        if (ai.isKO || player.isKO) return;
        
        const distance = Math.abs(ai.position.x - player.position.x);
        
        // Comportement de l'IA
        if (distance > 150) {
            // S'approcher du joueur
            if (ai.position.x > player.position.x) {
                ai.moveLeft();
            } else {
                ai.moveRight();
            }
        } else if (distance < 80) {
            // Reculer si trop près
            if (ai.position.x > player.position.x) {
                ai.moveRight();
            } else {
                ai.moveLeft();
            }
            // Chance d'attaquer
            if (Math.random() < 0.02) {
                ai.startAttack();
            }
        } else {
            // Distance de combat optimale
            ai.stopMoving();
            if (Math.random() < 0.03) {
                ai.startAttack();
            }
            if (Math.random() < 0.01) {
                ai.jump();
            }
            if (Math.random() < 0.02 && ai.specialMeter >= ai.maxSpecialMeter) {
                ai.useSpecial();
            }
        }
        
        // Garde occasionnelle
        if (player.attack.isAttacking && distance < 100 && Math.random() < 0.8) {
            ai.startGuard();
        }
    }

    updateRoundTimer() {
        if (this.frameCount % 60 === 0 && this.roundActive) {
            this.roundTimer--;
            if (this.roundTimer <= 0) {
                this.roundTimer = 0;
                this.endRoundByTime();
            }
        }
        this.frameCount++;
    }

    checkRoundEnd() {
        if (this.player1.isKO || this.player2.isKO) {
            this.endRoundByKO();
        }
    }

    endRoundByKO() {
        this.roundActive = false;
        
        const winner = this.player1.isKO ? this.player2 : this.player1;
        const loser = this.player1.isKO ? this.player1 : this.player2;
        
        winner.wins++;
        
        setTimeout(() => {
            this.showRoundResult(`${winner.name.toUpperCase()} GAGNE LE ROUND !`);
        }, 1000);
    }

    endRoundByTime() {
        this.roundActive = false;
        
        let winner;
        if (this.player1.hp > this.player2.hp) {
            winner = this.player1;
        } else if (this.player2.hp > this.player1.hp) {
            winner = this.player2;
        } else {
            this.showRoundResult("ÉGALITÉ !");
            return;
        }
        
        winner.wins++;
        this.showRoundResult(`${winner.name.toUpperCase()} GAGNE LE ROUND !`);
    }

    showRoundResult(message) {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = '36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(message, this.canvas.width / 2, this.canvas.height / 2 - 40);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px Arial';
        this.ctx.fillText(`Score: ${this.player1.wins} - ${this.player2.wins}`, this.canvas.width / 2, this.canvas.height / 2 + 10);
        
        // Vérifier la victoire finale
        if (this.player1.wins >= 2 || this.player2.wins >= 2) {
            setTimeout(() => {
                this.endGame();
            }, 3000);
        } else {
            setTimeout(() => {
                this.currentRound++;
                this.startRound();
            }, 3000);
        }
    }

    endGame() {
        const winner = this.player1.wins >= 2 ? this.player1 : this.player2;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 60px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`🏆 ${winner.name} VICTOIRE ! 🏆`, this.canvas.width / 2, this.canvas.height / 2 - 60);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '28px Arial';
        this.ctx.fillText(`Score final: ${this.player1.wins} - ${this.player2.wins}`, this.canvas.width / 2, this.canvas.height / 2 + 20);
        this.ctx.fillText('Appuyez sur ESPACE pour rejouer', this.canvas.width / 2, this.canvas.height / 2 + 70);
        
        this.spaceListener = (e) => {
            if (e.code === 'Space') {
                this.restartGame();
                document.removeEventListener('keydown', this.spaceListener);
            }
        };
        document.addEventListener('keydown', this.spaceListener);
    }

    restartGame() {
        this.currentRound = 1;
        this.player1.wins = 0;
        this.player2.wins = 0;
        this.startRound();
    }

    render() {
        // Fond selon le stage sélectionné
        this.drawBackground();
        
        // Sol
        this.drawGround();
        
        if (this.gameState === 'fighting') {
            this.drawPlayers();
            this.drawHUD();
            this.drawRoundInfo();
        }
    }

    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        
        switch(this.selectedStage) {
            case 'forest':
                gradient.addColorStop(0, '#2d5016');
                gradient.addColorStop(1, '#1a3311');
                break;
            case 'arena':
                gradient.addColorStop(0, '#8b4513');
                gradient.addColorStop(1, '#654321');
                break;
            case 'dojo':
                gradient.addColorStop(0, '#d4af37');
                gradient.addColorStop(1, '#b8860b');
                break;
            case 'volcano':
                gradient.addColorStop(0, '#ff4500');
                gradient.addColorStop(1, '#8b0000');
                break;
            default:
                gradient.addColorStop(0, '#87CEEB');
                gradient.addColorStop(1, '#4682b4');
        }
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGround() {
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, 400, this.canvas.width, this.canvas.height - 400);
        
        // Texture du sol
        this.ctx.fillStyle = '#a0522d';
        for (let i = 0; i < this.canvas.width; i += 40) {
            this.ctx.fillRect(i, 400, 20, 10);
        }
    }

    drawPlayers() {
        this.drawPlayer(this.player1);
        this.drawPlayer(this.player2);
    }

    drawPlayer(player) {
        const x = player.position.x;
        const y = player.position.y;
        
        // Corps du personnage
        if (player.isKO) {
            this.ctx.fillStyle = '#666';
        } else if (player.isGuarding) {
            this.ctx.fillStyle = player.isPlayer1 ? '#32cd32' : '#20b2aa';
        } else {
            this.ctx.fillStyle = player.color;
        }
        
        // Corps principal
        this.ctx.fillRect(x - 25, y - 100, 50, 100);
        
        // Tête
        this.ctx.fillStyle = player.isKO ? '#888' : '#ffebcd';
        this.ctx.fillRect(x - 15, y - 120, 30, 20);
        
        // Indicateur de direction
        if (!player.isKO) {
            this.ctx.fillStyle = player.facingRight ? player.color : '#fff';
            this.ctx.fillRect(x + (player.facingRight ? 20 : -30), y - 110, 10, 10);
        }
        
        // Effet d'attaque
        if (player.attack.isAttacking && !player.isKO) {
            this.ctx.fillStyle = '#ffff00';
            const attackX = player.facingRight ? x + 25 : x - 75;
            this.ctx.fillRect(attackX, y - 75, 50, 50);
            
            // Effet de particules
            this.ctx.fillStyle = '#ffa500';
            for (let i = 0; i < 3; i++) {
                const offset = Math.random() * 20 - 10;
                this.ctx.fillRect(attackX + offset, y - 75 + offset, 10, 10);
            }
        }
        
        // Effet spécial actif
        if (player.specialMeter >= player.maxSpecialMeter && !player.isKO) {
            this.ctx.strokeStyle = '#ffd700';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(x - 30, y - 130, 60, 130);
        }
    }

    drawHUD() {
        this.drawHealthBar(this.player1, 50, 20, true);
        this.drawHealthBar(this.player2, this.canvas.width - 250, 20, false);
        this.drawSpecialBars();
    }

    drawHealthBar(player, x, y, isPlayer1) {
        // Fond de la barre
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(x, y, 200, 25);
        
        // Barre de vie actuelle
        const healthWidth = (player.hp / player.maxHp) * 200;
        const gradient = this.ctx.createLinearGradient(x, y, x + healthWidth, y);
        
        if (player.hp > player.maxHp * 0.6) {
            gradient.addColorStop(0, '#ff6b6b');
            gradient.addColorStop(1, '#ff8e8e');
        } else if (player.hp > player.maxHp * 0.3) {
            gradient.addColorStop(0, '#ffa500');
            gradient.addColorStop(1, '#ffb732');
        } else {
            gradient.addColorStop(0, '#ff0000');
            gradient.addColorStop(1, '#ff4444');
        }
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, healthWidth, 25);
        
        // Bordure
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, 200, 25);
        
        // Nom du joueur
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = isPlayer1 ? 'left' : 'right';
        this.ctx.fillText(player.name, isPlayer1 ? x : x + 200, y - 5);
        
        // PV actuels
        this.ctx.fillText(`${player.hp}/${player.maxHp}`, isPlayer1 ? x + 200 : x, y + 45);
    }

    drawSpecialBars() {
        this.drawSpecialBar(this.player1, 50, 60);
        this.drawSpecialBar(this.player2, this.canvas.width - 250, 60);
    }

    drawSpecialBar(player, x, y) {
        // Fond de la jauge spéciale
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(x, y, 200, 15);
        
        // Jauge spéciale actuelle
        const specialWidth = (player.specialMeter / player.maxSpecialMeter) * 200;
        const gradient = this.ctx.createLinearGradient(x, y, x + specialWidth, y);
        gradient.addColorStop(0, '#4ecdc4');
        gradient.addColorStop(1, '#ffd700');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, specialWidth, 15);
        
        // Bordure
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, y, 200, 15);
        
        // Texte spécial
        if (player.specialMeter >= player.maxSpecialMeter) {
            this.ctx.fillStyle = '#ffd700';
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('SPECIAL PRÊT !', x + 100, y + 11);
        }
    }

    drawRoundInfo() {
        // Timer du round
        this.ctx.fillStyle = this.roundTimer <= 10 ? '#ff0000' : '#fff';
        this.ctx.font = 'bold 28px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(this.formatTime(this.roundTimer), this.canvas.width / 2, 50);
        
        // Numéro du round
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 20px Arial';
        this.ctx.fillText(`Round ${this.currentRound}/${this.maxRounds}`, this.canvas.width / 2, 80);
        
        // Score des victoires
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Victoires: ${this.player1.wins}`, 50, 450);
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`Victoires: ${this.player2.wins}`, this.canvas.width - 50, 450);
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
}