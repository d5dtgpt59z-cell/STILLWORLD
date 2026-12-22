// The film loads only on request. Preserve the page score on dismissal.
const premiere=$('#premiere'),movie=$('#flight'),startFilm=$('#startFilm');
let idleTimer,restoreAudio=false;
function icons(){
 premiere.classList.add('showTools');
 clearTimeout(idleTimer);
 idleTimer=setTimeout(()=>premiere.classList.remove('showTools'),1550);
}
function playFlight(){
 movie.play().catch(()=>{if(premiere.open)icons()})
}
function toggleFlight(){
 if(movie.paused)playFlight();else movie.pause()
}
startFilm.onclick=()=>{
 restoreAudio=!sound.paused;sound.pause();
 premiere.showModal();movie.focus({preventScroll:true});
 if(!movie.getAttribute('src'))movie.src='stillworld/first-flight.mp4';
 else movie.currentTime=0;
 playFlight()
};
premiere.onclose=()=>{
 clearTimeout(idleTimer);movie.pause();premiere.classList.remove('showTools');
 if(restoreAudio)sound.play().catch(()=>{});
 restoreAudio=false
};
premiere.onpointermove=icons;
premiere.onkeydown=e=>{
 if(e.key==='Tab')icons();
 if(e.target===movie&&[' ','Enter'].includes(e.key)){e.preventDefault();toggleFlight()}
};
movie.onclick=toggleFlight;movie.onended=()=>premiere.close();
movie.onplaying=()=>premiere.classList.remove('showTools');
$('#leaveFilm').onclick=()=>premiere.close();
$('#resumeFilm').onclick=playFlight;
movie.onerror=()=>{if(premiere.open){premiere.close();window.location.href='stillworld/first-flight.mp4'}};
