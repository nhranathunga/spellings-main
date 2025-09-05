document.addEventListener("DOMContentLoaded", () => {
  const wordContainer = document.getElementById("current-word");
  const letterContainer = document.getElementById("letter-container");
  const feedback = document.getElementById("feedback");
  const checkButton = document.getElementById("check-button");
  const nextButton = document.getElementById("next-button");
  const speakButton = document.getElementById("speak-button");
  const word = document.getElementById("word-container");

  let words = []; // Will load from JSON
  let currentWord = "";
  let syllables = [];
  let practiceCount = 0;
  const maxPractices = 3;
  let isSyllableMode = true;

  // Load words from JSON
  fetch("words.json")
    .then((response) => response.json())
    .then((data) => {
      words = data;
      selectRandomWord();
    })
    .catch((error) => console.error("Error loading words:", error));

  speakButton.addEventListener("click", () => {
    speakWord(currentWord);
  });

  function selectRandomWord() {
    const randomIndex = Math.floor(Math.random() * words.length);
    currentWord = words[randomIndex].word;
    syllables = words[randomIndex].syllables.split("-");
    createSyllableElements();
    feedback.textContent = "";
    nextButton.style.display = "none";
    wordContainer.innerHTML = "";
    practiceCount = 0;
    checkButton.style.display = "none";
    isSyllableMode = true;
  }

  function createSyllableElements() {
    word.innerHTML = `<span style="font-size: 2em;">${currentWord}</span>`;
    letterContainer.innerHTML = "";
    const elements = isSyllableMode ? syllables : currentWord.split("");
    const shuffledElements = shuffleArray(elements.slice());
    shuffledElements.forEach((element) => {
      const letterElement = document.createElement("div");
      letterElement.textContent = element;
      letterElement.classList.add("letter");
      letterElement.addEventListener("click", () => {
        word.innerHTML = "";
        moveElementToWordContainer(letterElement);
      });
      letterContainer.appendChild(letterElement);
    });
  }

  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function moveElementToWordContainer(element) {
    wordContainer.appendChild(element);
    checkButton.style.display = "block";
  }

  function speakWord(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }

  checkButton.addEventListener("click", () => {
    const userWord = Array.from(wordContainer.children)
      .map((child) => child.textContent)
      .join("");
    if (isSyllableMode) {
      if (userWord === syllables.join("")) {
        feedback.textContent = "Correct syllables! Now, practice the spelling.";
        displayBigWord();
        isSyllableMode = false;
        resetForSpellingPractice();
      } else {
        feedback.textContent = "Try again!";
        resetLetters();
      }
    } else {
      if (userWord === currentWord) {
        practiceCount++;
        feedback.textContent = `Correct! Practice ${practiceCount} of ${maxPractices}`;
        if (practiceCount < maxPractices) {
          resetForSpellingPractice();
        } else {
          feedback.textContent = "Well done! Moving to the next word.";
          speakWord(currentWord);
          nextButton.style.display = "block";
          checkButton.style.display = "none";
        }
      } else {
        feedback.textContent = "Try again!";
        resetLetters();
      }
    }
  });

  function displayBigWord() {
    wordContainer.innerHTML = `<span style="font-size: 2em;">${currentWord}</span>`;
  }

  function resetForSpellingPractice() {
    wordContainer.innerHTML = "";
    speakWord(currentWord);
    createSyllableElements();
    checkButton.style.display = "none";
  }

  function resetLetters() {
    wordContainer.innerHTML = "";
    speakWord(currentWord);
    createSyllableElements();
    checkButton.style.display = "none";
  }

  nextButton.addEventListener("click", () => {
    selectRandomWord();
    createSyllableElements();
    speakWord(currentWord);
  });
});
