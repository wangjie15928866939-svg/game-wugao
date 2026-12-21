// Exercise the production message handlers in memory, without a tunnel.
const {EventEmitter}=require('node:events')
const assert=require('node:assert/strict')
const {WebSocketServer}=require('../net/node_modules/ws')
const http=require('node:http')
let server,frame
const oldSetInterval=global.setInterval
global.setInterval=(cb,ms)=>{if(ms===40)frame=cb}
http.Server.prototype.listen=function(port,host,ready){this.address=()=>({port:0});ready()}
const original=WebSocketServer.prototype.on
WebSocketServer.prototype.on=function(...args){server=this;return original.apply(this,args)}
require('../net/server.cjs')
global.setInterval=oldSetInterval
function player(name){
 const s=new EventEmitter()
 s.readyState=1;s.bufferedAmount=0;s.received=[]
 s.send=text=>s.received.push(JSON.parse(text))
 s.write=data=>s.emit('message',JSON.stringify(data))
 server.emit('connection',s,{headers:{}})
 s.write({name})
 return s
}
const a=player('小林'),b=player('同学乙')
frame()
const initial=b.received.at(-1)
assert.equal(initial.players.length,2)
assert.ok(initial.opened.includes(103))
const pos={x:5.65,z:.5,floor:1,yaw:0,c:0,round:0}
a.write(pos);frame()
const delta=b.received.at(-1)
assert.equal(delta.moves[0][1],5.65)
assert.equal(delta.opened,undefined)
const old={...initial,doors:Object.fromEntries(Array.from({length:140},(_,i)=>[1000+i,false]))}
delete old.opened
console.log('simulated baseline bytes',Buffer.byteLength(JSON.stringify(old)),'movement bytes',Buffer.byteLength(JSON.stringify(delta)))
a.write({...pos,door:115});frame()
assert.ok(b.received.at(-1).opened.includes(115))
b.write({chat:'中文消息',from:'假冒'})
assert.deepEqual(a.received.at(-1),{from:'同学乙',chat:'中文消息'})
assert.deepEqual(b.received.at(-1),a.received.at(-1))
a.write({chat:'收到了'})
assert.equal(b.received.at(-1).chat,'收到了')
a.write({ping:321})
assert.equal(a.received.at(-1).pong,321)
a.write({start:true});frame()
assert.equal(a.received.at(-1).players[1].x,undefined)
assert.deepEqual(a.received.at(-1).opened,[])
assert.ok(b.received.at(-1).opened.includes(103))
console.log('CHAT_BROADCAST_DOORS_MOVEMENT_OK')
process.exit(0)
