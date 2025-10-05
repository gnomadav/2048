var area;
var rows = 4;
var col = 4;
var score = 0;
var maxScr = 0;
var globalMaxScore = 0;
var isAnimating = false;
var tileSize = 100;
var gapSize = 10;

const BIN_ID = "68e25dd2d0ea881f4095fc3f";
const API_KEY = "$2a$10$ZPhKk4hAM56zwgcomQ0CNeOm4LF3SlI0KJal2YPO1r29FxMFSWmWW";

const sound = new Audio('move_sound.mp3');


function playSound(){
    sound.currentTime = 0;
    sound.play().catch(error => {
        console.log("звук заблокирован");
    });
}

function vibrate(duration = 50){
    if('vibrate' in navigator){
        navigator.vibrate(duration);
    }
}


async function getGlobalMaxScore(){
    try{
        const getRes = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
            method: "GET",
            headers: {
                "X-Master-Key": API_KEY
            }
        });
        const getJson = await getRes.json();
        const current = getJson.record;
        globalMaxScore = current.score || 0;
        console.log("глобальный рекорд :", globalMaxScore);
    }catch(error){
        console.error("ошибка загрузки:", error);
        globalMaxScore = 0;
    }
}

async function updateGlobalMaxScore(newScore){
    try{
        const putRes = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-Master-Key": API_KEY
            },
            body: JSON.stringify({score: newScore})
        });
        const putJson = await putRes.json();
        console.log("новый рекорд сохранен:", newScore);
        globalMaxScore = newScore;
        return putJson;
    }catch(error){
        console.error("ошибка сохранения :", error);
    }
}


function updateSize(){
    const width = window.innerWidth;
    if(width <= 360){
        tileSize = 60;
        gapSize = 6;
    }else if(width <= 480){
        tileSize = 70;
        gapSize = 7;
    }else if(width <= 768){
        tileSize = 80;
        gapSize = 8;
    }else{
        tileSize = 100;
        gapSize = 10;
    }
}

function updateScore(){
    let s1El = document.getElementById("s1");
    s1El.innerHTML = score;
    sessionStorage.setItem("score", score);
}

function maxScore(){
    let s2El = document.getElementById("s2");
    if(score > maxScr){
        maxScr = score;
        s2El.innerHTML = score;
        sessionStorage.setItem("maxScr", score);
        
        if(maxScr > globalMaxScore){
            updateGlobalMaxScore(maxScr);
        }
    }
}

function saveData(){
    sessionStorage.setItem("area", JSON.stringify(area));
}


function newGame(){
    area = [
        [0,0,0,0],
        [0,0,0,0],
        [0,0,0,0],
        [0,0,0,0]
    ];
    score = 0;
    updateScore();
    document.getElementsByClassName("cont")[0].innerHTML = "";
    let playAreaEl = document.getElementsByClassName("playArea")[0];
    let gridareas = playAreaEl.querySelectorAll(".gridarea");
    gridareas.forEach(el => el.remove());
    loadGame();
    createPlitka(true);
    createPlitka(true);
    saveData();
}

function loadGame(){
    for(let i = 0; i < rows; i++){
        for(let a = 0; a < col; a++){
            let cube = document.createElement("div");
            cube.id = i.toString() + "." + a.toString();
            let number = area[i][a];
            giveClass(cube, number);
            document.getElementsByClassName("cont")[0].appendChild(cube);

            let phon = document.createElement("div");
            phon.className = "gridarea";
            document.getElementsByClassName("playArea")[0].appendChild(phon);
        }
    }
}

function giveClass(cube, number){
    cube.innerHTML = "";
    cube.className = "emptyarea";
    if(number > 0){
        cube.innerHTML = number.toString();
        cube.classList.add("n" + number);
    }
}


