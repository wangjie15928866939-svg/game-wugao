extends SceneTree

func _initialize():
	if not FileAccess.file_exists("res://world/map.bin"):
		printerr("缺少地图中间文件，请先运行 node tools/extract.cjs。日常打包无需重新生成地图。")
		quit(1)
		return
	var root = Node3D.new()
	root.name = "Dormitory"
	var layout = JSON.parse_string(FileAccess.get_file_as_string("res://world/layout.json"))
	var data = FileAccess.open("res://world/map.bin", FileAccess.READ)
	var mats = {}
	for key in ["solid","print","glass","shadow","aura"]:
		var mat = ShaderMaterial.new()
		mat.resource_name = key
		if key in ["solid","print"]:
			mat.shader = load("res://world/night.gdshader")
			mat.set_shader_parameter("is_label",key=="print")
			mat.set_shader_parameter("atlas",load("res://world/atlas.png"))
			mat.set_shader_parameter("letters",load("res://world/letters.png"))
		else:
			mat.shader = Shader.new()
			var body = {
				"glass":"ALBEDO=vec3(0.28,0.45,0.58);ALPHA=0.19;",
				"shadow":"vec2 d=abs(2.0*UV-1.0);ALBEDO=vec3(0.01);ALPHA=COLOR.r*(1.0-smoothstep(0.35,1.0,max(d.x,d.y)));",
				"aura":"ALBEDO=COLOR.rgb;ALPHA=pow(max(0.0,1.0-length(UV-0.5)*2.0),3.5);"
			}
			mat.shader.code = "shader_type spatial;render_mode unshaded,cull_disabled"+(",blend_add" if key=="aura" else "")+";void fragment(){"+body[key]+"}"
		mats[key] = mat
	mats.leaf = mats.print
	for key in ["solid","print"]:
		var upper=mats[key].duplicate()
		upper.resource_name=key
		upper.set_shader_parameter("height_offset",3.2)
		mats[key+"2"]=upper
	for group in layout.groups:
		var upstairs=group.get("floor",1)==2
		var mesh = ArrayMesh.new()
		for surf in group.surfaces:
			var arrays = []
			arrays.resize(Mesh.ARRAY_MAX)
			var n = int(surf.n)
			arrays[Mesh.ARRAY_VERTEX] = data.get_buffer(n*12).to_vector3_array()
			arrays[Mesh.ARRAY_NORMAL] = data.get_buffer(n*12).to_vector3_array()
			arrays[Mesh.ARRAY_TEX_UV] = data.get_buffer(n*8).to_vector2_array()
			var rgba = data.get_buffer(n*4)
			var colors = PackedColorArray()
			colors.resize(n)
			for j in n:
				var k = 4*j
				colors[j] = Color8(rgba[k],rgba[k+1],rgba[k+2],rgba[k+3])
			arrays[Mesh.ARRAY_COLOR] = colors
			arrays[Mesh.ARRAY_TEX_UV2] = data.get_buffer(n*8).to_vector2_array()
			arrays[Mesh.ARRAY_INDEX] = data.get_buffer(int(surf.count)*4).to_int32_array()
			mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
			var key=surf.key+"2" if upstairs and surf.key in ["solid","print"] else surf.key
			mesh.surface_set_material(mesh.get_surface_count()-1,mats[key])
		var node = MeshInstance3D.new()
		node.mesh = mesh
		node.name = group.name
		node.set_meta("kind",group.kind)
		node.set_meta("center",group.x)
		node.set_meta("floor",2 if upstairs else 1)
		if group.has("door"):
			node.name="Door"+str(int(group.door))
			node.position=Vector3(group.x+0.45,0,1.398*group.s)
		if group.kind=="distant":
			node.visible=false
		if upstairs:node.position.y=3.2
		root.add_child(node,true)
		node.owner=root
	for d in layout.doors:
		if not d.get("stall",false):continue
		var hinge=Node3D.new()
		hinge.name="Door"+str(int(d.num))
		hinge.position=Vector3(d.x,(d.floor-1)*3.2,d.z-0.49*d.s)
		hinge.set_meta("kind","stall")
		root.add_child(hinge)
		hinge.owner=root
		for spec in [
			[Vector3(0,1.055,0.49),Vector3(0.045,1.80,0.98),"376660"],
			[Vector3(0,1.88,0.49),Vector3(0.052,0.025,0.98),"94b6a8"],
			[Vector3(0,1.04,0.87),Vector3(0.13,0.075,0.055),"c6b48f"],
			[Vector3(0,1.06,0.81),Vector3(0.075,0.04,0.18),"d9dfd8"]]:
			var panel=MeshInstance3D.new()
			panel.mesh=BoxMesh.new()
			panel.mesh.size=spec[1]
			panel.position=spec[0]
			panel.position.z*=d.s
			var paint=StandardMaterial3D.new()
			paint.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
			paint.albedo_color=Color(spec[2])
			panel.material_override=paint
			hinge.add_child(panel)
			panel.owner=root
	assert(data.get_position()==data.get_length())
	var packed = PackedScene.new()
	packed.pack(root)
	print("Baked ",root.get_child_count()," groups")
	var result=ResourceSaver.save(packed,"res://world/Dormitory.scn",ResourceSaver.FLAG_COMPRESS)
	root.free()
	quit(result)
