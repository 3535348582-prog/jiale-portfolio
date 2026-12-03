# 8893 入场与地球光流素材

- `build_charge_leo.py` 从 `tools/artwork/leo-charge-air.png` 生成无声狮子入场素材，写入 `assets/listening-orbit/entry-art/`；需要 Python、NumPy、OpenCV、Pillow 和本机可调用的 FFmpeg。144 fps 是源素材帧率；实际播放受显示器刷新率和设备性能影响。
- `build_earth_wake.py` 生成地球光流图集，写入 `assets/listening-orbit/`；需要 Python、NumPy、OpenCV 和 Pillow。
- 入场逻辑见 `assets/listening-orbit/entry-flight.js`，通过脚本标签的可选 `data-lion-video-base` 指定狮子 MP4 目录；不设置时使用站点同源路径。图像及字体始终从主站加载。两套素材署名分别见 `assets/listening-orbit/entry-art/CREDITS.txt`、`zodiac-song-LICENSE.txt`。
- 按项目要求狮子 MP4 不上传 GitHub；正式站从独立资源域加载。自行部署时，需在同源目录生成素材，或设置 `data-lion-video-base` 指向可访问的素材目录。
- 离线生成脚本计算开销较大，重新生成会覆盖对应输出；上线资源应根据目标环境单独发布。光流为视觉特效，不是物理喷流模拟。
