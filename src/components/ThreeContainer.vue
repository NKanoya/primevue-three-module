<script setup lang="ts">
import RotateButtons from "@/components/RotateButtons.vue";
import { ref, onMounted, onUnmounted } from 'vue';
import { ThreeScene } from '../render/ThreeScene.ts';

const threeContainer = ref<HTMLElement | null>(null);
const world= ref(null);


onMounted(() => {
    if (threeContainer.value) {
        world.value = new ThreeScene(threeContainer.value, '/sample.glb');
        window.addEventListener('resize', () => world.value?.onResize());
    }
});

onUnmounted(() => {
    world.value?.destroy();
    window.removeEventListener('resize', () => world.value?.onResize());
});
</script>

<template>
    <div class="three-container">
        <div ref="threeContainer" id="three-container" class="three-wrapper"></div>
        <RotateButtons :world="world" />
    </div>
</template>

<style scoped>
.three-container {
    position: relative;
    width: 80vw;
    height: 70vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #e0e0e0;
    border-radius: 1.5rem;
}

.three-wrapper {
    width: 100%;
    height: 100%;
    position: absolute;
}
</style>