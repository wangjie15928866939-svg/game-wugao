extends SceneTree

func _initialize():
	run.call_deferred()

func run():
	var a=load("res://Main.tscn").instantiate()
	root.add_child(a)
	a.practice()
	for i in 120:
		if not a.me.is_empty():break
		await create_timer(0.05).timeout
	for view in [["east",38.3,0.05,-PI/2,1],["west",-38.3,0,PI/2,1],["upstairs",4.0,0.05,-PI/2,2],["turn",-0.95,-6.95,-1.75,1],["balcony",6.76,-9.46,-PI/2,2],["shower",17.95,-2.67,-0.55,1],["exit",6.76,-6.15,0,2],["upperroom",5.69,2.53,PI,2]]:
		a.point=Vector2(view[1],view[2])
		a.yaw=view[3]
		a.level.storey=view[4]
		await create_timer(0.3).timeout
		var image=root.get_texture().get_image()
		image.resize(640,360)
		image.save_png("user://"+view[0]+".png")
	a.leave()
	quit()
