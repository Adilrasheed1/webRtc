import { useEffect, useState } from "react"

export function Sender(){
   
    const [socket , setSocket]=useState<WebSocket |null>(null);
    useEffect(()=>{
        const socket=new WebSocket('ws://localhost:8080')
        socket.onopen=()=>{
            socket.send(JSON.stringify({type:'sender'}))
        }
        setSocket(socket);
    },[])
    async function startSendingvideo(){
     if(!socket)
        {
            return
        } ;
    const pc=new RTCPeerConnection()
    pc.onnegotiationneeded= async ()=>{
    console.log("onnegotiationneeded")
    const offer=await pc.createOffer()
    await pc.setLocalDescription(offer)
    socket.send(JSON.stringify({type:'offer', sdp:pc.localDescription}));
    console.log(pc.localDescription)
    console.log("sending offer")
}

pc.onicecandidate=(event)=>{
    console.log(event);
    if(event.candidate){
        console.log("sending ice candidates")
        socket.send(JSON.stringify({type:'iceCandidate',candidate:event.candidate}))
    }
}

socket.onmessage=(event)=>{
    
    const data=JSON.parse(event.data)
    if(data.type==='createAnswer'){
    pc.setRemoteDescription(data.sdp)
    console.log("answer",data)
    }
    else if(data.type==='iceCandidate'){
        pc.addIceCandidate(data.candidate)
    }
}
const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false})

pc.addTrack(stream.getVideoTracks()[0])
console.log("sending media")
    }
    return <div>
        <button onClick={startSendingvideo}>send video</button>
        sender
    </div>
}