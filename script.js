const normalLoads = { userA: 300, userB: 250, userE: 150, userC: 200, userD: 160 };

let systemSettings = { 
    lineLength: 50, 
    at1Nominal: 250,
    at2Nominal: 250,
    t1Nominal: 63,
    t2Nominal: 40,
    lineLength35: 15,
    lineLength10: 8,
    lineLengthRegional10: 12
};

let isTripped = false;
let currentTarget = "";
const logs = document.getElementById('logs');
const faultSpark = document.getElementById('faultSpark');
const currentVal = document.getElementById('currentVal');
const voltageVal = document.getElementById('voltageVal');
const preFaultCurrentVal = document.getElementById('preFaultCurrentVal');
const faultVoltageVal = document.getElementById('faultVoltageVal');
const modeVal = document.getElementById('modeVal');
const activeProtection = document.getElementById('activeProtection');
const faultCurrentVal = document.getElementById('faultCurrentVal');
const tripTimeVal = document.getElementById('tripTimeVal');
const faultDistanceVal = document.getElementById('faultDistanceVal');
const zeroSeqVal = document.getElementById('zeroSeqVal');
const faultTypeVal = document.getElementById('faultTypeVal');
const comtradeVal = document.getElementById('comtradeVal');

const nodes = { 
    gen: document.getElementById('node-gen'), 
    at1: document.getElementById('node-at1'), 
    at2: document.getElementById('node-at2'), 
    bus110_1: document.getElementById('node-bus110-1'), 
    bus110_2: document.getElementById('node-bus110-2'), 
    coupler: document.getElementById('node-coupler'), // ახალი კვანძი
    trans1: document.getElementById('node-trans1'), 
    trans2: document.getElementById('node-trans2'), 
    userA: document.getElementById('node-userA'), 
    userB: document.getElementById('node-userB'), 
    userE: document.getElementById('node-userE'), 
    userC: document.getElementById('node-userC'), 
    userD: document.getElementById('node-userD') 
};

const paths = { 
    at1: document.getElementById('path-at1'), 
    at2: document.getElementById('path-at2'), 
    bus1: document.getElementById('path-bus1'), 
    bus2: document.getElementById('path-bus2'), 
    busCoupler: document.getElementById('path-bus-coupler'), // ახალი ხაზი
    userA: document.getElementById('path-userA'), 
    t1: document.getElementById('path-t1'), 
    t2: document.getElementById('path-t2'), 
    userB: document.getElementById('path-userB'), 
    userE: document.getElementById('path-userE'), 
    userC: document.getElementById('path-userC'), 
    userD: document.getElementById('path-userD') 
};

const statuses = { 
    A: document.getElementById('statusA'), 
    B: document.getElementById('statusB'), 
    E: document.getElementById('statusE'), 
    C: document.getElementById('statusC'), 
    D: document.getElementById('statusD'),
    Coupler: document.getElementById('statusCoupler') // ახალი სტატუსი
};

function readInputs() {
    systemSettings.lineLength = parseFloat(document.getElementById('inputLength').value) || 50;
    systemSettings.at1Nominal = parseFloat(document.getElementById('inputAT1').value) || 250;
    systemSettings.at2Nominal = parseFloat(document.getElementById('inputAT2').value) || 250;
    systemSettings.t1Nominal = parseFloat(document.getElementById('inputT1MVA').value) || 63;
    systemSettings.t2Nominal = parseFloat(document.getElementById('inputT2MVA').value) || 40;
    systemSettings.lineLength35 = parseFloat(document.getElementById('inputLength35').value) || 15;
    systemSettings.lineLength10 = parseFloat(document.getElementById('inputLength10').value) || 8;
    systemSettings.lineLengthRegional10 = parseFloat(document.getElementById('inputLengthRegional10').value) || 12;
}

function updateSystemParams() {
    readInputs();
    addLog(`⚙️ სისტემამ დააფიქსირა ახალი საინჟინრო მონაცემები. გაანგარიშების მატრიცა განახლდა.`, 'info');
}

