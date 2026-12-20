# 《育人为本》· 武侯高中男生宿舍

六层宿舍楼的 Three.js 场景，支持自由预览和第一人称探索。可步行范围为一楼和楼前场地。二至六层用于外观展示。

![宿舍楼夜景](docs/exterior.jpg)

## 先运行，再修改

1. 下载仓库 ZIP 并解压，或用 Git 克隆仓库。
2. **只想体验**时，用 Chrome 或 Edge 打开 [index.html](index.html)。这个文件可以单独复制，断网也能运行。
3. **准备改代码**时，保留整个目录，打开 [dev.html](dev.html)。修改下表中的源码，保存后刷新页面即可看到变化。浏览器如限制本地脚本，可在本目录执行 `python -m http.server 8000 --bind 127.0.0.1`，再打开 <http://127.0.0.1:8000/dev.html>。

预览时拖动旋转、滚轮缩放、右键平移。按 **M** 打开一楼导览，选房号直接进入。重复点击当前视角可以查看细节。按 **L** 提亮，**H** 隐藏界面。

点击「实地探索」后，**WASD** 移动，**Shift** 快走，**C** 下蹲，**E** 操作门或任务黑板，**Esc** 退出。手机端用左侧摇杆移动，拖动右侧画面转向。

## 改哪里

| 想改的内容 | 源文件与入口 |
| --- | --- |
| 房间编号、东西翼布局、材质图集 | [src/geometry.js](src/geometry.js) · `bayType`、`stairX`、`bathX` |
| 建筑、门牌、值班室、公共卫浴 | [src/building.js](src/building.js) · `doorway`、`buildWing`、`office`、`washroom` |
| 105、103 特殊道具和标准寝室家具 | [src/furniture.js](src/furniture.js) · `furnish`、`bunk`、`lockers` |
| 黑板任务、隔间门、开水房 | [src/facilities.js](src/facilities.js) · `tasks`、`drawBoard`、`buildStallDoor` |
| 门外寝室规则、课程表、海报 | [src/textures.js](src/textures.js) |
| 灯光、雾、倒影与校外环境 | [src/lighting.js](src/lighting.js)、[src/campus.js](src/campus.js) |
| 视角、移动、交互和碰撞 | [src/app.js](src/app.js) · `views`、`targetFor`、`blocked` |
| 按钮、弹窗与手机布局 | [dev.html](dev.html)、[src/style.css](src/style.css) |

场景以米为单位。从正门外看，+X 朝右，+Z 朝楼外。走廊两侧共 30 间寝室，南侧单号，北侧双号。三座楼梯和四组卫浴的位置可在一楼导览核对。移动家具或门时，同时检查碰撞范围和预设镜头。

**任务协作**　门厅右墙的任务黑板可以现场编辑。勾选状态和文字只保存在当前浏览器，复制到其他设备时不会同步。要修改团队共用的初始任务，请编辑 `src/facilities.js` 里的 `tasks`，用无痕窗口检查默认内容。

![105 寝室](docs/room-105.jpg)

## 多人协作

使用 Git 时，每人从最新的 main 建自己的分支，完成一项改动后发起 Pull Request。以下示例从仓库根目录开始，分支名可按改动内容替换。

```bash
git switch main
git pull --ff-only
git switch -c feature/room-105
cd dormitory
# 编辑源文件并刷新 dev.html 检查
python build.py
python build.py --check
git add src dev.html index.html
git diff --cached --stat
git commit -m "完善 105 寝室书桌道具"
git push -u origin feature/room-105
```

构建脚本只需要 Python 3 标准库。Windows 可把 `python` 改为 `py`，macOS 和 Linux 可使用 `python3`。请把源码和重新生成的 `index.html` 一起提交。若两人同时改动导致单文件版冲突，先合并源码，再运行 `python build.py` 重新生成。

## 可选检查

在 `dormitory` 目录执行以下命令。首次安装测试工具需要联网，日常预览和构建无需安装这些工具。

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/check.py
```

检查覆盖开发版和单文件版，包括房间顺序、门牌方向、门和隔间的碰撞、预设视角、地图跳转及任务编辑。脚本优先使用系统里的 `chromium`，找不到时使用 Playwright 安装的版本。

Three.js r128 和对应的 OrbitControls 随项目存放于 [vendor](vendor/)，许可见 [THREE-LICENSE.txt](vendor/THREE-LICENSE.txt)。
