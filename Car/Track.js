import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Track {
    constructor(game) {
        this.game = game;
        this.checkpoints = [];
        this.createGround();
        this.createWalls();
        this.createCheckpoints();
    }

    createGround() {
        const size = 100;

        // Physics
        const groundShape = new CANNON.Plane();
        const groundBody = new CANNON.Body({ mass: 0 }); // Static
        groundBody.addShape(groundShape);
        groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0); // Rotate to be flat
        this.game.world.addBody(groundBody);

        // Visual
        const geometry = new THREE.PlaneGeometry(size, size);
        const material = new THREE.MeshPhongMaterial({ color: 0x444444 }); // Darker asphalt
        const mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = -Math.PI / 2;
        mesh.receiveShadow = true;
        this.game.scene.add(mesh);

        // Helper - Lines to make it look like a track
        const gridHelper = new THREE.GridHelper(size, 10, 0xffffff, 0xffffff);
        gridHelper.position.y = 0.01;
        this.game.scene.add(gridHelper);
    }

    createWalls() {
        const size = 100;
        const half = size / 2;
        const height = 4;
        const thickness = 2;

        const wallMat = new THREE.MeshPhongMaterial({ color: 0xAA2222 });

        // Outer Walls
        this.createWall(0, half, size, thickness, height, wallMat); // North
        this.createWall(0, -half, size, thickness, height, wallMat); // South
        this.createWall(half, 0, thickness, size, height, wallMat); // East
        this.createWall(-half, 0, thickness, size, height, wallMat); // West

        // Inner Obstacle (makes it a loop)
        // 40x40 block in middle
        this.createWall(0, 0, 40, 40, height, wallMat);
    }

    createWall(x, z, w, d, h, material) {
        // Physics
        const shape = new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2));
        const body = new CANNON.Body({ mass: 0 });
        body.addShape(shape);
        body.position.set(x, h / 2, z);
        this.game.world.addBody(body);

        // Visual
        const geometry = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(body.position);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.game.scene.add(mesh);
    }

    createCheckpoints() {
        // Trigger bodies to detect car passing
        // Simple 4 corners logic or split into zones
        // Let's create 4 zones relative to center block (40x40)
        // Zone 0: North (+z), Zone 1: East (+x), Zone 2: South (-z), Zone 3: West (-x)
        // Order: Start Top-Left -> Go Right (CW) or CCW?
        // Let's assume CCW: Top(Z+) -> Left(X+) -> Bottom(Z-) -> Right(X-)

        // Actually, let's keep it simple. Two lines.
        // Start/Finish Line at X=0, Z=40 (approx).

        // Start Line
        this.createCheckpoint(0, 0, 45, 20, 1, 0); // index 0 (finish)
        // Halfway
        this.createCheckpoint(1, 0, -45, 20, 1, 1); // index 1 (halfway)
    }

    createCheckpoint(index, x, z, w, d, cpid) {
        const shape = new CANNON.Box(new CANNON.Vec3(w / 2, 2, d / 2));
        const body = new CANNON.Body({ mass: 0, isTrigger: true });
        body.addShape(shape);
        body.position.set(x, 2, z);
        body.checkpointId = cpid;

        // Collision callback
        body.addEventListener("collide", (e) => {
            if (e.body.role === 'car') {
                this.game.onCheckpoint(cpid);
            }
        });

        this.game.world.addBody(body);

        // Visual marker (transparent)
        const geo = new THREE.BoxGeometry(w, 4, d);
        const mat = new THREE.MeshBasicMaterial({ color: 0xffff00, opacity: 0.2, transparent: true });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(body.position);
        this.game.scene.add(mesh);
    }

    update() {
        // dynamic track elements if any
    }
}
