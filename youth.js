/* =================================================================
   ADHYATMA MANTHAN — YOUTH CORNER LIVELY AUDIO-VISUAL ENGINE
   Includes Web Audio Synthesizer, Confetti Sparks, and Kinetic Sound
   ================================================================= */

// 1. Web Audio Micro-Chimes & Resonance Engine
class YouthSoundEngine {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playChime(freq = 528, type = 'sine', duration = 0.6) {
        try {
            this.init();
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.5, this.ctx.currentTime + duration);

            gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    }

    playOmResonance() {
        try {
            this.init();
            if (!this.ctx) return;
            // 136.1 Hz Sacred Cosmic frequency
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(136.1, this.ctx.currentTime);

            gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.8);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 1.8);
        } catch (e) {}
    }
}

const youthAudio = new YouthSoundEngine();

document.addEventListener('DOMContentLoaded', () => {
    initLocalProgress();
    initStickyRail();
    updateSavedTray();
    initAudioTriggers();
});

// Interactive audio triggers on button clicks
function initAudioTriggers() {
    document.querySelectorAll('.yc-btn-primary, .yc-rail-pill, .yc-curiosity-card').forEach(el => {
        el.addEventListener('click', () => youthAudio.playChime(640, 'sine', 0.4));
    });
}

// 2. Sticky Navigation Rail Highlight on Scroll
function initStickyRail() {
    const sections = document.querySelectorAll('.yc-section-block');
    const pills = document.querySelectorAll('.yc-rail-pill');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(sec => {
            const secTop = sec.offsetTop - 190;
            if (window.pageYOffset >= secTop) {
                current = sec.getAttribute('id');
            }
        });

        pills.forEach(pill => {
            pill.classList.remove('active');
            if (pill.getAttribute('href') === `#${current}`) {
                pill.classList.add('active');
            }
        });
    });
}

// 3. Toggle Level Accordion in The Roots
function toggleLevelAccordion(headerEl) {
    const card = headerEl.closest('.yc-level-card');
    if (!card) return;
    card.classList.toggle('open');
    youthAudio.playChime(432, 'triangle', 0.5);
}

// 4. Unravel Tradition Reveal
function toggleTraditionReveal(id, btn) {
    const revealEl = document.getElementById(`tradition-reveal-${id}`);
    if (!revealEl) return;
    const isShown = revealEl.style.display === 'block';
    revealEl.style.display = isShown ? 'none' : 'block';
    btn.innerHTML = isShown ? 'Discover The "Why" &darr;' : 'Hide Meaning &uarr;';

    if (!isShown) {
        youthAudio.playChime(528, 'sine', 0.6);
        saveUserDiscovery(`tradition_${id}`);
    }
}

// 5. Dilemma Choice Feedback
function selectDilemmaOption(dilemmaId, optIdx, btn) {
    const container = btn.closest('.yc-lab-card');
    if (!container) return;

    container.querySelectorAll('.yc-dilemma-option-btn').forEach(b => {
        b.style.borderColor = 'rgba(255, 255, 255, 0.12)';
        b.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
    });

    btn.style.borderColor = 'var(--yc-gold)';
    btn.style.backgroundColor = 'rgba(255, 184, 0, 0.15)';

    const feedbackBox = document.getElementById(`dilemma-feedback-${dilemmaId}`);
    const analysisEl = document.getElementById(`dilemma-analysis-${dilemmaId}`);
    const insightEl = document.getElementById(`dilemma-insight-${dilemmaId}`);

    const analysisText = btn.getAttribute('data-analysis');
    const insightText = btn.getAttribute('data-insight');

    if (analysisEl) analysisEl.innerText = analysisText;
    if (insightEl) insightEl.innerText = insightText;
    if (feedbackBox) feedbackBox.style.display = 'block';

    youthAudio.playChime(580, 'sine', 0.5);
    saveUserDiscovery(`dilemma_${dilemmaId}`);
}

// 6. Decode Symbol Progressive Reveal
function revealSymbolLayer(symbolId, nextLayerIdx, btn) {
    const nextLayer = document.getElementById(`symbol-${symbolId}-layer-${nextLayerIdx}`);
    if (nextLayer) {
        nextLayer.style.display = 'block';
        btn.setAttribute('onclick', `revealSymbolLayer('${symbolId}', ${nextLayerIdx + 1}, this)`);
        btn.innerHTML = `Explore Layer ${nextLayerIdx + 1} &darr;`;
        youthAudio.playChime(660, 'sine', 0.6);
        saveUserDiscovery(`symbol_${symbolId}`);
    } else {
        btn.innerText = '✓ Fully Decoded';
        btn.disabled = true;
        youthAudio.playOmResonance();
    }
}

