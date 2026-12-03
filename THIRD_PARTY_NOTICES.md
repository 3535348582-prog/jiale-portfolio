# 素材来源与使用说明

本项目为个人作品展示。公开仓库不等于对其中全部图片、音频、视频和文档授予再分发许可。

- 行星纹理：Solar System Scope，具体来源与许可见 `planet-textures/ATTRIBUTION.txt`，发布版本同步保留在 `dist/assets/PLANET_TEXTURES_CREDITS.txt`。
- 星座连线数据：来源及 BSD 3-Clause 说明见 `assets/constellation-CREDITS.txt`。
- Three.js：遵循其 MIT 许可；原页面中保留库的版权说明。
- Cornfield Chase 音乐及专辑封面：权利归相应音乐、录音和美术权利人所有。本仓库没有单独附带第三方再分发授权。
- After Hours / The Weeknd 图像、演出记录及相关名称：权利归相应作者与权利人；此处仅用于个人演出经历展示，不暗示官方合作。
- 课程、实习、团队及视频片段：页面中的本人分工描述不转移原始素材或团队成果的权利。需要复用时请另行联系相应权利人。
- 作者照片、旅行记录、作品截图、AI 辅助角色与交互资产：用于作者个人作品集展示；如需转载或其他用途，请先联系作者。

尚未核实完整再分发授权的第三方素材不适用统一 MIT、CC0 等许可。本说明是素材边界记录，不取代原权利人的授权。

## FEINT 音乐影像

个人致意作品，非 Feint 官方宣传片。配乐为 Feint & Laura Brehm — Solace；发行封面归对应艺人与厂牌权利人。本次用于作者作品集展示，不对第三方音乐和封面授予再利用许可。

首屏静态地球图像 `assets/earth-portrait.webp` 以本项目已有的 Solar System Scope 地球昼面、夜面和云图重新投影与打光生成。原始纹理署名与许可见 [planet-textures/ATTRIBUTION.txt](planet-textures/ATTRIBUTION.txt)。

## FEINT 滚动片段（本地 Demo）

封面来自作者原有 FEINT 素材工程。12 张封面的曲名与发行页列于 [artwork.json](assets/listening-orbit/artwork.json)。片末画面截取自原站 34 秒成片。光带由该成片音轨的分段均方根振幅与程序化尘埃共同生成，星野为程序生成。参考站的图像与代码未用于页面。

八张行星封面使用 [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/) 的行星纹理（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)），经过球面投影、配色、颗粒与排版处理，仅用于此 Demo 的滚动导览。

太阳与行星系列使用上列 Solar System Scope 纹理重新投影与印刷调色。首屏飞船由 FEINT 4K 工程的 ShipGeometry 模型与表面材质渲染。结尾静帧来自作品第 21 秒。

坠镜章节本地包含 GSAP 3.13.0 和 ScrollTrigger，版权归 GreenSock 所有，见 [GSAP Standard License](https://gsap.com/standard-license/)。专辑图来源见 assets/listening-orbit/artwork.json。尾帧从本站 FEINT 原片实际解码。

入场星座插画基于 Stellarium 的 Modern 星座画，作者 Johan Meuris，衍生图像沿用 Free Art License。[原图、署名和处理说明](assets/listening-orbit/entry-art/CREDITS.txt)。
