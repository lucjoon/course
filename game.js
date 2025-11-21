// Configuration du jeu
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const positionElement = document.getElementById('position');
const lapsElement = document.getElementById('laps');
const speedElement = document.getElementById('speed');
const gameOverElement = document.getElementById('gameOver');
const gameOverTitleElement = document.getElementById('gameOverTitle');
const finalPositionElement = document.getElementById('finalPosition');
const finalLapsElement = document.getElementById('finalLaps');

// Variables du jeu
let gameRunning = true;
let playerPosition = 1;
let currentLap = 1;
let maxLaps = 3;
let raceFinished = false;
let playerSpeed = 0;
let baseMaxSpeed = 10;
let maxSpeed = 10;
let baseAcceleration = 0.03;
let acceleration = 0.03;
let friction = 0.05;
let roadOffset = 0;
let gameSpeed = 2;

// Système de boost
let boostEnergy = 100; // Énergie de boost (0-100)
let maxBoostEnergy = 100;
let boostActive = false;
let boostRechargeRate = 0.15; // Vitesse de recharge
let boostDrainRate = 0.5; // Vitesse de décharge
let boostSpeedMultiplier = 1.5; // Multiplicateur de vitesse max pendant le boost

// Scène de podium
let showPodium = false;
let podiumAnimation = 0;
let topThreeCars = [];
let earnedMedal = null; // Médaille gagnée dans cette course
let medalAnimationTime = 0;

// Système de collection de médailles
let medals = {
    gold: 0,
    silver: 0,
    bronze: 0
};

// Système de boutique
let showShop = false;
let ownedItems = {
    skins: ['#FF0000'], // Rouge par défaut
    upgrades: {
        speed: 0, // Niveau 0-3
        acceleration: 0, // Niveau 0-3
        boost: 0 // Niveau 0-3
    }
};

let selectedSkin = '#FF0000';

// Items de la boutique
const shopItems = [
    // Skins
    { id: 'skin_blue', type: 'skin', name: 'Voiture Bleue', color: '#0000FF', cost: { gold: 0, silver: 2, bronze: 0 } },
    { id: 'skin_green', type: 'skin', name: 'Voiture Verte', color: '#00FF00', cost: { gold: 0, silver: 3, bronze: 0 } },
    { id: 'skin_purple', type: 'skin', name: 'Voiture Violette', color: '#FF00FF', cost: { gold: 1, silver: 0, bronze: 0 } },
    { id: 'skin_cyan', type: 'skin', name: 'Voiture Cyan', color: '#00FFFF', cost: { gold: 1, silver: 1, bronze: 0 } },
    { id: 'skin_gold', type: 'skin', name: 'Voiture Dorée', color: '#FFD700', cost: { gold: 3, silver: 0, bronze: 0 } },
    
    // Améliorations
    { id: 'upgrade_speed_1', type: 'upgrade', subtype: 'speed', level: 1, name: 'Vitesse Max +1', cost: { gold: 0, silver: 1, bronze: 2 } },
    { id: 'upgrade_speed_2', type: 'upgrade', subtype: 'speed', level: 2, name: 'Vitesse Max +2', cost: { gold: 1, silver: 2, bronze: 0 } },
    { id: 'upgrade_speed_3', type: 'upgrade', subtype: 'speed', level: 3, name: 'Vitesse Max +3', cost: { gold: 2, silver: 2, bronze: 0 } },
    
    { id: 'upgrade_accel_1', type: 'upgrade', subtype: 'acceleration', level: 1, name: 'Accélération +1', cost: { gold: 0, silver: 1, bronze: 2 } },
    { id: 'upgrade_accel_2', type: 'upgrade', subtype: 'acceleration', level: 2, name: 'Accélération +2', cost: { gold: 1, silver: 1, bronze: 2 } },
    { id: 'upgrade_accel_3', type: 'upgrade', subtype: 'acceleration', level: 3, name: 'Accélération +3', cost: { gold: 2, silver: 1, bronze: 0 } },
    
    { id: 'upgrade_boost_1', type: 'upgrade', subtype: 'boost', level: 1, name: 'Boost +20%', cost: { gold: 0, silver: 2, bronze: 1 } },
    { id: 'upgrade_boost_2', type: 'upgrade', subtype: 'boost', level: 2, name: 'Boost +40%', cost: { gold: 1, silver: 2, bronze: 1 } },
    { id: 'upgrade_boost_3', type: 'upgrade', subtype: 'boost', level: 3, name: 'Boost +60%', cost: { gold: 2, silver: 3, bronze: 0 } }
];

// Charger les médailles depuis localStorage
function loadMedals() {
    const saved = localStorage.getItem('racingMedals');
    if (saved) {
        medals = JSON.parse(saved);
    }
}

// Sauvegarder les médailles
function saveMedals() {
    localStorage.setItem('racingMedals', JSON.stringify(medals));
}

// Ajouter une médaille
function addMedal(type) {
    medals[type]++;
    saveMedals();
}

// Charger les items achetés
function loadOwnedItems() {
    const saved = localStorage.getItem('ownedItems');
    if (saved) {
        ownedItems = JSON.parse(saved);
        selectedSkin = ownedItems.selectedSkin || ownedItems.skins[0];
    }
}

// Sauvegarder les items achetés
function saveOwnedItems() {
    ownedItems.selectedSkin = selectedSkin;
    localStorage.setItem('ownedItems', JSON.stringify(ownedItems));
}

// Vérifier si on peut acheter un item
function canAfford(cost) {
    return medals.gold >= cost.gold && 
           medals.silver >= cost.silver && 
           medals.bronze >= cost.bronze;
}

// Acheter un item
function buyItem(item) {
    if (!canAfford(item.cost)) return false;
    
    if (item.type === 'skin') {
        if (ownedItems.skins.includes(item.color)) return false;
        
        medals.gold -= item.cost.gold;
        medals.silver -= item.cost.silver;
        medals.bronze -= item.cost.bronze;
        
        ownedItems.skins.push(item.color);
        selectedSkin = item.color;
        
    } else if (item.type === 'upgrade') {
        if (ownedItems.upgrades[item.subtype] >= item.level) return false;
        
        medals.gold -= item.cost.gold;
        medals.silver -= item.cost.silver;
        medals.bronze -= item.cost.bronze;
        
        ownedItems.upgrades[item.subtype] = item.level;
    }
    
    saveMedals();
    saveOwnedItems();
    applyUpgrades();
    return true;
}

