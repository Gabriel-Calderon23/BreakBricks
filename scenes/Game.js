// URL to explain PHASER scene: https://rexrainbow.github.io/phaser3-rex-notes/docs/site/scene/

export default class Game extends Phaser.Scene {
  constructor() {
    // key of the scene
    // the key will be used to start the scene by other scenes
    super("game");
  }

  init() {
    // this is called before the scene is created
    // init variables
    // take data passed from other scenes
    // data object param {}
  }
create() {
    // Fondo
    this.add.rectangle(400, 300, 800, 600, 0x000000);

    // Pala
    this.paddle = this.add.rectangle(400, 550, 100, 20, 0xffffff);
    this.physics.add.existing(this.paddle, true);

    // Pelota
    this.ball = this.add.circle(400, 530, 10, 0xff0000);
    this.physics.add.existing(this.ball);
    const body = /** @type {Phaser.Physics.Arcade.Body} */ (this.ball.body);
    body.setCollideWorldBounds(true, 1, 1);
    body.setBounce(1, 1);
    body.setVelocity(160, -280); // arranque

    // Ladrillo único
    this.block = this.add.rectangle(400, 100, 80, 30, 0x00ff00);
    this.physics.add.existing(this.block, true);

    // Colisiones
    this.physics.add.collider(this.ball, this.block, (ball, block) => {
      block.destroy();
    });

    // Rebote "inteligente" en la pala: sale hacia arriba con ángulo según el punto de impacto
    this.SPEED = 360; // velocidad constante
    this.MAX_BOUNCE_ANGLE = Phaser.Math.DegToRad(60); // limita ángulo

    this.physics.add.collider(this.ball, this.paddle, (ball, paddle) => {
      const px = paddle.x;
      const bw = paddle.width / 2;
      let offset = (ball.x - px) / bw;         // [-1, 1]
      offset = Phaser.Math.Clamp(offset, -1, 1);

      const angle = offset * this.MAX_BOUNCE_ANGLE; // -60° a 60°
      const vx = this.SPEED * Math.sin(angle);
      const vy = -this.SPEED * Math.cos(angle);     // siempre hacia arriba

      body.setVelocity(vx, vy);

      // Evitar ángulo demasiado vertical que “sube y baja” recto
      if (Math.abs(body.velocity.x) < 40) {
        body.setVelocityX(40 * Math.sign(vx || 1));
      }
    });

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();
  }

  update() {
    // Mover pala
    if (this.cursors.left.isDown) this.paddle.x -= 5;
    else if (this.cursors.right.isDown) this.paddle.x += 5;

    this.paddle.x = Phaser.Math.Clamp(this.paddle.x, 50, 750);
    this.paddle.body.updateFromGameObject();

    // Mantener velocidad casi constante (por si pierde energía numérica)
    const b = this.ball.body;
    const speed = Math.hypot(b.velocity.x, b.velocity.y);
    const TARGET = this.SPEED || 360;
    if (Math.abs(speed - TARGET) > 1) {
      const nx = b.velocity.x / speed;
      const ny = b.velocity.y / speed;
      b.setVelocity(nx * TARGET, ny * TARGET);
    }
  }

}
