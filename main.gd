extends Node3D

@onready var eyes=$Eyes
var level=preload("res://level.gd").new()
var ui=preload("res://lobby.gd").new()
var service={}
var buffer=""
var socket:WebSocketPeer
var sent=false
var hosting=false
var code=""
var local_url=""
var player_id=0
var state={}
var me={}
var actors={}
var point=Vector2.ZERO
var yaw=0.0
var pitch=0.0
var crouch=0.0
var bright=false
var next_send=0
var last_packet=""
var heartbeat=0
var started=0
var door_request=0
var tag_request=0
var smoke=false
var next_service=0
var next_ping=0
var last_received=0
var chat_mouse=Input.MOUSE_MODE_CAPTURED
var connecting=false
var last_floor=0
var last_cell=-999

func _ready():
	DisplayServer.window_set_title("熄灯之后    ·    武侯高中宿舍捉迷藏")
	$Dormitory.hide()
	level.setup($Dormitory)
	ui.setup($Interface,self)
	smoke="--smoke" in OS.get_cmdline_user_args()
	if smoke: practice()

func practice():
	if ui.solo.disabled:return
	start_service(false)

func host():
	if ui.host.disabled:return
	if ui.nick.text.strip_edges().is_empty():
		ui.message.text="请先输入昵称。"
		return
	start_service(true)

func start_service(public_room):
	ui.busy(true)
	hosting=public_room
	started=Time.get_ticks_msec()
	ui.message.text="正在启动房间…"
	var dir=ProjectSettings.globalize_path("res://net/")
	if OS.has_feature("template"):dir=OS.get_executable_path().get_base_dir()+"/net/"
	service=OS.execute_with_pipe(dir+"node.exe",[dir+"server.cjs"],false)
	if service.is_empty():leave("找不到房间服务，请完整解压游戏。")

func read_service():
	if service.is_empty() or Time.get_ticks_msec()<next_service:return
	next_service=Time.get_ticks_msec()+160
	var bytes=service.stdio.get_buffer(4096)
	if bytes.size()>0:buffer+=bytes.get_string_from_utf8()
	while "\n" in buffer:
		var line=buffer.get_slice("\n",0).strip_edges()
		buffer=buffer.substr(buffer.find("\n")+1)
		if line.begins_with("failed:") or line.begins_with("switch:"):print("Network ",line)
		if line.begins_with("http://127.0.0.1:"):
			local_url=line.replace("http://","ws://")
			dial(local_url)
		elif line.begins_with("switch:"):
			ui.network.text="主线路限流，正在切换备用线路…" if line=="switch:429" else "正在尝试备用线路…"
		elif line.begins_with("failed:"):
			code=""
			connecting=false
			var why={"ENOENT":"缺少 Windows OpenSSH 客户端","verify":"备用线路身份验证失败","timeout":"公网连接超时","429":"服务限流","dns":"域名解析失败","refused":"网络拒绝连接"}
			ui.network.text=why.get(line.get_slice(":",1),"公网线路未连通")+"，按 I 重试"
			ui.copy.text="重新联网   I"
		elif "#" in line:
			code=line
			connecting=false
			ui.copy.text="复制邀请码   I"
			ui.network.text="公网已连接   ·   按 I 复制邀请码"
	if not service.is_empty() and not OS.is_process_running(service.pid):
		leave("房间服务已停止，请重新启动。")

func join_room():
	if ui.join.disabled:return
	if ui.nick.text.strip_edges().is_empty():
		ui.message.text="请先输入昵称。"
		return
	var regex=RegEx.new()
	regex.compile("^([a-z0-9-]{1,63}(?:\\.(?:app\\.)?lhr\\.life)?)#([0-9a-f]{24})$")
	var match_code=regex.search(ui.invite.text.strip_edges())
	if match_code==null:
		ui.message.text="请粘贴完整的邀请码。"
		return
	var domain=match_code.get_string(1)
	if "." not in domain:domain+=".trycloudflare.com"
	dial("wss://"+domain+"/"+match_code.get_string(2)+"/")

