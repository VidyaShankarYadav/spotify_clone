console.log('Lets write JavaScript');

let currentSong = new Audio();
let songs = [];
let currFolder;
const playBtn = document.getElementById("play");
const previousBtn = document.getElementById("previous");
const nextBtn = document.getElementById("next");

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2,"0")}:${String(remainingSeconds).padStart(2,"0")}`;
}

async function getSongs(folder) {
    currFolder = folder;
    const a = await fetch(`/${folder}/`);
    const response = await a.text();
    const div = document.createElement("div");
    div.innerHTML = response;
    const as = div.getElementsByTagName("a");
    songs = [];
    for (let el of as) {
        if(el.href.endsWith(".mp3")){
            songs.push(el.href.split(`/${folder}/`)[1]);
        }
    }

    const songUL = document.querySelector(".songList ul");
    songUL.innerHTML = "";
    songs.forEach(song=>{
        const li = document.createElement("li");
        li.innerHTML = `
            <img class="invert" width="34" src="img/music.svg" alt="">
            <div class="info">
                <div>${decodeURIComponent(song)}</div>
                <div>Harry</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
            </div>`;
        li.addEventListener("click",()=>playMusic(song));
        songUL.appendChild(li);
    });
    return songs;
}

const playMusic = (track, pause=false) => {
    currentSong.src = `/${currFolder}/${track}`;
    if(!pause) currentSong.play(), playBtn.src="img/pause.svg";
    document.querySelector(".songinfo").innerHTML = decodeURIComponent(track);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
}

async function displayAlbums() {
    const a = await fetch(`/songs/`);
    const response = await a.text();
    const div = document.createElement("div");
    div.innerHTML = response;
    const anchors = div.getElementsByTagName("a");
    const cardContainer = document.querySelector(".cardContainer");

    Array.from(anchors).forEach(async e=>{
        if(e.href.includes("/songs") && !e.href.includes(".htaccess")){
            const folder = e.href.split("/").slice(-2)[0];
            const data = await (await fetch(`/songs/${folder}/info.json`)).json();
            const card = document.createElement("div");
            card.classList.add("card");
            card.dataset.folder = folder;
            card.innerHTML = `
                <div class="play">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"/>
                    </svg>
                </div>
                <img src="/songs/${folder}/cover.jpg" alt="">
                <h2>${data.title}</h2>
                <p>${data.description}</p>`;
            card.addEventListener("click", async () => {
                songs = await getSongs(`songs/${folder}`);
                playMusic(songs[0]);
            });
            cardContainer.appendChild(card);
        }
    });
}

async function main() {
    await getSongs("songs/ncs");
    playMusic(songs[0], true);
    await displayAlbums();

    playBtn.addEventListener("click",()=>{
        if(currentSong.paused){currentSong.play(); playBtn.src="img/pause.svg";}
        else{currentSong.pause(); playBtn.src="img/play.svg";}
    });

    currentSong.addEventListener("timeupdate",()=>{
        document.querySelector(".songtime").innerHTML = 
        `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
        document.querySelector(".circle").style.left = (currentSong.currentTime/currentSong.duration)*100 + "%";
    });

    document.querySelector(".seekbar").addEventListener("click", e=>{
        let percent = (e.offsetX / e.target.getBoundingClientRect().width)*100;
        currentSong.currentTime = (currentSong.duration*percent)/100;
    });

    document.querySelector(".hamburger").addEventListener("click",()=>document.querySelector(".left").style.left="0");
    document.querySelector(".close").addEventListener("click",()=>document.querySelector(".left").style.left="-120%");

    previousBtn.addEventListener("click", ()=>{
        let index = songs.indexOf(decodeURIComponent(currentSong.src.split("/").slice(-1)[0]));
        if(index>0) playMusic(songs[index-1]);
    });
    nextBtn.addEventListener("click", ()=>{
        let index = songs.indexOf(decodeURIComponent(currentSong.src.split("/").slice(-1)[0]));
        if(index<songs.length-1) playMusic(songs[index+1]);
    });

    const volumeInput = document.querySelector(".range input");
    const volumeIcon = document.querySelector(".volume>img");
    volumeInput.addEventListener("change", e=>{
        currentSong.volume = parseInt(e.target.value)/100;
        if(currentSong.volume>0) volumeIcon.src = volumeIcon.src.replace("mute.svg","volume.svg");
    });
    volumeIcon.addEventListener("click", ()=>{
        if(volumeIcon.src.includes("volume.svg")){
            volumeIcon.src = volumeIcon.src.replace("volume.svg","mute.svg");
            currentSong.volume = 0; volumeInput.value=0;
        }else{
            volumeIcon.src = volumeIcon.src.replace("mute.svg","volume.svg");
            currentSong.volume = 0.1; volumeInput.value=10;
        }
    });
}

main();
