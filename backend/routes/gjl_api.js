/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 全部 /api 路由
 */
const express = require('express');
const { gjl_auth, gjl_adminOnly } = require('../middleware/gjl_auth');

const gjl_authController = require('../controllers/gjl_auth_controller');
const gjl_songController = require('../controllers/gjl_song_controller');
const gjl_playlistController = require('../controllers/gjl_playlist_controller');
const gjl_favoriteController = require('../controllers/gjl_favorite_controller');
const gjl_aiController = require('../controllers/gjl_ai_controller');
const gjl_adminController = require('../controllers/gjl_admin_controller');

const gjl_router = express.Router();

/* 公开接口 */
gjl_router.get('/captcha', gjl_authController.gjl_captcha);
gjl_router.get('/categories', gjl_playlistController.gjl_categoryList);

gjl_router.get('/songs/hot', gjl_songController.gjl_hot);
gjl_router.get('/songs/search', gjl_songController.gjl_search);
gjl_router.get('/songs', gjl_songController.gjl_list);
gjl_router.get('/songs/:id/related', gjl_songController.gjl_related);
gjl_router.get('/songs/:id', gjl_songController.gjl_detail);

gjl_router.get('/playlists', gjl_playlistController.gjl_playlistList);
gjl_router.get('/playlists/:id', gjl_playlistController.gjl_playlistDetail);

/* 用户与登录 */
gjl_router.post('/user/register', gjl_authController.gjl_register);
gjl_router.post('/user/login', gjl_authController.gjl_login);

/* 需登录 */
gjl_router.post('/user/logout', gjl_auth, gjl_authController.gjl_logout);
gjl_router.get('/user/profile', gjl_auth, gjl_authController.gjl_profile);
gjl_router.put('/user/profile', gjl_auth, gjl_authController.gjl_updateProfile);

gjl_router.get('/favorites', gjl_auth, gjl_favoriteController.gjl_list);
gjl_router.post('/favorites', gjl_auth, gjl_favoriteController.gjl_add);
gjl_router.delete('/favorites/:songId', gjl_auth, gjl_favoriteController.gjl_remove);

/* AI 客服 */
gjl_router.post('/ai/chat', gjl_aiController.gjl_chatHandler);

/* 后台接口：统一登录 + 管理员校验 */
gjl_router.use('/admin', gjl_auth, gjl_adminOnly);

gjl_router.get('/admin/stats/overview', gjl_adminController.gjl_statsOverview);
gjl_router.get('/admin/categories', gjl_adminController.gjl_categories);

gjl_router.get('/admin/songs', gjl_adminController.gjl_songList);
gjl_router.get('/admin/songs/:id', gjl_adminController.gjl_songDetail);
gjl_router.post('/admin/songs', gjl_adminController.gjl_songCreate);
gjl_router.put('/admin/songs/:id', gjl_adminController.gjl_songUpdate);
gjl_router.delete('/admin/songs/:id', gjl_adminController.gjl_songRemove);

gjl_router.get('/admin/playlists', gjl_adminController.gjl_playlistList);
gjl_router.get('/admin/playlists/:id', gjl_adminController.gjl_playlistDetail);
gjl_router.post('/admin/playlists', gjl_adminController.gjl_playlistCreate);
gjl_router.put('/admin/playlists/:id', gjl_adminController.gjl_playlistUpdate);
gjl_router.delete('/admin/playlists/:id', gjl_adminController.gjl_playlistRemove);

gjl_router.get('/admin/users', gjl_adminController.gjl_userList);
gjl_router.post('/admin/users', gjl_adminController.gjl_userCreate);
gjl_router.put('/admin/users/:id', gjl_adminController.gjl_userUpdate);
gjl_router.delete('/admin/users/:id', gjl_adminController.gjl_userRemove);

module.exports = gjl_router;