function redrawLines() {
    const gridRect = document.getElementById('grid').getBoundingClientRect();
    const getPos = (el, edge = 'center') => {
        const r = el.getBoundingClientRect();
        const x = r.left - gridRect.left;
        const y = r.top - gridRect.top;
        if (edge === 'top') return { x: x + r.width / 2, y: y };
        if (edge === 'bottom') return { x: x + r.width / 2, y: y + r.height };
        return { x: x + r.width / 2, y: y + r.height / 2 };
    };
    
    const posGen = getPos(nodes.gen);
    const posAt1 = getPos(nodes.at1, 'top');
    const posAt2 = getPos(nodes.at2, 'top');
    
    paths.at1.setAttribute('d', `M ${posAt1.x} ${posGen.y} L ${posAt1.x} ${posAt1.y}`);
    paths.at2.setAttribute('d', `M ${posAt2.x} ${posGen.y} L ${posAt2.x} ${posAt2.y}`);
    
    const posAt1Bot = getPos(nodes.at1, 'bottom');
    const posAt2Bot = getPos(nodes.at2, 'bottom');
    const posBus1 = getPos(nodes.bus110_1);
    const posBus2 = getPos(nodes.bus110_2);
    const posCoupler = getPos(nodes.coupler);
    
    paths.bus1.setAttribute('d', `M ${posAt1Bot.x} ${posAt1Bot.y} L ${posAt1Bot.x} ${posBus1.y}`);
    paths.bus2.setAttribute('d', `M ${posAt2Bot.x} ${posAt2Bot.y} L ${posAt2Bot.x} ${posBus2.y}`);
    
    // სალტეთაშორისი შემაერთებელი ხაზი სექციური ამომრთველის გავლით
    paths.busCoupler.setAttribute('d', `M ${posBus1.x + 150} ${posBus1.y} L ${posCoupler.x} ${posCoupler.y} L ${posBus2.x - 150} ${posBus2.y}`);
    
    const posUserA = getPos(nodes.userA, 'top');
    const posT1 = getPos(nodes.trans1, 'top');
    const posT2 = getPos(nodes.trans2, 'top');
    
    paths.userA.setAttribute('d', `M ${posUserA.x} ${posBus1.y} L ${posUserA.x} ${posUserA.y}`);
    paths.t1.setAttribute('d', `M ${posT1.x} ${posBus1.y} L ${posT1.x} ${posT1.y}`);
    paths.t2.setAttribute('d', `M ${posT2.x} ${posBus2.y} L ${posT2.x} ${posT2.y}`);
    
    const posT1Bot = getPos(nodes.trans1, 'bottom');
    const posT2Bot = getPos(nodes.trans2, 'bottom');
    const posUserB = getPos(nodes.userB, 'top');
    const posUserE = getPos(nodes.userE, 'top');
    const posUserC = getPos(nodes.userC, 'top');
    const posUserD = getPos(nodes.userD, 'top');
    
    paths.userB.setAttribute('d', `M ${posT1Bot.x} ${posT1Bot.y} L ${posUserB.x} ${posUserB.y}`);
    paths.userE.setAttribute('d', `M ${posT1Bot.x} ${posT1Bot.y} L ${posUserE.x} ${posUserE.y}`);
    paths.userC.setAttribute('d', `M ${posT2Bot.x} ${posT2Bot.y} L ${posUserC.x} ${posUserC.y}`);
    paths.userD.setAttribute('d', `M ${posT2Bot.x} ${posT2Bot.y} L ${posUserD.x} ${posUserD.y}`);
}

window.addEventListener('load', () => {
    const b1 = document.getElementById('node-bus110-1');
    const b2 = document.getElementById('node-bus110-2');
    if(b1) b1.classList.add('active');
    if(b2) b2.classList.add('active');
    setTimeout(redrawLines, 100); 
});
window.addEventListener('resize', redrawLines);

function addLog(message, type = 'info') {
    const time = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    entry.innerHTML = `<code>[${time}] ${message}</code>`;
    logs.appendChild(entry);
    logs.scrollTop = logs.scrollHeight;
}

