import { createRouter, createWebHistory } from 'vue-router';
import Home from './pages/Home.vue';
import Play from './pages/Play.vue';
import Rank from './pages/Rank.vue';
import Admin from './pages/Admin.vue';
import AdminLogin from './pages/AdminLogin.vue';
import RankRedirect from './pages/RankRedirect.vue';

const routes = [
  { path: '/', component: Home },
  { path: '/play', component: Play },
  { path: '/rank', component: RankRedirect },
  { path: '/rank/:className', component: Rank },
  { path: '/admin', component: Admin },
  { path: '/admin/login', component: AdminLogin },
  { path: '/:pathMatch(.*)*', redirect: '/' }
];

export default createRouter({
  history: createWebHistory(),
  routes
});
