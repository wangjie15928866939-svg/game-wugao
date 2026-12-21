extends SceneTree

func _initialize():
	var dest=ProjectSettings.globalize_path("res://发行/熄灯之后/")
	DirAccess.make_dir_recursive_absolute(dest)
	var license=FileAccess.open(dest+"Godot-LICENSE.txt",FileAccess.WRITE)
	license.store_string(Engine.get_license_text())
	for info in Engine.get_copyright_info():
		license.store_string("\n"+info.name+"\n")
		for part in info.parts:
			license.store_string("\n".join(part.copyright)+"\n"+part.license+"\n")
	var licenses=Engine.get_license_info()
	for key in licenses:license.store_string("\n"+key+"\n"+licenses[key]+"\n")
	license.close()
	quit()
