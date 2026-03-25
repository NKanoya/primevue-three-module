import * as THREE from 'three';
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import gsap from 'gsap';

export const smoothRotate = (from: Readonly<THREE.Vector3>, to: Readonly<THREE.Vector3>,
                             center: Readonly<THREE.Vector3>,
                             camera: THREE.Camera, controls: OrbitControls) => {
    // 初始和终止直角坐标
    const fromCoordinates = new THREE.Vector3().subVectors(from, center);
    const toCoordinates = new THREE.Vector3().subVectors(to, center);

    // 初始和终止球坐标
    const spherical = new THREE.Spherical().setFromVector3(fromCoordinates);
    const toSpherical = new THREE.Spherical().setFromVector3(toCoordinates);
    let coordinates = from.clone() as THREE.Vector3;

    // 如果旋转目标 theta 溢出，添加/减小 2PI ，避免倒转
    if(Math.abs(toSpherical.theta - spherical.theta) - Math.PI > Number.EPSILON) {
        toSpherical.theta > spherical.theta? toSpherical.theta -= Math.PI * 2 : toSpherical.theta += Math.PI *2 ;
    }

    gsap.to(spherical, {

        // 变换后球坐标
        theta: toSpherical.theta,
        radius: toSpherical.radius,
        phi: toSpherical.phi,

        duration: 0.5,
        ease: 'expo.out',
        onUpdate: () => {

            // 从球坐标转换后，加中心点坐标
            coordinates.setFromSpherical(spherical).add(center);
            camera.position.copy(coordinates);
            controls.target.copy(center);
            controls.update();
        }
    });
}