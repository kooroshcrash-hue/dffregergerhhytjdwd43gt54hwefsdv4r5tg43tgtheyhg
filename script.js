document.addEventListener("DOMContentLoaded", () => {
  const betButton = document.getElementById("betButton");
  const betAmountInput = document.getElementById("betAmount");
  const doubleBtn = document.getElementById("doubleBtn");
  const halfBtn = document.getElementById("halfBtn");
  const rows = Array.from(document.querySelectorAll(".row")).reverse();
  const timerText = document.getElementById("timerText");
  const timerBar = document.querySelector(".timer-bar");
  const balanceText = document.getElementById("balanceText");

  const poopImg = "logo/POOP.png";
  const moneyImg = "logo/POOL.png";
  const backboxImg = "logo/backbox.png";

  // صداها
  const poopSound = new Audio("sound/4.wav");
  const moneySound = new Audio("sound/2.wav");
  const timerSound = new Audio("sound/3.wav");

  // تنظیمات
  const ROW_TIMER_DURATION = 5.0;
  const REVEAL_INTERVAL = 1000;
  const AFTER_ROW_DELAY = 1500;
  const AFTER_GAME_DELAY = 2000;

  let currentRow = 0;
  let rowTimer = null;
  let rowTimeLeft = ROW_TIMER_DURATION;
  let rowTimerActive = false;
  let isRevealing = false;
  let gameActive = false;
  let balance = 25000000;
  let betPlaced = false;
  let betAmount = 0;
  let selectedCell = null;

  const poopPerRow = [1, 1, 2, 2, 3];
  const multipliers = [1.25, 1.45, 1.85, 2.0, 3.5];

  function updateBalanceUI() {
    balanceText.textContent = `موجودی: ${balance.toLocaleString()}`;
  }

  function updateRowProfits() {
    const bet = Number(betAmountInput.value) || 0;
    rows.forEach((row, idx) => {
      const profit = Math.floor(bet * multipliers[idx]);
      row.querySelector(".row-profit").textContent = `برد: ${profit.toLocaleString()}`;
    });
  }

  function shufflePoop(totalPoop, totalBoxes) {
    const arr = Array(totalBoxes).fill(moneyImg);
    const idxs = [];
    while (idxs.length < totalPoop) {
      const r = Math.floor(Math.random() * totalBoxes);
      if (!idxs.includes(r)) idxs.push(r);
    }
    idxs.forEach(i => arr[i] = poopImg);
    return arr;
  }

  function resetRow(row) {
    row.classList.remove("active", "opening");
    row.querySelectorAll(".cell").forEach(cell => {
      cell.style.pointerEvents = "none";
      cell.classList.remove("revealed");
      cell.style.border = "1px solid #555";
      cell.style.backgroundImage = `url(${backboxImg})`;
      cell.style.backgroundSize = "cover";
      cell.style.backgroundPosition = "center";
      cell.innerHTML = "";
      delete cell.dataset.clicked;
    });
  }

  function resetAllRows() {
    rows.forEach(resetRow);
  }

  function startGame() {
    gameActive = true;
    betPlaced = false;
    currentRow = 0;
    selectedCell = null;
    resetAllRows();
    updateRowProfits();
    updateBalanceUI();

    betButton.style.background = "#f68b2c";
    betButton.textContent = "ثبت شرط";

    startRowTimer();
  }

  function startRowTimer() {
    if (currentRow >= rows.length) {
      setTimeout(() => startGame(), AFTER_GAME_DELAY);
      return;
    }

    const row = rows[currentRow];
    row.classList.add("active");
    rowTimeLeft = ROW_TIMER_DURATION;
    rowTimerActive = true;
    isRevealing = false;
    selectedCell = null;

    row.querySelectorAll(".cell").forEach(c => {
      c.style.pointerEvents = "auto";
    });

    updateTimerUI();

    timerSound.currentTime = 0;
    timerSound.play().catch(() => {});

    if (rowTimer) clearInterval(rowTimer);
    rowTimer = setInterval(() => {
      rowTimeLeft = +(rowTimeLeft - 0.1).toFixed(2);
      updateTimerUI();
      if (rowTimeLeft <= 0) {
        clearInterval(rowTimer);
        rowTimerActive = false;
        timerSound.pause();
        timerText.textContent = "جعبه‌ها باز می‌شوند";
        row.querySelectorAll(".cell").forEach(c => c.style.pointerEvents = "none");
        revealRowBoxes(currentRow);
      }
    }, 100);
  }

  function updateTimerUI() {
    timerText.textContent = `انتخاب باکس در ${rowTimeLeft.toFixed(2)} ثانیه`;
    const percent = (rowTimeLeft / ROW_TIMER_DURATION) * 100;
    timerBar.style.background = `linear-gradient(to right, #f5deb3 ${percent}%, transparent 0%)`;
  }

  function handleCellClick(cell, rowIdx) {
    if (rowIdx !== currentRow) return;
    if (!gameActive || !betPlaced) return;
    if (selectedCell) return; // فقط یک انتخاب

    selectedCell = cell;
    cell.style.border = "3px solid yellow"; // انتخاب شده
  }

  function revealRowBoxes(rowIdx) {
    isRevealing = true;
    const row = rows[rowIdx];
    row.classList.add("opening");

    const cells = Array.from(row.querySelectorAll(".cell"));
    const totalPoop = poopPerRow[rowIdx];
    const shuffled = shufflePoop(totalPoop, cells.length);

    let i = 0;
    function revealNext() {
      if (i < cells.length) {
        const cell = cells[i];
        const img = shuffled[i];

        cell.innerHTML = `<img src="${img}" style="width:100%;height:100%;object-fit:contain;">`;
        cell.classList.add("revealed");
        cell.style.background = "#fff";

        // نتیجه فقط برای باکس انتخاب شده
        if (cell === selectedCell) {
          if (img.includes("POOP.png")) {
            cell.style.border = "3px solid red";
            betButton.style.background = "#ff4d4d";
            betButton.textContent = "باخت";
            balance -= betAmount;
          } else {
            cell.style.border = "3px solid green";
            const profit = Math.floor(betAmount * multipliers[rowIdx]);
            betButton.style.background = "#28a745";
            betButton.textContent = `برداشت ${profit.toLocaleString()}`;
            balance += profit;
          }
          updateBalanceUI();
        }

        i++;
        setTimeout(revealNext, REVEAL_INTERVAL);
      } else {
        isRevealing = false;
        selectedCell = null;
        setTimeout(() => {
          row.classList.remove("active", "opening");
          currentRow++;
          startRowTimer();
        }, AFTER_ROW_DELAY);
      }
    }
    revealNext();
  }

  // رویدادها
  rows.forEach((row, rowIdx) => {
    row.querySelectorAll(".cell").forEach(cell => {
      cell.addEventListener("click", () => handleCellClick(cell, rowIdx));
    });
  });

  betButton.addEventListener("click", () => {
    if (!gameActive) return;

    if (!betPlaced) {
      betPlaced = true;
      betAmount = Number(betAmountInput.value) || 0;
      betButton.style.background = "#006400"; // سبز لجنی
      betButton.textContent = "شرط ثبت شد";
      updateRowProfits();
    }
  });

  doubleBtn.addEventListener("click", () => {
    betAmountInput.value = Math.floor((Number(betAmountInput.value) || 0) * 2);
    updateRowProfits();
  });

  halfBtn.addEventListener("click", () => {
    betAmountInput.value = Math.floor((Number(betAmountInput.value) || 0) / 2);
    updateRowProfits();
  });

  betAmountInput.addEventListener("input", updateRowProfits);

  startGame();
});