function clearLogs() { logs.innerHTML = ''; addLog("🧹 მოვლენათა ჟურნალი გასუფთავებულია.", 'info'); }

function triggerAdvancedFault(faultConfig) {
    if (isTripped) { addLog("⚠ [⚠️ BLOCK] სისტემა ბლოკირებულია ავარიის შემდგომ რეჟიმში!", 'warn'); return; }
    readInputs();
    const gridRect = document.getElementById('grid').getBoundingClientRect();
    let p = { relay: "", target: "", fCurrent: 0, fVoltage: "", preCurrent: "", time: 0.0, dist: "-", zeroSeq: "0 A", fType: "", desc: "", pathEl: null, nodeEl: null, phaseInfo: "" };

    const setSpark = (el) => {
        const r = el.getBoundingClientRect();
        faultSpark.style.left = (r.left - gridRect.left + r.width/2) + 'px';
        faultSpark.style.top = (r.top - gridRect.top + r.height/2) + 'px';
        faultSpark.style.display = 'block';
    };

    switch(faultConfig) {
        case 'at1_diff': 
            let calcAtCurrent1 = Math.round((systemSettings.at1Nominal * 1000) / (1.732 * 220) * 5.8);
            p = { relay: "SEL-487E (87AT)", target: "AT1", fCurrent: calcAtCurrent1, fVoltage: "18.5 კვ", preCurrent: `${normalLoads.userA + normalLoads.userB + normalLoads.userE} A`, time: 0.030, fType: "დიფერენციალური დაცვა (87AT)", phaseInfo: "A-B-C შიდა მ.შ.", desc: `AT-1 (${systemSettings.at1Nominal} MVA) შიდა გრაგნილების მ.შ.`, pathEl: paths.at1, nodeEl: nodes.at1 };
            break;
        case 'at2_diff': 
            let calcAtCurrent2 = Math.round((systemSettings.at2Nominal * 1000) / (1.732 * 220) * 5.8);
            p = { relay: "SEL-487E (87AT)", target: "AT2", fCurrent: calcAtCurrent2, fVoltage: "19.1 კვ", preCurrent: `${normalLoads.userC + normalLoads.userD} A`, time: 0.030, fType: "დიფერენციალური დაცვა (87AT)", phaseInfo: "A-B-C შიდა მ.შ.", desc: `AT-2 (${systemSettings.at2Nominal} MVA) შიდა გრაგნილების მ.შ.`, pathEl: paths.at2, nodeEl: nodes.at2 };
            break;
        case 't1_diff': 
            let calcT1Fault = Math.round((systemSettings.t1Nominal * 1000) / (1.732 * 110) * (100 / 10.5) * 1.15);
            p = { relay: "SEL-487E (87T)", target: "T1", fCurrent: calcT1Fault, fVoltage: "2.4 კვ", preCurrent: `${normalLoads.userB + normalLoads.userE} A`, time: 0.030, fType: "დიფერენციალური დაცვა (87T)", phaseInfo: "B-C ფაზური მ.შ.", desc: `ტრანსფორმატორ T-1-ის (${systemSettings.t1Nominal} MVA) შიდა დაზიანება`, pathEl: paths.t1, nodeEl: nodes.trans1 };
            break;
        case 'line_a_dist': 
            let calcDistKm = (systemSettings.lineLength * 0.3).toFixed(1);
            let calcLineCurrent = Math.round(18000 / (calcDistKm * 0.38 + 0.5));
            let residVolt = Math.round(110 * (calcDistKm / systemSettings.lineLength));
            p = { relay: "SEL-311L (21/87L)", target: "userA", fCurrent: calcLineCurrent, fVoltage: `${residVolt} კვ`, preCurrent: `${normalLoads.userA} A`, time: 0.025, dist: `${calcDistKm} კმ`, fType: "დისტანციური (21) / I ზონა", phaseInfo: "B-C ორფაზა მ.შ.", desc: `ეგხ "მაგისტრალი ა"-ს ახლო მ.შ. (${calcDistKm} კმ-ზე, სრული სიგრძე: ${systemSettings.lineLength} კმ)`, pathEl: paths.userA, nodeEl: nodes.userA };
            break;
        case 'line_a_dist_zone2': 
            let calcDistKm2 = (systemSettings.lineLength * 0.95).toFixed(1);
            let calcLineCurrent2 = Math.round(18000 / (calcDistKm2 * 0.38 + 0.5));
            let residVolt2 = Math.round(110 * (calcDistKm2 / systemSettings.lineLength));
            p = { relay: "SEL-311L (21 Zone 2)", target: "userA", fCurrent: calcLineCurrent2, fVoltage: `${residVolt2} კვ`, preCurrent: `${normalLoads.userA} A`, time: 0.450, dist: `${calcDistKm2} კმ`, fType: "დისტანციური (21) / II ზონა", phaseInfo: "A-G მიწაზე მ.შ.", desc: `ეგხ "მაგისტრალი ა"-ს შორეული მ.შ. II ზონაში (${calcDistKm2} კმ-ზე)`, pathEl: paths.userA, nodeEl: nodes.userA };
            break;
        case 'feeder_b_oc': 
            let calcFeederCurrent = Math.round(9500 / (systemSettings.lineLength10 * 0.25 + 0.6));
            p = { relay: "SEL-351A (50/51)", target: "userB", fCurrent: calcFeederCurrent, fVoltage: "1.8 კვ", preCurrent: `${normalLoads.userB} A`, time: 1.35, fType: "მაქს. დენური დაცვა (51 მდდ)", phaseInfo: "A-B ფაზური მ.შ.", desc: `10 კვ საქალაქო ფიდერის მ.შ. (${systemSettings.lineLength10} კმ ხაზის ბოლოში)`, pathEl: paths.userB, nodeEl: nodes.userB };
            break;
        case 'feeder_e_ef': 
            let calcZeroSeq = Math.round(systemSettings.lineLengthRegional10 * 2.8 + 8);
            p = { relay: "SEL-351S (67N)", target: "userE", fCurrent: calcZeroSeq, fVoltage: "10.2 კვ", preCurrent: `${normalLoads.userE} A`, time: 0.55, zeroSeq: `${calcZeroSeq} A`, fType: "მიწაზე მიმართული (67N)", phaseInfo: "A-G მიწაზე შეერთება", desc: `10 კვ რეგიონული ფიდერის მიწაზე შერთვა. ხაზის სიგრძე: ${systemSettings.lineLengthRegional10} კმ.`, pathEl: paths.userE, nodeEl: nodes.userE };
            break;
        case 'line_c_dist': 
            let calc35Current = Math.round(14000 / (systemSettings.lineLength35 * 0.32 + 0.7));
            let calc35Dist = (systemSettings.lineLength35 * 0.4).toFixed(1);
            p = { relay: "SEL-421 (21)", target: "userC", fCurrent: calc35Current, fVoltage: "6.8 კვ", preCurrent: `${normalLoads.userC} A`, time: 0.020, dist: `${calc35Dist} კმ`, fType: "დისტანციური დაცვა (21 ხაზი)", phaseInfo: "A-B-C სიმეტრიული მ.შ.", desc: `35 კვ ქარხნის ხაზის მ.შ. (${calc35Dist} კმ-ზე, ჯამური სიგრძე: ${systemSettings.lineLength35} კმ)`, pathEl: paths.userC, nodeEl: nodes.userC };
            break;
    }
    
    currentTarget = p.target;
    preFaultCurrentVal.innerText = p.preCurrent; 
    faultVoltageVal.innerText = p.fVoltage; 
    currentVal.innerText = `${p.fCurrent} A`; 
    faultCurrentVal.innerText = `${p.fCurrent} A`;
    modeVal.innerText = "ავარიული რეჟიმი"; 
    modeVal.style.color = "var(--danger)"; 
    activeProtection.innerText = p.relay; 
    faultDistanceVal.innerText = p.dist; 
    zeroSeqVal.innerText = p.zeroSeq;
    faultTypeVal.innerText = p.fType; 
    comtradeVal.innerText = "CAPTURING...";
    p.pathEl.className.baseVal = 'flow-line fault'; 
    setSpark(p.nodeEl);
    
    addLog(`🚨 [PICKUP] ${p.relay}: ${p.desc}. იწყება დროის ათვლა...`, 'warn');
    setTimeout(() => executeAdvancedTrip(p), p.time * 1000);
}

