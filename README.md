# 熄灯之后 · Godot 4.8

在 [Releases](https://github.com/wangjie15928866939-svg/game-wugao/releases) 下载 Windows x64 游戏压缩包，完整解压后双击“熄灯之后.exe”。仓库里的“启动游戏”快捷方式仅适用于原开发电脑。

2–8 人联机时请使用同一版本。房主创建网络房间，看到“公网已连接”后按 I 复制邀请码，私发给同学。公网线路超时可按 I 重试。按 T 打开公共聊天，Enter 发送，Esc 取消。详见[玩法说明](玩法.txt)。

![角色实机图](发行/角色实机图.png)

## 开发与打包

首次从源码运行时，先在项目根目录用 PowerShell 7 执行 `./tools/restore-runtime.ps1`。脚本从本项目的 Windows 发行包中提取并校验两个联机程序。已有该版本的压缩包时可执行 `./tools/restore-runtime.ps1 -Archive "压缩包路径"`。

用 Godot 4.8 导入 project.godot，打开 Main.tscn 按 F5。编辑后需要重新打包才能更新发行版本。

- main.gd 负责第一人称输入、相机、网络客户端与游戏状态。
- lobby.gd 创建大厅和对局界面。
- board.gd 控制门厅的任务黑板。tools/floor.cjs 定义两层的开间、卫浴和楼梯，tools/extract.cjs 提取几何与门坐标。修改布局后重新生成地图并打包，以同步客户端碰撞和发行版 net/doors.json。
- level.gd 处理移动、碰撞、门扇与玩家模型。
- world/Dormitory.scn 是可直接打开的宿舍场景。碰撞矩形和门的位置保存在 world/layout.json，移动家具时需同步修改碰撞数据。
- net/server.cjs 是房主本地运行的 Node.js 服务，负责轮换、房间状态与公网连接。net 自带 Windows x64 运行环境。
- tools/extract.cjs 与 shader.cjs 仅用于从旧项目重新提取场景。tools/bake.gd 会用 map.bin 重新生成 Dormitory.scn，手工编辑地图后请先备份。

在项目目录下用 PowerShell 7 运行 ./tools/build.ps1。脚本使用 Godot 4.8 的 Windows x64 Release 模板导出游戏，补齐联机组件并压缩。请分发整个 ZIP，解压后运行“熄灯之后.exe”。

日常打包直接使用 Dormitory.scn。仅在重建场景时运行 node tools/extract.cjs 生成 world/map.bin，再用 Godot 导入贴图并运行 tools/bake.gd。确认新场景正确后可以删除 map.bin。

运行 Godot 时使用 --headless --script tools/check.gd 可执行双人本地测试。另加 -- --online 会创建临时公网测试房间。
