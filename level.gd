extends RefCounted

var doors = []
var cells = {}
var materials = []
var rooms = []
var stairs = []
var storey=1
var balconies=[]

func setup(world):
	var data = JSON.parse_string(FileAccess.get_file_as_string("res://world/layout.json"))
	for b in data.obstacles:
		if b.id=="回转梯下方" or b.id=="扶手" and b.z< -3 and b.z> -6.4:continue
		var rect = Rect2(b.x-b.w,b.z-b.d,2*b.w,2*b.d)
		var lo = Vector2i((rect.position-Vector2.ONE).floor())
		var hi = Vector2i((rect.end+Vector2.ONE).ceil())
		for x in range(lo.x,hi.x+1):
			for z in range(lo.y,hi.y+1):
				var key = Vector3i(x,z,int(b.get("floor",1)))
				if not cells.has(key): cells[key]=[]
				cells[key].append(rect)
	doors=data.doors
	stairs=data.stairs
	for d in doors:
		d.num=int(d.num)
		if d.num>=101 and d.num<=130:balconies.append(Vector2(d.x,d.s))
		d.node=world.get_node("Door"+str(d.num))
		d.open=false
	for node in world.get_children():
		if not node.has_meta("kind"):continue
		if not node is MeshInstance3D:continue
		if node.get_meta("kind")=="room": rooms.append(node)
		for i in node.mesh.get_surface_count():
			var mat=node.mesh.surface_get_material(i)
			if mat.resource_name in ["solid","print"] and not materials.has(mat):
				mat.set_shader_parameter("building_origin",world.global_position)
				materials.append(mat)

func update_doors(states):
	for d in doors:
		d.open=states.get(str(d.num),d.open)
		d.node.rotation.y=PI*0.5*d.s if d.open else 0.0

func blocked(p:Vector2) -> bool:
	if abs(p.x)>48.42 or abs(p.y)>9.78:return true
	if abs(p.y)>8.42:
		var inside=false
		for balcony in balconies:
			if p.y*balcony.y>0 and abs(p.x-balcony.x)<1.65:
				inside=true
				break
		if not inside:return true
	if p.y< -2.82 and p.y> -6.62:
		for center in stairs:
			var dx=p.x-center
			if abs(dx)<2.0:
				var lane=dx if storey==2 else -dx
				if lane<0.34 or lane>1.54:return true
	for rect:Rect2 in cells.get(Vector3i(floori(p.x),floori(p.y),storey),[]):
		if p.distance_squared_to(p.clamp(rect.position,rect.end))<0.045: return true
	for d in doors:
		if d.floor!=storey or abs(d.x-p.x)>1.4:continue
		var dx=p.x-d.x
		if d.has("stall"):
			if d.open:
				if abs(p.y-d.z+0.49*d.s)<0.24 and dx> -0.235 and dx<1.215:return true
			elif abs(dx)<0.235 and abs(p.y-d.z)<0.702:return true
			continue
		var z=p.y*d.s
		if d.open:
			if abs(dx-0.45)<0.257 and z>1.162 and z<2.534: return true
		elif abs(dx)<0.686 and abs(z-1.398)<0.252: return true
	return false

func move(p:Vector2,delta:Vector2):
	var n=maxi(1,ceili(delta.length()/0.055))
	for i in n:
		if not blocked(p+Vector2(delta.x/n,0)): p.x+=delta.x/n
		if p.y<=-6.62:
			for center in stairs:
				if abs(p.x-center)<1.99:storey=2 if p.x>center else 1
		if not blocked(p+Vector2(0,delta.y/n)): p.y+=delta.y/n
	return p

func nearby(p):
	var nearest=null
	var dist=1.86
	for d in doors:
		if d.floor!=storey:continue
		var center=Vector2(d.x,d.get("z",1.398*d.s))
		var diff=p-center
		if d.has("stall"):
			if abs(diff.y)>0.73 or abs(diff.x)>1.32:continue
		elif abs(diff.x)>=1.42 or p.y*d.s<= -0.18 or p.y*d.s>=3.25:continue
		if diff.length()<dist:
			nearest=d
			dist=diff.length()
	return nearest

func elevation(p,story=0):
	if story==0:story=storey
	var base=3.2 if story==2 else 0.0
	if p.y< -3.07:
		for x in stairs:
			if abs(p.x-x)<1.99:return lerpf(base,1.6,clampf((-p.y-3.07)/3.3,0,1))
	return base

func visible_path(a,b):
	if a.distance_to(b)>1.35:return false
	for i in range(1,22):
		if blocked(a.lerp(b,i/22.0)):return false
	return true

func avatar(parent,nickname):
	var person=Node3D.new()
	parent.add_child(person)
	var coat=StandardMaterial3D.new()
	coat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	person.set_meta("coat",coat)
	part(person,Vector3(0,1,0),Vector3(0.44,0.62,0.28),coat)
	part(person,Vector3(0,1.49,0),Vector3(0.36,0.38,0.34),Color("d4a083"))
	part(person,Vector3(0,1.68,0),Vector3(0.39,0.15,0.38),Color("221f2b"))
	for s in [-1,1]:
		part(person,Vector3(0.09*s,1.52,-0.175),Vector3(0.036,0.05,0.02),Color("231d20"))
		part(person,Vector3(0.28*s,1,0),Vector3(0.115,0.57,0.24),coat)
		part(person,Vector3(0.28*s,1.18,0),Vector3(0.12,0.07,0.25),Color.WHITE)
		part(person,Vector3(0.11*s,0.38,0),Vector3(0.18,0.7,0.22),Color("304564"))
		part(person,Vector3(0.11*s,0.06,-0.045),Vector3(0.19,0.12,0.32),Color("d3d6d8"))
	var label=Label3D.new()
	label.text=nickname
	label.position.y=1.97
	label.billboard=BaseMaterial3D.BILLBOARD_ENABLED
	label.pixel_size=0.005
	person.add_child(label)
	return person

func part(parent,where,dimensions,paint):
	var obj=MeshInstance3D.new()
	obj.mesh=BoxMesh.new()
	obj.mesh.size=dimensions
	obj.position=where
	var mat=paint
	if paint is Color:
		mat=StandardMaterial3D.new()
		mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
		mat.albedo_color=paint
	obj.material_override=mat
	parent.add_child(obj)
