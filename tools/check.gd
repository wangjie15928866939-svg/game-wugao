extends SceneTree

var a
var b
var online=false
var deadline=0

func _initialize():
	online="--online" in OS.get_cmdline_user_args()
	deadline=Time.get_ticks_msec()+145000
	run.call_deferred()

func wait_until(fn,seconds=12):
	var end=Time.get_ticks_msec()+seconds*1000
	while not fn.call():
		if Time.get_ticks_msec()>min(end,deadline) or (a.service.is_empty() and a.me.is_empty()):
			printerr("TIMEOUT ",a.ui.message.text," ",a.ui.score.text," / ",b.ui.message.text," ",b.ui.score.text)
			quit(1)
			await process_frame
			return
		await create_timer(0.1).timeout

func run():
	var main=load("res://Main.tscn")
	a=main.instantiate()
	root.add_child(a)
	if "--menu" in OS.get_cmdline_user_args():
		await create_timer(1).timeout
		root.get_texture().get_image().save_png("res://tools/menu_test.png")
		quit()
		return
	b=main.instantiate()
	root.add_child(b)
	a.ui.nick.text="同学甲"
	b.ui.nick.text="同学乙"
	if online:a.host()
	else:a.practice()
	await wait_until(func():return not a.me.is_empty(),85)
	if online:
		await wait_until(func():return not a.code.is_empty() or not a.connecting,70)
		if a.code.is_empty():
			printerr(a.ui.network.text)
			quit(1)
			return
		b.ui.invite.text=a.code
		b.join_room()
	else:b.dial(a.local_url)
	await wait_until(func():return a.ui.start.visible and not b.me.is_empty(),25)
	print("JOIN_OK ",online)
	a.open_chat()
	a.ui.chat.text="大家好，二楼见！"
	a.ui.chat.text_submitted.emit(a.ui.chat.text)
	await wait_until(func():return b.ui.messages.size()>0 and a.ui.messages.size()>0)
	assert(b.ui.messages[-1]=="同学甲　大家好，二楼见！" and not a.ui.chat.visible)
	b.open_chat()
	b.send_chat("收到")
	await wait_until(func():return a.ui.messages.size()==2)
	assert(a.ui.messages[-1]=="同学乙　收到")
	print("CHAT_OK")
	if online:
		await wait_until(func():return "ms" in b.ui.network.text)
		print(b.ui.network.text)
		a.point=Vector2(10.0,0.0)
		await wait_until(func():return b.actors[a.player_id].position.x>9.9)
		print("REMOTE_MOVE_OK")
		b.leave()
		a.leave()
		quit()
		return
	a.point=Vector2(5.65,0.5)
	assert(a.level.nearby(a.point).num==115)
	assert(a.level.blocked(Vector2(5.65,1.398)))
	a.door_request=115
	await wait_until(func():return b.state.doors["115"] and a.state.doors["115"])
	assert(not a.level.blocked(Vector2(5.65,1.398)))
	print("DOOR_OK")
	for x in a.level.stairs:
		a.level.storey=1
		var pos=a.level.move(Vector2(x,0),Vector2(0,-2.36))
		pos=a.level.move(pos,Vector2(-0.94,0))
		pos=a.level.move(pos,Vector2(0,-4.64))
		assert(a.level.elevation(pos)>1.59,"楼梯无法登上平台 "+str(x))
		pos=a.level.move(pos,Vector2(1.88,0))
		pos=a.level.move(pos,Vector2(0,4.64))
		pos=a.level.move(pos,Vector2(-0.94,0))
		pos=a.level.move(pos,Vector2(0,2.36))
		assert(a.level.storey==2 and pos.distance_to(Vector2(x,0))<0.02,"二楼出口 "+str(pos))
		for delta in [Vector2(0,-2.36),Vector2(0.94,0),Vector2(0,-4.64),Vector2(-1.88,0),Vector2(0,4.64),Vector2(0.94,0),Vector2(0,2.36)]:
			pos=a.level.move(pos,delta)
		assert(a.level.storey==1 and pos.distance_to(Vector2(x,0))<0.02,"一楼出口 "+str(pos))
	print("STAIRS_OK")
	for d in a.level.doors:
		if d.num>=300:continue
		a.level.storey=int(d.floor)
		var front=Vector2(d.x+1.11,d.s*7.05)
		var balcony=a.level.move(front,Vector2(0,d.s*3.5))
		assert(abs(balcony.y)>9.4 and abs(balcony.y)<9.8,"阳台 "+str(d.num)+" "+str(balcony))
		assert(a.level.move(balcony,front-balcony).distance_to(front)<0.01)
	print("BALCONIES_OK")
	for d in a.level.doors:
		if d.num<300:continue
		a.level.storey=int(d.floor)
		b.level.storey=int(d.floor)
		var stall=d.has("stall")
		var c=Vector2(d.x,d.get("z",1.398*d.s))
		a.point=c-(Vector2(0.62,0) if stall else Vector2(0,0.85*d.s))
		assert(not a.level.blocked(a.point))
		assert(a.level.nearby(a.point).num==d.num)
		assert(a.level.blocked(c))
		a.door_request=d.num
		await wait_until(func():return b.state.doors[str(d.num)] and a.state.doors[str(d.num)])
		assert(not a.level.blocked(c) and not b.level.blocked(c))
		if stall:
			a.point=a.level.move(a.point,Vector2(1.26,0))
			assert(a.point.x>c.x+0.52)
			assert(a.level.nearby(a.point).num==d.num)
			a.door_request=d.num
			await wait_until(func():return not b.state.doors[str(d.num)] and not a.state.doors[str(d.num)])
			assert(a.level.blocked(c) and not a.level.blocked(a.point))
		else:
			assert(a.level.move(Vector2(d.x,0),Vector2(0,d.s*5)).y*d.s>4.95)
	print("BATHS_AND_STALLS_OK")
	a.point=Vector2(5.65,0.5)
	a.door_request=215
	await wait_until(func():return b.state.doors["215"] and b.state.players[0].floor==2)
	assert(is_equal_approx(b.actors[a.player_id].get_meta("target").y,3.2))
	print("FLOOR_SYNC_OK")
	a.begin()
	await wait_until(func():return a.ui.blind.visible and b.state.phase=="躲藏")
	print("HIDE_OK")
	assert(b.get_node("Dormitory/TaskBoard").heading.text.contains("躲藏"))
	b.level.storey=2
	b.point=a.point
	await wait_until(func():return a.state.phase=="搜寻",40)
	a.tag_request=b.player_id
	await create_timer(0.6).timeout
	assert(a.state.phase=="搜寻" and not b.me.out)
	print("NO_CROSS_FLOOR_TAG_OK")
	b.level.storey=1
	await wait_until(func():return a.state.phase=="结算" and b.state.phase=="结算",50)
	assert("全部找到" in a.state.result)
	assert(a.get_node("Dormitory/TaskBoard").objective.text==a.state.result)
	print("TAG_OK")
	a.begin()
	await wait_until(func():return b.ui.blind.visible and a.state.round==2)
	print("ROTATION_OK")
	b.leave()
	await wait_until(func():return a.state.phase=="结算")
	a.leave()
	print("LEAVE_OK")
	quit()
