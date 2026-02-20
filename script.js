const stocks = ["AAPL","MSFT","TSLA","GOOGL","AMZN"];

let stockData = {};
let priceHistory = {};
let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
let portfolio = JSON.parse(localStorage.getItem("portfolio")) || {};

// Generate realistic random stock price movement
function generateStock(symbol){
  if(!stockData[symbol]){
    stockData[symbol] = {
      price: Math.random()*200 + 100,
      changePercent: 0,
      volume: Math.floor(Math.random()*10000000)
    };
  }

  let oldPrice = stockData[symbol].price;
  let change = (Math.random()-0.5) * 2;
  let newPrice = oldPrice + change;

  stockData[symbol].price = newPrice;
  stockData[symbol].changePercent = (change/oldPrice)*100;
  stockData[symbol].volume = Math.floor(Math.random()*10000000);

  if(!priceHistory[symbol]) priceHistory[symbol] = [];
  priceHistory[symbol].push(newPrice);
  if(priceHistory[symbol].length > 25)
    priceHistory[symbol].shift();
}

function updateStocks(){
  stocks.forEach(generateStock);
  renderStocks();
  updatePortfolio();
}

function renderStocks(){
  const section = document.getElementById("stocksSection");
  section.innerHTML = "";

  stocks.forEach(symbol=>{
    const data = stockData[symbol];
    const color = data.changePercent >= 0 ? "green" : "red";

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${symbol}</h3>
      <p>Price: $${data.price.toFixed(2)}</p>
      <p class="${color}">
        Change: ${data.changePercent.toFixed(2)}%
      </p>
      <p>Volume: ${data.volume.toLocaleString()}</p>
      <button onclick="toggleWatchlist('${symbol}')">
        ${watchlist.includes(symbol) ? "★" : "☆"}
      </button>
      <button onclick="buyStock('${symbol}')">Buy</button>
      <button onclick="sellStock('${symbol}')">Sell</button>
      <canvas id="chart-${symbol}"></canvas>
    `;

    section.appendChild(card);
    drawChart(symbol);
  });
}

function drawChart(symbol){
  const canvas = document.getElementById("chart-"+symbol);
  const ctx = canvas.getContext("2d");
  const history = priceHistory[symbol];

  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.beginPath();
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 2;

  history.forEach((price,index)=>{
    const x = (canvas.width/history.length) * index;
    const y = canvas.height -
      (price - Math.min(...history)) /
      (Math.max(...history) - Math.min(...history) || 1) *
      canvas.height;

    if(index===0) ctx.moveTo(x,y);
    else ctx.lineTo(x,y);
  });

  ctx.stroke();
}

function toggleWatchlist(symbol){
  if(watchlist.includes(symbol))
    watchlist = watchlist.filter(s=>s!==symbol);
  else
    watchlist.push(symbol);

  localStorage.setItem("watchlist",JSON.stringify(watchlist));
}

function buyStock(symbol){
  if(!portfolio[symbol]) portfolio[symbol]=0;
  portfolio[symbol]+=1;
  localStorage.setItem("portfolio",JSON.stringify(portfolio));
}

function sellStock(symbol){
  if(portfolio[symbol]>0){
    portfolio[symbol]-=1;
    localStorage.setItem("portfolio",JSON.stringify(portfolio));
  }
}

function updatePortfolio(){
  let total=0;
  const container=document.getElementById("portfolioContainer");
  container.innerHTML="";

  Object.keys(portfolio).forEach(symbol=>{
    if(portfolio[symbol]>0){
      const value = portfolio[symbol] * stockData[symbol].price;
      total += value;
      container.innerHTML += `
        <div>${symbol} - ${portfolio[symbol]} shares ($${value.toFixed(2)})</div>
      `;
    }
  });

  document.getElementById("portfolioValue").innerText = total.toFixed(2);
}

document.getElementById("watchlistBtn").onclick=()=>{
  document.getElementById("watchlistSection").classList.toggle("hidden");
};

document.getElementById("portfolioBtn").onclick=()=>{
  document.getElementById("portfolioSection").classList.toggle("hidden");
};

document.getElementById("searchInput").addEventListener("keypress",(e)=>{
  if(e.key==="Enter"){
    const symbol = e.target.value.toUpperCase();
    if(!stocks.includes(symbol)){
      stocks.push(symbol);
    }
  }
});

updateStocks();
setInterval(updateStocks,2000);
