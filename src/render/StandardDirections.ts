import * as THREE from "three";


type StandardDirectionsKey = 'north' | 'east' | 'south' | 'west';

export class StandardDirection {

    private direction: StandardDirectionsKey;

    constructor(direction: StandardDirectionsKey) {
        this.direction = direction;
    }

    public left = () : void => {
        const hash = {
            'north': 'east' as StandardDirectionsKey,
            'west': 'north' as StandardDirectionsKey,
            'south': 'west' as StandardDirectionsKey,
            'east': 'south' as StandardDirectionsKey,
        };
        this.direction = hash[this.direction];
    }

    public right = () : void => {
        const hash= {
            'north': 'west' as StandardDirectionsKey,
            'west': 'south' as StandardDirectionsKey,
            'south': 'east' as StandardDirectionsKey,
            'east': 'north' as StandardDirectionsKey,
        };
        this.direction = hash[this.direction];
    }

    public setDirection(direction: StandardDirectionsKey) : void {
        this.direction = direction;
    }

    public getDirection() {
        return this.direction;
    }

    static getDirectionVector = (standardDirction: StandardDirection) => {
        switch(standardDirction.getDirection()) {
            case 'east':  return new THREE.Vector3(1, 0, 0);
            case 'north': return new THREE.Vector3(0, 0, 1);
            case 'west':  return new THREE.Vector3(-1, 0, 0);
            case 'south': return new THREE.Vector3(0, 0, -1);
        }
    }

    static getDirection = (from: THREE.Vector3, to: THREE.Vector3) : StandardDirection => {
        // 计算从 from 指向 to 的水平方向向量
        const dir = new THREE.Vector3().subVectors(to, from);
        dir.y = 0;                     // 忽略垂直分量
        if (dir.length() === 0) return new StandardDirection('north'); // 两点重合

        dir.normalize();

        // 定义四个基本方向（东、北、西、南）
        const east = new THREE.Vector3(1, 0, 0);
        const north = new THREE.Vector3(0, 0, 1);
        const west = new THREE.Vector3(-1, 0, 0);
        const south = new THREE.Vector3(0, 0, -1);

        const directions = [east, north, west, south];
        const names : StandardDirectionsKey[] = ['east', 'north', 'west', 'south'];

        // 计算点积，取最大值对应的方向
        let maxDot = -Infinity;
        let bestIndex = 0;
        directions.forEach((d, i) => {
            const dot = dir.dot(d);
            if (dot > maxDot) {
                maxDot = dot;
                bestIndex = i;
            }
        });

        return new StandardDirection(names[bestIndex]);
    }
}