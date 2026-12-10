-- 姓名：葛佳磊 | 学号：24001010612 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 汽水音乐数据库导出文件（可直接在新机器重建）
-- 数据库：soda_music　字符集：utf8mb4

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `soda_music` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `soda_music`;

DROP TABLE IF EXISTS `gjl_token`;
DROP TABLE IF EXISTS `gjl_favorite`;
DROP TABLE IF EXISTS `gjl_playlist_song`;
DROP TABLE IF EXISTS `gjl_song`;
DROP TABLE IF EXISTS `gjl_playlist`;
DROP TABLE IF EXISTS `gjl_category`;
DROP TABLE IF EXISTS `gjl_user`;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `gjl_user` (
  `gjl_id` INT PRIMARY KEY AUTO_INCREMENT,
  `gjl_username` VARCHAR(50) NOT NULL UNIQUE,
  `gjl_password` VARCHAR(100) NOT NULL,
  `gjl_nickname` VARCHAR(50) NOT NULL,
  `gjl_avatar` VARCHAR(255) DEFAULT '',
  `gjl_email` VARCHAR(100) DEFAULT '',
  `gjl_role` ENUM('user','admin') DEFAULT 'user',
  `gjl_status` TINYINT DEFAULT 1,
  `gjl_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `gjl_category` (
  `gjl_id` INT PRIMARY KEY AUTO_INCREMENT,
  `gjl_name` VARCHAR(50) NOT NULL,
  `gjl_icon` VARCHAR(100) DEFAULT '',
  `gjl_sort` INT DEFAULT 0,
  `gjl_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `gjl_playlist` (
  `gjl_id` INT PRIMARY KEY AUTO_INCREMENT,
  `gjl_title` VARCHAR(100) NOT NULL,
  `gjl_subtitle` VARCHAR(200) DEFAULT '',
  `gjl_cover` VARCHAR(255) DEFAULT '',
  `gjl_tags` VARCHAR(100) DEFAULT '',
  `gjl_play_count` INT DEFAULT 0,
  `gjl_description` TEXT,
  `gjl_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `gjl_song` (
  `gjl_id` INT PRIMARY KEY AUTO_INCREMENT,
  `gjl_title` VARCHAR(100) NOT NULL,
  `gjl_artist` VARCHAR(100) NOT NULL,
  `gjl_album` VARCHAR(100) DEFAULT '',
  `gjl_category_id` INT,
  `gjl_cover` VARCHAR(255) DEFAULT '',
  `gjl_duration` INT DEFAULT 0,
  `gjl_plays` INT DEFAULT 0,
  `gjl_description` TEXT,
  `gjl_lyric` TEXT,
  `gjl_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_song_category` FOREIGN KEY (`gjl_category_id`) REFERENCES `gjl_category` (`gjl_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `gjl_playlist_song` (
  `gjl_id` INT PRIMARY KEY AUTO_INCREMENT,
  `gjl_playlist_id` INT NOT NULL,
  `gjl_song_id` INT NOT NULL,
  `gjl_seq` INT DEFAULT 0,
  UNIQUE KEY `uk_playlist_song` (`gjl_playlist_id`, `gjl_song_id`),
  CONSTRAINT `fk_ps_playlist` FOREIGN KEY (`gjl_playlist_id`) REFERENCES `gjl_playlist` (`gjl_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ps_song` FOREIGN KEY (`gjl_song_id`) REFERENCES `gjl_song` (`gjl_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `gjl_favorite` (
  `gjl_id` INT PRIMARY KEY AUTO_INCREMENT,
  `gjl_user_id` INT NOT NULL,
  `gjl_song_id` INT NOT NULL,
  `gjl_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_user_song` (`gjl_user_id`, `gjl_song_id`),
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`gjl_user_id`) REFERENCES `gjl_user` (`gjl_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_song` FOREIGN KEY (`gjl_song_id`) REFERENCES `gjl_song` (`gjl_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `gjl_token` (
  `gjl_id` INT PRIMARY KEY AUTO_INCREMENT,
  `gjl_token` VARCHAR(64) NOT NULL UNIQUE,
  `gjl_user_id` INT NOT NULL,
  `gjl_expire_at` DATETIME NOT NULL,
  `gjl_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_token_user` FOREIGN KEY (`gjl_user_id`) REFERENCES `gjl_user` (`gjl_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 分类测试数据（9 条）
INSERT INTO `gjl_category` (`gjl_id`, `gjl_name`, `gjl_icon`, `gjl_sort`, `gjl_created_at`) VALUES
(1, '推荐', 'recommend', 1, '2026-12-01 09:00:00'),
(2, '流行', 'pop', 2, '2026-12-01 09:00:00'),
(3, '电子', 'electronic', 3, '2026-12-01 09:00:00'),
(4, '摇滚', 'rock', 4, '2026-12-01 09:00:00'),
(5, '民谣', 'folk', 5, '2026-12-01 09:00:00'),
(6, '说唱', 'rap', 6, '2026-12-01 09:00:00'),
(7, '爵士', 'jazz', 7, '2026-12-01 09:00:00'),
(8, '古风', 'chinoiserie', 8, '2026-12-01 09:00:00'),
(9, '治愈', 'healing', 9, '2026-12-01 09:00:00');

-- 用户测试数据（8 条，密码均为 bcrypt 密文）
INSERT INTO `gjl_user` (`gjl_id`, `gjl_username`, `gjl_password`, `gjl_nickname`, `gjl_avatar`, `gjl_email`, `gjl_role`, `gjl_status`, `gjl_created_at`) VALUES
(1, 'admin', '$2b$10$/eo7KdHSlJlW38LOK5XY7eiXAZmD.7dIQPilGXwylwKKIHPTkblOK', '汽水管理员', '', 'admin@soda.cn', 'admin', 1, '2026-12-01 10:00:00'),
(2, 'gjl', '$2b$10$wmR9ji2XXrm5iWlQOkku/OXMifR2PIvlVXz9GnBHRHELCkLbx6pjO', '葛佳磊', '', 'gjl@stu.cn', 'user', 1, '2026-12-02 10:00:00'),
(3, 'xiaoxia', '$2b$10$wmR9ji2XXrm5iWlQOkku/OXMifR2PIvlVXz9GnBHRHELCkLbx6pjO', '小小夏', '', 'xiaoxia@stu.cn', 'user', 1, '2026-12-03 10:00:00'),
(4, 'chenmo', '$2b$10$wmR9ji2XXrm5iWlQOkku/OXMifR2PIvlVXz9GnBHRHELCkLbx6pjO', '陈默', '', 'chenmo@stu.cn', 'user', 1, '2026-12-03 11:00:00'),
(5, 'suhe', '$2b$10$wmR9ji2XXrm5iWlQOkku/OXMifR2PIvlVXz9GnBHRHELCkLbx6pjO', '苏禾', '', 'suhe@stu.cn', 'user', 1, '2026-12-04 10:00:00'),
(6, 'linwan', '$2b$10$wmR9ji2XXrm5iWlQOkku/OXMifR2PIvlVXz9GnBHRHELCkLbx6pjO', '林晚', '', 'linwan@stu.cn', 'user', 1, '2026-12-05 10:00:00'),
(7, 'dianziyang', '$2b$10$wmR9ji2XXrm5iWlQOkku/OXMifR2PIvlVXz9GnBHRHELCkLbx6pjO', '电子羊', '', 'dianzi@stu.cn', 'user', 1, '2026-12-06 10:00:00'),
(8, 'heijiao', '$2b$10$wmR9ji2XXrm5iWlQOkku/OXMifR2PIvlVXz9GnBHRHELCkLbx6pjO', '黑胶少年', '', 'heijiao@stu.cn', 'user', 1, '2026-12-07 10:00:00');

-- 歌单测试数据（9 条）
INSERT INTO `gjl_playlist` (`gjl_id`, `gjl_title`, `gjl_subtitle`, `gjl_cover`, `gjl_tags`, `gjl_play_count`, `gjl_description`, `gjl_created_at`) VALUES
(1, '夏日通勤歌单', '把热浪关在耳机外面', '/images/cover-1.jpg', '流行,夏日', 12800, '适合骑车、地铁和傍晚散步的轻快旋律。', '2026-12-01 12:00:00'),
(2, '深夜写代码', '霓虹与键盘一起呼吸', '/images/cover-2.jpg', '电子,深夜', 9600, '低频稳定、不抢注意力，陪你熬过 deadline。', '2026-12-02 12:00:00'),
(3, '城市慢镜头', '给匆忙的地铁按个暂停', '/images/cover-3.jpg', '流行,治愈', 7300, '把城市调成 0.5 倍速，慢慢走也来得及。', '2026-12-03 12:00:00'),
(4, '山野与远方', '去没有天花板的地方', '/images/cover-4.jpg', '摇滚,民谣', 5400, '公路、山海和自由，适合周末出发。', '2026-12-04 12:00:00'),
(5, '老唱片房间', '旧时光有颗粒感', '/images/cover-5.jpg', '民谣,复古', 4300, '木吉他、雨声和一点旧磁带的噪声。', '2026-12-05 12:00:00'),
(6, '说唱自习室', '把作业写成 flow', '/images/cover-6.jpg', '说唱,学习', 3800, '节奏感强但不吵，图书馆也能戴耳机听。', '2026-12-06 12:00:00'),
(7, '爵士小酒馆', '萨克斯风里的夜晚', '/images/cover-7.jpg', '爵士,夜晚', 3100, '慵懒的萨克斯和低音贝斯，适合睡前放松。', '2026-12-07 08:00:00'),
(8, '古风渡口', '一叶扁舟入画来', '/images/cover-8.jpg', '古风,国风', 2900, '琵琶、竹笛与弦乐交织，把故事唱成山水。', '2026-12-07 09:00:00'),
(9, '治愈电波', '给情绪一个软着陆', '/images/cover-1.jpg', '治愈,轻音乐', 2600, '没有歌词也没关系，让旋律把心慢慢放平。', '2026-12-07 10:00:00');

-- 歌曲测试数据（12 条）
INSERT INTO `gjl_song` (`gjl_id`, `gjl_title`, `gjl_artist`, `gjl_album`, `gjl_category_id`, `gjl_cover`, `gjl_duration`, `gjl_plays`, `gjl_description`, `gjl_lyric`, `gjl_created_at`) VALUES
(1, '夏日晚风', '林晚', '夏日限定', 2, '/images/cover-1.jpg', 214, 12800, '把傍晚的风、单车铃声和汽水气泡写进旋律，是夏天最轻的一段副歌。', '晚风把影子吹得好长\n便利店的灯刚刚点亮\n你说夏天不用太匆忙\n一口汽水就够我们去远方', '2026-12-01 13:00:00'),
(2, '霓虹脉冲', '电子羊', '夜行模式', 3, '/images/cover-2.jpg', 198, 9600, '合成器铺出城市夜色的电波，适合深夜赶路和写代码时循环。', '霓虹在雨里闪烁\n心跳跟着低频回落\n把整座城市调成静音\n只剩脉冲陪我', '2026-12-02 13:00:00'),
(3, '城市失眠', '陈默', '凌晨三点', 2, '/images/cover-3.jpg', 236, 8700, '关于凌晨三点还亮着的窗，以及那些没发出去的消息。', '凌晨三点的窗还亮着\n楼下的车灯偶尔经过\n我把想说的话折好\n放进明天的口袋', '2026-12-03 13:00:00'),
(4, '山海之间', '野径乐队', '远方', 4, '/images/cover-4.jpg', 252, 7300, '吉他墙一层层推高，唱给每个想翻过山看看海的人。', '山那边是不是海\n风从很远的地方来\n背上旧背包出发\n把答案留给路上', '2026-12-04 13:00:00'),
(5, '老街咖啡', '苏禾', '慢生活', 5, '/images/cover-5.jpg', 205, 6900, '木吉他加一点摇晃的节奏，像周末下午的老街和半杯拿铁。', '老街的咖啡还冒着热气\n猫在窗台上打盹\n日子慢一点也没关系\n我们又不赶时间', '2026-12-05 13:00:00'),
(6, '逆风生长', '黑胶少年', '少年说', 6, '/images/cover-6.jpg', 221, 15200, '说唱与鼓点一起顶上来，写给不认输的十七岁和二十岁。', '逆着风也要生长\n把质疑都变成鼓掌\n跌倒就拍拍灰尘\n下一段我自己开场', '2026-12-06 13:00:00'),
(7, '星河漫游', '电子羊', '夜行模式', 3, '/images/cover-7.jpg', 187, 11000, '轻盈的电子音色像失重，适合戴上耳机在校园里走一圈。', '沿着星河慢慢走\n把烦恼留在身后\n耳机里宇宙很大\n今晚不急着回头', '2026-12-01 14:00:00'),
(8, '雨落青瓦', '苏禾', '慢生活', 5, '/images/cover-8.jpg', 243, 5400, '雨声采样混进民谣编曲，安静到能听见屋檐滴水。', '雨落在青瓦上\n像谁轻轻在唱\n旧木门吱呀一声\n把童年放进来', '2026-12-05 14:00:00'),
(9, '热浪', '林晚', '夏日限定', 2, '/images/cover-2.jpg', 192, 8200, '比夏日更热的一首舞曲，副歌一响就想出门。', '热浪扑面而来\n把外套都留在昨天\n踩着节拍往前跑\n夏天就该这样', '2026-12-04 14:00:00'),
(10, '山海之间（Live）', '野径乐队', '现场', 4, '/images/cover-4.jpg', 268, 3200, '现场版保留了观众的合唱和吉他反馈，比录音室更野。', '山那边是不是海\n一起唱到声音沙哑\n风从很远的地方来\n今晚我们不回家', '2026-12-05 15:00:00'),
(11, '午夜电台', '陈默', '凌晨三点', 2, '/images/cover-3.jpg', 228, 4700, '像一档只播给失眠者的电台，温柔但克制。', '这里是午夜电台\n如果你还没睡\n把心事调成小声\n我陪你到天亮', '2026-12-06 15:00:00'),
(12, '少年说', '黑胶少年', '少年说', 6, '/images/cover-6.jpg', 210, 6100, '一段写给校园的 flow，关于课桌、球场和没写完的作业。', '课桌上刻着梦想\n球场上喊到沙哑\n作业明天再补吧\n青春先记这一笔', '2026-12-06 16:00:00');

-- 歌单歌曲关联（27 条）
INSERT INTO `gjl_playlist_song` (`gjl_playlist_id`, `gjl_song_id`, `gjl_seq`) VALUES
(1, 1, 1), (1, 9, 2), (1, 3, 3), (1, 7, 4),
(2, 2, 1), (2, 7, 2), (2, 11, 3),
(3, 3, 1), (3, 5, 2), (3, 8, 3),
(4, 4, 1), (4, 10, 2), (4, 8, 3),
(5, 5, 1), (5, 8, 2), (5, 1, 3),
(6, 6, 1), (6, 12, 2), (6, 9, 3),
(7, 5, 1), (7, 8, 2), (7, 11, 3),
(8, 4, 1), (8, 10, 2), (8, 1, 3),
(9, 3, 1), (9, 7, 2), (9, 8, 3);

-- 收藏测试数据（8 条）
INSERT INTO `gjl_favorite` (`gjl_user_id`, `gjl_song_id`, `gjl_created_at`) VALUES
(2, 1, '2026-12-06 18:00:00'),
(2, 2, '2026-12-06 18:05:00'),
(2, 6, '2026-12-06 18:10:00'),
(2, 7, '2026-12-06 18:15:00'),
(3, 1, '2026-12-06 19:00:00'),
(3, 9, '2026-12-06 19:05:00'),
(4, 3, '2026-12-06 20:00:00'),
(4, 11, '2026-12-06 20:05:00');

-- 演示 Token（8 条，7 天后过期；正式登录会生成随机 Token）
INSERT INTO `gjl_token` (`gjl_token`, `gjl_user_id`, `gjl_expire_at`, `gjl_created_at`) VALUES
('demo_token_admin_0000000000000000000000000001', 1, '2026-12-14 23:59:59', '2026-12-07 10:00:00'),
('demo_token_user_0000000000000000000000000001', 2, '2026-12-14 23:59:59', '2026-12-07 10:01:00'),
('demo_token_user_0000000000000000000000000002', 3, '2026-12-14 23:59:59', '2026-12-07 10:02:00'),
('demo_token_user_0000000000000000000000000003', 4, '2026-12-14 23:59:59', '2026-12-07 10:03:00'),
('demo_token_user_0000000000000000000000000004', 5, '2026-12-14 23:59:59', '2026-12-07 10:04:00'),
('demo_token_user_0000000000000000000000000005', 6, '2026-12-14 23:59:59', '2026-12-07 10:05:00'),
('demo_token_user_0000000000000000000000000006', 7, '2026-12-14 23:59:59', '2026-12-07 10:06:00'),
('demo_token_user_0000000000000000000000000007', 8, '2026-12-14 23:59:59', '2026-12-07 10:07:00');

SET FOREIGN_KEY_CHECKS = 1;
