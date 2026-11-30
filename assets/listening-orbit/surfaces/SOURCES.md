# 近观器影像

球面总览、中级瓦片和精细瓦片取自同一套处理结果。宽度是交付图集的全球经向像素数。测高侧光、增强色、雷达亮度和多期合成均属于制图表达。

| 天体 | 影像与处理 |
| --- | --- |
| 月球 | 16,384 px。[NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) 的 LROC 反照率与 LOLA 64 px/deg 地形。半米单位换算后以局部坡度生成固定侧光。 |
| 水星 | 23,040 px。[MESSENGER MDIS 增强色全球图](https://astrogeology.usgs.gov/search/map/mercury_messenger_mdis_basemap_enhanced_color_global_mosaic_665m) 与 [USGS DEM v2，Becker 等](https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m)。降低增强色饱和度，依据测绘地形绘制侧光。NASA、JHU/APL、Carnegie Institution、USGS。 |
| 金星 | 18,432 px。[Magellan C3-MDIR](https://astrogeology.usgs.gov/search/map/venus_magellan_global_c3_mdir_mosaic_2025m)，雷达亮度经暖灰色映射，有效覆盖与雷达亮度分别采样。缺测条带使用邻域的平滑亮度示意，不提供该处的实测地形。NASA / JPL / USGS。 |
| 地球 | 21,600 px。[NASA Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/)，2004 年 7 月，含地形的全球合成图；海洋的低亮度蓝色作显示映射。高纬亮雪保留亮度余量，外观层在亮雪上降低静态云图的叠加权重。 |
| 火星 | 23,040 px。[USGS Viking 925 m](https://astrogeology.usgs.gov/search/map/mars_viking_global_color_mosaic_925m) 与 [MGS MOLA MEGDR](https://pds-geosciences.wustl.edu/missions/mgs/megdr.html)，64 px/deg，米制有符号高程绘制局部坡向。 |
| 四颗外行星 | [Hubble OPAL / NASA、ESA、STScI、OPAL 团队](https://archive.stsci.edu/hlsp/opal)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。采用木星 2024c、土星 2024a、天王星 2024a、海王星 2023a 的全球多滤镜合成。去掉多余的投影端点。天王星与海王星的观测层使用各滤镜共同覆盖的内部区域；不确定的彩边和缺测区平滑过渡到同纬带底色。全球显示宽度依次为 3,600、1,800、720 和 720 px。 |
| 太阳 | 11,520 px。[NASA SDO / HMI](https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/)，2024 年 5 月 6、10、15、19、24、28 日 12:00 UTC 的 4,096 px 连续谱日面像。按约 27.2753 日会合自转周期将近中央经线条带拼接，近似修正视纬和临边昏暗，再做暖色映射。活动区会随日期演化，拼接经度仅供浏览，极冠缺测处采用安静日面底色。 |

## 行星外观

金星、地球、天王星和海王星默认显示外观图，观测层按钮沿用当前转角、中心和倍率。金星外观采用 4,096 px 大气图；两颗冰巨行星采用 2,048 px 外观示意纹理，重新映射为低饱和青色与青蓝色。地球采用上表的 NASA 地表图，叠加 8,192 px 静态云图；云层与地表为组合显示。地球的外观与无云层使用相同的三级经纬图集。外观纹理和云层来自 [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/)，授权 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。

## 独立观测图

- [月面侧光，NASA SVS / LRO](https://svs.gsfc.nasa.gov/5187/)
- [Layered Swirls，NASA / JPL-Caltech / SwRI / MSSS，图像处理 Kevin M. Gill，CC BY](https://science.nasa.gov/photojournal/layered-swirls/)
- [The Rose，NASA / JPL-Caltech / Space Science Institute](https://science.nasa.gov/photojournal/the-rose/)
- [Uranus in Detail，Lawrence Sromovsky、Pat Fry、Heidi Hammel、Imke de Pater / University of Wisconsin–Madison](https://science.nasa.gov/resource/uranus-in-detail/)
- [Clouds of Neptune，NASA / JPL](https://www.nasa.gov/image-article/clouds-of-neptune/)
- [太阳黑子，NASA / SDO HMI，2024-05-10 12:00 UTC](https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/10/20240510_120000_4096_HMIIC.jpg)

