# dp-yang — yang.dimchen.com 像素小农舍

线上：<https://yang.dimchen.com>（kafu 静态 nginx，vhost `yang.dimchen.com.conf`）。设计见 `DESIGN.md`，迭代记录 `ROUNDS.md`。

- 零构建：`index.html` + `tokens.css`/`style.css` + `js/`（像素场景按季节、昼夜重画）+ `data/links.js`。字体 Fusion Pixel 12px（OFL，子集化）。
- **家庭出游**不在仓库里：`family/`（`trips.js` + 照片）被 gitignore，只放服务器。nginx 对 `/family/` 校验 cookie `yfam`，错了 403，并限速。照片上传前去 EXIF/GPS。
- 部署：`rsync` 除 tools/DESIGN/ROUNDS 外的文件到 `/var/www/yang.dimchen.com/`；`family/` 单独同步。
- 星露谷风格致敬，像素图全部自绘，不用原作素材。