function createPlitka(anim = false){
    if(!hasEmpty()){
        return;
    }
    let create = false;
    while(!create){
        let c = Math.floor(Math.random() * col);
        let r = Math.floor(Math.random() * rows);
        console.log(r, c);
        if(area[r][c] === 0){
            area[r][c] = 2;
            let cube = document.getElementById(r.toString() + "." + c.toString());
            console.log(cube.id);
            cube.innerHTML = "2";
            cube.classList.add("n2");
            cube.style.position = "relative";

            if(anim){
                cube.style.opacity = "0";
                cube.style.transform = "scale(0)";
                setTimeout(() => {
                    cube.style.transition = "all 0.2s ease-out";
                    cube.style.opacity = "1";
                    cube.style.transform = "scale(1)";
                }, 50);
            }
            create = true;
        }
    }
}

function hasEmpty(){
    for(let i = 0; i < rows; i++){
        for(let a = 0; a < col; a++){
            if(area[i][a] === 0){
                return true;
            }
        }
    }
    return false;
}

function canMove(){
    if(hasEmpty()) return true;
    for(let i = 0; i < rows; i++){
        for(let a = 0; a < col - 1; a++){
            if(area[i][a] === area[i][a + 1]){
                return true;
            }
        }
    }
    for(let i = 0; i < rows - 1; i++){
        for(let a = 0; a < col; a++){
            if(area[i][a] === area[i + 1][a]){
                return true;
            }
        }
    }
    return false;
}


function checkGameOver(){
    if(!canMove()){
        setTimeout(async() => {
            vibrate(200);
            if(maxScr > globalMaxScore){
                await updateGlobalMaxScore(maxScr);
                alert(` НОВЫЙ МИРОВОЙ РЕКОРД!\n\nВаш счет: ${score}\nВаш рекорд сессии: ${maxScr}\nпредыдущий мировой рекорд: ${globalMaxScore}\nновый мировой рекорд: ${maxScr}`);
            }else{
                alert(`игра окончена!\n\nваш счет: ${score}\nваш рекорд сессии: ${maxScr}\nмировой рекорд: ${globalMaxScore}`);
            }
        }, 300);
        return true;
    }
    return false;
}


class Cell{
    constructor(row, col, value){
        this.row = row;
        this.col = col;
        this.value = value;
        this.linkedTile = value;
        this.mergeTarget = null;
    }
    isEmpty(){
        return this.value === 0;
    }
    canAccept(tileValue){
        return this.isEmpty() || (this.value === tileValue && !this.mergeTarget);
    }
    linkTile(tileValue){
        this.value = tileValue;
        this.linkedTile = tileValue;
    }
    linkTileForMerge(tileValue){
        this.mergeTarget = tileValue;
    }
    unlinkTile(){
        this.linkedTile = 0;
        this.value = 0;
    }
    hasTileForMerge(){
        return this.mergeTarget !== null;
    }
    mergeTiles(){
        if(this.mergeTarget){
            this.value = this.linkedTile + this.mergeTarget;
            score = score + this.value;
            this.linkedTile = this.value;
            this.mergeTarget = null;
            playSound();
            vibrate(50);
            return this.value;
        }
        return 0;
    }
}


function slideTilesInGroup(group, direction){
    for(let i = 1; i < group.length; i++){
        if(group[i].isEmpty()){
            continue;
        }
        const cellWithTile = group[i];
        let targetCell;
        let j = i - 1;
        while(j >= 0 && group[j].canAccept(cellWithTile.linkedTile)){
            targetCell = group[j];
            j--;
        }
        if(!targetCell){
            continue;
        }
        const fromElement = document.getElementById(cellWithTile.row + "." + cellWithTile.col);
        const toElement = document.getElementById(targetCell.row + "." + targetCell.col);
        if(fromElement && toElement){
            const distance = (tileSize + gapSize) * Math.abs(i - j - 1);
            fromElement.style.transition = "transform 0.15s ease-in-out";
            switch(direction){
                case 'left':
                    fromElement.style.transform = `translateX(-${distance}px)`;
                    break;
                case 'right':
                    fromElement.style.transform = `translateX(${distance}px)`;
                    break;
                case 'up':
                    fromElement.style.transform = `translateY(-${distance}px)`;
                    break;
                case 'down':
                    fromElement.style.transform = `translateY(${distance}px)`;
                    break;
            }
        }
        if(targetCell.isEmpty()){
            targetCell.linkTile(cellWithTile.linkedTile);
        }else{
            targetCell.linkTileForMerge(cellWithTile.linkedTile);
        }
        cellWithTile.unlinkTile();
    }
}


