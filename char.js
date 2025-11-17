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
            attackDuration: 20
        };
        this.special = special;
        this.isGuarding = false;
        this.isGrounded = true;
        this.position = { x: isPlayer1 ? 100 : 700, y: 400 };
        this.facingRight = isPlayer1;
        this.isPlayer1 = isPlayer1;
        this.state = 'idle';
        this.wins = 0;
        this.isKO = false;
    }

    update() {
        if (this.isKO) return;

        // Mettre à jour les hitboxes/hurtboxes
        this.hitbox.x = this.position.x - this.hitbox.width / 2;
        this.hitbox.y = this.position.y - this.hitbox.height;
        this.hurtbox.x = this.position.x - this.hurtbox.width / 2;
        this.hurtbox.y = this.position.y - this.hurtbox.height;

        // Gérer l'animation d'attaque
        if (this.attack.isAttacking) {
            this.attack.attackFrame++;
            if (this.attack.attackFrame >= this.attack.attackDuration) {
                this.stopAttack();
            }
        }
    }

    moveLeft() {
        if (!this.isGuarding && !this.attack.isAttacking && !this.isKO) {
            this.position.x -= this.move.speed;
            this.facingRight = false;
            this.move.direction = -1;
            this.move.isMoving = true;
            this.state = 'moving';
        }
    }

    moveRight() {
        if (!this.isGuarding && !this.attack.isAttacking && !this.isKO) {
            this.position.x += this.move.speed;
            this.facingRight = true;
            this.move.direction = 1;
            this.move.isMoving = true;
            this.state = 'moving';
        }
    }

    jump() {
        if (this.isGrounded && !this.isGuarding && !this.attack.isAttacking && !this.isKO) {
            this.move.isJumping = true;
            this.move.velocityY = -15;
            this.isGrounded = false;
            this.state = 'jumping';
        }
    }

    startAttack() {
        if (!this.attack.isAttacking && !this.isGuarding && this.isGrounded && !this.isKO) {
            this.attack.isAttacking = true;
            this.attack.attackFrame = 0;
            this.state = 'attacking';
        }
    }

    stopAttack() {
        this.attack.isAttacking = false;
        this.attack.attackFrame = 0;
        this.state = 'idle';
    }

    startGuard() {
        if (this.isGrounded && !this.attack.isAttacking && !this.isKO) {
            this.isGuarding = true;
            this.state = 'guarding';
        }
    }

    stopGuard() {
        this.isGuarding = false;
        this.state = 'idle';
    }

    takeDamage(damage) {
        if (!this.isGuarding && !this.isKO) {
            this.hp = Math.max(0, this.hp - damage);
            if (this.hp <= 0) {
                this.knockout();
            }
        }
    }

    knockout() {
        this.isKO = true;
        this.state = 'ko';
        this.isGuarding = false;
        this.attack.isAttacking = false;
    }

    resetForNewRound() {
        this.hp = this.maxHp;
        this.isKO = false;
        this.isGuarding = false;
        this.attack.isAttacking = false;
        this.position.x = this.isPlayer1 ? 100 : 700;
        this.position.y = 400;
        this.state = 'idle';
        this.isGrounded = true;
        this.move.velocityY = 0;
        this.move.isMoving = false;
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

// Instanciation des personnages par défaut
const ike = new Char('Ike', 50, 5, 4, 'Rocket', true);
const jane = new Char('Jane', 40, 6, 3, 'MilleOiseaux', false);