// Appliquer les améliorations
function applyUpgrades() {
    maxSpeed = baseMaxSpeed + ownedItems.upgrades.speed;
    acceleration = baseAcceleration + (ownedItems.upgrades.acceleration * 0.01);
    maxBoostEnergy = 100 + (ownedItems.upgrades.boost * 20);
}

// Système de particules pour les effets visuels
class Particle {
    constructor(x, y, color, size, vx, vy, life) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        this.vx = vx;
        this.vy = vy;
        this.life = life;
        this.maxLife = life;
        this.alpha = 1;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        this.alpha = this.life / this.maxLife;
        this.size *= 0.95;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    }
}

const particles = [];

// Classe Voiture
class Car {
    constructor(x, y, width, height, color, isPlayer = false, number = 0) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.isPlayer = isPlayer;
        this.number = number;
        this.speed = isPlayer ? 0 : Math.random() * 2 + 3;
        this.maxSpeed = isPlayer ? maxSpeed : Math.random() * 1.5 + 5;
        this.lane = Math.floor((x - 50) / 40); // 0-7 lanes
        this.targetLane = this.lane;
        this.laneChangeSpeed = isPlayer ? 0.3 : 0.05;
        this.lapProgress = 0;
        this.laps = 1;
        this.finished = false;
        this.distance = 0; // Distance parcourue
        this.wobble = 0; // Effet de vibration
    }
    
    draw() {
        ctx.save();
        
        // Ombre de la voiture
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(this.x + 2, this.y + 52, this.width, 4);
        
        // Effet de vibration à haute vitesse
        const offsetX = this.speed > 6 ? Math.sin(this.wobble) * 0.5 : 0;
        
        // Corps principal de la voiture
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + offsetX, this.y, this.width, this.height);
        
        // Reflet sur la carrosserie
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x + offsetX, this.y, this.width, this.height);
        
        // Pare-brise
        ctx.fillStyle = this.isPlayer ? '#00BFFF' : '#4A90E2';
        ctx.fillRect(this.x + 6 + offsetX, this.y + 8, this.width - 12, 15);
        
        // Reflet du pare-brise
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(this.x + 6 + offsetX, this.y + 8, this.width - 12, 5);
        
        // Phares avant (plus brillants)
        const glowGradient = ctx.createRadialGradient(this.x + 14 + offsetX, this.y + 4, 1, this.x + 14 + offsetX, this.y + 4, 6);
        glowGradient.addColorStop(0, '#FFFF00');
        glowGradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
        ctx.fillStyle = glowGradient;
        ctx.fillRect(this.x + 10 + offsetX, this.y + 2, 8, 4);
        ctx.fillRect(this.x + this.width - 18 + offsetX, this.y + 2, 8, 4);
        
        // Aileron arrière
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 5 + offsetX, this.y + this.height - 5, this.width - 10, 3);
        
        // Feux arrière
        ctx.fillStyle = this.speed < 1 ? '#FF0000' : '#8B0000';
        ctx.fillRect(this.x + 6 + offsetX, this.y + this.height - 3, 6, 2);
        ctx.fillRect(this.x + this.width - 12 + offsetX, this.y + this.height - 3, 6, 2);
        
        // FLAMMES DIRECTES du pot d'échappement pendant le boost
        if (this.isPlayer && boostActive) {
            const flameHeight = 10 + Math.random() * 8;
            const flameWidth = 8;
            
            // Flamme gauche
            const flameGradientLeft = ctx.createLinearGradient(
                this.x + 8 + offsetX, this.y + this.height,
                this.x + 8 + offsetX, this.y + this.height + flameHeight
            );
            flameGradientLeft.addColorStop(0, 'rgba(255, 255, 100, 0.9)');
            flameGradientLeft.addColorStop(0.4, 'rgba(255, 150, 0, 0.8)');
            flameGradientLeft.addColorStop(1, 'rgba(255, 50, 0, 0)');
            ctx.fillStyle = flameGradientLeft;
            ctx.fillRect(this.x + 5 + offsetX, this.y + this.height, flameWidth, flameHeight);
            
            // Flamme droite
            const flameGradientRight = ctx.createLinearGradient(
                this.x + this.width - 13 + offsetX, this.y + this.height,
                this.x + this.width - 13 + offsetX, this.y + this.height + flameHeight
            );
            flameGradientRight.addColorStop(0, 'rgba(255, 255, 100, 0.9)');
            flameGradientRight.addColorStop(0.4, 'rgba(255, 150, 0, 0.8)');
            flameGradientRight.addColorStop(1, 'rgba(255, 50, 0, 0)');
            ctx.fillStyle = flameGradientRight;
            ctx.fillRect(this.x + this.width - 13 + offsetX, this.y + this.height, flameWidth, flameHeight);
            
            // Lueur autour des flammes
            ctx.shadowColor = 'rgba(255, 100, 0, 0.8)';
            ctx.shadowBlur = 15;
            ctx.fillStyle = 'rgba(255, 200, 0, 0.3)';
            ctx.fillRect(this.x + 5 + offsetX, this.y + this.height, flameWidth, flameHeight * 0.6);
            ctx.fillRect(this.x + this.width - 13 + offsetX, this.y + this.height, flameWidth, flameHeight * 0.6);
            ctx.shadowBlur = 0;
        }
        
        // Numéro de course avec fond
        if (this.isPlayer) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
            ctx.fillRect(this.x + 10 + offsetX, this.y + 28, 10, 12);
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('P', this.x + this.width/2 + offsetX, this.y + this.height/2 + 6);
        } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath();
            ctx.arc(this.x + this.width/2 + offsetX, this.y + this.height/2 + 2, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 11px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.number.toString(), this.x + this.width/2 + offsetX, this.y + this.height/2 + 5);
        }
        
        ctx.restore();
        
        // Créer des particules d'échappement si la voiture accélère
        if (this.speed > 3 && Math.random() < 0.3) {
            particles.push(new Particle(
                this.x + this.width/2 + (Math.random() - 0.5) * 10,
                this.y + this.height,
                `rgba(100, 100, 100, ${Math.random() * 0.5})`,
                Math.random() * 3 + 2,
                (Math.random() - 0.5) * 2,
                Math.random() * 2 + 1,
                20
            ));
        }
        
        // Particules de vitesse pour le joueur
        if (this.isPlayer && this.speed > 7 && Math.random() < 0.4) {
            particles.push(new Particle(
                this.x + (Math.random() * this.width),
                this.y + this.height/2,
                `rgba(255, 255, 255, ${Math.random() * 0.6})`,
                Math.random() * 2 + 1,
                (Math.random() - 0.5) * 3,
                Math.random() * 3 + 2,
                15
            ));
        }
        
        // FLAMMES DE BOOST - beaucoup plus de particules!
        if (this.isPlayer && boostActive) {
            // Flammes principales (orange/rouge)
            for (let i = 0; i < 3; i++) {
                const side = i === 0 ? this.width / 2 : (i === 1 ? 10 : this.width - 10);
                particles.push(new Particle(
                    this.x + side + (Math.random() - 0.5) * 5,
                    this.y + this.height - 5,
                    Math.random() < 0.5 ? `rgba(255, ${100 + Math.random() * 50}, 0, ${0.8 + Math.random() * 0.2})` 
                                        : `rgba(255, ${Math.random() * 50}, 0, ${0.8 + Math.random() * 0.2})`,
                    Math.random() * 6 + 4,
                    (Math.random() - 0.5) * 2,
                    Math.random() * 3 + 3,
                    25 + Math.random() * 10
                ));
            }
            
            // Flammes secondaires (jaunes)
            if (Math.random() < 0.7) {
                particles.push(new Particle(
                    this.x + this.width / 2 + (Math.random() - 0.5) * this.width,
                    this.y + this.height,
                    `rgba(255, 255, ${Math.random() * 100}, ${0.7 + Math.random() * 0.3})`,
                    Math.random() * 5 + 3,
                    (Math.random() - 0.5) * 3,
                    Math.random() * 4 + 2,
                    20
                ));
            }
            
            // Étincelles
            if (Math.random() < 0.4) {
                particles.push(new Particle(
                    this.x + this.width / 2 + (Math.random() - 0.5) * this.width,
                    this.y + this.height,
                    `rgba(255, 255, 200, ${Math.random()})`,
                    Math.random() * 3 + 1,
                    (Math.random() - 0.5) * 5,
                    Math.random() * 5 + 1,
                    15
                ));
            }
        }
        
        this.wobble += 0.3;
    }
    
    update() {
        if (this.finished) {
            // Si terminé, ralentir progressivement
            this.speed = Math.max(0, this.speed - friction * 2);
            return;
        }
        
        if (this.isPlayer) {
            // Gestion du boost (désactivé si course terminée)
            if (keys['Shift'] && boostEnergy > 0 && !raceFinished) {
                boostActive = true;
                boostEnergy = Math.max(0, boostEnergy - boostDrainRate);
            } else {
                boostActive = false;
                boostEnergy = Math.min(maxBoostEnergy, boostEnergy + boostRechargeRate);
            }
            
            // Appliquer le boost à la vitesse max et à l'accélération
            const currentMaxSpeed = boostActive ? this.maxSpeed * boostSpeedMultiplier : this.maxSpeed;
            
            // SUPER BOOST : accélération x3 si vitesse > 12 avec boost actif
            let currentAcceleration = acceleration;
            if (boostActive && this.speed > 12) {
                currentAcceleration = acceleration * 3;
            } else if (boostActive) {
                currentAcceleration = acceleration * 2;
            }
            
            // Contrôles du joueur
            if (keys[' ']) {
                this.speed = Math.min(this.speed + currentAcceleration, currentMaxSpeed);
            } else {
                this.speed = Math.max(this.speed - friction, 0);
            }
            
            if (keys['ArrowLeft'] && this.lane > 0) {
                this.targetLane = this.lane - 1;
            } else if (keys['ArrowRight'] && this.lane < 7) {
                this.targetLane = this.lane + 1;
            }
            
            // Changement de voie fluide
            if (this.targetLane !== this.lane) {
                const targetX = 50 + this.targetLane * 40;
                this.x += (targetX - this.x) * this.laneChangeSpeed;
                if (Math.abs(this.x - targetX) < 1) {
                    this.x = targetX;
                    this.lane = this.targetLane;
                }
            }
            
            // La voiture du joueur reste fixe à l'écran
            this.y = canvas.height - 150;
            this.distance += this.speed;
            
        } else {
            // IA pour les voitures adverses - mouvement automatique
            this.speed = Math.min(this.speed + 0.08, this.maxSpeed);
            
            // Changement de voie aléatoire pour l'IA
            if (Math.random() < 0.005) {
                if (Math.random() < 0.5 && this.lane > 0) {
                    this.targetLane = this.lane - 1;
                } else if (this.lane < 7) {
                    this.targetLane = this.lane + 1;
                }
            }
            
            // Changement de voie fluide pour l'IA
            if (this.targetLane !== this.lane) {
                const targetX = 50 + this.targetLane * 40;
                this.x += (targetX - this.x) * this.laneChangeSpeed;
                if (Math.abs(this.x - targetX) < 1) {
                    this.x = targetX;
                    this.lane = this.targetLane;
                }
            }
            
            // Les autres voitures bougent relativement au joueur
            this.y += playerCar.speed - this.speed;
            this.distance += this.speed;
        }
        
        // Vérifier les tours
        this.checkLapProgress();
        
        // Limites de la route
        if (this.x < 50) this.x = 50;
        if (this.x > canvas.width - this.width - 50) this.x = canvas.width - this.width - 50;
    }
    
    checkLapProgress() {
        // Calculer la progression en fonction de la position Y pour la caméra qui suit
        if (!this.isPlayer) {
            // Pour les autres voitures, basé sur Y
            if (this.y < canvas.height / 3 && this.lapProgress === 0) {
                this.lapProgress = 1;
            }
            
            if (this.y > canvas.height * 2 / 3 && this.lapProgress === 1) {
                this.laps++;
                this.lapProgress = 0;
                
                if (this.laps > maxLaps) {
                    this.finished = true;
                    this.laps = maxLaps; // Fixer à 3 pour l'affichage
                }
            }
        } else {
            // Pour le joueur, basé sur la distance parcourue
            const lapDistance = 3000; // Distance par tour (augmentée pour des tours plus longs)
            const totalDistance = this.distance;
            const completedLaps = Math.floor(totalDistance / lapDistance);
            const currentLapProgress = (totalDistance % lapDistance) / lapDistance;
            
            // Mettre à jour les tours
            const newLaps = completedLaps + 1; // +1 car on commence au tour 1
            
            if (newLaps > this.laps && this.laps <= maxLaps) {
                this.laps = newLaps;
            }
            
            this.lapProgress = currentLapProgress;
            
            // Vérifier si terminé
            if (this.laps > maxLaps && !this.finished) {
                this.finished = true;
                this.laps = maxLaps; // Fixer à 3 pour l'affichage
            }
        }
    }
}

