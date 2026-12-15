# 我们的圣诞树

用 Three.js 和 Node.js 制作的互动圣诞树。旋转树身，点一下让星光和礼盒散开，拆开礼盒就能读到祝福、看到照片。也可以选一个空盒子，放进自己的照片或内置明信片。

## 本地运行

安装 Node.js 22 或更高版本，在项目根目录运行以下命令。

```sh
node server.cjs
```

打开 [本机预览](http://127.0.0.1:1225/)。仓库包含已构建的页面、服务和手势模型，直接预览无需安装依赖。Windows 用户可双击「启动共享版.cmd」向同一局域网的朋友分享。

## 修改源码

首次开发时执行 `npm ci`。修改源码后重新构建并启动服务。

```sh
npm run build
npm start
```

| 文件 | 用途 |
| --- | --- |
| `src/scene.js`、`src/art.js`、`src/layout.js` | 3D 建模、材质、灯光动画和礼盒位置 |
| `src/app.js`、`src/page.html`、`src/cards.json` | 页面交互、相册和内置明信片 |
| `src/gestures.js`、`public/hand/` | 手势交互和 MediaPipe 运行资源 |
| `src/server.js` | 照片上传、礼盒、相册权限和数据保存 |
| `build.cjs` | 生成 `public/index.html` 和 `server.cjs` |

## 分享与隐私

本机预览默认只监听回环地址。上传内容和邀请码默认保存在 `private/`，可以用 `DATA_DIR` 指定仓库外的存储目录。部署时请单独备份数据目录，避免将它作为静态资源对外提供。

线上版启用相册管理后，访客可以拆礼盒查看照片。完整相册开放前，个人相册只显示这台浏览器已拆到的照片。请仅上传愿意与其他访客分享的内容。本地版默认关闭相册管理。

手势操作、局域网分享和 Docker 部署详见[使用说明](使用说明.md)。

## 开源许可

本项目的原创代码采用 [ISC 许可证](LICENSE)。第三方代码、模型和字体沿用各自的许可。仓库附有 [Three.js](Three-License.txt)、[MediaPipe Tasks Vision 运行库](MediaPipe-License.txt)、[jpeg-js](JPEG-License.txt)、[二维码生成库](QR-License.txt) 和 [Great Vibes 字体](Font-License.txt) 的许可文本。
