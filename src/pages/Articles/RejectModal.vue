<template>
    <div v-if="modelValue" class="modal-backdrop">
        <div class="modal-box">
            <h5 class="modal-title mb-3">{{ title }}</h5>
            <slot />
            <div class="d-flex justify-content-end mt-4">
                <button class="btn btn-secondary mr-2" @click="$emit('close')">Cancel</button>
                <button class="btn btn-danger" @click="$emit('submit')">Submit</button>
            </div>
        </div>
    </div>
</template>

<script setup>
defineProps({
    title: String,
    modelValue: Boolean
})
defineEmits(['close', 'submit'])
</script>

<style scoped>
.modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}

.modal-box {
    background: white;
    padding: 2rem;
    border-radius: 8px;
    min-width: 400px;
}
</style>
