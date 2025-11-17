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
        // Appliquer la physique à tous les joueurs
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
        this.enforceBoundaries();
    }

    handlePlayerCollisions() {
        const p1 = this.player1;
        const p2 = this.player2;

        if (p1.isKO || p2.isKO) return;

        // Empêcher les joueurs de se traverser
        if (this.collisions.checkCollision(p1.hurtbox, p2.hurtbox)) {
            const overlap = (p1.hurtbox.x + p1.hurtbox.width) - p2.hurtbox.x;
            
            // Repousser les joueurs proportionnellement à leur mouvement
            if (p1.move.isMoving && !p2.move.isMoving) {
                p2.position.x += overlap * 0.7;
                p1.position.x -= overlap * 0.3;
            } else if (!p1.move.isMoving && p2.move.isMoving) {
                p1.position.x -= overlap * 0.7;
                p2.position.x += overlap * 0.3;
            } else {
                p1.position.x -= overlap * 0.5;
                p2.position.x += overlap * 0.5;
            }
        }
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
        
        // Les joueurs se font toujours face
        this.player1.facingRight = this.player1.position.x < this.player2.position.x;
        this.player2.facingRight = this.player2.position.x < this.player1.position.x;
    }

    enforceBoundaries() {
        this.players.forEach(player => {
            // Limites gauche et droite
            player.position.x = Math.max(50, Math.min(this.canvas.width - 50, player.position.x));
            
            // Ne pas tomber en dessous du sol
            if (player.position.y > this.groundLevel) {
                player.position.y = this.groundLevel;
            }
        });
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