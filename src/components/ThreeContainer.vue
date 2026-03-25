<script setup>

import RotateButtons from "@/components/RotateButtons.vue";
</script>

<template>
    <div class="three-container">
        <RotateButtons />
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
</style>