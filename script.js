// Inicialização do VLibras
if (typeof window.VLibras !== 'undefined') {
    new window.VLibras.Widget('https://vlibras.gov.br/app');
}

// Acessibilidade - Controles de interface
const root = document.documentElement;

// Botão de alto contraste
document.getElementById('btn-contrast').addEventListener('click', () => {
    const isHighContrast = root.getAttribute('data-high-contrast') === 'true';
    root.setAttribute('data-high-contrast', isHighContrast ? 'false' : 'true');
    document.getElementById('btn-contrast').setAttribute('aria-pressed', isHighContrast ? 'false' : 'true');
});

// Botão de aumento de fonte
document.getElementById('btn-font').addEventListener('click', () => {
    const isLargeFont = root.getAttribute('data-large-font') === 'true';
    root.setAttribute('data-large-font', isLargeFont ? 'false' : 'true');
    document.getElementById('btn-font').setAttribute('aria-pressed', isLargeFont ? 'false' : 'true');
});

// Botão de aumento de espaçamento
document.getElementById('btn-spacing').addEventListener('click', () => {
    const isWideSpacing = root.getAttribute('data-wide-spacing') === 'true';
    root.setAttribute('data-wide-spacing', isWideSpacing ? 'false' : 'true');
    document.getElementById('btn-spacing').setAttribute('aria-pressed', isWideSpacing ? 'false' : 'true');
});

// Botão de fonte legível
document.getElementById('btn-font-readable').addEventListener('click', () => {
    const isReadableFont = root.getAttribute('data-font-readable') === 'true';
    root.setAttribute('data-font-readable', isReadableFont ? 'false' : 'true');
    document.getElementById('btn-font-readable').setAttribute('aria-pressed', isReadableFont ? 'false' : 'true');
});

// Atualização do valor do range de drenagem
const drainageInput = document.getElementById('drainage');
const drainageValue = document.getElementById('drainage-value');

drainageInput.addEventListener('input', () => {
    drainageValue.textContent = drainageInput.value;
});

// Leitura de voz
let speech;
let speaking = false;

const btnSpeak = document.getElementById('btn-speak');

btnSpeak.addEventListener('click', () => {
    if (speaking) {
        window.speechSynthesis.cancel();
        speaking = false;
        btnSpeak.textContent = 'Ler em voz alta (conteúdo)';
        return;
    }
    
    const content = document.getElementById('maincontent').innerText;
    speech = new SpeechSynthesisUtterance(content);
    speech.lang = 'pt-BR';
    speech.rate = 0.9;
    
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    speaking = true;
    btnSpeak.textContent = 'Parar leitura';
    
    speech.onend = () => { 
        speaking = false;
        btnSpeak.textContent = 'Ler em voz alta (conteúdo)';
    };
});

// Cálculo de risco
const form = document.getElementById('forecast-form');
const alertsList = document.getElementById('alerts');
const riskResult = document.getElementById('risk-result');

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const rain = parseFloat(document.getElementById('rain').value) || 0;
    const river = parseFloat(document.getElementById('river').value) || 0;
    const drainage = parseInt(document.getElementById('drainage').value) || 5;
    
    // Cálculo do índice de risco
    const score = (rain * 1.5) + (river * 20) - (drainage * 5);
    
    let riskLevel, message, alertMessage;
    
    if (score > 60) {
        riskLevel = 'high';
        message = 'Risco ALTO de enchente. Tome precauções imediatas.';
        alertMessage = 'Alerta CRÍTICO: Risco alto de enchente. Evite áreas baixas.';
    } else if (score > 30) {
        riskLevel = 'medium';
        message = 'Risco moderado de enchente. Fique atento às atualizações.';
        alertMessage = 'Alerta MODERADO: Risco de enchente. Monitore a situação.';
    } else {
        riskLevel = 'low';
        message = 'Risco baixo. Condições normais.';
        alertMessage = 'Nenhum alerta crítico no momento.';
    }
    
    // Atualizar indicador de risco
    riskResult.textContent = `Risco atual: ${riskLevel === 'high' ? 'Alto' : riskLevel === 'medium' ? 'Moderado' : 'Baixo'}`;
    riskResult.className = `risk-indicator risk-${riskLevel}`;
    
    // Atualizar alertas
    alertsList.innerHTML = '';
    const alertItem = document.createElement('li');
    alertItem.textContent = alertMessage;
    alertItem.className = riskLevel;
    alertsList.appendChild(alertItem);
    
    // Adicionar informações detalhadas
    const detailsItem = document.createElement('li');
    detailsItem.textContent = `Índice de risco: ${Math.round(score)} (Chuva: ${rain}mm/h, Rio: ${river}m, Drenagem: ${drainage}/10)`;
    detailsItem.className = riskLevel;
    alertsList.appendChild(detailsItem);
});

// Inicialização do mapa
mapboxgl.accessToken = 'pk.eyJ1IjoiZGVtb3VzZXIiLCJhIjoiY2t2cG42d3BhMGFrcDJ2cGFjd3k0eXF0ayJ9.xZVY3Qz7aRfi6cL4Dc0XYA';

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/streets-v12',
    center: [-46.6333, -23.5505], // Centro de São Paulo
    zoom: 12
});

// Adicionar controles de navegação
map.addControl(new mapboxgl.NavigationControl());

// Adicionar marcador para o centro de São Paulo
new mapboxgl.Marker({ color: 'red' })
    .setLngLat([-46.6333, -23.5505])
    .setPopup(new mapboxgl.Popup().setText("Centro de São Paulo - Área de monitoramento"))
    .addTo(map);

// Adicionar áreas de risco ao mapa quando carregado
map.on('load', () => {
    // Áreas de risco hipotéticas (dados simulados)
    const riskAreas = [
        { lng: -46.6400, lat: -23.5400, risk: 'high', name: 'Marginal Tietê - Trecho Norte' },
        { lng: -46.6250, lat: -23.5600, risk: 'medium', name: 'Várzea do Rio Tamanduateí' },
        { lng: -46.6200, lat: -23.5450, risk: 'low', name: 'Centro Expandido' }
    ];
    
    riskAreas.forEach(area => {
        // Criar elemento HTML personalizado para o marcador
        const el = document.createElement('div');
        el.className = `risk-marker risk-${area.risk}`;
        el.style.width = '20px';
        el.style.height = '20px';
        el.style.borderRadius = '50%';
        el.style.backgroundColor = area.risk === 'high' ? '#ef4444' : 
                                  area.risk === 'medium' ? '#f59e0b' : '#10b981';
        el.style.border = '2px solid white';
        el.style.cursor = 'pointer';
        
        // Adicionar marcador ao mapa
        new mapboxgl.Marker(el)
            .setLngLat([area.lng, area.lat])
            .setPopup(new mapboxgl.Popup().setText(`${area.name} - Risco ${area.risk}`))
            .addTo(map);
    });
});

// Inicializar com um cálculo de risco
document.addEventListener('DOMContentLoaded', () => {
    // Simular um clique no botão de calcular para mostrar o risco inicial
    document.getElementById('calc').click();
});