function executeAdvancedTrip(p) {
    faultSpark.style.display = 'none'; 
    isTripped = true; 
    comtradeVal.innerText = "SAVED (C001)";
    addLog(`🛡️ [TRIP] რელემ ${p.relay} გასცა ბრძანება! ამომრთველი გამორთო ${p.time} წამში. გათიშულია: ${p.target}`, 'danger');
    
    let remainingLoad = 1060;
    
    if (p.target === 'AT1') {
        // რადგან სექციური ჩართულია, AT-1-ის ავარიისას სექციური ამომრთველი Q-110 ავტომატურად ითიშება (სელექციურობა)
        ['at1', 'bus1', 'busCoupler', 'userA', 't1', 'userB', 'userE'].forEach(k => paths[k].className.baseVal = 'flow-line tripped');
        document.getElementById('node-bus110-1').className = 'busbar bus-110 tripped';
        statuses.Coupler.innerText = "გათიშულია (TRIP)";
        statuses.Coupler.style.color = "var(--danger)";
        nodes.coupler.style.borderColor = "var(--danger)";
        
        ['A', 'B', 'E'].forEach(k => { statuses[k].innerText = "გათიშულია"; statuses[k].style.color = "var(--danger)"; });
        remainingLoad -= (normalLoads.userA + normalLoads.userB + normalLoads.userE);
        addLog(`⚡ [სელექციურობა] სექციურმა ამომრთველმა Q-110 იმუშავა და გადაარჩინა II სექციის მომხმარებლები!`, 'warn');
    } else if (p.target === 'AT2') {
        ['at2', 'bus2', 'busCoupler', 't2', 'userC', 'userD'].forEach(k => paths[k].className.baseVal = 'flow-line tripped');
        document.getElementById('node-bus110-2').className = 'busbar bus-110 tripped';
        statuses.Coupler.innerText = "გათიშულია (TRIP)";
        statuses.Coupler.style.color = "var(--danger)";
        nodes.coupler.style.borderColor = "var(--danger)";
        
        ['C', 'D'].forEach(k => { statuses[k].innerText = "გათიშულია"; statuses[k].style.color = "var(--danger)"; });
        remainingLoad -= (normalLoads.userC + normalLoads.userD);
        addLog(`⚡ [სელექციურობა] სექციურმა ამომრთველმა Q-110 იმუშავა და გადაარჩინა I სექციის მომხმარებლები!`, 'warn');
    } else if (p.target === 'T1') {
        ['t1', 'userB', 'userE'].forEach(k => paths[k].className.baseVal = 'flow-line tripped');
        ['B', 'E'].forEach(k => { statuses[k].innerText = "გათიშულია"; statuses[k].style.color = "var(--danger)"; });
        remainingLoad -= (normalLoads.userB + normalLoads.userE);
    } else {
        paths[p.target].className.baseVal = 'flow-line tripped';
        const k = p.target.replace('user', '');
        if (statuses[k]) { statuses[k].innerText = "გათიშულია"; statuses[k].style.color = "var(--danger)"; }
        remainingLoad -= normalLoads[p.target];
    }
    
    currentVal.innerText = `${remainingLoad} A`; 
    modeVal.innerText = "სელექციური გათიშვა"; 
    modeVal.style.color = "var(--warning)";
    tripTimeVal.innerText = `${p.time} წმ`;
    addLog(`📊 [SCADA] დაზიანებული სექცია იზოლირებულია. სისტემის ნარჩენი დატვირთვა: ${remainingLoad} A.`, 'info');
}

function resetSystem() {
    location.reload();
}