async function moveLeft(){
    let moved = false;
    for(let i = 0; i < rows; i++){
        let cellGroup = [];
        for(let a = 0; a < col; a++){
            cellGroup.push(new Cell(i, a, area[i][a]));
        }
        slideTilesInGroup(cellGroup, 'left');
        for(let a = 0; a < col; a++){
            if(cellGroup[a].hasTileForMerge()){
                const merged = cellGroup[a].mergeTiles();
                score += merged;
                moved = true;
            }
            if(area[i][a] !== cellGroup[a].value){
                moved = true;
            }
            area[i][a] = cellGroup[a].value;
        }
        updateScore();
        maxScore();
    }
    await new Promise(resolve => setTimeout(resolve, 150));
    for(let i = 0; i < rows; i++){
        for(let a = 0; a < col; a++){
            let cube = document.getElementById(i.toString() + "." + a.toString());
            cube.style.transform = "";
            cube.style.transition = "";
            let number = area[i][a];
            giveClass(cube, number);
        }
    }
    return moved;
}

async function moveRight(){
    let moved = false;
    for(let i = 0; i < rows; i++){
        let cellGroup = [];
        for(let a = col - 1; a >= 0; a--){
            cellGroup.push(new Cell(i, a, area[i][a]));
        }
        slideTilesInGroup(cellGroup, 'right');
        for(let a = 0; a < cellGroup.length; a++){
            if(cellGroup[a].hasTileForMerge()){
                const merged = cellGroup[a].mergeTiles();
                score += merged;
                moved = true;
            }
            if(area[i][col - 1 - a] !== cellGroup[a].value){
                moved = true;
            }
            area[i][col - 1 - a] = cellGroup[a].value;
        }
        updateScore();
        maxScore();
    }
    await new Promise(resolve => setTimeout(resolve, 150));
    for(let i = 0; i < rows; i++){
        for(let a = 0; a < col; a++){
            let cube = document.getElementById(i.toString() + "." + a.toString());
            cube.style.transform = "";
            cube.style.transition = "";
            let number = area[i][a];
            giveClass(cube, number);
        }
    }
    return moved;
}

async function moveUp(){
    let moved = false;
    for(let i = 0; i < col; i++){
        let cellGroup = [];
        for(let r = 0; r < rows; r++){
            cellGroup.push(new Cell(r, i, area[r][i]));
        }
        slideTilesInGroup(cellGroup, 'up');
        for(let r = 0; r < rows; r++){
            if(cellGroup[r].hasTileForMerge()){
                const merged = cellGroup[r].mergeTiles();
                score += merged;
                moved = true;
            }
            if(area[r][i] !== cellGroup[r].value){
                moved = true;
            }
            area[r][i] = cellGroup[r].value;
        }
        updateScore();
        maxScore();
    }
    await new Promise(resolve => setTimeout(resolve, 150));
    for(let i = 0; i < col; i++){
        for(let r = 0; r < rows; r++){
            let cube = document.getElementById(r.toString() + "." + i.toString());
            cube.style.transform = "";
            cube.style.transition = "";
            let number = area[r][i];
            giveClass(cube, number);
        }
    }
    return moved;
}

async function moveDown(){
    let moved = false;
    for(let i = 0; i < col; i++){
        let cellGroup = [];
        for(let r = rows - 1; r >= 0; r--){
            cellGroup.push(new Cell(r, i, area[r][i]));
        }
        slideTilesInGroup(cellGroup, 'down');
        for(let r = 0; r < cellGroup.length; r++){
            if(cellGroup[r].hasTileForMerge()){
                const merged = cellGroup[r].mergeTiles();
                score += merged;
                moved = true;
            }
            if(area[rows - 1 - r][i] !== cellGroup[r].value){
                moved = true;
            }
            area[rows - 1 - r][i] = cellGroup[r].value;
        }
        updateScore();
        maxScore();
    }
    await new Promise(resolve => setTimeout(resolve, 150));
    for(let i = 0; i < col; i++){
        for(let r = 0; r < rows; r++){
            let cube = document.getElementById(r.toString() + "." + i.toString());
            cube.style.transform = "";
            cube.style.transition = "";
            let number = area[r][i];
            giveClass(cube, number);
        }
    }
    return moved;
}