func dial(url):
	ui.busy(true)
	ui.message.text="正在加入房间…"
	started=Time.get_ticks_msec()
	socket=WebSocketPeer.new()
	if socket.connect_to_url(url)!=OK:leave("无法连接房间。")

func copy_code():
	if hosting and code.is_empty() and not connecting and not service.is_empty():
		connecting=true
		ui.network.text="正在连接公网，邀请码生成后可复制…"
		ui.copy.text="联网中…"
		service.stdio.store_line("open")
		return
	if code.is_empty():return
	DisplayServer.clipboard_set(code)
	ui.copy.text="已复制邀请码"
	get_tree().create_timer(2).timeout.connect(func():
		if ui.copy.text=="已复制邀请码":ui.copy.text="复制邀请码   I")

func open_chat():
	chat_mouse=Input.mouse_mode
	Input.mouse_mode=Input.MOUSE_MODE_VISIBLE
	ui.log_panel.show()
	ui.chat.show()
	ui.chat.grab_focus()

func close_chat():
	ui.chat.clear()
	ui.chat.release_focus()
	ui.chat.hide()
	ui.fade_at=Time.get_ticks_msec()+3500
	Input.mouse_mode=chat_mouse

func send_chat(value):
	var line=value.strip_edges()
	if not line.is_empty() and socket and socket.get_ready_state()==WebSocketPeer.STATE_OPEN:
		socket.send_text(JSON.stringify({"chat":line}))
	close_chat()

func _input(event):
	if me.is_empty() or not event is InputEventKey or not event.pressed or event.echo:return
	if ui.chat.visible:
		if event.keycode==KEY_ESCAPE:
			close_chat()
			get_viewport().set_input_as_handled()
	elif event.keycode==KEY_T or event.physical_keycode==KEY_T:
		get_viewport().set_input_as_handled()
		open_chat()

func begin():
	if not me.is_empty() and ui.start.visible:socket.send_text('{"start":true}')

func stop_service():
	if not service.is_empty():
		service.stdio.store_line("stop")
		service.stdio.close()
		service.clear()

func _exit_tree():
	stop_service()

func leave(reason="已退出房间。"):
	if socket:socket.close()
	socket=null
	stop_service()
	buffer=""
	sent=false
	hosting=false
	connecting=false
	next_ping=0
	last_floor=0
	ui.clear_chat()
	code=""
	state={}
	me={}
	player_id=0
	last_packet=""
	tag_request=0
	door_request=0
	for actor in actors.values():actor.queue_free()
	actors.clear()
	Input.mouse_mode=Input.MOUSE_MODE_VISIBLE
	$Dormitory.hide()
	ui.hud.hide()
	ui.menu.show()
	ui.busy(false)
	ui.message.text=reason
	if smoke:
		printerr(reason)
		get_tree().quit(1)

func _process(dt):
	read_service()
	var now=Time.get_ticks_msec()
	if me.is_empty() and ui.solo.disabled and now-started>20000:
		leave("连接超时，请重新开房。")
	if not socket:return
	socket.poll()
	if socket.get_ready_state()==WebSocketPeer.STATE_CLOSED:
		var reason=socket.get_close_reason()
		leave(reason if not reason.is_empty() else "连接断开，请检查邀请码和网络。")
		return
	if socket.get_ready_state()!=WebSocketPeer.STATE_OPEN:return
	if not sent:
		socket.set_no_delay(true)
		last_received=now
		var nick=ui.nick.text.strip_edges()
		socket.send_text(JSON.stringify({"name":nick if nick else "新同学"}))
		sent=true
	if now>=next_ping and player_id>0:
		next_ping=now+2500
		socket.send_text(JSON.stringify({"ping":now}))
	if now-last_received>16000:
		leave("房间长时间没有回应，请重新加入。")
		return
	while socket.get_available_packet_count()>0:
		last_received=now
		var data=JSON.parse_string(socket.get_packet().get_string_from_utf8())
		if data is Dictionary:
			if data.has("id"):player_id=int(data.id)
			elif data.has("chat"):ui.add_line(data.from+"　"+data.chat)
			elif data.has("notice"):ui.add_line(data.notice)
			elif data.has("pong"):
				if service.is_empty():ui.network.text="房间延迟  %d ms"%maxi(0,now-int(data.pong))
			elif data.has("moves"):
				for row in data.moves:
					if actors.has(int(row[0])):target_actor(actors[int(row[0])],row[1],row[2],row[3],row[4],int(row[5]),false)
			elif data.has("players"):sync_state(data)
	if me.is_empty():return
	if not ui.chat.visible and now>ui.fade_at:ui.log_panel.hide()
	if not ui.blind.visible:step(minf(dt,0.065))
	send_packet()
	if smoke and Time.get_ticks_msec()-started>2000:
		print("GODOT_OK players=",state.players.size()," doors=",level.doors.size()," meshes=",$Dormitory.get_child_count())
		if DisplayServer.get_name()!="headless":get_viewport().get_texture().get_image().save_png("user://preview.png")
		get_tree().quit()

