// Keep the original HTML intact. Apply the new floor plan before extracting meshes.
module.exports=function floor(html){
 function change(a,b){
   if(!html.includes(a)) throw new Error('场景缺少 '+a)
   html=html.replace(a,()=>b)
 }
 change("for(let wing of sides)for(let k=0;k<=8;k++)","for(let wing of sides)for(let k=0;k<=10;k++)")
 change("const x=cx(k)*wing,bath=k===8,special=k===0&&wing<0,stair=special&&s<0,study=special&&s>0;",`
 const x=cx(k)*wing,bath=k===3||k===10,special=(k===0&&wing<0)||k===7,stair=k===7&&s<0,study=special&&s>0;
 if(k===0&&wing<0&&s<0){if(!second){start('宿管室立面',x,s,0,'facade');outside(k,true,false);finish()}continue}
 const index=k-(k>3?1:0)-(k>7?1:0);
 const site=(wing<0?0:2)+(k===10?1:0);`)
 change("const num=bath?(s>0?'公共厕所':'淋浴间'):special?(stair?'楼梯间':'自习室'):wing>0?115-2*k+(s<0):115+2*k+(s<0);",`const num=bath?(s>0?'卫生间':'浴室'):special?(stair?(wing<0?'西楼梯':'东楼梯'):'自习室'):wing>0?115-2*index+(s<0):115+2*index+(s<0);`)
 change("if(typeof num==='number')createDoor(r);",`
 if(typeof num==='number')createDoor(r);
 if(bath)createDoor({x,s,num:(second?401:301)+site+(s<0?10:0),title:s>0?'卫生间':'淋浴间'});
 `)
 change("if(r.num%4===1)decal","if(r.num<300&&r.num%4===1)decal")
 change("wing>0?115-2*index+(s<0):115+2*index+(s<0);","(second?215:115)+(-2*index*wing)+(s<0);")
 change("tree(x*RS(44,50)","tree(x*RS(61,68)")
 change("if(f>0){\n box(ext,0,y+1.545", "if(f>1){\n box(ext,0,y+1.545")
 change("if(f>0&&R()<.43)","if(f>1&&R()<.43)")
 change("bath?384:256,112","bath?384:192,96")
 change("let a=label(num+'','#104a86','#fffff6',256,112);","let a=label(num+'','#0c4583','#ffffff',192,96);")
 change("for(let i of sides)hit(i*1.91,9.465", "hit(-1.143,9.086,.83,.382,'空调');for(let i of sides)hit(i*1.91,9.465")
 change("function stairs(){\n for(let f=0;f<5;f++){",`let second=false;
 function stairs(){
 if(second){
   box(wall,0,3.12,5.06,4.1,.16,7.2);
   box(iron,-.94,.47,3.06,1.86,.94,.07);
   decal(label('1F ↓','#224957','#ffffdf'),-.94,.68,3.016,.748,.301,2);
   return
 }
 for(let f=0;f<1;f++){`)
 change("box(floor,0,-.092,5.06,4.1,.184,7.2);","if(!stair||!second)box(floor,0,-.092,5.06,4.1,.184,7.2);")
 change("start('远窗 '+num", "if(second)continue;start('远窗 '+num")
 change("hit(0,3.03,3.96,.055,'楼梯边界');",`
 hit(.97,4.72,1.94,3.3,'回转梯下方');
 hit(-1.78,4.72,.06,3.3,'扶手');hit(-.11,4.72,.06,3.3,'扶手');
 hit(0,8.54,4,.08,'平台边界');`)
 change("finish();office();",`finish();
 // 宿管室往西移一个开间，保留值班窗和钥匙柜。
 const base=obstacles.length;
 office();
 const duty=groups[groups.length-1],scale=4.1/7.2;
 for(const m of duty.children){m.geometry.scale(scale,1,1);m.geometry.translate(-cx(0),0,0)}
 for(const o of obstacles.slice(base)){o.x=o.x*scale-cx(0);o.w*=scale}
 start('中央楼梯',0,-1,6,'central');
 if(!second)box(floor,0,-.092,5.06,7.2,.184,7.2);
 for(const side of sides){
   panels(side*2.775,1.38,1.65,.16);
   panels(side*2.02,5.06,.06,7.2);
   box(wall,side*2.81,3.12,5.06,1.58,.16,7.2)
 }
 doorway('中央楼梯',true);facade(0,false,true,false);stairs();finish();`)
 change("decal(label(i>0?'禁止喧哗':'按时就寝'", "if(i>0)decal(label(i>0?'禁止喧哗':'按时就寝'")
 change("for(let k=1;k<=6;k++){","for(let k=1;k<=8;k++){")
 change("if(f>1)for(let [x,w] of [[-24.1,32.8],[18.45,44.1]])box(con,x,y-.08,-5.06,w,.16,7.2);",`
 if(f>2)for(let sign of sides)for(const [l,r] of [[2.05,cx(7)-2.05],[cx(7)+2.05,48.7]])box(con,sign*(l+r)/2,y-.08,-5.06,r-l,.16,7.2);`)
 change("if(f>1)box(con,0,y-.08,3.6","if(f>2)box(con,0,y-.08,3.6")
 change("box(con,x-2.05,y+1.6,s*5.06","if(f>1)box(con,x-2.05,y+1.6,s*5.06")
 change("box(brick,0,y+1.6,i*8.758","if(f===1)continue;box(brick,0,y+1.6,i*8.758")
 change('for(let k=0;k<9;k++){\n let x=i*cx(k);','for(let k=0;k<11;k++){\n let x=i*cx(k);')
 change("if(!(k===0&&i===-1&&s===-1))","if(f>1&&!(k===7&&s===-1))")
 change("box(iron,i*1.435,1.28,8.766", "if(second)continue;box(iron,i*1.435,1.28,8.766")
 change("tube(0,5.46);",`if(second){
   box(green,0,.54,8.76,2.92,1.08,.2);
   frames(0,1.82,8.76,2.92,1.48,4,2,glass);
   hit(0,8.76,2.92,.2,'二楼窗台');
   for(const side of sides){
     box(oak,side*2.89,.45,4.38,.64,.1,3.12);
     for(let z of [3.05,5.71])box(iron,side*2.89,.2,z,.52,.4,.08);
     hit(side*2.89,4.38,.64,3.12,'长凳');
   }
   decal(label('二楼休息区','#175650','#fff7dd'),0,2.73,8.644,1.44,.36,2,1.05);
 }
 tube(0,5.46);`)
 change("start('男生宿舍',0,1,0,'entry');","if(second)return;start('男生宿舍',0,1,0,'entry');")
 change("mergeHall();",`mergeHall();
 const saved=groups.length;
 for(const g of groups)if(g.userData.kind==='hall')g.userData.kind='hall1';
 const firstHits=obstacles.splice(0);
 second=true;
 buildWing();structure();mergeHall();
 for(const g of groups.slice(saved)){g.userData.floor=2;g.position.y=3.2;g.name='二楼 '+g.name.replace('一楼','');g.visible=false}
 for(const hit of obstacles)hit.floor=2;
 obstacles.push(...firstHits);
 for(const g of groups)if(g.userData.kind==='hall1')g.userData.kind='hall';
 second=false;`)
 change("box(ext,-5.65,20.622,-5.06,4.1,2.844,7.2);box(con,-5.65,22.162,-5.06,4.573,.236,7.582);", "for(let c of [-cx(7),0,cx(7)]){box(ext,c,20.622,-5.06,4.1,2.844,7.2);box(con,c,22.162,-5.06,4.573,.236,7.582)}")
 change("for(let j=0;j<4;j++)decal(label('育人为本'[j],'','#ffdf96',256,256,KAI,false),0,16.321-j*3.109,9.504,2.07,2.07,0,1.02);","")
 change("[8,5.8,69]","[8,5.8,80]")
 change("const id='r'+r.num;", "if(!r)continue;const id='r'+r.num;")
 const i=html.indexOf('function structure()'),j=html.indexOf('function mergeHall()')
 const expanded=html.slice(i,j).replace(/\bi\*40\.(\d+)/g,(_,f)=>'i*'+(40+Number('0.'+f)+8.2).toFixed(3))
   .replace(/,81,/g,',97.4,').replace(',81.34,',',97.74,')
 return html.slice(0,i)+expanded+html.slice(j)
}
