() => {
  const {
    stairX,
    bathX,
    stalls,
    doors,
    rooms,
    byNum,
    groups,
    obstacles,
    blocked,
    setDoor,
    views,
    scene,
    atlasHeight,
  } = __g;
  let issues = [],
    paths = 0;
  let check = (bool, name) => {
    if (!bool) issues.push(name);
  };
  function path(name, x, z, X, Z) {
    let l = Math.ceil(Math.hypot(X - x, Z - z) / 0.045);
    paths++;
    for (let j = 0; j <= l; j++) {
      let u = x + ((X - x) * j) / l,
        v = z + ((Z - z) * j) / l;
      if (blocked(u, v)) {
        issues.push([name, u, v]);
        return;
      }
    }
  }
  check(rooms.length === 30, "房间数量");
  for (let n = 101; n <= 130; n++) {
    let r = byNum(n),
      { x, s } = r,
      open = r.open;
    check(s === (n % 2 ? 1 : -1), "朝向" + n);
    if (s === 1) check(x === byNum(n + 1).x && (n === 129 || x > byNum(n + 2).x), "顺序" + n);
    setDoor(r, false);
    check(blocked(x, 1.398 * s), "门闭合" + n);
    setDoor(r, true);
    path("进门" + n, x, 0, x, 2.7 * s);
    path("过道" + n, x, 2.7 * s, x, 5.83 * s);
    path("转向" + n, x, 5.83 * s, x + 1.088, 6.966 * s);
    path("阳台" + n, x + 1.088, 6.966 * s, x + 1.088, 9.46 * s);
    setDoor(r, open);
    let items = obstacles.filter(
      (b) =>
        Math.abs(b.x - x) < 2 &&
        s * b.z > 1.49 &&
        s * b.z < 8.56 &&
        ["上下铺", "凳", "桌", "柜", "梯", "水壶"].includes(b.id),
    );
    const beds = items.filter((b) => b.id === "上下铺");
    check(
      beds.length === 3 &&
        beds.every(
          (b, i) =>
            Math.abs(b.d - 1) < 0.001 &&
            Math.abs(b.w - 0.45) < 0.001 &&
            Math.abs(x - b.x - 1.54) < 0.001 &&
            Math.abs(s * b.z - 2.56 - 2 * i) < 0.001,
        ),
      "床" + n,
    );
    check(
      items.filter((b) => b.id === "凳").length === (n === 103 ? 6 : 3) &&
        items.filter((b) => b.id === "桌").length === 1 &&
        items.filter((b) => b.id === "柜").length === 1,
      "桌椅柜" + n,
    );
    for (let i = 0; i < items.length; i++)
      for (let j = i + 1; j < items.length; j++) {
        let a = items[i],
          b = items[j];
        if (Math.abs(a.x - b.x) < a.w + b.w - 0.001 && Math.abs(a.z - b.z) < a.d + b.d - 0.001)
          issues.push([n, a.id, b.id]);
      }
  }
  path("正门", 0, 15, 0, 0);
  path("走廊", -48, 0, 48, 0);
  path("宿管", -2.96, 0, -2.96, -6);
  check(
    stairX.length === 3 &&
      stairX[1] === 0 &&
      stairX[0] === (byNum(126).x + byNum(128).x) / 2 &&
      stairX[2] === (byNum(104).x + byNum(106).x) / 2,
    "梯位",
  );
  for (let x of stairX) path("楼梯入口", x - 0.88, 0, x - 0.88, -2.72);
  check(doors.length === 38 && stalls.length === 32 && bathX.length === 4, "设施数");
  for (let r of doors.filter((d) => d.toilet || d.shower)) {
    setDoor(r, false);
    check(blocked(r.x, r.s * 1.38), "卫浴门");
    setDoor(r, true);
  }
  for (let r of stalls) {
    setDoor(r, false);
    check(blocked(r.x + 0.62, r.s * r.z), "隔门");
    setDoor(r, true);
  }

  for (let x of bathX)
    for (let s of [1, -1]) {
      path("卫浴进入", x, 0, x, 7.93 * s);
      for (let i = 0; i < 4; i++)
        path("隔间" + i, x, s * (2.819 + i * 1.541), x + 1.197, s * (2.819 + i * 1.541));
    }
  for (let r of stalls) setDoor(r, r.index === 2);
  for (let r of doors.filter((d) => d.shower)) setDoor(r, false);
  for (let r of rooms) {
    const a = __g.plates.filter((q) => q.num === r.num);
    check(
      a.length === 1 && (a[0].x - r.x) * r.s > 0.53 && a[0].normal === -r.s && a[0].y >= 2.1,
      "左上单牌 " + r.num,
    );
    for (let z of [-1.02, -0.34, 0, 0.37, 1.03])
      check(__g.targetFor({ x: r.x, z }, r.s === 1 ? Math.PI : 0) === r, "选门 " + r.num + " " + z);
  }
  for (let d of stalls)
    for (let x of [-0.71, 1.25]) {
      check(
        __g.targetFor({ x: d.x + x, z: d.s * d.z }, x < 0 ? -Math.PI / 2 : Math.PI / 2) === d,
        "隔间交互 " + d.num,
      );
    }

  for (let [id, [l, [x, y, z]]] of Object.entries(views))
    if (!["exterior", "bird"].includes(id)) check(!blocked(x, z), "起点" + l);
  let bad = 0,
    vertices = 0;
  for (let g of groups)
    for (let m of g.children) {
      let a = m.geometry.attributes,
        po = a.position.array,
        no = a.normal.array;
      vertices += no.length / 3;
      for (let i = 0; i < no.length; i += 3)
        if (
          !Number.isFinite(po[i] + po[i + 1] + po[i + 2]) ||
          !(Math.abs(Math.hypot(no[i], no[i + 1], no[i + 2]) - 1) < 0.002)
        )
          bad++;
    }
  return { issues, paths, bad, vertices, atlasHeight };
};
