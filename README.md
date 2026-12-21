# 沈佳乐 · 星空个人作品集

我把自己的两种兴趣放在了同一个网站里。一条是硬件，从八档可编程增益放大器的电路、仿真和版图，到开发板上的触屏操作；另一条是音乐影像，从耳机里的《Solace》，到一部用十二张发行封面串起来的 FEINT 短片。想了解我具体做过什么，可以直接看项目里的图、录像和个人分工。

**[打开作品集](https://jiale-shen-portfolio.surge.sh/)** · [直接看项目与实践](https://jiale-shen-portfolio.surge.sh/#projects) · [下载完整项目源码 ZIP](https://github.com/3535348582-prog/jiale-portfolio/archive/refs/heads/main.zip)

## 先看哪件作品

以下材料可以直接在 GitHub 打开。完整的项目背景、个人职责和结果收录在[八个项目的原始档案](case_studies.json)中。

| 作品 | 我做了什么，可以看什么 |
| --- | --- |
| 八档可编程增益放大器 | 本科毕设。先看[原理图](project-assets/pga-schematic.jpg)里的电路结构，再对照[交流仿真曲线](project-assets/pga-ac.jpg)和[版图](project-assets/pga-layout.jpg)，看增益控制从设计走到实现。 |
| FEINT — INTO THE UNIVERSE | 我从自己的聆听经历出发，确定封面顺序、叙事节奏和成片反馈。看[成片封面](project-assets/feint-cover.jpg)、[封面集合](project-assets/feint-archive.jpg)，或打开[34 秒竖屏成片](https://jiale-shen-portfolio.surge.sh/assets/feint-solace-4k-web.mp4)。 |
| 非遗公益活动采访与视频制作 | 参与现场记录，负责采访与视频剪辑。网站播放器将三个章节接成一条约十分钟的时间线，可以从中途继续看。[采访现场](project-assets/heritage-interview.jpg) |
| 两级运放与基准源版图实践 | 课程中的模拟电路与版图练习。两张图分别展示[两级运放](project-assets/analog-opamp.jpg)和[基准源](project-assets/analog-reference.jpg)，方便对照布局。 |
| 触屏开发板多媒体功能实践 | 参与功能检查，记录从滑动解锁到相册、音乐、视频界面的实物操作。[解锁画面](project-assets/frame-unlock.jpg) · [完整操作录像](media/embedded-demo-full.mp4) |
| 团团 · 多状态动画角色资产 | 提出角色造型和动作要求，逐轮检查不同动作里角色是否认得出来。[角色外观](project-assets/pet-look.png) · [动作集合](project-assets/pet-actions.jpg) |
| 学习与求职任务管理工作流 | 整理资料、截止日期与优先级，根据实际进度修正安排。[工作流图](project-assets/notion-workflow.svg) |
| 收音机装配与基础硬件训练 | 参与装配、手工焊接与基础连接检查，整理操作过程。[装配流程](project-assets/radio-flow.svg) |

## 网站怎么逛

首次打开选择「以访客身份进入」。首页的「直达作品」一次点击就到「项目与实践」。「看 FEINT」有单独入口。只有想探索太阳系时，才需要在「浏览模式」里选择「行星观览」。

入口包含访客星座转场与站主金狮转场，首页地球旁有动态光流。正式站在站主验证期间预载金狮视频，重复访问可复用浏览器缓存。普通访客无需下载金狮视频。GitHub 构建未附带视频时，自动使用独立资源域。离线部署可生成完整的四份视频。也可在模板中用 `data-lion-video-base` 指定素材地址。详见[生成脚本与素材说明](tools/README-8893.md)。

### 太阳系与行星近观

从太阳出发，依次到水星、金星、地球、火星、木星、土星、天王星和海王星。用左右箭头逐颗切换；打开「星图工具 → 太阳系全景」可以拖动、缩放，返回后接着看刚才选中的天体。行星按距太阳的轨道次序排列，特写大小和镜头间距按屏幕构图调整。

在单颗行星上打开「行星近观」。拖动球面转向，点选想看的位置使它居中；桌面用滚轮，手机用双指缩放。可以暂停自转观察，按「全貌」回到完整球体。地球旁的月球也能单独打开。

以地球为例，放大海岸线后切换带云外观与无云地表，两层沿用同一位置和倍率。金星可从大气外观切到雷达图，两颗冰巨行星也提供外观与观测层。读图时尤其要留意数据覆盖和原始分辨率：月面坑缘的侧光来自测高数据，外行星主要呈现大气云带。每颗天体的影像来源、采样宽度、颜色处理和缺测区处理见[近观器影像说明](assets/listening-orbit/surfaces/SOURCES.md)。

### 流浪地球航程

在首页地球旁选择「流浪地球航程」，沿九个航段从太阳系出发，经过木星前往比邻星。可以选择 1× 或 1.5×、暂停、拖动时间轴、输入航行年份，并在木星交会时切换视角。S、J、L 发动机站阵固定在地球不同经度，画面中的三面总览会随航显示。具体年表、推进状态和模型假设见[航程说明](流浪地球航程说明.md)。

### FEINT、钢琴与视频

「看 FEINT」进入唱片封面序列。《Solace》的封面先随玻璃碎片转到正面，中央减速让人看清，再从近处掠过，把视线交给下一片。尾章停在成片封面，可选「播放 FEINT 原片」或「全部项目」。原片为 2160 × 3840 的竖屏音乐影像，时长 34.03 秒。首页的钢琴是单独的可展开乐器，FEINT 通过视频播放原配乐。

站内的「视频作品」还可以看开发板实录、非遗采访和剧情剪辑。非遗采访开头已剪去约 0.37 秒并调整音频接缝，三个章节共用同一条进度轴。

### 留言与个人经历

访客可以填写昵称、选择星座，发布留言、回复、提及昵称和点赞。匿名身份保存在当前浏览器中，清除浏览器数据后会失去原身份的删除权限。站主入口有单独的邮箱验证。教育、实习、获奖和旅行记录可以从站内导航独立进入，手机上使用折叠菜单。

## 下载并在本地运行

下载页首的完整源码 ZIP 并解压，或用 Git 获取仓库。进入同时含有 `build_portfolio.py` 和 `template.html` 的目录。网站前台只需要 Python 3.10 或更高版本及其标准库。

```sh
git clone https://github.com/3535348582-prog/jiale-portfolio.git
cd jiale-portfolio
python build_portfolio.py
python serve_range.py --port 8796 --bind 127.0.0.1
```

浏览器打开 [http://127.0.0.1:8796/](http://127.0.0.1:8796/)。如果使用 ZIP，从上面两条 Python 命令开始。Windows 也可以在首次构建后双击[启动网站.bat](启动网站.bat)；它会直接提供现有的 `dist/`。修改内容后重新运行构建命令，再刷新页面。

要检查视频能否从中途拖动播放，运行 `python serve_range.py --selftest`。它会启动临时本地服务，向 FEINT 视频请求第 100 至 199 字节。输出 `206`、`body-bytes 100` 和 `PASS` 表示分段读取正常。

## 源代码和素材在哪里

| 想修改的内容 | 从哪里开始 |
| --- | --- |
| 首屏入口、章节和导航 | [主页面模板](template.html)、[首页交互](_home.js)、[首页样式](_home.css)。构建脚本把独立样式和脚本注入模板。 |
| 项目文字、角色分工和证据 | [项目档案](case_studies.json)按项目 ID 组织；[图片索引](case_assets.json)把素材名映射到[项目素材目录](project-assets/)。教育、经历和旅行等内容也涉及[个人资料](personal_data.json)及模板内文案。 |
| 行星、月面和高清近观 | [球面查看器](assets/listening-orbit/globe-explorer.js)、[高清细节加载](assets/listening-orbit/surface-detail.js)、[近观图集](assets/listening-orbit/surfaces/)和[基础行星纹理](planet-textures/)。 |
| 流浪地球航程 | [航程说明](流浪地球航程说明.md)、[页面分片](assets/voyage-parts/)、[构建脚本](build_portfolio.py)和[首页接入脚本](assets/listening-orbit/earth-voyage-host.js)。构建脚本校验并重组航程页面。 |
| FEINT 碎片、滚动节奏和尾章 | [镜片与封面顺序](assets/mirror/glass.js)、[章节时间轴](assets/mirror/chapter.js)、[章节样式](assets/mirror/chapter.css)和[尾章封面](assets/mirror/feint-film-cover.jpg)。 |
| 视频、封面和章节定位 | [网页播放文件](media/)、[播放器](media_player_v2.js)和[构建脚本](build_portfolio.py)。更换分段视频时，一起核对时长、章节偏移和字幕提示；FEINT 沿用内部项目 ID `box`，已有链接用它定位成片。 |
| 钢琴与手机布局 | [钢琴交互](_piano_compact.js)、[钢琴样式](_piano_compact.css)和[移动端样式](_mobile_readability.css)。 |
| 留言前后台 | [公开 API 地址配置](guestbook.config.json)、[前台留言逻辑](_anonymous_comments.js)、[后台源码及部署说明](comment-service/README.md)。后台使用 Cloudflare Worker 与 D1，独立运行；公开留言和站主凭据由线上服务保存或管理。 |
| 历史公开下载 | [历史下载目录](assets/release-downloads/)保存两份更新 ZIP 及对应的 SHA-256 清单。构建会原样复制到站点根目录，旧下载地址仍然有效。 |

## 构建与发布

[构建脚本](build_portfolio.py)读取模板、项目档案和素材，生成 `dist/index.html`，将播放器、图片、纹理、视频和下载文件写到发布路径。仓库根目录的 `build_manifest.json` 是构建摘要，其中包含首页的 SHA-256、项目数和视频数。

GitHub 的 [Build portfolio 工作流](.github/workflows/build.yml)用 Python 3.12 构建，并上传名为 `portfolio-dist` 的完整静态站点。打开 [Actions 构建记录](https://github.com/3535348582-prog/jiale-portfolio/actions/workflows/build.yml)，选择成功运行，在 **Artifacts** 下载。发布到 Surge 时，以 `dist/` 为站点根目录，目标域名保存在 [CNAME](CNAME)。推送源码、生成 GitHub 构建包和发布到正式域名是三个独立步骤。

## 素材使用

FEINT 短片是个人音乐致意作品。配乐为 Feint 与 Laura Brehm 的《Solace》，唱片封面、音乐和现场演出影像各有其权利人。引用行星图像或复用作品素材前，请查阅[第三方素材、来源及使用范围](THIRD_PARTY_NOTICES.md)和[行星影像署名](planet-textures/ATTRIBUTION.txt)。