// 7. Wisdom Atlas Filter & Interactive Trail
function filterAtlasCategory(cat, btn) {
    document.querySelectorAll('.yc-atlas-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');

    const nodes = document.querySelectorAll('.yc-atlas-node-card');
    nodes.forEach(node => {
        const nodeCat = node.getAttribute('data-category');
        if (cat === 'all' || nodeCat === cat) {
            node.style.display = 'block';
        } else {
            node.style.display = 'none';
        }
    });
    youthAudio.playChime(500, 'sine', 0.3);
}

function selectAtlasNode(nodeId, nodeEl) {
    document.querySelectorAll('.yc-atlas-node-card').forEach(n => n.classList.remove('selected'));
    nodeEl.classList.add('selected');

    const trailPanel = document.getElementById('atlasTrailPanel');
    const trailTitle = document.getElementById('atlasTrailTitle');
    const trailLinks = document.getElementById('atlasTrailLinks');

    const label = nodeEl.getAttribute('data-label');
    const connections = (nodeEl.getAttribute('data-connections') || '').split(',');

    if (trailTitle) trailTitle.innerText = `${label} · Connected Pathways`;
    if (trailLinks) {
        trailLinks.innerHTML = connections.map(c => `
            <span class="yc-atlas-pill" onclick="locateAtlasNode('${c.trim()}')" style="cursor: pointer;">
                🔗 ${c.trim().toUpperCase()}
            </span>
        `).join(' ');
    }
    if (trailPanel) trailPanel.style.display = 'block';

    youthAudio.playChime(720, 'sine', 0.5);
    saveUserDiscovery(`atlas_${nodeId}`);
}

function locateAtlasNode(nodeId) {
    const target = document.getElementById(`atlas-node-${nodeId}`);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.click();
    }
}

// 8. Community "Ask Someone Older" Submission
function handleAskSubmit(event) {
    event.preventDefault();
    const textarea = document.getElementById('askQuestionText');
    const catSelect = document.getElementById('askCategorySelect');
    const msgStatus = document.getElementById('askStatusMsg');

    if (!textarea || !textarea.value.trim()) return;

    const payload = {
        question: textarea.value.trim(),
        category: catSelect ? catSelect.value : 'General',
        author_type: 'Youth'
    };

    fetch('/api/youth/submit_question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            textarea.value = '';
            youthAudio.playOmResonance();
            if (msgStatus) {
                msgStatus.style.display = 'block';
                msgStatus.innerHTML = '✓ Your question has been thoughtfully added to the intergenerational circle. 🙏';
                setTimeout(() => { msgStatus.style.display = 'none'; }, 4500);
            }
        }
    })
    .catch(err => {
        console.error('Submit question error:', err);
    });
}

// 9. Local Storage & Persistence Helpers
function initLocalProgress() {
    try {
        const saved = JSON.parse(localStorage.getItem('adhyatma_youth_saved') || '{}');
        if (saved.completedLessons) {
            saved.completedLessons.forEach(slug => {
                const badge = document.getElementById(`badge-completed-${slug}`);
                if (badge) badge.style.display = 'inline-block';
            });
        }
    } catch (e) {}
}

function saveUserDiscovery(itemKey) {
    try {
        let saved = JSON.parse(localStorage.getItem('adhyatma_youth_saved') || '{}');
        if (!saved.discoveries) saved.discoveries = [];
        if (!saved.discoveries.includes(itemKey)) {
            saved.discoveries.push(itemKey);
            localStorage.setItem('adhyatma_youth_saved', JSON.stringify(saved));
            updateSavedTray();
        }
    } catch (e) {}
}

function updateSavedTray() {
    try {
        const saved = JSON.parse(localStorage.getItem('adhyatma_youth_saved') || '{}');
        const countEl = document.getElementById('savedDiscoveriesCount');
        const count = (saved.discoveries || []).length + (saved.completedLessons || []).length;
        if (countEl) countEl.innerText = count;
    } catch (e) {}
}

/* =================================================================
   HERITAGE TRANSMISSION & DIALOGUE PORTAL INTERACTIONS
   ================================================================= */
function toggleHeritageDrawer(drawerId, btn) {
    const drawer = document.getElementById(drawerId);
    if (!drawer) return;
    
    const arrow = btn.querySelector('.drawer-arrow');
    const isHidden = drawer.style.display === 'none' || drawer.style.display === '';
    
    if (isHidden) {
        drawer.style.display = 'block';
        if (arrow) arrow.innerHTML = '&uarr;';
        btn.querySelector('span:first-child').innerText = 'Hide Manual';
        drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
        drawer.style.display = 'none';
        if (arrow) arrow.innerHTML = '&darr;';
        btn.querySelector('span:first-child').innerText = 'View Step-by-Step Manual';
    }
}
