// One-time conversion of the original procedural scene to indexed meshes.
const fs=require('fs'), http=require('http'), path=require('path')
const root=path.resolve(__dirname,'../../qinshi/开发')
const html=require('./floor.cjs')(fs.readFileSync(path.join(root,fs.readdirSync(root).find(f=>f.endsWith('.html'))),'utf8').replaceAll('\r\n','\n'))
const out=path.resolve(__dirname,'../world')
fs.mkdirSync(out,{recursive:true})
const server=http.createServer((req,res)=>{
 if(req.url==='/')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(html.replace('window.__g={','window.__m=mats;window.__g={'))
 if(!['/map.bin','/letters.png','/atlas.png','/layout.json','/menu.png'].includes(req.url))return res.writeHead(404).end()
 const f=fs.createWriteStream(out+req.url)
 req.pipe(f).on('finish',()=>res.end('ok'))
})
server.listen(0,'127.0.0.1',async()=>{
 const browser=await require(root+'/node_modules/playwright-core').chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}})
 p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:'+server.address().port)
 console.log(await p.evaluate(async()=>{
 const {groups,obstacles,doors,renderer,scene,camera}=__g
 const send=async(name,body)=>fetch('/'+name,{method:'POST',body})
 const png=(name,c)=>new Promise(resolve=>c.toBlob(async blob=>{await send(name+'.png',blob);resolve()}))
 await document.fonts.ready
 await png('letters',__m.solid.uniforms.letters.value.image)
 await png('atlas',__m.solid.uniforms.atlas.value.image)
 renderer.render(scene,camera)
 await png('menu',renderer.domElement)
 const layout={obstacles,stairs:[-34.35,0,34.35],doors:doors.map(({num,x,s,title,obj})=>({num,x,s,title,floor:obj.userData.floor||1})),groups:[]}
 for(const wc of layout.doors.filter(d=>d.num>300)){
   for(let j=0;j<4;j++)layout.doors.push({num:wc.num*10+j+1,x:wc.x+.619,z:wc.s*(2.9675+j*1.541-.215),s:wc.s,floor:wc.floor,stall:true,title:(wc.s<0?'淋浴隔间 ':'隔间 ')+(j+1)})
 }
 let offset=0,parts=[]
 for(const g of groups){
   const group={...g.userData,name:g.name,door:doors.find(r=>r.obj===g)?.num,surfaces:[]}
   delete group.room
   for(const m of g.children){
     const key=Object.keys(__m).find(k=>__m[k]===m.material)
     if(!key)continue
     const {position,uv,tint,params,normal}=m.geometry.attributes,n=position.count
     const colors=new Uint8Array(n*4),extra=new Float32Array(n*2)
     for(let j=0;j<n;j++){
       for(let k=0;k<3;k++)colors[4*j+k]=Math.min(255,Math.round(tint.array[3*j+k]*255))
       colors[4*j+3]=params.getX(j)+32
       extra[j*2]=params.getY(j); extra[j*2+1]=params.getZ(j)
     }
     const idx=new Int32Array(m.geometry.index.array)
     for(let i=0;i<idx.length;i+=3){const a=idx[i];idx[i]=idx[i+2];idx[i+2]=a}
     group.surfaces.push({key,n,count:idx.length})
     for(const arr of [position.array,normal.array,uv.array,colors,extra,idx]){parts.push(arr);offset+=arr.byteLength}
   }
   if(group.surfaces.length)layout.groups.push(group)
 }
 if(layout.doors.length!==140||__g.atlasHeight>4096)throw Error('Check layout: '+layout.doors.length+' doors, atlas '+__g.atlasHeight)
 await send('map.bin',new Blob(parts))
 await send('layout.json',JSON.stringify(layout))
 return [offset,layout.groups.length,obstacles.length]
 }))
 }finally{await browser.close();server.close()}
})