func target_actor(actor,x,z,angle,low,story,snap):
	var target=Vector3(x,level.elevation(Vector2(x,z),story),z)
	if snap or actor.position.distance_squared_to(target)>9.0:actor.position=target
	actor.set_meta("target",target)
	actor.set_meta("storey",story)
	actor.set_meta("angle",angle)
	actor.set_meta("height",1.0-low*0.36)
	if snap:actor.rotation.y=angle

func sync_state(data):
	var reset=state.get("round",-1)!=data.round
	if data.has("opened"):
		data.doors={}
		for d in level.doors:data.doors[str(d.num)]=false
		for id in data.opened:data.doors[str(int(id))]=true
		level.update_doors(data.doors)
	else:data.doors=state.get("doors",{})
	state=data
	var names=[]
	var left=0
	var seen=[]
	for p in state.players:
		var id=int(p.id)
		names.append(("★" if id==state.seeker else "")+p.name+(" ✓" if p.get("out",false) else ""))
		if id!=state.seeker and not p.get("out",false):left+=1
		if id==player_id:
			me=p
		elif p.has("x") and not p.out:
			seen.append(id)
			if not actors.has(id):actors[id]=level.avatar($Dormitory,p.name)
			var actor=actors[id]
			target_actor(actor,p.x,p.z,p.yaw,p.c,int(p.floor),reset or not actor.visible or not actor.has_meta("target"))
			actor.get_meta("coat").albedo_color=Color("df503a") if id==state.seeker else Color("488da9")
	for id in actors:actors[id].visible=id in seen
	if me.is_empty():return
	if reset:
		point=Vector2(me.x,me.z)
		level.storey=int(me.floor)
		yaw=me.yaw
		pitch=0.0
		crouch=0.0
		door_request=0
		tag_request=0
	if ui.menu.visible:
		ui.menu.hide()
		ui.hud.show()
		$Dormitory.show()
		Input.mouse_mode=Input.MOUSE_MODE_CAPTURED
		if hosting:copy_code()
	var active=state.phase in ["躲藏","搜寻"]
	var seeker=player_id==state.seeker
	$Dormitory/TaskBoard.refresh(state,seeker,me.out,left)
	ui.start.visible=not active and state.players.size()>1 and state.players[0].id==player_id
	ui.copy.visible=not active and hosting
	ui.blind.visible=me.out or (state.phase=="躲藏" and seeker)
	ui.blind.text="已被找到   ·   等待结算" if me.out else "闭眼倒数    %d"%state.seconds
	ui.roster.text="   ".join(names)
	ui.score.text=("%s  ·  %s %d 秒  ·  剩余 %d 人"%["搜寻者" if seeker else ("已出局" if me.out else "躲藏者"),state.phase,state.seconds,left]) if active else ("%s    %d / 8"%[state.result if state.result else "自由探索",state.players.size()])
	ui.score.text=("%dF   "%level.storey)+ui.score.text

