import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { Car } from './Car.js';
import { Track } from './Track.js';

export class Game {
    constructor() {
        this.lastTime = 0;
        this.lap = 1;
        this.startTime = Date.now();
        this.lastCheckpoint = -1;

        this.initThree();
        this.initPhysics();

        this.car = new Car(this);
        this.track = new Track(this);

        this.onWindowResize = this.onWindowResize.bind(this);
        window.addEventListener('resize', this.onWindowResize);

        this.hudElement = document.getElementById('hud');
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xa0a0a0);
        this.scene.fog = new THREE.Fog(0xa0a0a0, 20, 150);

        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 500);
        this.camera.position.set(0, 10, -20);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.appendChild(this.renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 2);
        dirLight.position.set(50, 100, 50);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 0.5;
        dirLight.shadow.camera.far = 500;
        dirLight.shadow.camera.left = -100; // Increased shadow area
        dirLight.shadow.camera.right = 100;
        dirLight.shadow.camera.top = 100;
        dirLight.shadow.camera.bottom = -100;

        this.scene.add(dirLight);
    }

    initPhysics() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -9.82, 0);
        this.world.broadphase = new CANNON.SAPBroadphase(this.world);
        this.world.solver.iterations = 10;

        this.defaultMaterial = new CANNON.Material('default');
        const defaultContactMaterial = new CANNON.ContactMaterial(
            this.defaultMaterial,
            this.defaultMaterial,
            { friction: 0.3, restitution: 0.3 }
        );
        this.world.addContactMaterial(defaultContactMaterial);
    }

    onCheckpoint(id) {
        // 0: Finish Line, 1: Halfway
        if (id === 1 && this.lastCheckpoint === 0) {
            this.lastCheckpoint = 1;
        } else if (id === 1 && this.lastCheckpoint === -1) {
            this.lastCheckpoint = 1;
        }

        if (id === 0 && this.lastCheckpoint === 1) {
            this.lap++;
            this.lastCheckpoint = 0;
            // logic to prevent multi-trigger
            // simplified for prototype
        }

        if (this.lastCheckpoint === -1 && id === 0) {
            this.lastCheckpoint = 0;
        }
    }

    start() {
        this.renderer.setAnimationLoop(this.animate.bind(this));
    }

    animate(time) {
        const dt = (time - this.lastTime) / 1000;
        this.lastTime = time;

        if (this.world) this.world.step(1 / 60, dt || 1 / 60, 3);

        if (this.car) this.car.update(dt);
        if (this.track) this.track.update();

        this.updateCamera();
        this.updateHUD();

        this.renderer.render(this.scene, this.camera);
    }

    updateCamera() {
        if (this.car && this.car.chassisBody) {
            const currentPos = this.car.chassisBody.position;
            // Chase camera
            // Offset in local space? No, world space offset relative to car rotation
            const q = this.car.chassisBody.quaternion;
            const offset = new CANNON.Vec3(0, 6, 12); // Up and Behind
            const worldOffset = q.vmult(offset);

            const targetPos = new THREE.Vector3(
                currentPos.x + worldOffset.x,
                currentPos.y + worldOffset.y,
                currentPos.z + worldOffset.z
            );

            this.camera.position.lerp(targetPos, 0.1);
            this.camera.lookAt(currentPos.x, currentPos.y + 2, currentPos.z);
        }
    }

    updateHUD() {
        const speed = this.car ? Math.floor(this.car.getSpeed()) : 0;
        const time = ((Date.now() - this.startTime) / 1000).toFixed(2);

        if (this.hudElement) {
            this.hudElement.innerHTML = `
                Speed: ${speed} km/h<br>
                Lap: ${this.lap}<br>
                Time: ${time}
            `;
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}
