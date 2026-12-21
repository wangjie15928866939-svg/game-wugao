@tool
extends Node3D

const CREAM=Color("ecebda")
const GOLD=Color("ffda84")
var heading:Label3D
var objective:Label3D
var detail:Label3D
var timer:Label3D
var chalk=SystemFont.new()

func slab(pos,dimensions,tint):
	var node=MeshInstance3D.new()
	node.mesh=BoxMesh.new()
	node.mesh.size=dimensions
	node.position=pos
	var paint=StandardMaterial3D.new()
	paint.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	paint.albedo_color=tint
	node.material_override=paint
	add_child(node)

func line_at(x,y,value,size,tint):
	var item=Label3D.new()
	item.font=chalk
	item.font_size=size
	item.pixel_size=0.0026
	item.outline_size=0
	item.modulate=tint
	item.position=Vector3(x,y,0.064)
	item.text=value
	add_child(item)
	return item

func _ready():
	chalk.font_names=PackedStringArray(["KaiTi","Microsoft YaHei UI","Noto Sans CJK SC"])
	slab(Vector3.ZERO,Vector3(3.8,1.74,0.105),Color("815b3f"))
	slab(Vector3(0,0,0.046),Vector3(3.65,1.60,0.028),Color("183e36"))
	slab(Vector3(0,-0.86,0.04),Vector3(3.86,0.053,0.15),Color("a47a50"))
	slab(Vector3(1.38,-0.816,0.085),Vector3(0.22,0.04,0.058),Color("aaaa91"))
	slab(Vector3(-1.38,-0.816,0.085),Vector3(0.1,0.018,0.02),CREAM)
	for y in [0.326,-0.425]:
		slab(Vector3(0,y,0.062),Vector3(3.32,0.009,0.002),Color("729788"))
	line_at(-1.13,0.55,"今 夜 任 务",78,GOLD)
	heading=line_at(0.30,0.54,"自由探索",58,CREAM)
	timer=line_at(1.30,0.54,"1F",60,GOLD)
	objective=line_at(0,0.122,"熟悉宿舍，寻找藏身处",80,CREAM)
	detail=line_at(0,-0.202,"躲藏 30 秒   ·   搜寻 3 分钟",58,Color("b5e2cb"))
	line_at(0,-0.61,"西梯  128 / 126        中梯  正门对面        东梯  106 / 104",41,GOLD)

func refresh(state,seeker,out,left):
	heading.text="自由探索" if state.phase=="等待" else "第 %d 局 · %s"%[state.round,state.phase]
	timer.text="%02d:%02d"%[int(state.seconds/60),int(state.seconds)%60] if state.seconds>0 else "1F"
	match state.phase:
		"等待":
			objective.text="熟悉宿舍，寻找藏身处"
			detail.text="躲藏 30 秒   ·   搜寻 3 分钟" if state.players.size()<2 else "已有 %d 人到场，房主按 R 开始"%state.players.size()
		"躲藏":
			objective.text="倒计时结束前找到藏身处"
			detail.text="按 C 蹲下，按 E 关门"
		"搜寻":
			objective.text="等待本局结束" if out else ("找出所有躲藏者" if seeker else "坚持到倒计时结束")
			detail.text="还有 %d 人未被找到"%left
		"结算":
			objective.text=state.result
			detail.text="房主按 R 再来一局" if state.players.size()>=2 else "等待同学加入"
