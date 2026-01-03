<template>
  <img 
    :src="logoSrc" 
    alt="Logo" 
  >
</template>

<script setup>
import logoImage from '~/assets/logo.png';

const logoSrc = logoImage;
</script>