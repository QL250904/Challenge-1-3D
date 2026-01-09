import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Car {
    constructor(game) {
        this.game = game;
        this.vehicle = null;
        this.chassisBody = null;
        this.chassisMesh = null;
        this.wheelVisuals = [];
        this.input = {
            up: false,
            down: false,
            left: false,
            right: false,
            brake: false
        };

        this.initPhysics();
        this.initVisuals();
        this.setupInput();
    }

    initPhysics() {
        // Chassis
        const chassisShape = new CANNON.Box(new CANNON.Vec3(1, 0.5, 2));
        this.chassisBody = new CANNON.Body({ mass: 150 });
        this.chassisBody.addShape(chassisShape);
        this.chassisBody.position.set(20, 2, 20); // Start position
        this.chassisBody.angularVelocity.set(0, 0, 0);
        this.chassisBody.role = 'car'; // Tag for collision

        // Vehicle
        this.vehicle = new CANNON.RaycastVehicle({
            chassisBody: this.chassisBody,
        });

        // Wheels setup
        const wheelOptions = {
            radius: 0.5,
            directionLocal: new CANNON.Vec3(0, -1, 0),
            suspensionStiffness: 30,
            suspensionRestLength: 0.3,
            frictionSlip: 2.0,
            dampingRelaxation: 2.3,
            dampingCompression: 4.4,
            maxSuspensionForce: 100000,
            rollInfluence: 0.01,
            axleLocal: new CANNON.Vec3(1, 0, 0),
            chassisConnectionPointLocal: new CANNON.Vec3(1, 1, 0),
            maxSuspensionTravel: 0.3,
            customSlidingRotationalSpeed: -30,
            useCustomSlidingRotationalSpeed: true
        };

        // Front Left
        wheelOptions.chassisConnectionPointLocal.set(1, 0, 1.2);
        this.vehicle.addWheel(wheelOptions);

        // Front Right
        wheelOptions.chassisConnectionPointLocal.set(-1, 0, 1.2);
        this.vehicle.addWheel(wheelOptions);

        // Back Left
        wheelOptions.chassisConnectionPointLocal.set(1, 0, -1.2);
        this.vehicle.addWheel(wheelOptions);

        // Back Right
        wheelOptions.chassisConnectionPointLocal.set(-1, 0, -1.2);
        this.vehicle.addWheel(wheelOptions);

        this.vehicle.addToWorld(this.game.world);
    }

    initVisuals() {
        // Chassis
        const geometry = new THREE.BoxGeometry(2, 1, 4);
        const material = new THREE.MeshPhongMaterial({ color: 0x00aaff });
        this.chassisMesh = new THREE.Mesh(geometry, material);
        this.chassisMesh.castShadow = true;
        this.game.scene.add(this.chassisMesh);

        // Wheels
        // Create a group for the wheel to handle rotation properly
        const wGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.5, 24);
        wGeo.rotateZ(Math.PI / 2);
        const wMat = new THREE.MeshPhongMaterial({ color: 0x222222 });

        for (let i = 0; i < 4; i++) {
            const mesh = new THREE.Mesh(wGeo, wMat);
            mesh.castShadow = true;
            this.wheelVisuals.push(mesh);
            this.game.scene.add(mesh);
        }
    }

    setupInput() {
        const onKeyDown = (event) => {
            switch (event.key) {
                case 'w': case 'ArrowUp': this.input.up = true; break;
                case 's': case 'ArrowDown': this.input.down = true; break;
                case 'a': case 'ArrowLeft': this.input.left = true; break;
                case 'd': case 'ArrowRight': this.input.right = true; break;
                case ' ': this.input.brake = true; break;
                case 'r': case 'R': this.reset(); break;
            }
        };
        const onKeyUp = (event) => {
            switch (event.key) {
                case 'w': case 'ArrowUp': this.input.up = false; break;
                case 's': case 'ArrowDown': this.input.down = false; break;
                case 'a': case 'ArrowLeft': this.input.left = false; break;
                case 'd': case 'ArrowRight': this.input.right = false; break;
                case ' ': this.input.brake = false; break;
            }
        };
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);
    }

    reset() {
        this.chassisBody.position.set(20, 4, 20);
        this.chassisBody.quaternion.set(0, 0, 0, 1);
        this.chassisBody.velocity.set(0, 0, 0);
        this.chassisBody.angularVelocity.set(0, 0, 0);
    }

    update(dt) {
        const engineForce = 1500;
        const maxSteerVal = 0.5;

        // Accelerator
        let force = 0;
        if (this.input.up) force = -engineForce; // Forward
        if (this.input.down) force = engineForce / 2; // Reverse

        // Apply to Back wheels (indexes 2 and 3)
        this.vehicle.applyEngineForce(force, 2);
        this.vehicle.applyEngineForce(force, 3);

        // Steering - Front wheels (indexes 0 and 1)
        let steer = 0;
        if (this.input.left) steer = maxSteerVal;
        if (this.input.right) steer = -maxSteerVal;

        this.vehicle.setSteeringValue(steer, 0);
        this.vehicle.setSteeringValue(steer, 1);

        // Brake
        let brake = 0;
        if (this.input.brake) brake = 50;
        this.vehicle.setBrake(brake, 0);
        this.vehicle.setBrake(brake, 1);
        this.vehicle.setBrake(brake, 2);
        this.vehicle.setBrake(brake, 3);

        // Sync visual meshes
        this.chassisMesh.position.copy(this.chassisBody.position);
        this.chassisMesh.quaternion.copy(this.chassisBody.quaternion);

        for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
            this.vehicle.updateWheelTransform(i);
            const t = this.vehicle.wheelInfos[i].worldTransform;
            this.wheelVisuals[i].position.copy(t.position);
            this.wheelVisuals[i].quaternion.copy(t.quaternion);
        }
    }

    getSpeed() {
        return this.chassisBody.velocity.length() * 3.6; // km/h
    }
}
