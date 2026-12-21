extends RefCounted

var menu:Control
var hud:Control
var nick:LineEdit
var invite:LineEdit
var message:Label
var score:Label
var roster:Label
var prompt:Label
var copy:Button
var start:Button
var blind:Label
var host:Button
var solo:Button
var join:Button
var chat:LineEdit
var history:RichTextLabel
var log_panel:Panel
var network:Label
var messages=PackedStringArray()
var fade_at=0
var font=SystemFont.new()
const GOLD=Color("f1cd91")
const WHITE=Color("f0eee4")
const RED=Color("a33b30")

func put(parent,node,rect):
	parent.add_child(node)
	node.position=rect.position
	node.size=rect.size
	if node is Control:
		node.add_theme_font_override("font",font)
	return node

func style(color):
	var box=StyleBoxFlat.new()
	box.bg_color=color
	box.set_corner_radius_all(5)
	box.set_border_width_all(1)
	box.border_color=Color(1,1,1,0.19)
	box.content_margin_left=14
	box.content_margin_right=14
	return box

func text(parent,value,rect,px,color=WHITE):
	var t=put(parent,Label.new(),rect)
	t.text=value
	t.add_theme_font_size_override("font_size",px)
	t.add_theme_color_override("font_color",color)
	t.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	return t

func button(parent,value,rect,fn,color=Color("172c39")):
	var b=put(parent,Button.new(),rect)
	b.text=value
	b.add_theme_stylebox_override("normal",style(color))
	b.add_theme_stylebox_override("hover",style(color.lightened(0.14)))
	b.add_theme_stylebox_override("pressed",style(color.darkened(0.2)))
	b.focus_mode=Control.FOCUS_NONE
	b.pressed.connect(fn)
	return b

func field(parent,placeholder,rect):
	var input=put(parent,LineEdit.new(),rect)
	input.placeholder_text=placeholder
	input.add_theme_stylebox_override("normal",style(Color("142532e8")))
	input.add_theme_stylebox_override("focus",style(Color("213d4e")))
	input.add_theme_color_override("font_placeholder_color",Color("a2b2bc"))
	return input

func setup(layer,game):
	font.font_names=PackedStringArray(["Microsoft YaHei UI","Microsoft YaHei","Noto Sans CJK SC"])
	menu=Control.new()
	layer.add_child(menu)
	menu.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var bg=TextureRect.new()
	menu.add_child(bg)
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.texture=load("res://world/menu.png")
	bg.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED
	var shade=TextureRect.new()
	menu.add_child(shade)
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var grad=GradientTexture2D.new()
	grad.gradient=Gradient.new()
	grad.gradient.colors=PackedColorArray([Color("05121df9"),Color("05121d00")])
	grad.fill_to=Vector2(0.74,0)
	shade.texture=grad
	var panel=put(menu,Control.new(),Rect2(84,-222,390,444))
	panel.anchor_top=0.5
	panel.anchor_bottom=0.5
	text(panel,"武侯高中     /     男生宿舍     ·     夜间",Rect2(0,0,390,28),16,GOLD)
	var title=text(panel,"熄 灯 之 后",Rect2(-4,28,400,94),64)
	var brush=SystemFont.new()
	brush.font_names=PackedStringArray(["KaiTi","STKaiti","Microsoft YaHei"])
	title.add_theme_font_override("font",brush)
	text(panel,"双层宿舍捉迷藏      /      2 — 8 人",Rect2(0,127,360,24),16)
	nick=field(panel,"输入昵称",Rect2(0,177,370,46))
	nick.max_length=10
	host=button(panel,"创建网络房间",Rect2(0,234,370,48),game.host,RED)
	invite=field(panel,"粘贴房主的邀请码",Rect2(0,294,278,46))
	join=button(panel,"加入",Rect2(286,294,84,46),game.join_room)
	invite.text_submitted.connect(func(_v):game.join_room())
	solo=button(panel,"单人熟悉地图   →",Rect2(0,353,190,42),game.practice)
	message=text(panel,"躲藏 30 秒，搜寻 3 分钟。靠近对手自动抓获。",Rect2(0,404,400,64),15,GOLD)
	message.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	hud=Control.new()
	hud.mouse_filter=Control.MOUSE_FILTER_IGNORE
	layer.add_child(hud)
	hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	hud.hide()
	var aim=text(hud,"·",Rect2(0,0,30,30),26)
	aim.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
	aim.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	prompt=text(hud,"",Rect2(-250,-130,500,38),20,GOLD)
	prompt.anchor_left=0.5
	prompt.anchor_right=0.5
	prompt.anchor_top=1
	prompt.anchor_bottom=1
	prompt.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	var hint=text(hud,"WASD 移动    Shift 快跑    C 下蹲    E 开门    T 公共聊天    L 提亮    F 全屏    Esc 释放鼠标",Rect2(-450,-53,900,35),15)
	hint.anchor_left=0.5
	hint.anchor_right=0.5
	hint.anchor_top=1
	hint.anchor_bottom=1
	hint.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	hint.add_theme_color_override("font_shadow_color",Color.BLACK)
	blind=text(hud,"",Rect2(),36,GOLD)
	blind.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	blind.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	blind.add_theme_stylebox_override("normal",style(Color("071421")))
	blind.hide()
	var board=put(hud,Panel.new(),Rect2(20,18,410,80))
	board.add_theme_stylebox_override("panel",style(Color("06121ee8")))
	score=text(board,"",Rect2(15,5,390,34),17,GOLD)
	roster=text(board,"",Rect2(15,40,380,32),14)
	roster.clip_text=true
	copy=button(hud,"复制邀请码   I",Rect2(20,106,175,40),game.copy_code)
	start=button(hud,"开始游戏   R",Rect2(204,106,155,40),game.begin,RED)
	var exit=button(hud,"退出房间",Rect2(-144,20,122,40),game.leave)
	exit.anchor_left=1
	exit.anchor_right=1
	network=text(hud,"",Rect2(20,152,650,32),15,GOLD)
	network.add_theme_color_override("font_shadow_color",Color.BLACK)
	log_panel=put(hud,Panel.new(),Rect2(20,-322,444,196))
	log_panel.anchor_top=1
	log_panel.anchor_bottom=1
	log_panel.add_theme_stylebox_override("panel",style(Color("06121ee6")))
	text(log_panel,"房间公共聊天",Rect2(14,5,195,28),15,GOLD)
	text(log_panel,"Enter 发送    Esc 取消",Rect2(267,5,174,28),13)
	history=put(log_panel,RichTextLabel.new(),Rect2(14,37,416,147))
	history.add_theme_font_override("normal_font",font)
	history.add_theme_font_size_override("normal_font_size",15)
	history.bbcode_enabled=false
	history.scroll_following=true
	history.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	chat=field(hud,"发给房间里的所有人（最多 100 字）",Rect2(20,-119,444,43))
	chat.anchor_top=1
	chat.anchor_bottom=1
	chat.max_length=100
	chat.text_submitted.connect(game.send_chat)
	chat.hide()
	log_panel.hide()

func add_line(value):
	messages.append(value)
	if messages.size()>60:messages.remove_at(0)
	history.text="\n".join(messages)
	history.scroll_to_line.call_deferred(messages.size()-1)
	log_panel.show()
	fade_at=Time.get_ticks_msec()+6500

func clear_chat():
	chat.clear()
	chat.hide()
	log_panel.hide()
	messages.clear()
	history.clear()
	network.text=""

func busy(value):
	for b in [host,solo,join]:b.disabled=value
	nick.editable=not value
	invite.editable=not value
