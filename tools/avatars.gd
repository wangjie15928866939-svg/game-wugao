extends SceneTree

func _initialize():
	capture.call_deferred()

func capture():
	var game=load("res://Main.tscn").instantiate()
	root.add_child(game)
	game.ui.menu.hide()
	var world=game.get_node("Dormitory")
	world.show()
	var cam=game.eyes
	cam.position=world.position+Vector3(9.3,1.27,0)
	cam.fov=41
	cam.look_at(world.position+Vector3(12.7,1,0))
	for data in [["小林",-0.68,1.8,"df503a"],["阿杰",0.68,-1.2,"488da9"]]:
		var actor=game.level.avatar(world,data[0])
		actor.position=Vector3(12.7,0,data[1])
		actor.rotation.y=data[2]
		actor.get_meta("coat").albedo_color=Color(data[3])
	await create_timer(0.7).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("res://发行/角色实机图.png")
	quit()
