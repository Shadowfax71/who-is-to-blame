const analyzeBtn = document.getElementById("analyzeBtn");
const statusLog = document.getElementById("statusLog");
const dashboard = document.getElementById("dashboard");
const veigarCard = document.getElementById("veigarCard");
const report = document.getElementById("report");
const breachLine = document.getElementById("breachLine");
const verdictModal = document.getElementById("verdictModal");
const modalTitle = document.getElementById("modalTitle");
const modalSubtitle = document.getElementById("modalSubtitle");
const closeModal = document.getElementById("closeModal");
const reportRiotBtn = document.getElementById("reportRiotBtn");

let winChart;
let cageChart;

function addStatus(text) {
  const p = document.createElement("p");
  p.textContent = text;
  statusLog.appendChild(p);
}

function typeVerdict(text, element, delay = 100) {
  element.textContent = "";
  let i = 0;
  const interval = setInterval(() => {
    element.textContent += text[i];
    i++;
    if (i >= text.length) clearInterval(interval);
  }, delay);
}

function spawnVeigarQ() {
  const q = document.createElement("div");
  q.className = "veigar-q";
  q.style.left = Math.random() * window.innerWidth + "px";
  q.style.top = "-20px";
  document.body.appendChild(q);

  const speed = 2 + Math.random() * 3;
  const drift = (Math.random() - 0.5) * 2;

  const anim = setInterval(() => {
    const top = parseFloat(q.style.top);
    const left = parseFloat(q.style.left);
    if(top > window.innerHeight){
      q.remove();
      clearInterval(anim);
    } else {
      q.style.top = top + speed + "px";
      q.style.left = left + drift + "px";
    }
  },16);
}

function simulateFetch(isTinVirus) {
  return new Promise(resolve => {
    setTimeout(() => {
      if(isTinVirus){
        const losses = Math.floor(Math.random()*200)+50;
        const wins = Math.floor(Math.random()*losses); 
    resolve({
        wins,
        losses,
        avgDeaths: Math.floor(Math.random()*10)+7,
        cageAccuracy: Math.floor(Math.random()*20)+10,
        skillshotsMissed: Math.floor(Math.random()*101)+53333,
        cannonMinionsMissed: Math.floor(Math.random()*101)+20000
    });
    } else {
        const losses = Math.floor(Math.random()*150)+20;
        const wins = Math.floor(Math.random()*losses);
        resolve({
          wins,
          losses,
          avgDeaths: Math.floor(Math.random()*5)+1,
          cageAccuracy: null,
          skillshotsMissed: Math.floor(Math.random()*10),
          chaos:true
        });
      }
    }, 2000);
  });
}

function generateWinProbability(deaths, isTinVirus, chaos=false){
  if(winChart) winChart.destroy();

  const minutes=[];
  const probabilities=[];
  let current = isTinVirus ? 60 : 55;
  let collapsed=false;

  for(let i=1;i<=30;i++){
    minutes.push(i);
    let swing = Math.floor(Math.random()*8)-4;

    if(isTinVirus && deaths>=8 && i===20){
      current = -250;
      collapsed=true;
    } else if(!isTinVirus && chaos && Math.random()<0.15){
      current -= Math.floor(Math.random()*8);
      addStatus("⚡ You got hit by a stray Veigar Q from another dimension!");
      spawnVeigarQ();
    } else {
      current += swing;
    }

    probabilities.push(current);
  }

  winChart = new Chart(document.getElementById("winChart"),{
    type:"line",
    data:{labels:minutes,datasets:[{label:"Win Probability (%)",data:probabilities,borderColor:collapsed ? "#ff3b3b" : "#c8aa6e",tension:0.4}]},
    options:{scales:{y:{min:0,max:100}}}
  });

  if(collapsed || !isTinVirus){
    // Modal will appear either for TinVirus collapse or non-TinVirus input
    setTimeout(()=>{
      verdictModal.style.display="block";
      if(isTinVirus){
        modalTitle.textContent = "";
        modalSubtitle.textContent = "";
        typeVerdict("PRIMARY LIABILITY CONFIRMED", modalTitle,100);
        typeVerdict("It was TinVirus.", modalSubtitle,150);
      } else {
        modalTitle.textContent = "Audit Complete";
        modalSubtitle.textContent = "Somehow, it is TinVirus's fault.";
      }
    }, 3000);
  }
}

function generateCageAccuracy(accuracy,isTinVirus){
  if(isTinVirus && accuracy !== null){
    veigarCard.style.display="block";
    if(cageChart) cageChart.destroy();
    cageChart = new Chart(document.getElementById("cageChart"),{
      type:"bar",
      data:{labels:["Accurate","Missed"],datasets:[{label:"Event Horizon Precision",data:[accuracy,100-accuracy],backgroundColor:["#c8aa6e","#5b1f1f"]}]}
    });
  } else {
    veigarCard.style.display="none";
  }
}

function generateReport(data,isTinVirus=false){
  report.innerHTML="";
  function line(text){ const p=document.createElement("p"); p.textContent=text; report.appendChild(p); }

  line("ACCOUNT PERFORMANCE SUMMARY");
  line("----------------------------");
  line(`Wins: ${data.wins}`);
  line(`Losses: ${data.losses}`);
  if(isTinVirus) line(`Average Deaths: ${data.avgDeaths}`);
  if(isTinVirus) line(`Skillshots Missed: ${data.skillshotsMissed}`);
  if(isTinVirus) line(`Cannon Minions Missed: ${data.cannonMinionsMissed}`);
  if(isTinVirus) line("• I didn’t even know this was possible.");
  if(data.chaos) line("• You were inexplicably hit by his Q from another game.");

  if(isTinVirus && data.avgDeaths>=8) line("• Structural mid lane instability detected.");
  if(isTinVirus && data.cageAccuracy<40) line("• Event Horizon (cage) usage classified as ornamental.");

  line("");
  line("RESPONSIBILITY ATTRIBUTION MATRIX");
  line("TinVirus: 100%");
  line("Team: 0%");
  line("Meta: 0%");
  line("Balance Team: 0%");
  line("");
  line("FINAL DETERMINATION:");
  if(isTinVirus) line("Primary competitive liability confirmed.");
  else line("Secondary chaos effects detected. Probable TinVirus contamination detected.");

  if(isTinVirus) reportRiotBtn.classList.remove("hidden");
  else reportRiotBtn.classList.add("hidden");
}

analyzeBtn.addEventListener("click",async()=>{
  const query = document.getElementById("opggLink").value;
  const isTinVirus = /tinvirus/i.test(query);

  statusLog.innerHTML="";
  dashboard.classList.add("hidden");
  verdictModal.style.display="none";
  reportRiotBtn.classList.add("hidden");

  addStatus("Connecting to OP.GG...");
  addStatus("Decrypting match history...");
  addStatus("Extracting champion metrics...");
  addStatus("Running deep compliance diagnostics...");

  const data = await simulateFetch(isTinVirus);

  generateWinProbability(data.avgDeaths,isTinVirus,data.chaos);
  generateCageAccuracy(data.cageAccuracy,isTinVirus);
  generateReport(data,isTinVirus);

  dashboard.classList.remove("hidden");
  addStatus("Audit Complete.");
});

reportRiotBtn.addEventListener("click",()=>{
  addStatus("Escalating report to Riot Compliance Department...");
  addStatus("Submitting 47-page liability dossier...");
  addStatus("Flagging account for existential review...");
  addStatus("Recommendation: Immediate ban pending.");
});

closeModal.addEventListener("click",()=>{ verdictModal.style.display="none"; });
