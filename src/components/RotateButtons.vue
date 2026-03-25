<script setup lang="ts">
import ButtonGroup from "primevue/buttongroup";
import Button from "primevue/button";
import {ThreeScene} from "@/render/ThreeScene";

const props = defineProps<{
    world: any;
}>();
</script>

<template>
    <div class="inner-panel left-bottom">
        <ButtonGroup>
            <Button label="轴测" size="small" @click="world?.setCameraDirectionMode('align')" icon="pi pi-eye" />
            <Button label="面北" size="small" @click="world?.setCameraDirectionMode('north')" icon="pi pi-compass" />
            <Button label="左面" size="small" @click="world?.setCameraDirectionMode('left')" icon="pi pi-arrow-left" />
            <Button label="右面" size="small" @click="world?.setCameraDirectionMode('right')" icon="pi pi-arrow-right" />
            <Button label="俯视" size="small" @click="world?.setCameraDirectionMode('down')" icon="pi pi-arrow-circle-down" />
        </ButtonGroup>
    </div>
</template>

<style scoped>
.inner-panel {
    position: absolute;
    /*transform: translateX(-50%);*/
    z-index: 10;
    display: block;
}

.left-bottom {
    bottom: 30px;
    left: 30px;
}
</style>