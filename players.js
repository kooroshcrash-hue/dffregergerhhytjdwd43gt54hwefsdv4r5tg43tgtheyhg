// players.js

// لیست اسم‌های استخراج‌شده از عکس
const playerNames = [
  "بازنده", "ترانگتور", "علیرضا زمانلو", "S☆☆☆♡", "طاها", "سینا",
  "Mahdiye yeylagi", "سوتا یه کونم", "kiiii", "معصوم نوجوان علیگانی",
  "Amir Atai", "کوه نشین تنها", "تاناهاو", "..........", "محمدعلی خاوریان",
  "☠️ Ho3ein ☠️", "Par8", "علیرضا فیرزی", "Elmira", "سحر رحمانی",
  "Poker", "Maleki", "MR SHAHI", "به امید خودت", "لیلا موسوی",
  "Elena", "Xxxxxx", "♠️"
];

// تابع برای جدا کردن اعداد با کاما
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// تولید بازیکنان با شرط و وضعیت
function generatePlayers() {
  const players = [];
  playerNames.forEach(name => {
    const betAmount = Math.floor(Math.random() * 2000000) + 50000; // 50k تا 2M
    const chosenBox = Math.floor(Math.random() * 4) + 1;
    const rand = Math.random();

    let status, profit = 0;
    if (rand < 0.33) {
      status = "برد";
      profit = betAmount * (Math.random() * 2 + 1); // 1x تا 3x
    } else if (rand < 0.66) {
      status = "باخت";
      profit = 0;
    } else {
      status = "ادامه";
      profit = 0;
    }

    players.push({
      name: name,
      bet: betAmount,
      box: chosenBox,
      status: status,
      profit: profit
    });
  });
  return players;
}

// رندر جدول بازیکنان
function renderPlayers() {
  const playersBody = document.getElementById("players");
  playersBody.innerHTML = "";

  const players = generatePlayers();

  players.forEach(player => {
    const row = document.createElement("div");
    row.classList.add("player-row");

    let profitText = "-";
    if (player.status === "برد") {
      profitText = formatNumber(player.bet + Math.floor(player.profit));
    }

    const statusColor =
      player.status === "برد" ? "green" :
      player.status === "باخت" ? "red" : "orange";

    row.innerHTML = `
      <div class="cell name">${player.name}</div>
      <div class="cell">@ ${player.box}</div>
      <div class="cell bet">${formatNumber(player.bet)}</div>
      <div class="cell profit" style="color:${statusColor}; font-weight:bold">
        ${profitText}
      </div>
    `;
    playersBody.appendChild(row);
  });
}

// بارگذاری لیست وقتی صفحه بالا میاد
document.addEventListener("DOMContentLoaded", renderPlayers);
