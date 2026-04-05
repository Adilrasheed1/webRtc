import { useEffect } from "react"

export function Receiver(){
   

       useEffect(()=>{
            const socket=new WebSocket('ws://localhost:8080')
            let pc:RTCPeerConnection|null=null
            socket.onopen=()=>{
                 
                console.log("✅ Connected to WebSocket")
                socket.send(JSON.stringify({type:'receiver'}))
               
            }
            
            socket.onmessage= async (event)=>{
             console.log("📩 Message received:", event.data);
             const message=JSON.parse(event.data);
             console.log(message.type)
            
             if(message.type==='offer'){
                console.log("offer created")
                pc=new RTCPeerConnection();
                pc.ontrack=(event)=>{

                   console.log("start video")
                   const video=document.createElement('video')
                    video.autoplay = true;
                    video.playsInline = true;
                     video.muted = true;
                   document.body.appendChild(video);
                   video.srcObject=new MediaStream([event.track])
                    
                   video.play()
                   console.log("video playing")
                } 
                await pc.setRemoteDescription(message.sdp);
                 pc.onicecandidate=(event)=>{
                   if(event.candidate){
                     console.log("candidate logged")
                     console.log(event)
                        socket.send(JSON.stringify({type:'iceCandidate',candidate:event.candidate}))
                     }
                    }
                const answer=await pc.createAnswer();
           
                await pc.setLocalDescription(answer)
          
                 ///here
            console.log("sending answer")
              socket.send(JSON.stringify({type:'createAnswer',sdp:pc.localDescription}))

             }
             else if(message.type==='iceCandidate'){
                console.log("jump")
               if(pc){
             
                pc.addIceCandidate(message.candidate);
                }
             }
            }
        },[])
    return <div>
        receiver
       
    </div>
}