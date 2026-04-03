import { Iprepare } from "./models/prepare.model";
import { Icard } from "./models/card.model";

let numberOfCards = 20; 
let totalPairs = numberOfCards / 2; 
let tempNumbers: string[] = []; 
let cardsHtmlContent = ""; 

let prepare: Iprepare = {
  cards: [], 
  selectedCard_1: null, 
  selectedCard_2: null, 
  selectedIndex_1: null, 
  selectedIndex_2: null, 
  progress: 0, 
  fullTrack: new Audio("./assets/audio/fulltrack.mp3"), 
  flipAudio: new Audio("./assets/audio/flip.mp3"), 
  goodAudio: new Audio("./assets/audio/good.mp3"), 
  failAudio: new Audio("./assets/audio/fail.mp3"), 
  gameOverAudio: new Audio("./assets/audio/game-over.mp3"), 
};

prepare.fullTrack.loop = true; 
prepare.fullTrack.volume = 0.2; 

let getRandomInt = (min: number, max: number): number => {
  let result: number; 
  min = Math.ceil(min);
  max = Math.floor(max);

  do {
    result = Math.floor(Math.random() * (max - min + 1)) + min; 
  } while (tempNumbers.find((no) => no === result.toString()) !== undefined); 

  tempNumbers.push(result.toString());
  return result;
};

let stopAudio = (audio: HTMLAudioElement): void => {
  if (!audio.paused) {
    
    audio.pause();
  }

  audio.currentTime = 0; 
};

let playAudio = (audio: HTMLAudioElement): void => {
  stopAudio(audio); 
  void audio.play().catch(() => undefined); 
};

let changeProgress = (): void => {
  let matchedCards = prepare.cards.filter((card) => !card.clickable).length; 
  let progress = (matchedCards / numberOfCards) * 100;
  prepare.progress = progress;

  let progressElement = document.getElementById(
    "progress",
  ) as HTMLDivElement | null; 

  if (progressElement) {
    progressElement.style.width = `${progress}%`; 
    progressElement.innerText = `${Math.round(progress)}%`; 
    progressElement.setAttribute("aria-valuenow", `${Math.round(progress)}`); 
  }
};

let checkFinish = (): void => {
  let matchedCards = prepare.cards.filter((card) => !card.clickable).length; 

  if (matchedCards === numberOfCards) {
    stopAudio(prepare.fullTrack); 
    stopAudio(prepare.failAudio); 
    stopAudio(prepare.goodAudio); 
    playAudio(prepare.gameOverAudio); 

    let messageElement = document.getElementById("game-message");

    if (messageElement) {
      messageElement.textContent = "Great job! You matched all cards."; 
    }
  }
};

let resetSelections = (): void => {
  prepare.selectedCard_1 = null; 
  prepare.selectedCard_2 = null; 
  prepare.selectedIndex_1 = null;
  prepare.selectedIndex_2 = null; 
};

let updateCardFace = (index: number, flipped: boolean): void => {
  let flipElement = document.getElementById(`card-flip-${index}`); 

  if (flipElement) {
    flipElement.classList.toggle("flipped", flipped); 
  }
};

let flip = (card: Icard, index: number): void => {
  card.flip = !card.flip; 
  updateCardFace(index, card.flip); 
};

let selectCard = (card: Icard, index: number): void => {
  if (!prepare.selectedCard_1) {
    prepare.selectedCard_1 = card;
    prepare.selectedIndex_1 = index;
    return; 
  }

  if (!prepare.selectedCard_2 && index !== prepare.selectedIndex_1) {
    prepare.selectedCard_2 = card;
    prepare.selectedIndex_2 = index;
  }

  if (prepare.selectedCard_1 && prepare.selectedCard_2) {
    if (prepare.selectedCard_1.src === prepare.selectedCard_2.src) {
      prepare.selectedCard_1.clickable = false;
      prepare.selectedCard_2.clickable = false;
      playAudio(prepare.goodAudio); 
      changeProgress();
      checkFinish();
      resetSelections();
    } else {
      window.setTimeout(() => {
        playAudio(prepare.failAudio); 

        if (prepare.selectedCard_1 && prepare.selectedIndex_1 !== null) {
          flip(prepare.selectedCard_1, prepare.selectedIndex_1); 
        }

        if (prepare.selectedCard_2 && prepare.selectedIndex_2 !== null) {
          flip(prepare.selectedCard_2, prepare.selectedIndex_2); 
        }

        resetSelections();
      }, 900); 
    }
  }
};

let toggleFlip = (index: number): void => {
  let card = prepare.cards[index]; 

  if (!card || card.flip || !card.clickable) {
    return; 
  }

  if (prepare.selectedCard_1 && prepare.selectedCard_2) {
    return; 
  }

  if (prepare.fullTrack.paused) {
    void prepare.fullTrack.play().catch(() => undefined); 
  }

  playAudio(prepare.flipAudio); 
  flip(card, index);
  selectCard(card, index);
};

let prepCard = (): void => {
  for (let index = 0; index < totalPairs; index++) {
    prepare.cards.push({
      id: getRandomInt(0, numberOfCards),
      src: `./assets/images/${index}.jpg`,
      flip: false, 
      clickable: true,
      index,
    });

    prepare.cards.push({
      id: getRandomInt(0, numberOfCards),
      src: `./assets/images/${index}.jpg`,
      flip: false, 
      clickable: true,
      index,
    });
  }

  prepare.cards.sort((a, b) => (a.id > b.id ? 1 : -1)); 
};

let showCards = (): void => {
  prepare.cards.forEach((item, index) => {
    cardsHtmlContent += `
      <div class="game-card">
        <div class="flip-container${item.clickable ? "" : " disabled"}" data-index="${index}"> 
          <div id="card-flip-${index}" class="flip">
            <div class="front"> 
              <div class="card"> 
                <img class="card-image" src="./assets/back.jpg" alt="Card back" /> 
                
              </div>
            </div>
            <div class="back"> 
              <div class="card"> 
                <img class="card-image" src="${item.src}" alt="Card ${index + 1}" /> 
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  let cardsElement = document.getElementById("cards"); 

  if (cardsElement) {
    cardsElement.innerHTML = cardsHtmlContent; 
  }

  document
    .querySelectorAll<HTMLElement>(".flip-container")
    .forEach((element) => {
      element.addEventListener("click", () => {
        let indexValue = element.dataset.index; 

        if (indexValue !== undefined) {
          toggleFlip(Number(indexValue)); 
        }
      });
    });
};

let restart = (): void => {
  let restartButton = document.getElementById("restart-btn"); 

  if (restartButton) {
    restartButton.addEventListener("click", () => {
      window.location.reload();
    });
  }
};

prepCard(); 
showCards(); 
restart(); 