// Objets du jeu - 8 voitures fixes
const cars = [];
const carColors = ['#FF0000', '#0000FF', '#00FF00', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080'];

// Créer les 8 voitures
for (let i = 0; i < 8; i++) {
    const startX = 50 + i * 40;
    const startY = i === 0 ? canvas.height - 150 : canvas.height - 100 - i * 15; // Joueur fixe, autres décalés
    const isPlayer = i === 0;
    const color = isPlayer ? selectedSkin : carColors[i];
    
    cars.push(new Car(startX, startY, 30, 50, color, isPlayer, i + 1));
}

const playerCar = cars[0];

// Variables de contrôle
let keys = {};

// Événements clavier
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // Touche Échap pour fermer la boutique
    if (e.key === 'Escape' && showShop) {
        showShop = false;
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Gestionnaire de clic pour le bouton du podium
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Boutique
    if (showShop) {
        // Bouton Fermer
        const closeButtonX = canvas.width / 2 - 60;
        const closeButtonY = canvas.height - 40;
        if (x >= closeButtonX && x <= closeButtonX + 120 &&
            y >= closeButtonY && y <= closeButtonY + 30) {
            showShop = false;
            return;
        }
        
        // Clics sur les items
        let itemY = 90;
        const skins = shopItems.filter(item => item.type === 'skin');
        
        // Skins
        skins.forEach((item) => {
            if (x >= 15 && x <= 385 && y >= itemY - 15 && y <= itemY + 10) {
                if (ownedItems.skins.includes(item.color)) {
                    selectedSkin = item.color;
                    saveOwnedItems();
                    playerCar.color = selectedSkin; // Appliquer immédiatement
                } else if (buyItem(item)) {
                    playerCar.color = selectedSkin; // Appliquer immédiatement
                }
            }
            itemY += 30;
        });
        
        // Upgrades
        itemY += 40;
        const upgrades = shopItems.filter(item => item.type === 'upgrade');
        upgrades.forEach((item) => {
            if (x >= 15 && x <= 385 && y >= itemY - 15 && y <= itemY + 10) {
                const canBuy = item.level === 1 || ownedItems.upgrades[item.subtype] >= item.level - 1;
                if (canBuy) {
                    buyItem(item);
                }
            }
            itemY += 30;
        });
        
        return;
    }
    
    // Bouton boutique
    if (!showPodium && !raceFinished) {
        const startX = canvas.width - 110;
        const startY = 10;
        if (x >= startX + 5 && x <= startX + 95 &&
            y >= startY + 85 && y <= startY + 103) {
            showShop = true;
            return;
        }
    }
    
    // Podium
    if (showPodium && podiumAnimation > 2) {
        // Vérifier si le clic est sur le bouton "NOUVELLE COURSE"
        const buttonX = canvas.width / 2 - 80;
        const buttonY = canvas.height - 40;
        const buttonWidth = 160;
        const buttonHeight = 30;
        
        if (x >= buttonX && x <= buttonX + buttonWidth &&
            y >= buttonY && y <= buttonY + buttonHeight) {
            restartGame();
        }
    }
});

