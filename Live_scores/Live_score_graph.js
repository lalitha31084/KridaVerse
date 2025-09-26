const live_scores = JSON.parse(localStorage.getItem('live_scores')) || {};
const slider = document.getElementById('slider');

let currentIndex = 0;
function updateSlider() {
    const slideWidth = document.querySelector('.slide').clientWidth;
    slider.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
}
function nextSlide() {
    if (currentIndex < slider.children.length - 1) {
        currentIndex++;
        updateSlider();
    }
}
function prevSlide() {
    if (currentIndex > 0) {
        currentIndex--;
        updateSlider();
    }
}

function createSlide(sport, team1, team2, score1, score2, feature, idPrefix) {
    const slide = document.createElement('div');
    slide.className = 'slide';

    slide.innerHTML = `
        <h1>Live ${capitalize(sport)} Dashboard</h1>
        <div class="section">
            <h2>Live Score</h2>
            <div class="team">
                <div><span class="label">Team A Score:</span> <span id="${idPrefix}A-points">${score1}</span></div>
            </div>
            <div class="team">
                <div><span class="label">Team B Score:</span> <span id="${idPrefix}B-points">${score2}</span></div>
            </div>
            <div class="team">
                <div><span class="label"></span> <span id="${idPrefix}-feature">${feature}</span></div>
            </div>
            <button class="summary-btn" onclick="toggleSummary('${idPrefix}Summary')">Match Summary</button>
            <div id="${idPrefix}Summary" class="summary" style="display:none;">
                <p><strong>Venue:</strong> Sample Stadium</p>
                <p><strong>Status:</strong> Match in progress</p>
            </div>
            <div class="chart-section">
                <div class="chart-row">
                    <div class="chart-box" ><div id="${idPrefix}Chart1"></div></div>
                    <div class="chart-box"><div id="${idPrefix}Chart2"></div></div>
                </div>
            </div>
        </div>
    `;

    slider.appendChild(slide);
    let lineData = [];
    let pieLabels = [];
    let pieData = [];

    switch (sport.toLowerCase()) {
        case "cricket":
            lineData = [6, 8, 7, 10, 12, 15, 18];
            pieLabels = ["Bowled", "Caught", "Run Out"];
            pieData = [2, 3, 1];
            break;
        case "kabaddi":
            lineData = [5, 10, 12, 15, 20];
            pieLabels = ["Raids", "Tackles", "All-outs"];
            pieData = [22, 15, 5];
            break;
        case "basketball":
            lineData = [20, 25, 22, 22];
            pieLabels = ["3PT", "Assists", "Fouls"];
            pieData = [8, 15, 12];
            break;
        case "volleyball":
            lineData = [25, 23, 27];
            pieLabels = ["Aces", "Blocks", "Errors"];
            pieData = [6, 5, 2];
            break;
        case "football":
            lineData = [1, 2, 2, 3];
            pieLabels = ["Possession", "Shots", "Fouls"];
            pieData = [55, 30, 15];
            break;
        default:
            lineData = [10, 20, 30, 25, 15];
            pieLabels = ["Team 1", "Team 2"];
            pieData = [Math.floor(Math.random() * 100), Math.floor(Math.random() * 100)];
    }

    renderLineChart(`#${idPrefix}Chart1`, `${team1} Performance`, team1, lineData);
    renderPieChart(`#${idPrefix}Chart2`, `${capitalize(sport)} Stats`, pieLabels, pieData);
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

for (const key in live_scores) {
    const [sport, _] = key.split('-');
    const { team1, team2, score1, score2, feature } = live_scores[key];

    const isCricket = sport.toLowerCase() === "cricket";
    const featureLabel = isCricket ? "Overs" : "Time";
    const cleanFeature = feature.includes(":") ? feature.split(":")[1].trim() : feature;
    const formattedFeature = `${featureLabel}: ${cleanFeature}`;

    const idPrefix = `${sport}-${team1}-${team2}`.replace(/\s+/g, '').toLowerCase();
    createSlide(sport, team1, team2, score1, score2, formattedFeature, idPrefix);
}

function toggleSummary(id) {
    const el = document.getElementById(id);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function renderLineChart(id, title, seriesName, dataPoints) {
    new ApexCharts(document.querySelector(id), {
        chart: { type: 'line', height: 250 },
        series: [{ name: seriesName, data: dataPoints }],
        xaxis: { title: { text: 'Time/Interval', style: { color: 'white' } } },
        yaxis: { title: { text: 'Points', style: { color: 'white' } } },
        title: { text: title, align: 'left', style: { color: 'white' } },
        colors: ['white']
    }).render();
}

function renderPieChart(id, title, labels, series) {
    new ApexCharts(document.querySelector(id), {
        chart: { type: 'pie', height: 450 },
        labels: labels,
        series: series,
        title: { text: title, align: 'center', style: { color: 'white' } },
        legend: { labels: { colors: 'white' } },
        dataLabels: {
            enabled: true,
            style: {
                colors: ['#000']
            },
            position: 'center',
            formatter: function (val, opts) {
                return opts.w.config.series[opts.seriesIndex] + ' (' + val.toFixed(1) + '%)'
            },
        }
    }).render();
}

document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.querySelector('.hamburger');
    const navLinksSection = document.querySelector('.navbar-center');
    const profileIcon = document.getElementById('profile-icon');
    const dropdownMenu = document.getElementById('dropdown-menu');
    const bellIcon = document.getElementById('bell-icon');
    const notificationDropdownMenu = document.getElementById('notification-dropdown-menu');

    function populateNotifications() {
        const notificationsDataString = localStorage.getItem('notification_data');
        notificationDropdownMenu.innerHTML = '';
        const notifications = notificationsDataString ? JSON.parse(notificationsDataString) : [];

        if (Array.isArray(notifications) && notifications.length > 0) {
            notifications.forEach(notification => {
                const a = document.createElement('a');
                a.href = notification.link;
                a.textContent = notification.content;
                a.classList.add('dropdown-item');
                a.target = '_blank';
                notificationDropdownMenu.appendChild(a);
            });
        } else {
            const a = document.createElement('a');
            a.textContent = 'No new notifications.';
            a.classList.add('no-notifications');
            a.href = '#';
            notificationDropdownMenu.appendChild(a);
        }
    }

    hamburger.addEventListener('click', () => {
        navLinksSection.classList.toggle('active');
    });

    profileIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdownMenu.classList.toggle('show');
        if (notificationDropdownMenu.classList.contains('show')) {
            notificationDropdownMenu.classList.remove('show');
        }
    });

    bellIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        populateNotifications();
        notificationDropdownMenu.classList.toggle('show');
        if (dropdownMenu.classList.contains('show')) {
            dropdownMenu.classList.remove('show');
        }
    });

    window.addEventListener('click', (e) => {
        if (!e.target.closest('.profile-dropdown')) {
            if (dropdownMenu.classList.contains('show')) {
                dropdownMenu.classList.remove('show');
            }
        }
        if (!e.target.closest('.notification-dropdown')) {
            if (notificationDropdownMenu.classList.contains('show')) {
                notificationDropdownMenu.classList.remove('show');
            }
        }
    });
});