<template>
  <div></div>
</template>

<script setup>
import { onMounted } from 'vue';

import { fetchClasses } from '../utils/api';

onMounted(async () => {
  const classes = await fetchClasses();
  if (classes.length > 0) {
    window.location.href = `/rank/${encodeURIComponent(classes[0])}`;
    return;
  }
  window.location.href = '/';
});
</script>