// Gestionnaire de survol pour le curseur
canvas.addEventListener('mousemove', (e) => {
    if (showPodium && podiumAnimation > 2) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const buttonX = canvas.width / 2 - 80;
        const buttonY = canvas.height - 40;
        const buttonWidth = 160;
        const buttonHeight = 30;
        
        if (x >= buttonX && x <= buttonX + buttonWidth &&
            y >= buttonY && y <= buttonY + buttonHeight) {
            canvas.style.cursor = 'pointer';
        } else {
            canvas.style.cursor = 'default';
        }
    } else {
        canvas.style.cursor = 'default';
    }
});

// Fonction pour dessiner la route
function drawRoad() {
    // Fond d'herbe
    const grassGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grassGradient.addColorStop(0, '#1a4d1a');
    grassGradient.addColorStop(0.5, '#2d5a2d');
    grassGradient.addColorStop(1, '#1a4d1a');
    ctx.fillStyle = grassGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Texture d'herbe
    for (let i = 0; i < 50; i++) {
        ctx.fillStyle = `rgba(50, 100, 50, ${Math.random() * 0.1})`;
        ctx.fillRect(Math.random() * 50, Math.random() * canvas.height, 2, 2);
        ctx.fillRect(canvas.width - 50 + Math.random() * 50, Math.random() * canvas.height, 2, 2);
    }
    
    // Fond de la route avec dégradé
    const roadGradient = ctx.createLinearGradient(50, 0, canvas.width - 50, 0);
    roadGradient.addColorStop(0, '#1a1a1a');
    roadGradient.addColorStop(0.5, '#2C2C2C');
    roadGradient.addColorStop(1, '#1a1a1a');
    ctx.fillStyle = roadGradient;
    ctx.fillRect(50, 0, canvas.width - 100, canvas.height);
    
    // Lignes de voie avec effet de mouvement
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.setLineDash([15, 15]);
    for (let i = 1; i < 8; i++) {
        const x = 50 + i * 40;
        ctx.beginPath();
        ctx.moveTo(x, -roadOffset);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    ctx.setLineDash([]);
    
    // Ligne centrale continue avec effet lumineux
    const centerGradient = ctx.createLinearGradient(canvas.width / 2 - 3, 0, canvas.width / 2 + 3, 0);
    centerGradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
    centerGradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.8)');
    centerGradient.addColorStop(1, 'rgba(255, 215, 0, 0.3)');
    ctx.fillStyle = centerGradient;
    for (let i = -20; i < canvas.height; i += 20) {
        ctx.fillRect(canvas.width / 2 - 2, i + roadOffset, 4, 10);
    }
    
    roadOffset += playerCar.speed;
    if (roadOffset > 20) roadOffset = 0;
    
    // Bordures de la route avec effet de sécurité
    // Bande rouge et blanche alternée
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(45, 0, 5, canvas.height);
    ctx.fillRect(canvas.width - 50, 0, 5, canvas.height);
    
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(42, i - (roadOffset % 40), 3, 20);
        ctx.fillRect(canvas.width - 45, i - (roadOffset % 40), 3, 20);
    }
    
    // Effet de vitesse sur les côtés
    if (playerCar.speed > 5) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${(playerCar.speed - 5) * 0.1})`;
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
            const y = (i * 60 + roadOffset * 2) % canvas.height;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(40, y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(canvas.width - 40, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
}

// Fonction pour dessiner la boutique
function drawShop() {
    // Fond semi-transparent
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Titre
    ctx.save();
    ctx.font = 'bold 24px Orbitron, Arial';
    ctx.fillStyle = '#FFD700';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
    ctx.shadowBlur = 15;
    ctx.fillText('🛒 BOUTIQUE', canvas.width / 2, 30);
    ctx.restore();
    
    // Médailles disponibles
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`🥇 ${medals.gold}  🥈 ${medals.silver}  🥉 ${medals.bronze}`, 10, 50);
    
    // Items - Skins
    ctx.font = 'bold 14px Orbitron, Arial';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('SKINS DE VOITURE', 20, 75);
    
    let y = 90;
    shopItems.filter(item => item.type === 'skin').forEach((item, index) => {
        const owned = ownedItems.skins.includes(item.color);
        const selected = selectedSkin === item.color;
        const affordable = canAfford(item.cost);
        
        // Fond de l'item
        ctx.fillStyle = selected ? 'rgba(0, 255, 0, 0.2)' : owned ? 'rgba(100, 100, 100, 0.3)' : 'rgba(50, 50, 50, 0.5)';
        ctx.fillRect(15, y - 15, 370, 25);
        
        // Aperçu couleur
        ctx.fillStyle = item.color;
        ctx.fillRect(20, y - 10, 15, 15);
        
        // Nom
        ctx.fillStyle = owned ? '#AAAAAA' : '#FFFFFF';
        ctx.font = '11px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(item.name, 40, y);
        
        // Coût ou statut
        if (owned) {
            ctx.fillStyle = selected ? '#00FF00' : '#AAAAAA';
            ctx.fillText(selected ? 'ÉQUIPÉ' : 'Possédé', 280, y);
        } else {
            ctx.fillStyle = affordable ? '#FFD700' : '#FF5555';
            ctx.fillText(`🥇${item.cost.gold} 🥈${item.cost.silver} 🥉${item.cost.bronze}`, 250, y);
        }
        
        y += 30;
    });
    
    // Upgrades
    ctx.font = 'bold 14px Orbitron, Arial';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('AMÉLIORATIONS', 20, y + 10);
    
    y += 30;
    shopItems.filter(item => item.type === 'upgrade').forEach((item, index) => {
        const owned = ownedItems.upgrades[item.subtype] >= item.level;
        const affordable = canAfford(item.cost);
        const canBuy = !owned && (item.level === 1 || ownedItems.upgrades[item.subtype] >= item.level - 1);
        
        // Fond de l'item
        ctx.fillStyle = owned ? 'rgba(100, 100, 100, 0.3)' : canBuy ? 'rgba(50, 50, 50, 0.5)' : 'rgba(30, 30, 30, 0.3)';
        ctx.fillRect(15, y - 15, 370, 25);
        
        // Nom
        ctx.fillStyle = owned ? '#00FF00' : canBuy ? '#FFFFFF' : '#666666';
        ctx.font = '11px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(item.name, 20, y);
        
        // Coût ou statut
        if (owned) {
            ctx.fillStyle = '#00FF00';
            ctx.fillText('✓ ACHETÉ', 280, y);
        } else if (canBuy) {
            ctx.fillStyle = affordable ? '#FFD700' : '#FF5555';
            ctx.fillText(`🥇${item.cost.gold} 🥈${item.cost.silver} 🥉${item.cost.bronze}`, 250, y);
        } else {
            ctx.fillStyle = '#666666';
            ctx.fillText('Bloqué', 300, y);
        }
        
        y += 30;
    });
    
    // Bouton Fermer
    ctx.fillStyle = 'rgba(138, 43, 226, 0.8)';
    ctx.fillRect(canvas.width / 2 - 60, canvas.height - 40, 120, 30);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(canvas.width / 2 - 60, canvas.height - 40, 120, 30);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Orbitron, Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FERMER', canvas.width / 2, canvas.height - 20);
}

// Fonction pour dessiner la collection de médailles
function drawMedalCollection() {
    const startX = canvas.width - 110;
    const startY = 10;
    
    // Fond
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(startX, startY, 100, 105);
    
    // Bordure
    ctx.strokeStyle = 'rgba(138, 43, 226, 0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(startX, startY, 100, 105);
    
    // Titre
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px Orbitron, Arial';
    ctx.textAlign = 'left';
    ctx.fillText('MÉDAILLES', startX + 5, startY + 12);
    
    // Médailles
    const medalSize = 20;
    const medalY = startY + 25;
    
    // Or
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(startX + 20, medalY, medalSize/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFA500';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`×${medals.gold}`, startX + 32, medalY + 4);
    
    // Argent
    ctx.fillStyle = '#C0C0C0';
    ctx.beginPath();
    ctx.arc(startX + 20, medalY + 25, medalSize/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#808080';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`×${medals.silver}`, startX + 32, medalY + 29);
    
    // Bronze
    ctx.fillStyle = '#CD7F32';
    ctx.beginPath();
    ctx.arc(startX + 20, medalY + 50, medalSize/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`×${medals.bronze}`, startX + 32, medalY + 54);
    
    // Bouton Boutique
    ctx.fillStyle = 'rgba(138, 43, 226, 0.8)';
    ctx.fillRect(startX + 5, startY + 85, 90, 18);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.strokeRect(startX + 5, startY + 85, 90, 18);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px Orbitron, Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🛒 BOUTIQUE', startX + 50, startY + 97);
}

// Fonction pour dessiner le podium
function drawPodium() {
    // Fond semi-transparent
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Titre
    ctx.save();
    ctx.font = 'bold 28px Orbitron, Arial';
    ctx.fillStyle = '#FFD700';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
    ctx.shadowBlur = 20;
    ctx.fillText('🏆 PODIUM 🏆', canvas.width / 2, 40);
    ctx.restore();
    
    // Positions du podium
    const podiumBaseY = canvas.height - 80;
    const podiumWidth = 60;
    const spacing = 70;
    
    // Hauteurs des marches (2ème = plus bas, 1er = plus haut, 3ème = encore plus bas)
    const heights = {
        1: 120, // 1er - le plus haut
        2: 90,  // 2ème - moyen
        3: 60   // 3ème - le plus bas
    };
    
    // Positions X pour chaque place (2ème à gauche, 1er au centre, 3ème à droite)
    const positions = [
        { rank: 2, x: canvas.width / 2 - spacing, height: heights[2] },
        { rank: 1, x: canvas.width / 2, height: heights[1] },
        { rank: 3, x: canvas.width / 2 + spacing, height: heights[3] }
    ];
    
    // Animation
    podiumAnimation += 0.05;
    
    // Dessiner chaque position du podium
    positions.forEach((pos, index) => {
        const car = topThreeCars[pos.rank - 1];
        if (!car) return;
        
        const podiumY = podiumBaseY - pos.height;
        const carY = podiumY - 40;
        
        // Animation d'apparition
        const delay = index * 15;
        const animProgress = Math.min(1, Math.max(0, (podiumAnimation * 60 - delay) / 30));
        const currentHeight = pos.height * animProgress;
        const currentPodiumY = podiumBaseY - currentHeight;
        
        // Dessiner la marche du podium
        const gradient = ctx.createLinearGradient(pos.x - podiumWidth/2, currentPodiumY, pos.x + podiumWidth/2, podiumBaseY);
        if (pos.rank === 1) {
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#FFA500');
        } else if (pos.rank === 2) {
            gradient.addColorStop(0, '#C0C0C0');
            gradient.addColorStop(1, '#808080');
        } else {
            gradient.addColorStop(0, '#CD7F32');
            gradient.addColorStop(1, '#8B4513');
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(pos.x - podiumWidth/2, currentPodiumY, podiumWidth, podiumBaseY - currentPodiumY);
        
        // Bordure de la marche
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(pos.x - podiumWidth/2, currentPodiumY, podiumWidth, podiumBaseY - currentPodiumY);
        
        // Numéro de position sur la marche
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Orbitron, Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 5;
        ctx.fillText(pos.rank, pos.x, currentPodiumY + 30);
        
        if (animProgress >= 1) {
            // Dessiner la voiture sur le podium
            const carScale = 1.5;
            const carWidth = 30 * carScale;
            const carHeight = 50 * carScale;
            const carX = pos.x - carWidth / 2;
            const currentCarY = carY - (Math.sin(podiumAnimation * 2 + index) * 3);
            
            // Ombre de la voiture
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(carX + 2, currentCarY + carHeight, carWidth, 4);
            
            // Corps de la voiture
            ctx.fillStyle = car.color;
            ctx.fillRect(carX, currentCarY, carWidth, carHeight);
            
            // Reflet
            const carGradient = ctx.createLinearGradient(carX, currentCarY, carX, currentCarY + carHeight);
            carGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
            carGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
            carGradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
            ctx.fillStyle = carGradient;
            ctx.fillRect(carX, currentCarY, carWidth, carHeight);
            
            // Pare-brise
            ctx.fillStyle = car.isPlayer ? '#00BFFF' : '#4A90E2';
            ctx.fillRect(carX + 9, currentCarY + 12, carWidth - 18, 22);
            
            // Numéro ou P
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(car.isPlayer ? 'P' : car.number, pos.x, currentCarY + carHeight/2 + 6);
            
            // Effet de confettis pour le 1er
            if (pos.rank === 1 && Math.random() < 0.3) {
                particles.push(new Particle(
                    pos.x + (Math.random() - 0.5) * 80,
                    carY - 20,
                    `hsl(${Math.random() * 360}, 100%, 50%)`,
                    Math.random() * 3 + 2,
                    (Math.random() - 0.5) * 4,
                    Math.random() * 2 - 4,
                    40
                ));
            }
        }
    });
    
    // Message de félicitations
    if (podiumAnimation > 2) {
        ctx.save();
        ctx.font = 'bold 18px Orbitron, Arial';
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, (podiumAnimation - 2) * 0.5)})`;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 10;
        
        if (topThreeCars[0] && topThreeCars[0].isPlayer) {
            ctx.fillStyle = '#FFD700';
            ctx.fillText('🎉 FÉLICITATIONS! VOUS ÊTES PREMIER! 🎉', canvas.width / 2, 80);
        } else if (topThreeCars[1] && topThreeCars[1].isPlayer) {
            ctx.fillStyle = '#C0C0C0';
            ctx.fillText('👏 BRAVO! 2ème PLACE! 👏', canvas.width / 2, 80);
        } else if (topThreeCars[2] && topThreeCars[2].isPlayer) {
            ctx.fillStyle = '#CD7F32';
            ctx.fillText('👍 BIEN JOUÉ! 3ème PLACE! 👍', canvas.width / 2, 80);
        } else {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText('Continuez à vous entraîner!', canvas.width / 2, 80);
        }
        ctx.restore();
        
        // Bouton recommencer
        ctx.fillStyle = 'rgba(138, 43, 226, 0.8)';
        ctx.fillRect(canvas.width / 2 - 80, canvas.height - 40, 160, 30);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(canvas.width / 2 - 80, canvas.height - 40, 160, 30);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px Orbitron, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('NOUVELLE COURSE', canvas.width / 2, canvas.height - 20);
    }
    
    // Afficher la médaille gagnée avec animation
    if (earnedMedal && podiumAnimation > 1.5) {
        medalAnimationTime += 0.05;
        const scale = 1 + Math.sin(medalAnimationTime * 3) * 0.1;
        const medalSize = 40 * scale;
        const medalX = canvas.width / 2 + 120;
        const medalY = 100 + Math.sin(medalAnimationTime * 2) * 5;
        
        // Lueur
        ctx.save();
        ctx.shadowColor = earnedMedal === 'gold' ? 'rgba(255, 215, 0, 0.8)' :
                          earnedMedal === 'silver' ? 'rgba(192, 192, 192, 0.8)' :
                          'rgba(205, 127, 50, 0.8)';
        ctx.shadowBlur = 20;
        
        // Médaille
        ctx.fillStyle = earnedMedal === 'gold' ? '#FFD700' :
                       earnedMedal === 'silver' ? '#C0C0C0' :
                       '#CD7F32';
        ctx.beginPath();
        ctx.arc(medalX, medalY, medalSize/2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = earnedMedal === 'gold' ? '#FFA500' :
                         earnedMedal === 'silver' ? '#808080' :
                         '#8B4513';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        
        // Texte "NOUVEAU!"
        ctx.save();
        ctx.font = 'bold 12px Orbitron, Arial';
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.sin(medalAnimationTime * 4) * 0.3 + 0.7})`;
        ctx.textAlign = 'center';
        ctx.fillText('NOUVEAU!', medalX, medalY - 35);
        ctx.restore();
        
        // Particules autour de la médaille
        if (Math.random() < 0.4) {
            particles.push(new Particle(
                medalX + (Math.random() - 0.5) * 60,
                medalY + (Math.random() - 0.5) * 60,
                earnedMedal === 'gold' ? '#FFD700' :
                earnedMedal === 'silver' ? '#C0C0C0' : '#CD7F32',
                Math.random() * 3 + 1,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                30
            ));
        }
    }
}

// Fonction pour dessiner la mini-carte des tours
function drawMiniMap() {
    const mapX = 10;
    const mapY = 10;
    const mapWidth = 120;
    const mapHeight = 215;
    
    // Fond de la carte
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(mapX, mapY, mapWidth, mapHeight);
    
    // Bordure
    ctx.strokeStyle = 'rgba(138, 43, 226, 0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(mapX, mapY, mapWidth, mapHeight);
    
    // Titre
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px Orbitron, Arial';
    ctx.textAlign = 'left';
    ctx.fillText('CARTE - 3 TOURS', mapX + 5, mapY + 12);
    
    // Dessiner la piste (ligne verticale représentant la ligne droite)
    const trackX = mapX + mapWidth / 2;
    const trackWidth = 40;
    const trackY = mapY + 20;
    const trackHeight = mapHeight - 35;
    
    // Route
    ctx.fillStyle = '#2C2C2C';
    ctx.fillRect(trackX - trackWidth/2, trackY, trackWidth, trackHeight);
    
    // Lignes de la route
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(trackX, trackY);
    ctx.lineTo(trackX, trackY + trackHeight);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Marques des tours (3 sections) - de bas en haut
    const sectionHeight = trackHeight / 3;
    for (let i = 0; i <= 3; i++) {
        // Inverser : i=0 en bas, i=3 en haut
        const y = trackY + trackHeight - i * sectionHeight;
        
        // Ligne de séparation
        ctx.strokeStyle = i === 0 || i === 3 ? '#00FF00' : 'rgba(255, 215, 0, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(trackX - trackWidth/2 - 2, y);
        ctx.lineTo(trackX + trackWidth/2 + 2, y);
        ctx.stroke();
        
        // Numéro de tour
        if (i < 3) {
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 9px Arial';
            ctx.textAlign = 'right';
            ctx.fillText(`T${3 - i}`, trackX - trackWidth/2 - 5, y - sectionHeight/2 + 3);
        }
    }
    
    // Dessiner les voitures sur la carte (de bas en haut)
    cars.forEach(car => {
        if (car.finished) {
            // Voitures finies en haut
            const carMapY = trackY;
            ctx.fillStyle = '#666666';
            ctx.fillRect(trackX - 2, carMapY + 2, 4, 2);
        } else {
            // Calculer la position sur la mini-carte (0 = départ en bas, 1 = arrivée en haut)
            const totalProgress = Math.min(1, (car.laps - 1 + car.lapProgress) / maxLaps);
            // Inverser : bas = trackY + trackHeight, haut = trackY
            const carMapY = trackY + trackHeight - totalProgress * trackHeight;
            
            // Limiter aux bordures de la carte
            const clampedY = Math.max(trackY + 3, Math.min(trackY + trackHeight, carMapY));
            
            // Couleur et taille
            if (car.isPlayer) {
                // Aura pour le joueur
                ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
                ctx.fillRect(trackX - 5, clampedY - 2, 10, 5);
                
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(trackX - 3, clampedY - 1, 6, 3);
                
                // Contour pour le joueur
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1;
                ctx.strokeRect(trackX - 3, clampedY - 1, 6, 3);
                
                // Flèche indicatrice
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.moveTo(trackX + 8, clampedY);
                ctx.lineTo(trackX + 12, clampedY - 2);
                ctx.lineTo(trackX + 12, clampedY + 2);
                ctx.fill();
            } else {
                ctx.fillStyle = car.color;
                ctx.fillRect(trackX - 2, clampedY, 4, 2);
            }
        }
    });
    
    // Légendes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '8px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('ARRIVÉE', trackX, trackY - 5);
    ctx.fillText('DÉPART', trackX, trackY + trackHeight + 10);
}

// Fonction pour dessiner la barre de boost
function drawBoostBar() {
    const barWidth = 200;
    const barHeight = 25;
    const barX = canvas.width / 2 - barWidth / 2;
    const barY = canvas.height - 40;
    
    // Fond de la barre
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
    
    // Bordure
    ctx.strokeStyle = boostActive ? '#FFD700' : 'rgba(138, 43, 226, 0.8)';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
    
    // Barre de fond (vide)
    ctx.fillStyle = 'rgba(40, 40, 60, 0.8)';
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    // Barre de boost (remplie)
    const fillWidth = (boostEnergy / maxBoostEnergy) * barWidth;
    
    // Gradient pour la barre de boost
    const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
    if (boostActive) {
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(0.5, '#FFA500');
        gradient.addColorStop(1, '#FF4500');
    } else {
        gradient.addColorStop(0, '#00FFFF');
        gradient.addColorStop(0.5, '#00BFFF');
        gradient.addColorStop(1, '#1E90FF');
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(barX, barY, fillWidth, barHeight);
    
    // Effet de brillance
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(barX, barY, fillWidth, barHeight / 2);
    
    // Texte
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px Orbitron, Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText(boostActive ? '🔥 BOOST ACTIF! 🔥' : 'BOOST - [SHIFT]', canvas.width / 2, barY + 17);
    ctx.shadowBlur = 0;
    
    // Pourcentage
    ctx.font = 'bold 10px Arial';
    ctx.fillText(`${Math.round(boostEnergy)}%`, canvas.width / 2, barY - 8);
}

// Fonction pour mettre à jour les positions
function updatePositions() {
    // Trier par distance parcourue (plus de distance = devant)
    cars.sort((a, b) => b.distance - a.distance);
    
    // Trouver la position du joueur
    const playerIndex = cars.findIndex(car => car.isPlayer);
    playerPosition = playerIndex + 1;
    
    positionElement.textContent = playerPosition;
    lapsElement.textContent = Math.min(playerCar.laps, maxLaps);
    speedElement.textContent = Math.round(playerCar.speed * 10);
}

// Fonction pour vérifier les collisions
function checkCollisions() {
    for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
            const car1 = cars[i];
            const car2 = cars[j];
            
            const dx = car1.x - car2.x;
            const dy = car1.y - car2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 30) {
                // Collision - ralentir les voitures et créer des particules
                car1.speed *= 0.7;
                car2.speed *= 0.7;
                
                // Créer des particules d'impact
                for (let k = 0; k < 5; k++) {
                    particles.push(new Particle(
                        (car1.x + car2.x) / 2 + (Math.random() - 0.5) * 20,
                        (car1.y + car2.y) / 2 + (Math.random() - 0.5) * 20,
                        `rgba(255, ${100 + Math.random() * 100}, 0, ${Math.random()})`,
                        Math.random() * 4 + 2,
                        (Math.random() - 0.5) * 4,
                        (Math.random() - 0.5) * 4,
                        25
                    ));
                }
            }
        }
    }
}

// Fonction pour vérifier la fin de course
function checkRaceFinish() {
    // Vérifier si le joueur a terminé ses 3 tours
    if (playerCar.finished && !raceFinished) {
        raceFinished = true;
        
        // Récupérer les 3 premières voitures
        const sortedCars = [...cars].sort((a, b) => b.distance - a.distance);
        topThreeCars = sortedCars.slice(0, 3);
        
        // Donner des médailles au joueur selon sa position
        if (playerPosition === 1) {
            // 1ère place : une de chaque
            addMedal('gold');
            addMedal('silver');
            addMedal('bronze');
            earnedMedal = 'gold';
        } else if (playerPosition === 2) {
            // 2ème place : argent et bronze
            addMedal('silver');
            addMedal('bronze');
            earnedMedal = 'silver';
        } else if (playerPosition === 3) {
            // 3ème place : que bronze
            addMedal('bronze');
            earnedMedal = 'bronze';
        } else {
            earnedMedal = null;
        }
        
        medalAnimationTime = 0;
        
        // Afficher le podium après un délai
        setTimeout(() => {
            showPodium = true;
            podiumAnimation = 0;
        }, 1000);
    }
    
    // Vérifier aussi si toutes les voitures ont terminé (sécurité)
    const finishedCars = cars.filter(car => car.finished);
    if (finishedCars.length >= 8 && !raceFinished) {
        raceFinished = true;
        
        // Récupérer les 3 premières voitures
        const sortedCars = [...cars].sort((a, b) => b.distance - a.distance);
        topThreeCars = sortedCars.slice(0, 3);
        
        // Donner des médailles au joueur selon sa position
        if (playerPosition === 1) {
            // 1ère place : une de chaque
            addMedal('gold');
            addMedal('silver');
            addMedal('bronze');
            earnedMedal = 'gold';
        } else if (playerPosition === 2) {
            // 2ème place : argent et bronze
            addMedal('silver');
            addMedal('bronze');
            earnedMedal = 'silver';
        } else if (playerPosition === 3) {
            // 3ème place : que bronze
            addMedal('bronze');
            earnedMedal = 'bronze';
        } else {
            earnedMedal = null;
        }
        
        medalAnimationTime = 0;
        
        setTimeout(() => {
            showPodium = true;
            podiumAnimation = 0;
        }, 1000);
    }
}

// Fonction pour redémarrer le jeu
function restartGame() {
    gameRunning = true;
    raceFinished = false;
    playerPosition = 1;
    
    // Réinitialiser le podium
    showPodium = false;
    podiumAnimation = 0;
    topThreeCars = [];
    earnedMedal = null;
    medalAnimationTime = 0;
    
    // Réinitialiser le boost
    boostEnergy = maxBoostEnergy;
    boostActive = false;
    
    // Réinitialiser toutes les voitures
    cars.forEach((car, i) => {
        car.x = 50 + i * 40;
        car.y = car.isPlayer ? canvas.height - 150 : canvas.height - 100 - i * 15;
        car.speed = car.isPlayer ? 0 : Math.random() * 2 + 3;
        car.lane = i;
        car.targetLane = i;
        car.lapProgress = 0;
        car.laps = 1;
        car.finished = false;
        car.distance = 0;
        car.wobble = 0;
    });
    
    // Vider les particules
    particles.length = 0;
    
    positionElement.textContent = playerPosition;
    lapsElement.textContent = 1;
    speedElement.textContent = 0;
    
    // S'assurer que l'ancien écran de fin est caché
    gameOverElement.style.display = 'none';
}

// Fonction principale du jeu
function gameLoop() {
    // Effacer le canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dessiner la route
    drawRoad();
    
    // Effet de flou de vitesse
    if (playerCar.speed > 8 && !raceFinished) {
        ctx.save();
        ctx.globalAlpha = (playerCar.speed - 8) * 0.05;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(0, Math.random() * canvas.height, canvas.width, 2);
        }
        ctx.restore();
    }
    
    // Mettre à jour et dessiner les particules
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
    
    // Limiter le nombre de particules pour les performances
    if (particles.length > 200) {
        particles.splice(0, particles.length - 200);
    }
    
    // Mettre à jour toutes les voitures (sauf si la course est finie ou boutique ouverte)
    if (!raceFinished && !showShop) {
        cars.forEach(car => car.update());
    }
    
    // Dessiner toutes les voitures (trier pour l'ordre de rendu)
    const sortedCars = [...cars].sort((a, b) => a.y - b.y);
    sortedCars.forEach(car => car.draw());
    
    // Dessiner la mini-carte
    drawMiniMap();
    
    // Dessiner la collection de médailles
    if (!showPodium) {
        drawMedalCollection();
    }
    
    // Dessiner la barre de boost
    drawBoostBar();
    
    // Mettre à jour les positions
    updatePositions();
    
    // Vérifier les collisions (sauf si la course est finie)
    if (!raceFinished) {
        checkCollisions();
    }
    
    // Vérifier la fin de course
    if (!raceFinished) {
        checkRaceFinish();
    }
    
    // Afficher un indicateur de boost à haute vitesse
    if (boostActive && playerCar.speed > 12 && !raceFinished) {
        ctx.save();
        ctx.font = 'bold 24px Orbitron, Arial';
        ctx.fillStyle = `rgba(255, 140, 0, ${Math.sin(Date.now() / 100) * 0.3 + 0.7})`;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(255, 69, 0, 0.8)';
        ctx.shadowBlur = 15;
        ctx.fillText('⚡ SUPER BOOST! ⚡', canvas.width / 2, 30);
        ctx.restore();
    }
    
    // Afficher le podium si la course est terminée
    if (showPodium) {
        drawPodium();
    }
    
    // Afficher la boutique si ouverte
    if (showShop) {
        drawShop();
    }
    
    // Continuer la boucle
    requestAnimationFrame(gameLoop);
}

// Charger les médailles et items au démarrage
loadMedals();
loadOwnedItems();
applyUpgrades();

// Appliquer la couleur à la voiture du joueur
playerCar.color = selectedSkin;

// Démarrer le jeu
gameLoop();