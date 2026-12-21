const http = require('node:http')
const {randomBytes} = require('node:crypto')
const {WebSocketServer} = require('ws')
const path = '/'+randomBytes(12).toString('hex')+'/'
const server = http.createServer((req,res)=>res.writeHead(404).end())
const sockets = new WebSocketServer({server,path,maxPayload:1024})
const players=new Map()
const floorPath=__dirname+'/../world/layout.json'
const doorInfo=new Map((require('fs').existsSync(floorPath)?require(floorPath).doors:require('./doors.json')).map(d=>[d.num,d]))
const all=()=>[...players.values()]
let serial=0, round=0, seeker=0, phase='等待', deadline=0, result='', doors={},doorVersion=0
const active=()=>phase==='躲藏'||phase==='搜寻'
const hidden=()=>all().filter(p=>p.id!==seeker&&!p.out)
const hideMs=30000, huntMs=180000
function reset(){
  doorVersion++
  doors=Object.fromEntries([...doorInfo.keys()].map(id=>[id,[103,105,106,117,130].includes(id)]))
  all().forEach((p,i)=>Object.assign(p,{floor:1,x:(i%4-1.5)*.82,z:i<4?.6:-.6,yaw:i<4?0:Math.PI,c:0,out:false}))
}
reset()
function finish(message){
  phase='结算'; result=message; deadline=0
}
function check(){
  if(!active())return
  if(!all().some(p=>p.id===seeker)||players.size<2)finish('人数不足或搜寻者离开，本局结束')
  else if(!hidden().length)finish('全部找到，搜寻者获胜')
}
function act(p,m){
  if(m.start&&p===all()[0]&&!active()&&players.size>=2){
    seeker=(all().find(a=>a.id>seeker)||all()[0]).id
    round++; reset(); phase='躲藏'; deadline=Date.now()+hideMs; result=''
    return
  }
  if(m.round!==round||p.out||phase==='躲藏'&&p.id===seeker)return
  const {x,z,yaw,c,floor}=m
  if(![1,2].includes(floor)||![x,z,yaw,c].every(Number.isFinite)||Math.abs(x)>48.42||Math.abs(z)>9.78||Math.abs(yaw)>1e6)return
  Object.assign(p,{x,z,yaw,floor,c:Math.max(0,Math.min(c,1))})
  if(Number.isInteger(m.door)&&Object.hasOwn(doors,m.door)){
    const d=doorInfo.get(m.door),center=d.x,side=d.s
    if(d.floor!==floor)return
    const wasOpen=doors[m.door]
    if(d.stall){
      if(Math.abs(z-d.z)<=.73&&Math.abs(x-center)<=1.32&&
        !all().some(a=>a.floor===floor&&!a.out&&Math.abs(a.x-center)<.24&&Math.abs(a.z-d.z)<.705))
        doors[m.door]=!doors[m.door]
    }else if(Math.abs(x-center)<1.42&&z*side>-.18&&z*side<3.25&&
      !all().some(a=>a.floor===floor&&!a.out&&Math.abs(a.x-center)<.71&&a.z*side>1.14&&a.z*side<2.62))
      doors[m.door]=!doors[m.door]
    if(wasOpen!==doors[m.door])doorVersion++
  }
  if(phase==='搜寻'&&p.id===seeker){
    const target=hidden().find(a=>a.id===m.tag)
    const sameLanding=target&&z< -6.62&&target.z< -6.62&&[-34.35,0,34.35].some(t=>Math.abs(x-t)<1.99&&Math.abs(target.x-t)<1.99)
    if(target&&(floor===target.floor||sameLanding)&&Math.hypot(x-target.x,z-target.z)<1.48){
      target.out=true; check()
    }
  }
}
sockets.on('connection',(socket,req)=>{
  if(req.headers.origin&&!/^http:\/\/127\.0\.0\.1:\d+$/.test(req.headers.origin))return socket.close()
  let p, last=Date.now(), count=0, lastChat=0
  const timer=setInterval(()=>{
    if(Date.now()-last>15000)socket.terminate()
    count=0
  },1000)
  socket.on('error',()=>socket.terminate())
  socket.on('close',()=>{
    clearInterval(timer)
    players.delete(socket)
    check()
    if(!players.size){ phase='等待'; result=''; seeker=0; reset() }
  })
  socket.on('message',raw=>{
    if(++count>80)return socket.close()
    let m
    try{m=JSON.parse(raw)}catch{return}
    if(!m||typeof m!=='object')return
    last=Date.now()
    if(p&&Number.isSafeInteger(m.ping)){
      socket.send(JSON.stringify({pong:m.ping}))
      return
    }
    if(p&&typeof m.chat==='string'){
      const chat=Array.from(m.chat.replace(/[\x00-\x1f\x7f\u2028\u2029]/g,' ').trim()).slice(0,100).join('')
      if(!chat)return
      if(last-lastChat<500)return socket.send(JSON.stringify({notice:'发言太快，请稍等一下。'}))
      lastChat=last
      const message=JSON.stringify({from:p.name,chat})
      for(const peer of players.keys())if(peer.readyState===1)peer.send(message)
      return
    }
    if(p)return act(p,m)
    const name=typeof m.name==='string'?m.name.trim().slice(0,10):''
    const error=active()?'本局进行中，请在结算后加入':players.size>=8?'房间已满':!name?'请输入昵称':all().some(a=>a.name===name)?'昵称已被占用':''
    if(error)return socket.close(4000,error)
    p={id:++serial,name,floor:1,x:0,z:5.72,yaw:1.2,c:0,out:false}
    players.set(socket,p)
    socket.send(JSON.stringify({id:p.id}))
  })
})
// Keep movement independent of the 140 door states. Every peer tracks the last
// version actually queued for it, including after backpressure and blind time.
function tick(){
  const now=Date.now()
  if(phase==='躲藏'&&now>=deadline){phase='搜寻';deadline=now+huntMs}
  if(phase==='搜寻'&&now>=deadline)finish('时间到，躲藏者获胜')
  if(!players.size)return
  const list=all()
  const status={round,phase,seeker,seconds:Math.ceil(Math.max(0,deadline-now)/1000),result}
  const key=JSON.stringify([status,list.map(a=>[a.id,a.out])])
  const moves=list.map(a=>[a.id,a.x,a.z,a.yaw,a.c,a.floor])
  for(const [socket,p] of players){
    if(socket.readyState!==1||socket.bufferedAmount>4096)continue
    const blind=phase==='躲藏'&&p.id===seeker
    const version=blind?-1:doorVersion
    const full=socket.statusKey!==key||socket.version!==version||now-socket.lastFull>=3000
    if(full){
      const data={...status,players:blind?list.map(a=>a===p?a:{id:a.id,name:a.name}):list}
      if(socket.version!==version){
        data.opened=blind?[]:Object.keys(doors).filter(k=>doors[k]).map(Number)
        socket.version=version
      }
      socket.send(JSON.stringify(data))
      socket.statusKey=key
      socket.lastFull=now
      socket.previous=new Map(moves.map(row=>[row[0],row]))
    }else if(!blind){
      const delta=moves.filter(row=>row[0]!==p.id&&row.some((v,i)=>socket.previous.get(row[0])?.[i]!==v))
      if(delta.length){
        socket.send(JSON.stringify({moves:delta}))
        for(const row of delta)socket.previous.set(row[0],row)
      }
    }
  }
}
server.listen(0,'127.0.0.1',()=>{
  const address='http://127.0.0.1:'+server.address().port
  console.log(address+path)
  setInterval(tick,40)
  let tunnel
  const {spawn}=require('node:child_process')
  function open(backup,retried=false){
    const executable=backup?process.env.SystemRoot+'/System32/OpenSSH/ssh.exe':__dirname+'/cloudflared.exe'
    const args=backup?[
      '-T','-F','NUL','-o','BatchMode=yes','-o','PubkeyAuthentication=no',
      '-o','UserKnownHostsFile=known_hosts','-o','GlobalKnownHostsFile=NUL',
      '-o','StrictHostKeyChecking=yes','-o','HostKeyAlgorithms=ssh-ed25519',
      '-o','ConnectTimeout=10','-o','ServerAliveInterval=10','-o','ServerAliveCountMax=3','-o','ExitOnForwardFailure=yes',
      '-R','80:127.0.0.1:'+server.address().port,'nokey@localhost.run'
    ]:['tunnel','--no-autoupdate','--protocol','http2','--url',address]
    const child=tunnel=spawn(executable,args,{cwd:__dirname,windowsHide:true})
    let output='', reason='unreachable', invited=false
    const timeout=setTimeout(()=>{reason='timeout';child.kill()},backup?16000:18000)
    function read(data){
      if(tunnel!==child||invited)return
      output=(output+data).slice(-8192)
      if(process.env.DORM_DIAG){
        const detail=String(data).match(/status \d+|lookup [a-z0-9.-]+|timed out|connection refused|i\/o timeout|no such host|handshake failure|certificate [^\r\n:]+|[a-z.]+ tunneled with tls termination|host key verification failed|connection reset|connection closed|permission denied|network is unreachable/ig)
        if(detail)console.error(backup?'ssh':'cf',detail.join(','))
      }
      if(/status 429|too many requests/i.test(output))reason='429'
      if(/timed out|timeout/i.test(output))reason='timeout'
      if(/no such host|could not resolve|name resolution/i.test(output))reason='dns'
      if(/refused/i.test(output))reason='refused'
      if(/Host key verification failed/i.test(output))reason='verify'
      const match=backup?output.match(/\b([a-z0-9-]+\.(?:app\.)?lhr\.life)(?=\s+tunneled|\s|\/|$)/i)
        :output.match(/https:\/\/([a-z0-9-]+)\.trycloudflare\.com\b/i)
      if(!match||(!backup&&!output.includes('Registered tunnel connection')))return
      invited=true;clearTimeout(timeout)
      console.log(match[1]+'#'+path.slice(1,-1))
    }
    child.stdout.on('data',read)
    child.stderr.on('data',read)
    child.on('error',e=>{reason=e.code||'error'})
    child.on('close',()=>{
      clearTimeout(timeout)
      if(tunnel!==child)return
      tunnel=null
      if(!backup&&!invited){
        console.log('switch:'+reason)
        open(true)
      }else if(backup&&!retried&&!invited&&['timeout','unreachable','dns','refused'].includes(reason)){
        console.log('switch:retry')
        open(true,true)
      }else console.log('failed:'+reason)
    })
  }
  process.stdin.on('end',()=>process.exit())
  require('node:readline').createInterface({input:process.stdin}).on('line',cmd=>{
    if(cmd==='stop'){tunnel?.kill();tunnel=null}
    if(cmd==='open'&&!tunnel)open(false)
  })
  process.on('exit',()=>tunnel?.kill())
})

