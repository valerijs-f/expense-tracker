<template>
  <img 
    :src="logoSrc" 
    alt="Logo" 
  />
</template>

<script setup>
import logoImage from '~/assets/logo.png'; // Import from assets folder

const logoSrc = logoImage;
</script>