func step(dt):
	var direction=Vector2(int(Input.is_physical_key_pressed(KEY_D))-int(Input.is_physical_key_pressed(KEY_A)),int(Input.is_physical_key_pressed(KEY_S))-int(Input.is_physical_key_pressed(KEY_W)))
	if ui.chat.visible:direction=Vector2.ZERO
	var low=Input.is_physical_key_pressed(KEY_C) and not ui.chat.visible
	var speed=(4.64 if Input.is_key_pressed(KEY_SHIFT) else 2.47)*(0.51 if low else 1.0)
	if direction.length_squared()>0:
		point=level.move(point,direction.normalized().rotated(-yaw)*speed*dt)
	crouch=move_toward(crouch,1.0 if low else 0.0,dt*6)
	eyes.global_transform=$Dormitory.global_transform*Transform3D(Basis.from_euler(Vector3(pitch,yaw,0)),Vector3(point.x,level.elevation(point)+1.65-crouch*0.623,point.y))
	var cell=floori(point.x)
	if cell!=last_cell or last_floor!=level.storey:
		last_cell=cell
		last_floor=level.storey
		for room in level.rooms:
			var stairs="楼梯" in room.name
			room.visible=abs(room.get_meta("center")-point.x)<13 and (stairs or room.get_meta("floor")==level.storey)
	var door=level.nearby(point)
	ui.prompt.text=("E   %s    ·    %s"%["关门" if door.open else "开门",door.get("title",str(door.num))]) if door else ""
	for x in level.stairs:
		if abs(point.x-x)<1.97 and point.y< -1.65:
			ui.prompt.text="沿平台折返，走另一侧楼梯" if point.y< -6.36 else ("靠左上二楼" if level.storey==1 else "靠右下一楼")
			break
	for id in actors:
		var actor=actors[id]
		if not actor.visible:continue
		var target=actor.get_meta("target")
		var blend=1.0-exp(-20.0*dt)
		actor.position=actor.position.lerp(target,blend)
		actor.rotation.y=lerp_angle(actor.rotation.y,actor.get_meta("angle"),blend)
		actor.scale.y=lerpf(actor.scale.y,actor.get_meta("height"),blend)
		if state.phase=="搜寻" and player_id==state.seeker and (actor.get_meta("storey")==level.storey or (point.y< -6.62 and target.z< -6.62 and abs(target.y-level.elevation(point))<0.2)) and level.visible_path(point,Vector2(target.x,target.z)):tag_request=id

func send_packet():
	var now=Time.get_ticks_msec()
	# A nearby target can be visible for many frames before the server replies.
	if now<next_send and not door_request:return
	if socket.get_current_outbound_buffered_amount()>4096:return
	next_send=now+40
	var packet=JSON.stringify({"round":state.round,"floor":level.storey,"x":snappedf(point.x,0.001),"z":snappedf(point.y,0.001),"yaw":snappedf(yaw,0.001),"c":snappedf(crouch,0.01),"door":door_request,"tag":tag_request})
	if packet!=last_packet or now>heartbeat or tag_request or door_request:
		socket.send_text(packet)
		last_packet=packet
		heartbeat=now+1500
		door_request=0
		tag_request=0

func _unhandled_input(event):
	if me.is_empty() or ui.chat.visible:return
	if event is InputEventMouseMotion and Input.mouse_mode==Input.MOUSE_MODE_CAPTURED and not ui.blind.visible:
		yaw-=event.relative.x*0.0023
		pitch=clampf(pitch-event.relative.y*0.0023,-1.51,1.51)
	if event is InputEventMouseButton and event.pressed:Input.mouse_mode=Input.MOUSE_MODE_CAPTURED
	if event is InputEventKey and event.pressed and not event.echo:
		match event.keycode:
			KEY_ESCAPE:Input.mouse_mode=Input.MOUSE_MODE_VISIBLE
			KEY_E:
				var d=level.nearby(point)
				if d and not ui.blind.visible:door_request=d.num
			KEY_I:copy_code()
			KEY_R:begin()
			KEY_F:DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if DisplayServer.window_get_mode()==DisplayServer.WINDOW_MODE_FULLSCREEN else DisplayServer.WINDOW_MODE_FULLSCREEN)
			KEY_L:
				bright=not bright
				for mat in level.materials:mat.set_shader_parameter("boost",1.75 if bright else 1.18)
