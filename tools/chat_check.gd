extends SceneTree

func _initialize():
	run.call_deferred()

func press(key):
	var event=InputEventKey.new()
	event.keycode=key
	event.physical_keycode=key
	event.pressed=true
	root.push_input(event,true)
	var up=event.duplicate()
	up.pressed=false
	root.push_input(up,true)

func run():
	var a=load("res://Main.tscn").instantiate()
	root.add_child(a)
	a.player_id=1
	a.sync_state({"round":0,"phase":"等待","seeker":0,"result":"","seconds":0,"players":[{"id":1,"name":"小林","x":0,"z":1,"floor":1,"out":false,"yaw":0}],"opened":[103]})
	press(KEY_T)
	await process_frame
	assert(a.ui.chat.visible and a.ui.chat.has_focus())
	a.ui.chat.text="测试聊天"
	press(KEY_E)
	assert(a.door_request==0)
	press(KEY_ESCAPE)
	assert(not a.ui.chat.visible)
	press(KEY_T)
	a.ui.chat.text="晚安"
	press(KEY_ENTER)
	await process_frame
	assert(not a.ui.chat.visible)
	for i in 70:a.ui.add_line("同学　消息 %d"%i)
	await process_frame
	assert(a.ui.messages.size()==60)
	a.leave()
	assert(a.ui.messages.is_empty())
	print("CHAT_UI_OK")
	quit()
