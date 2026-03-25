import * as THREE from 'three';
import { gsap } from 'gsap'; // 导入 GSAP
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { StandardDirection } from "@/render/StandardDirections";
import { smoothRotate } from "@/render/SmoothRotate";

namespace ThreeScene {
    export type CameraDirection = 'align' | 'north' | 'left' | 'right' | 'down'
}

export class ThreeScene {
    private container: HTMLElement;
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private webGLRenderer: THREE.WebGLRenderer;

    private animationId: number = 0;

    private loader: GLTFLoader;

    // 模型内特殊组件容器
    private roomGroup: THREE.Group | null = null;

    // 拖动控制支持
    private controls: OrbitControls;            // 控制器变量

    constructor(container: HTMLElement, modelUrl: string) {
        this.container = container;

        // 基础初始化
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 5); // 稍微调整初始位置

        this.webGLRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.webGLRenderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.webGLRenderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.webGLRenderer.domElement);

        // 初始化 OrbitControls
        this.controls = new OrbitControls(this.camera, this.webGLRenderer.domElement);

        // 配置控制器可选属性
        this.controls.enableDamping = true;  // 添加阻尼（惯性），让旋转更平滑
        this.controls.dampingFactor = 0.05;  // 阻尼系数

        // 增加光照
        const ambientLight = new THREE.AmbientLight(0xffffff, 1);
        this.scene.add(ambientLight);

        this.loader = new GLTFLoader();
        this.loadModel(modelUrl);

        this.animate();
    }

    private loadModel = (url: string) => {
        this.loader.load(url, (gltf : GLTF) => {
            // 从 GLTF 加载内容
            this.roomGroup = gltf.scene;

            // 将内容加入场景
            this.scene.add(this.roomGroup);
            this.alignCamera();
        });
    }

    // 添加边缘
    private addEdges = (element: THREE.Mesh, opacity: number) => {
        const edges = new THREE.EdgesGeometry(element.geometry);
        const lineMaterials = new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: opacity
        });
        const line = new THREE.LineSegments(edges, lineMaterials);

        line.renderOrder = element.renderOrder;
        element.add(line);
    }

    // 摄像机状态标准化
    private standardizeCameraPosition = (dx: number, dy: number, dz: number) : void => {

        const box = new THREE.Box3().setFromObject(this.roomGroup);
        // 中心点
        const center = box.getCenter(new THREE.Vector3());

        // 更新摄像机位置
        // gsap.to(this.camera.position, {
        //     x: center.x + dx,
        //     y: center.y + dy,
        //     z: center.z + dz,
        //     duration: 0.5,
        //     ease: 'expo.out',
        //     onUpdate: () => {
        //         this.controls.target.copy(center);
        //         this.controls.update();
        //     }
        // });
        smoothRotate(this.camera.position, new THREE.Vector3(center.x + dx, center.y + dy, center.z + dz),
                     center, this.camera, this.controls);
    }

    // 调整摄像机初始角度
    private alignCamera() {
        const box = new THREE.Box3().setFromObject(this.roomGroup);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const cameraZ = Math.abs(maxDim / 2 / Math.tan(this.camera.fov * Math.PI / 360)) * 1.5;

        this.standardizeCameraPosition(cameraZ, size.y, cameraZ);
    }

    // 动画循环
    private animate = () => {
        this.animationId = requestAnimationFrame(this.animate);

        if (this.controls && this.controls.enableDamping) {
            this.controls.update(); // 只有开启了 damping 时才需要
        }

        this.webGLRenderer.render(this.scene, this.camera);
        // this.wallCheck.getFloorCornerPoints().forEach(point => this.showPoint(point));
    }

    private showPoint = (position: THREE.Vector3, color = 0xff0000, size = 0.05) => {
        const geometry = new THREE.SphereGeometry(size, 16, 16);
        const material = new THREE.MeshStandardMaterial({ color: color });
        const pointMesh = new THREE.Mesh(geometry, material);
        pointMesh.position.copy(position);
        this.scene.add(pointMesh);
    }

    // 外部控制方法
    // 平滑移动目标点
    public moveCamera(direction: 'left' | 'right' | 'up' | 'down') {
        const step = 1.0;   // 步长
        const targetPos = { x: this.controls.target.x, y: this.controls.target.y };

        if (direction === 'left') targetPos.x -= step;
        if (direction === 'right') targetPos.x += step;
        if (direction === 'up') targetPos.y += step;
        if (direction === 'down') targetPos.y -= step;

        // 使用 GSAP 平滑过渡控制器目标点
        gsap.to(this.controls.target, {
            x: targetPos.x,
            y: targetPos.y,
            duration: 0.5,      // 动画持续 0.5 秒
            ease: 'power2.out', // 减速缓冲效果
            onUpdate: () => this.controls.update() // 关键：更新时通知控制器
        });
    }

    // 平滑缩放
    public zoom(type: 'in' | 'out') {
        const factor = type === 'in' ? 0.8 : 1.25;

        // 计算目标位置
        const targetZ = this.camera.position.z * factor;
        const targetX = this.camera.position.x * factor;
        const targetY = this.camera.position.y * factor;

        // 平滑移动相机位置
        gsap.to(this.camera.position, {
            x: targetX,
            y: targetY,
            z: targetZ,
            duration: 0.5,
            ease: 'expo.out',
            onUpdate: () => this.controls.update()
        });
    }

    // 标准化相机方向
    public setCameraDirectionMode = (direction: ThreeScene.CameraDirection) : void => {
        const box = new THREE.Box3().setFromObject(this.roomGroup);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const cameraZ = Math.abs(maxDim / 2 / Math.tan(this.camera.fov * Math.PI / 360)) * 1.5;

        // 获取近似的标准方向
        const getStandardDirection = () : StandardDirection => {
            const center = box.getCenter(new THREE.Vector3());
            return StandardDirection.getDirection(this.camera.position, center);
        }


        const maxXOrZ = Math.max(size.x, size.z);

        // 左右旋转
        const rotate = (rotation: 'left' | 'right') => {
            const direction : StandardDirection = getStandardDirection();
            if(rotation === 'left') {
                direction.left();
            } else {
                direction.right();
            }
            const vector = StandardDirection.getDirectionVector(direction);
            this.standardizeCameraPosition(maxXOrZ * 1.25 * vector.x,0, maxXOrZ * 1.25 * vector.z);
        }

        const directionsOperations = {
            'align': () => this.alignCamera(),
            'north': () => this.standardizeCameraPosition(0,0, maxXOrZ * 1.25),
            'left':  () => rotate('left'),
            'right': () => rotate('right'),
            'down':  () => this.standardizeCameraPosition(0, size.y / 2 + cameraZ, 0)
        }

        directionsOperations[direction]();

    }

    // 处理窗口缩放
    public onResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.webGLRenderer.setSize(width, height);
    }

    // 销毁资源
    public destroy() {
        cancelAnimationFrame(this.animationId);
        // 销毁控制器监听的事件
        this.controls.dispose();
        this.webGLRenderer.dispose();
        this.scene.clear();
        if (this.container.contains(this.webGLRenderer.domElement)) {
            this.container.removeChild(this.webGLRenderer.domElement);
        }
    }
}