function Swipes(){
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;
    const playArea = document.getElementsByClassName("playArea")[0];
    
    playArea.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
        e.preventDefault();
    }, false);
    
    playArea.addEventListener('touchend', async(e) => {
        if(isAnimating) return;
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        e.preventDefault();
        handleSwipe();
    }, false);
    
    async function handleSwipe(){
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;
        const minSwipeDistance = 30;
        
        if(Math.abs(diffX) > Math.abs(diffY)){
            if(Math.abs(diffX) > minSwipeDistance){
                isAnimating = true;
                vibrate(30);
                let moved = false;
                if(diffX > 0){
                    moved = await moveLeft();
                }else{
                    moved = await moveRight();
                }
                if(moved){
                    createPlitka(true);
                    saveData();
                    checkGameOver();
                }
                isAnimating = false;
            }
        }else{
            if(Math.abs(diffY) > minSwipeDistance){
                isAnimating = true;
                vibrate(30);
                let moved = false;
                if(diffY > 0){
                    moved = await moveUp();
                }else{
                    moved = await moveDown();
                }
                if(moved){
                    createPlitka(true);
                    saveData();
                    checkGameOver();
                }
                isAnimating = false;
            }
        }
    }
}


document.addEventListener("keyup", async(eo) => {
    if(isAnimating) return;
    isAnimating = true;
    vibrate(30);
    let moved = false;
    if(eo.code == "ArrowLeft"){
        moved = await moveLeft();
    }
    if(eo.code == "ArrowRight"){
        moved = await moveRight();
    }
    if(eo.code == "ArrowUp"){
        moved = await moveUp();
    }
    if(eo.code == "ArrowDown"){
        moved = await moveDown();
    }
    if(moved){
        createPlitka(true);
        saveData();
        checkGameOver();
    }
    isAnimating = false;
});


window.addEventListener('resize', updateSize);

window.addEventListener('beforeunload', function(e){
    let isGameActive = false;
    if(area){
        for(let i = 0; i < rows; i++){
            for(let a = 0; a < col; a++){
                if(area[i][a] !== 0){
                    isGameActive = true;
                    break;
                }
            }
            if(isGameActive) break;
        }
    }
    if(isGameActive){
        e.preventDefault();
        e.returnValue = 'вы уверены, что хотите уйти?';
        return e.returnValue;
    }
});


window.onload = function(){
    updateSize();
    document.getElementById("strt").addEventListener("click", newGame);
    
    getGlobalMaxScore();
    
    let savedMaxScore = sessionStorage.getItem('maxScr');
    if(savedMaxScore !== null){
        maxScr = parseInt(savedMaxScore);
        document.getElementById("s2").innerHTML = maxScr;
    }
    
    let memory = sessionStorage.getItem('area');
    if(memory === null || memory === undefined){
        area = [
            [0,0,0,0],
            [0,0,0,0],
            [0,0,0,0],
            [0,0,0,0]
        ];
        loadGame();
        createPlitka();
        createPlitka();
    }else{
        area = JSON.parse(memory);
        loadGame();
    }
    
    let savedScore = sessionStorage.getItem('score');
    if(savedScore !== null){
        score = parseInt(savedScore);
        document.getElementById("s1").innerHTML = score;
    }
    Swipes();
};


// function filterNums(kolonka){
//     return kolonka.filter(num => num !=0);
// }

// function changePos(row){
//     row = filterNums(row);
//     for(let i = 0;i < row.length - 1;i++){
//         if(row[i] == row[i+1]){
//             row[i]*=2;
//             score += row[i];
//             row[i+1] = 0;
//         }
//     }
//     row = filterNums(row);
//     while (row.length < col){
//         row.push(0)
//     }
//     return row;
// }