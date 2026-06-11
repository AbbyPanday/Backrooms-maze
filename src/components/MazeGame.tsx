import { useState, useCallback, useEffect, useRef } from 'react';
import { Play, X, Radio } from 'lucide-react';

// Improved procedural maze generator using Recursive Backtracking
const generateMaze = (size: number) => {
    const grid = Array.from({ length: size }, () => Array(size).fill(1));
    const stack = [{ x: 1, y: 1 }];
    grid[1][1] = 0;

    while (stack.length > 0) {
        const { x, y } = stack[stack.length - 1];
        const neighbors = [
            { x: x + 2, y, dx: 1, dy: 0 },
            { x: x - 2, y, dx: -1, dy: 0 },
            { x, y: y + 2, dx: 0, dy: 1 },
            { x, y: y - 2, dx: 0, dy: -1 }
        ].filter(n => n.x > 0 && n.x < size - 1 && n.y > 0 && n.y < size - 1 && grid[n.y][n.x] === 1);

        if (neighbors.length > 0) {
            const next = neighbors[Math.floor(Math.random() * neighbors.length)];
            grid[next.y][next.x] = 0;
            grid[next.y - next.dy][next.x - next.dx] = 0;
            stack.push(next);
        } else {
            stack.pop();
        }
    }
    grid[1][1] = 0;
    grid[size - 2][size - 2] = 0;
    
    // Ensure exit is reachable by forcing a neighbor to be a path
    const neighbors = [
        { x: size - 3, y: size - 2 },
        { x: size - 2, y: size - 3 }
    ];
    for (const n of neighbors) {
        if (n.x > 0 && n.x < size - 1 && n.y > 0 && n.y < size - 1) {
            grid[n.y][n.x] = 0;
            break;
        }
    }
    return grid;
};

// Render custom pixelated 3D Tripod TV Monster
function drawTripodTVMonster(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number, level: number, chasing: boolean) {
    ctx.save();
    
    // Horror breathing pulse animation (faster when chasing!)
    const freq = chasing ? 0.045 : 0.02;
    const pulse = 1 + (chasing ? 0.08 : 0.05) * Math.sin(Date.now() * freq);
    const w = width * pulse;
    const h = height * pulse;
    const l = left + (width - w) / 2;
    const t = top + (height - h) / 2;
    
    // Dark fog attenuation (screamer range)
    const maxRange = Math.max(3.8, 11 - level * 1.5);
    const intensity = Math.max(0, Math.min(1.0, 1 - distance / maxRange));
    ctx.globalAlpha = intensity;
    
    const headSize = w * 0.44;
    const headX = l + (w - headSize) / 2;
    const headY = t + h * 0.05;
    
    // 1. CREEPY SEGMENTED TRIPOD LEGS
    ctx.lineWidth = Math.max(1.8, w * 0.035);
    ctx.strokeStyle = '#121214'; // oily obsidian black
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    const pelvisX = l + w / 2;
    const pelvisY = t + h * 0.58;
    
    // Leg 1: Left leg (bends outer left then reaches ground)
    ctx.beginPath();
    ctx.moveTo(pelvisX, pelvisY);
    ctx.lineTo(l + w * 0.22, t + h * 0.72);
    ctx.lineTo(l + w * 0.12, t + h * 0.98);
    ctx.stroke();
    
    // Leg 2: Center leg (creepy back claw shifting)
    ctx.beginPath();
    ctx.moveTo(pelvisX, pelvisY);
    ctx.lineTo(pelvisX + w * 0.07 * Math.sin(Date.now() * 0.015), t + h * 0.76);
    ctx.lineTo(pelvisX, t + h * 1.0);
    ctx.stroke();
    
    // Leg 3: Right leg (bends outer right then reaches ground)
    ctx.beginPath();
    ctx.moveTo(pelvisX, pelvisY);
    ctx.lineTo(l + w * 0.78, t + h * 0.72);
    ctx.lineTo(l + w * 0.88, t + h * 0.98);
    ctx.stroke();
    
    // 2. RIB CAGE / WIRE SPINE CONNECTORS
    ctx.strokeStyle = '#222225';
    ctx.lineWidth = Math.max(1.2, w * 0.02);
    ctx.beginPath();
    ctx.moveTo(pelvisX, pelvisY);
    ctx.lineTo(pelvisX, headY + headSize * 0.8);
    ctx.stroke();
    
    // Rib horizontal steps
    ctx.beginPath();
    ctx.moveTo(pelvisX - w * 0.16, t + h * 0.4);
    ctx.lineTo(pelvisX + w * 0.16, t + h * 0.4);
    ctx.moveTo(pelvisX - w * 0.1, t + h * 0.48);
    ctx.lineTo(pelvisX + w * 0.1, t + h * 0.48);
    ctx.stroke();
    
    // 3. TELEVISION CABINET HEAD
    ctx.fillStyle = '#26262b'; // dusty retro crt plastic casing
    ctx.strokeStyle = '#151518';
    ctx.lineWidth = Math.max(1, headSize * 0.06);
    
    ctx.fillRect(headX, headY, headSize, headSize * 0.82);
    ctx.strokeRect(headX, headY, headSize, headSize * 0.82);
    
    // Dual bunny-ear antennas
    ctx.strokeStyle = '#44444a';
    ctx.lineWidth = Math.max(1, headSize * 0.04);
    ctx.beginPath();
    ctx.moveTo(headX + headSize * 0.3, headY);
    ctx.lineTo(headX + headSize * 0.12, headY - headSize * 0.22);
    ctx.moveTo(headX + headSize * 0.7, headY);
    ctx.lineTo(headX + headSize * 0.88, headY - headSize * 0.22);
    ctx.stroke();
    
    // 4. CRT SCREEN WITH SCARED NEON SMILEY FACE
    const screenX = headX + headSize * 0.1;
    const screenY = headY + headSize * 0.1;
    const screenW = headSize * 0.8;
    const screenH = headSize * 0.62;
    
    // Screen flickering analog-static
    const staticBase = chasing
        ? (Math.random() > 0.43 ? '#3d0505' : '#1f0202') // Blood red glitched static
        : (Math.random() > 0.43 ? '#04270d' : '#0a3614'); // Retro monochrome green static
    ctx.fillStyle = staticBase;
    ctx.fillRect(screenX, screenY, screenW, screenH);
    
    // CRT scanning line traces
    ctx.strokeStyle = chasing ? 'rgba(239, 68, 68, 0.3)' : 'rgba(74, 222, 128, 0.23)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 3; i++) {
        const lineY = screenY + Math.random() * screenH;
        ctx.beginPath();
        ctx.moveTo(screenX, lineY);
        ctx.lineTo(screenX + screenW, lineY);
        ctx.stroke();
    }
    
    // Drawing scary glowing face on television
    ctx.strokeStyle = chasing ? '#ef4444' : '#22c55e'; // blood red or toxic neon green
    ctx.lineWidth = Math.max(1.2, headSize * 0.05);
    
    // Creepy Jagged screen mouth
    ctx.beginPath();
    ctx.moveTo(screenX + screenW * 0.2, screenY + screenH * 0.7);
    ctx.lineTo(screenX + screenW * 0.35, screenY + screenH * 0.58);
    ctx.lineTo(screenX + screenW * 0.5, screenY + screenH * 0.7);
    ctx.lineTo(screenX + screenW * 0.65, screenY + screenH * 0.58);
    ctx.lineTo(screenX + screenW * 0.8, screenY + screenH * 0.7);
    ctx.stroke();
    
    // Static Glitch double-cross Eyes
    ctx.beginPath();
    // Left cross eye
    ctx.moveTo(screenX + screenW * 0.23, screenY + screenH * 0.2);
    ctx.lineTo(screenX + screenW * 0.37, screenY + screenH * 0.38);
    ctx.moveTo(screenX + screenW * 0.37, screenY + screenH * 0.2);
    ctx.lineTo(screenX + screenW * 0.23, screenY + screenH * 0.38);
    
    // Right cross eye
    ctx.moveTo(screenX + screenW * 0.63, screenY + screenH * 0.2);
    ctx.lineTo(screenX + screenW * 0.77, screenY + screenH * 0.38);
    ctx.moveTo(screenX + screenW * 0.77, screenY + screenH * 0.2);
    ctx.lineTo(screenX + screenW * 0.63, screenY + screenH * 0.38);
    ctx.stroke();
    
    ctx.restore();
}

// Render custom pixelated 3D Exit Beacon
function drawExitBeacon(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number) {
    ctx.save();
    // Glowing exit shines brighter than common items
    const intensity = Math.max(0.2, Math.min(1.0, 1 - distance / 22));
    ctx.globalAlpha = intensity;
    
    // Glowing neon green gateway border style
    ctx.shadowColor = '#22c55e';
    ctx.shadowBlur = width * 0.22;
    
    // Thick frame structure
    ctx.fillStyle = '#062f17';
    ctx.fillRect(left, top, width, height);
    
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = Math.max(1, width * 0.08);
    ctx.strokeRect(left, top, width, height);
    
    // Neon Fluorescent label
    ctx.fillStyle = '#22c55e';
    ctx.font = `bold ${Math.max(6, Math.floor(width * 0.15))}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', left + width / 2, top + height * 0.34);
    
    // Glowing inside block
    ctx.fillStyle = 'rgba(34, 197, 94, 0.24)';
    ctx.fillRect(left + width * 0.2, top + height * 0.12, width * 0.6, height * 0.76);
    
    ctx.restore();
}

// Office Decor Sprites Painters
function drawChairSprite(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number) {
    ctx.save();
    const intensity = Math.max(0, Math.min(1.0, 1 - distance / 11));
    ctx.globalAlpha = intensity;
    
    // Wheels structure
    ctx.fillStyle = '#111113';
    ctx.fillRect(left + width * 0.35, top + height * 0.88, width * 0.3, height * 0.08);
    // Gas cylinder center pole
    ctx.fillStyle = '#55555a';
    ctx.fillRect(left + width * 0.46, top + height * 0.72, width * 0.08, height * 0.17);
    // Foam base seat cushion
    ctx.fillStyle = '#2a3b4c'; // classic boring blue-grey
    ctx.fillRect(left + width * 0.26, top + height * 0.62, width * 0.48, height * 0.1);
    // Metal seat Backrest arm support
    ctx.fillStyle = '#1e1e24';
    ctx.fillRect(left + width * 0.44, top + height * 0.36, width * 0.12, height * 0.28);
    // Cushion backrest panel
    ctx.fillRect(left + width * 0.3, top + height * 0.22, width * 0.4, height * 0.3);
    ctx.fillStyle = '#34495e';
    ctx.fillRect(left + width * 0.32, top + height * 0.24, width * 0.36, height * 0.26);
    
    ctx.restore();
}

function drawDeskSprite(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number) {
    ctx.save();
    const intensity = Math.max(0, Math.min(1.0, 1 - distance / 11));
    ctx.globalAlpha = intensity;
    
    // Drawer side stand cabinet
    ctx.fillStyle = '#2e1c0c'; // office mahogany brown
    ctx.fillRect(left + width * 0.18, top + height * 0.44, width * 0.18, height * 0.54);
    ctx.fillStyle = '#cfd8dc'; // aluminum drawer look
    ctx.fillRect(left + width * 0.19, top + height * 0.52, width * 0.16, height * 0.12);
    ctx.fillStyle = '#333';
    ctx.fillRect(left + width * 0.26, top + height * 0.57, width * 0.03, height * 0.02);
    
    // Right modular leg support
    ctx.fillStyle = '#1c1005';
    ctx.fillRect(left + width * 0.72, top + height * 0.44, width * 0.08, height * 0.54);
    
    // Desk tabletop platform thickness
    ctx.fillStyle = '#3d2314';
    ctx.fillRect(left + width * 0.12, top + height * 0.32, width * 0.76, height * 0.12);
    
    // Office blank paper layers stacked on top
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(left + width * 0.36, top + height * 0.24, width * 0.16, height * 0.08);
    ctx.fillStyle = '#78909c';
    ctx.fillRect(left + width * 0.39, top + height * 0.28, width * 0.1, height * 0.02);
    
    ctx.restore();
}

function drawCabinetSprite(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number) {
    ctx.save();
    const intensity = Math.max(0, Math.min(1.0, 1 - distance / 11));
    ctx.globalAlpha = intensity;
    
    // Main server steel box panel
    ctx.fillStyle = '#37474f'; // boring iron blue-grey filing cabinet
    ctx.fillRect(left + width * 0.24, top + height * 0.11, width * 0.52, height * 0.87);
    ctx.strokeStyle = '#21272a';
    ctx.lineWidth = 1;
    ctx.strokeRect(left + width * 0.24, top + height * 0.11, width * 0.52, height * 0.87);
    
    // Drawer panels (3 sections)
    const drawerH = height * 0.24;
    for (let i = 0; i < 3; i++) {
        const gapY = top + height * 0.15 + i * (drawerH + 3);
        ctx.fillStyle = '#263238';
        ctx.fillRect(left + width * 0.28, gapY, width * 0.44, drawerH);
        ctx.strokeRect(left + width * 0.28, gapY, width * 0.44, drawerH);
        
        // Steel horizontal pull bar
        ctx.fillStyle = '#b0bec5';
        ctx.fillRect(left + width * 0.4, gapY + drawerH * 0.44, width * 0.2, height * 0.035);
        // White indexing cards tag
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(left + width * 0.32, gapY + drawerH * 0.16, width * 0.07, height * 0.03);
    }
    
    ctx.restore();
}

function drawPlantSprite(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number) {
    ctx.save();
    const intensity = Math.max(0, Math.min(1.0, 1 - distance / 11));
    ctx.globalAlpha = intensity;
    
    // Terracotta pot shape
    ctx.fillStyle = '#a1887f';
    ctx.fillRect(left + width * 0.35, top + height * 0.65, width * 0.3, height * 0.33);
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(left + width * 0.32, top + height * 0.6, width * 0.36, height * 0.06);
    
    // Snake / fern leaves curving outwards
    ctx.strokeStyle = '#1b5e20'; // toxic dark green
    ctx.lineWidth = Math.max(1.5, width * 0.04);
    
    // Leaf line 1
    ctx.beginPath();
    ctx.moveTo(left + width * 0.5, top + height * 0.6);
    ctx.quadraticCurveTo(left + width * 0.24, top + height * 0.36, left + width * 0.16, top + height * 0.46);
    ctx.stroke();
    
    // Center Leaf line 2 (Taller)
    ctx.strokeStyle = '#2e7d32';
    ctx.beginPath();
    ctx.moveTo(left + width * 0.5, top + height * 0.6);
    ctx.quadraticCurveTo(left + width * 0.4, top + height * 0.2, left + width * 0.55, top + height * 0.15);
    ctx.stroke();
    
    // Leaf line 3
    ctx.strokeStyle = '#4caf50';
    ctx.beginPath();
    ctx.moveTo(left + width * 0.5, top + height * 0.6);
    ctx.quadraticCurveTo(left + width * 0.74, top + height * 0.32, left + width * 0.86, top + height * 0.38);
    ctx.stroke();
    
    ctx.restore();
}

function drawCeilingLightSprite(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number) {
    ctx.save();
    // Warm retro neon look
    const intensity = Math.max(0.12, Math.min(1.0, 1 - distance / 13));
    ctx.globalAlpha = intensity;
    
    // Acoustic mounting ceiling rail
    ctx.fillStyle = '#616161';
    ctx.fillRect(left + width * 0.2, top, width * 0.6, height * 0.07);
    
    // Glowing lighting tubes sheet
    ctx.shadowColor = '#fffde7';
    ctx.shadowBlur = width * 0.16;
    ctx.fillStyle = '#ffffef'; // yellow warm office fluorescent tube light
    ctx.fillRect(left + width * 0.22, top + height * 0.02, width * 0.56, height * 0.12);
    
    // Project volumetric floor light beams (gives an incredible ambient vibe)
    ctx.fillStyle = 'rgba(255, 255, 224, 0.04)';
    ctx.beginPath();
    ctx.moveTo(left + width * 0.22, top + height * 0.14);
    ctx.lineTo(left + width * 0.04, top + height * 1.0);
    ctx.lineTo(left + width * 0.96, top + height * 1.0);
    ctx.lineTo(left + width * 0.78, top + height * 0.14);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

function drawSpriteDetails(ctx: CanvasRenderingContext2D, type: string, left: number, top: number, width: number, height: number, distance: number) {
    if (type === 'chair') {
        drawChairSprite(ctx, left, top, width, height, distance);
    } else if (type === 'desk') {
        drawDeskSprite(ctx, left, top, width, height, distance);
    } else if (type === 'cabinet') {
        drawCabinetSprite(ctx, left, top, width, height, distance);
    } else if (type === 'plant') {
        drawPlantSprite(ctx, left, top, width, height, distance);
    } else if (type === 'ceiling_light') {
        drawCeilingLightSprite(ctx, left, top, width, height, distance);
    }
}

// Interfaces definitions
interface OfficeSprite {
    x: number;
    y: number;
    type: 'chair' | 'desk' | 'cabinet' | 'plant' | 'ceiling_light';
}

// Raycast-based Direct Line of Sight Checker
function hasLineOfSight(maze: number[][], x1: number, y1: number, x2: number, y2: number): boolean {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const distance = Math.hypot(dx, dy);
    
    // Line of sight breaks if too far
    if (distance > 7.5) return false;
    
    // Sample points along the vector between entity and player positions
    const steps = Math.ceil(distance * 3);
    for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const checkX = Math.floor(x1 + dx * t);
        const checkY = Math.floor(y1 + dy * t);
        if (maze[checkY]?.[checkX] === 1) {
            return false;
        }
    }
    return true;
}

// Breadth-First Search (BFS) Shortest Path Step Solver
function findShortestPathStep(maze: number[][], startX: number, startY: number, targetX: number, targetY: number): { x: number; y: number } | null {
    const sizeY = maze.length;
    const sizeX = maze[0]?.length || 0;
    
    if (startX === targetX && startY === targetY) return null;
    
    const queue: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
    const parentMap: { [key: string]: string } = {};
    const visited = new Set<string>();
    visited.add(`${startX},${startY}`);
    
    let found = false;
    
    while (queue.length > 0) {
        const curr = queue.shift()!;
        if (curr.x === targetX && curr.y === targetY) {
            found = true;
            break;
        }
        
        const dirs = [
            { x: 0, y: -1 },
            { x: 1, y: 0 },
            { x: 0, y: 1 },
            { x: -1, y: 0 }
        ];
        
        for (const d of dirs) {
            const nx = curr.x + d.x;
            const ny = curr.y + d.y;
            const key = `${nx},${ny}`;
            
            if (nx >= 0 && nx < sizeX && ny >= 0 && ny < sizeY && maze[ny]?.[nx] === 0 && !visited.has(key)) {
                visited.add(key);
                parentMap[key] = `${curr.x},${curr.y}`;
                queue.push({ x: nx, y: ny });
            }
        }
    }
    
    if (!found) return null;
    
    // Backtrace to get the first step on the shortest path
    let currKey = `${targetX},${targetY}`;
    const startKey = `${startX},${startY}`;
    const path: Array<{ x: number; y: number }> = [];
    
    while (currKey !== startKey) {
        const parts = currKey.split(',');
        path.push({ x: parseInt(parts[0]), y: parseInt(parts[1]) });
        const parent = parentMap[currKey];
        if (!parent) break;
        currKey = parent;
    }
    
    if (path.length > 0) {
        return path[path.length - 1]; // Return first step
    }
    return null;
}

export default function MazeGame() {
  const [level, setLevel] = useState(1);
  const gridSize = Math.min(27, 15 + level * 2);

  const [maze, setMaze] = useState(() => generateMaze(17));
  const [playerPos, setPlayerPos] = useState({ x: 1, y: 1 });
  const [entityPos, setEntityPos] = useState({ x: 15, y: 15 });
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'cleared' | 'won' | 'won_secret' | 'lost'>('intro');
  const [monsterState, setMonsterState] = useState<'patrol' | 'chase'>('patrol');
  const [radarPing, setRadarPing] = useState(false);
  const [radarText, setRadarText] = useState('SYSTEM BOOT SUCCESS');

  // Patron Waypoints Refs across 4 Quadrant Zones
  const patrolWaypointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const currentWaypointIndexRef = useRef<number>(0);

  // Raycaster canvas sizing
  const canvasW = 320;
  const canvasH = 240;

  // Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  
  // Continuous 3D player position & vectors
  const player3DRef = useRef({
    x: 1.5,
    y: 1.5,
    dirX: 1.0,
    dirY: 0.0,
    planeX: 0.0,
    planeY: 0.66
  });

  // Continuous ghost movement coordinator
  const smoothEntityPosRef = useRef({
    x: 14.5,
    y: 14.5
  });

  // Secret Door, Clue Walls, and Office Sprites refs
  const secretDoorRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });
  const clueWallsRef = useRef<Array<{ x: number; y: number; clueText: string }>>([]);
  const officeSpritesRef = useRef<OfficeSprite[]>([]);

  // Setup anomalies and decorative sprites procedurally
  const setupAnomaliesAndDecor = useCallback((grid: number[][], size: number, lvl: number) => {
    // 1. Collect all candidate interior wall coordinates
    const candidates: Array<{ x: number; y: number }> = [];
    for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
            if (grid[y]?.[x] === 1) {
                const hasPathNeighbor = [
                    { x: x + 1, y },
                    { x: x - 1, y },
                    { x, y: y + 1 },
                    { x, y: y - 1 }
                ].some(n => grid[n.y]?.[n.x] === 0);
                
                const isStart = Math.abs(x - 1) <= 1 && Math.abs(y - 1) <= 1;
                const isExit = Math.abs(x - (size - 2)) <= 1 && Math.abs(y - (size - 2)) <= 1;
                
                if (hasPathNeighbor && !isStart && !isExit) {
                    candidates.push({ x, y });
                }
            }
        }
    }
    
    if (candidates.length < 4) {
        candidates.length = 0;
        for (let y = 1; y < size - 1; y++) {
            for (let x = 1; x < size - 1; x++) {
                if (grid[y]?.[x] === 1) {
                    candidates.push({ x, y });
                }
            }
        }
    }
    
    candidates.sort(() => Math.random() - 0.5);
    
    // Pick unique door and clue points
    const door = candidates[0] || { x: size - 3, y: size - 3 };
    const c1 = candidates[1] || { x: 2, y: 2 };
    const c2 = candidates[2] || { x: 4, y: 4 };
    const c3 = candidates[3] || { x: 6, y: 6 };
    
    secretDoorRef.current = door;
    clueWallsRef.current = [
        { x: c1.x, y: c1.y, clueText: `⚠️ FREAKY ETCHINGS: TRANSLATED ANOMALY S-X AT COORD S-${door.x}` },
        { x: c2.x, y: c2.y, clueText: `⚠️ GLITCH PULSES: TRANSLATED ANOMALY E-Y AT COORD E-${door.y}` },
        { x: c3.x, y: c3.y, clueText: `⚠️ SECRET DOOR: WALK DIRECTLY INTO SOLID BLOCK [${door.x}, ${door.y}] TO COLLAPSE MATRIX` }
    ];
    
    // 2. Spawn office decorative furniture
    const pathCandidates: Array<{ x: number; y: number }> = [];
    for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
            if (grid[y]?.[x] === 0) {
                const distFromStart = Math.hypot(x - 1.5, y - 1.5);
                const distFromExit = Math.hypot(x - (size - 1.5), y - (size - 1.5));
                const isSecret = door.x === x && door.y === y;
                if (distFromStart > 2.0 && distFromExit > 2.0 && !isSecret) {
                    pathCandidates.push({ x, y });
                }
            }
        }
    }
    pathCandidates.sort(() => Math.random() - 0.5);
    
    const count = Math.min(pathCandidates.length, 12 + lvl * 2);
    const types: Array<'chair' | 'desk' | 'cabinet' | 'plant' | 'ceiling_light'> = ['chair', 'desk', 'cabinet', 'plant', 'ceiling_light'];
    
    const decorList: OfficeSprite[] = [];
    for (let i = 0; i < count; i++) {
        const coord = pathCandidates[i];
        decorList.push({
            x: coord.x + 0.5,
            y: coord.y + 0.5,
            type: types[i % types.length]
        });
    }
    officeSpritesRef.current = decorList;

    // 3. Procure 4 distinct patrol waypoints in the 4 quadrants of the maze
    const waypoints: Array<{ x: number, y: number }> = [];
    const zones = [
        { minX: 1, maxX: Math.floor(size / 2), minY: 1, maxY: Math.floor(size / 2) },
        { minX: Math.floor(size / 2), maxX: size - 2, minY: 1, maxY: Math.floor(size / 2) },
        { minX: 1, maxX: Math.floor(size / 2), minY: Math.floor(size / 2), maxY: size - 2 },
        { minX: Math.floor(size / 2), maxX: size - 2, minY: Math.floor(size / 2), maxY: size - 2 }
    ];

    for (const z of zones) {
        let found = false;
        // Attempt random positions inside sector to find valid pathway
        for (let attempts = 0; attempts < 35; attempts++) {
            const rx = Math.floor(Math.random() * (z.maxX - z.minX + 1)) + z.minX;
            const ry = Math.floor(Math.random() * (z.maxY - z.minY + 1)) + z.minY;
            if (grid[ry]?.[rx] === 0) {
                waypoints.push({ x: rx, y: ry });
                found = true;
                break;
            }
        }
        if (!found) {
            outer: for (let ry = z.minY; ry <= z.maxY; ry++) {
                for (let rx = z.minX; rx <= z.maxX; rx++) {
                    if (grid[ry]?.[rx] === 0) {
                        waypoints.push({ x: rx, y: ry });
                        found = true;
                        break outer;
                    }
                }
            }
        }
    }
    patrolWaypointsRef.current = waypoints.length > 0 ? waypoints : [{ x: size - 3, y: size - 3 }];
    currentWaypointIndexRef.current = 0;
  }, []);

  // Boot dynamic structures
  useEffect(() => {
    if (secretDoorRef.current.x === -1) {
        setupAnomaliesAndDecor(maze, 17, 1);
    }
  }, [maze, setupAnomaliesAndDecor]);

  const resetGame = useCallback(() => {
    setLevel(1);
    const newMaze = generateMaze(17);
    setupAnomaliesAndDecor(newMaze, 17, 1);
    setMaze(newMaze);
    setPlayerPos({ x: 1, y: 1 });
    setEntityPos({ x: 14, y: 14 });
    player3DRef.current = {
      x: 1.5,
      y: 1.5,
      dirX: 1.0,
      dirY: 0.0,
      planeX: 0.0,
      planeY: 0.66
    };
    smoothEntityPosRef.current = {
      x: 14.5,
      y: 14.5
    };
    keysRef.current = {};
    setGameState('playing');
    setMonsterState('patrol');
    setRadarText('LOBBY RADAR TERMINAL REBOOTED');
  }, [setupAnomaliesAndDecor]);

  // Level transition effect
  useEffect(() => {
    if (gameState === 'cleared') {
      const timer = setTimeout(() => {
        setLevel(prev => {
          const nextLevel = prev + 1;
          const nextGridSize = Math.min(27, 15 + nextLevel * 2);
          const nextMaze = generateMaze(nextGridSize);
          setupAnomaliesAndDecor(nextMaze, nextGridSize, nextLevel);
          setMaze(nextMaze);
          setPlayerPos({ x: 1, y: 1 });
          setEntityPos({ x: nextGridSize - 3, y: nextGridSize - 3 });
          
          player3DRef.current = {
            x: 1.5,
            y: 1.5,
            dirX: 1.0,
            dirY: 0.0,
            planeX: 0.0,
            planeY: 0.66
          };
          smoothEntityPosRef.current = {
            x: nextGridSize - 3 + 0.5,
            y: nextGridSize - 3 + 0.5
          };
          
          keysRef.current = {};
          setGameState('playing');
          setMonsterState('patrol');
          setRadarText(`SECTOR ${nextLevel} SIGNAL FOUND`);
          return nextLevel;
        });
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [gameState, setupAnomaliesAndDecor]);

  // Stateful Entity movement and target navigation tracking (patrol zones vs custom chase)
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    // Entity moves cells faster at higher levels, and gets a major speed boost when chasing the player!
    const baseSpeed = Math.max(160, 480 - (level - 1) * 60);
    const intervalTime = monsterState === 'chase' ? Math.max(100, baseSpeed * 0.62) : baseSpeed;

    const interval = setInterval(() => {
        // Step 1. Check direct distance to player in coordinates
        const distToPlayer = Math.hypot(playerPos.x - entityPos.x, playerPos.y - entityPos.y);
        let isChasing = false;
        
        // Immediate detection if VERY close (hearing) OR within sight radius with clear line of sight
        if (distToPlayer <= 3.2) {
            isChasing = true;
        } else if (distToPlayer <= 7.5 && hasLineOfSight(maze, entityPos.x, entityPos.y, playerPos.x, playerPos.y)) {
            isChasing = true;
        }
        
        // Update state hooks accordingly
        if (isChasing && monsterState !== 'chase') {
            setMonsterState('chase');
        } else if (!isChasing && monsterState === 'chase') {
            setMonsterState('patrol');
        }

        setEntityPos(prev => {
            let tx = playerPos.x;
            let ty = playerPos.y;
            
            if (!isChasing) {
                // Return waypoints target mapped to current zones index
                const waypoints = patrolWaypointsRef.current;
                const idx = currentWaypointIndexRef.current;
                const currWaypoint = waypoints[idx] || { x: gridSize - 3, y: gridSize - 3 };
                
                // If we reached the waypoint, choose the next patrol sector (clockwise / incremental)
                if (prev.x === currWaypoint.x && prev.y === currWaypoint.y) {
                    const nextIdx = (idx + 1) % Math.max(1, waypoints.length);
                    currentWaypointIndexRef.current = nextIdx;
                    const nextWaypoint = waypoints[nextIdx] || { x: gridSize - 3, y: gridSize - 3 };
                    tx = nextWaypoint.x;
                    ty = nextWaypoint.y;
                } else {
                    tx = currWaypoint.x;
                    ty = currWaypoint.y;
                }
            }
            
            // Execute BFS shortest pathfinding calculation directly
            const nextStep = findShortestPathStep(maze, prev.x, prev.y, tx, ty);
            if (nextStep) {
                return nextStep;
            }
            
            // Backtrack/fallback naive coordinate closer if pathfinder yields empty/deadlock
            const dx = Math.sign(tx - prev.x);
            const dy = Math.sign(ty - prev.y);
            const nextX = prev.x + (Math.random() > 0.45 ? dx : 0);
            const nextY = prev.y + (Math.random() > 0.45 ? dy : 0);
            
            if (maze[nextY]?.[nextX] === 0) {
                return { x: nextX, y: nextY };
            }
            if (dx !== 0 && maze[prev.y]?.[prev.x + dx] === 0) {
                return { x: prev.x + dx, y: prev.y };
            }
            if (dy !== 0 && maze[prev.y + dy]?.[prev.x] === 0) {
                return { x: prev.x, y: prev.y + dy };
            }
            return prev;
        });
    }, intervalTime);
    return () => clearInterval(interval);
  }, [playerPos, entityPos, gameState, maze, level, monsterState, gridSize]);

  // Handle active game tick & 3D raycast frame loop
  useEffect(() => {
    let animationFrameId: number;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      let key = e.key.toLowerCase();
      if (key === ' ') { key = 'space'; }
      keysRef.current[key] = true;
      
      // Stop browser body scrolling on Arrow keys or spacebar
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(key)) {
        if (gameState === 'playing') {
            e.preventDefault();
        }
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      let key = e.key.toLowerCase();
      if (key === ' ') { key = 'space'; }
      keysRef.current[key] = false;
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    const gameLoop = () => {
      if (gameState === 'playing') {
        const keys = keysRef.current;
        let p = player3DRef.current;
        
        // 1. View Angle Rotation (Left / Right)
        let rotationAngle = 0;
        if (keys['arrowleft'] || keys['a']) {
            rotationAngle = -0.045;
        }
        if (keys['arrowright'] || keys['d']) {
            rotationAngle = 0.045;
        }
        
        if (rotationAngle !== 0) {
            const oldDirX = p.dirX;
            p.dirX = p.dirX * Math.cos(rotationAngle) - p.dirY * Math.sin(rotationAngle);
            p.dirY = oldDirX * Math.sin(rotationAngle) + p.dirY * Math.cos(rotationAngle);
            
            const oldPlaneX = p.planeX;
            p.planeX = p.planeX * Math.cos(rotationAngle) - p.planeY * Math.sin(rotationAngle);
            p.planeY = oldPlaneX * Math.sin(rotationAngle) + p.planeY * Math.cos(rotationAngle);
        }
        
        // 2. Translational Movement (Forward / Backward)
        let moveX = 0;
        let moveY = 0;
        if (keys['arrowup'] || keys['w']) {
            moveX += p.dirX * 0.055;
            moveY += p.dirY * 0.055;
        }
        if (keys['arrowdown'] || keys['s']) {
            moveX -= p.dirX * 0.042;
            moveY -= p.dirY * 0.042;
        }
        
        if (moveX !== 0 || moveY !== 0) {
            const newX = p.x + moveX;
            const newY = p.y + moveY;
            
            // Add wall boundary buffer collision checks so you don't stick to corners
            const buffer = 0.18;
            const checkX = newX + Math.sign(moveX) * buffer;
            const checkY = newY + Math.sign(moveY) * buffer;
            
            const cellX = Math.floor(p.x);
            const cellY = Math.floor(p.y);
            const testX = Math.floor(checkX);
            const testY = Math.floor(checkY);
            
            // Invisible secret door coordinate
            const door = secretDoorRef.current;
            
            // Slip-through check
            if ((testX === door.x && cellY === door.y) || (cellX === door.x && testY === door.y)) {
                setGameState('won_secret');
            } else {
                if (maze[cellY]?.[testX] === 0) {
                    p.x = newX;
                }
                if (maze[testY]?.[cellX] === 0) {
                    p.y = newY;
                }
            }
            
            // Synchronize position to standard grid cell state
            setPlayerPos({ x: Math.floor(p.x), y: Math.floor(p.y) });
            
            // Level Exit Detection
            const exitX = gridSize - 2;
            const exitY = gridSize - 2;
            if (Math.floor(p.x) === exitX && Math.floor(p.y) === exitY) {
                if (level >= 5) {
                    setGameState('won');
                } else {
                    setGameState('cleared');
                }
            }
        }
        
        // 3. Smooth sliding beast coordinate calculation
        const smoothE = smoothEntityPosRef.current;
        const targetEX = entityPos.x + 0.5;
        const targetEY = entityPos.y + 0.5;
        smoothE.x += (targetEX - smoothE.x) * 0.08;
        smoothE.y += (targetEY - smoothE.y) * 0.08;
        
        // Match catch collision
        const distanceToBeast = Math.hypot(p.x - smoothE.x, p.y - smoothE.y);
        if (distanceToBeast < 0.6) {
            setGameState('lost');
        }
        
        // Active Clue Wall approaching translation text scans
        let touchingClue = false;
        for (const cw of clueWallsRef.current) {
            const dist = Math.hypot(p.x - (cw.x + 0.5), p.y - (cw.y + 0.5));
            if (dist < 1.35) {
                setRadarText(cw.clueText);
                touchingClue = true;
                break;
            }
        }
        
        if (!touchingClue && !radarPing) {
            const realTimeDist = distanceToBeast.toFixed(1);
            if (monsterState === 'chase') {
                setRadarText(`⚠️ DANGER: BEAST CHASE ENGAGED! RANGE: ${realTimeDist}m`);
            } else {
                setRadarText(`SECTOR SCAN: ACTIVE | BEAST RANGE: ${realTimeDist}m`);
            }
        }
        
        // 4. Render 3D Frame
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                render3D(ctx);
            }
        }
      }
      
      animationFrameId = requestAnimationFrame(gameLoop);
    };
    
    animationFrameId = requestAnimationFrame(gameLoop);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [gameState, maze, level, gridSize, entityPos]);

  // Master DDA Raycaster Drawing Loop
  const render3D = (ctx: CanvasRenderingContext2D) => {
    const p = player3DRef.current;
    const smoothE = smoothEntityPosRef.current;
    
    // Base pitch black background
    ctx.fillStyle = '#080808';
    ctx.fillRect(0, 0, canvasW, canvasH);
    
        // Draw Ceiling gradient (fluorescent pale yellow Backrooms office aesthetic)
        const ceilingGrad = ctx.createLinearGradient(0, 0, 0, canvasH / 2);
        ceilingGrad.addColorStop(0, '#ebdca5'); // Dusty pale yellow office ceiling grid tiles
        ceilingGrad.addColorStop(1, '#110f08'); // horizon fading void
        ctx.fillStyle = ceilingGrad;
        ctx.fillRect(0, 0, canvasW, canvasH / 2);
        
        // Draw Floor carpet gradient (dusty corporate workspace carpeting)
        const floorGrad = ctx.createLinearGradient(0, canvasH / 2, 0, canvasH);
        floorGrad.addColorStop(0, '#020202');
        floorGrad.addColorStop(1, '#3a3424'); // Dusty moist tea-brown Office carpet
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, canvasH / 2, canvasW, canvasH / 2);
    
    // Initialise Z-buffer
    const zBuffer: number[] = new Array(canvasW).fill(Infinity);
    
    // Absolute darkness threshold based on level (dimmer spotlight as you descend)
    const viewRange = Math.max(3.8, 11 - level * 1.5);
    
    // Cast Ray column by column
    for (let x = 0; x < canvasW; x++) {
        const cameraX = 2 * x / canvasW - 1;
        const rayDirX = p.dirX + p.planeX * cameraX;
        const rayDirY = p.dirY + p.planeY * cameraX;
        
        let mapX = Math.floor(p.x);
        let mapY = Math.floor(p.y);
        
        const deltaDistX = Math.abs(1 / (rayDirX || 0.00001));
        const deltaDistY = Math.abs(1 / (rayDirY || 0.00001));
        
        let stepX = 0;
        let stepY = 0;
        let sideDistX = 0;
        let sideDistY = 0;
        
        if (rayDirX < 0) {
            stepX = -1;
            sideDistX = (p.x - mapX) * deltaDistX;
        } else {
            stepX = 1;
            sideDistX = (mapX + 1.0 - p.x) * deltaDistX;
        }
        
        if (rayDirY < 0) {
            stepY = -1;
            sideDistY = (p.y - mapY) * deltaDistY;
        } else {
            stepY = 1;
            sideDistY = (mapY + 1.0 - p.y) * deltaDistY;
        }
        
        let hit = 0;
        let side = 0;
        let safetyCap = 35; // Prevents infinite lockups
        
        while (hit === 0 && safetyCap > 0) {
            safetyCap--;
            if (sideDistX < sideDistY) {
                sideDistX += deltaDistX;
                mapX += stepX;
                side = 0;
            } else {
                sideDistY += deltaDistY;
                mapY += stepY;
                side = 1;
            }
            
            if (mapX < 0 || mapX >= gridSize || mapY < 0 || mapY >= gridSize) {
                hit = 1;
                break;
            }
            
            if (maze[mapY]?.[mapX] === 1) {
                hit = 1;
            }
        }
        
        let perpWallDist = 0;
        if (side === 0) {
            perpWallDist = (mapX - p.x + (1 - stepX) / 2) / (rayDirX || 0.00001);
        } else {
            perpWallDist = (mapY - p.y + (1 - stepY) / 2) / (rayDirY || 0.00001);
        }
        
        zBuffer[x] = perpWallDist;
        
        // Calculate vertical stripe bounds
        const lineHeight = Math.floor(canvasH / (perpWallDist || 0.00001));
        let drawStart = -lineHeight / 2 + canvasH / 2;
        if (drawStart < 0) drawStart = 0;
        let drawEnd = lineHeight / 2 + canvasH / 2;
        if (drawEnd >= canvasH) drawEnd = canvasH - 1;
        
        // 1. Base corporate sand-beige office wallpaper (dusty Backrooms pale yellow)
        let r = 232;
        let g = 217;
        let b = 148;
        
        // Side shading (East/West walls slightly darker to give volumetric depth)
        if (side === 1) {
            r = Math.floor(r * 0.76);
            g = Math.floor(g * 0.76);
            b = Math.floor(b * 0.76);
        }
        
        // Apply distance spotlights fog fade
        const fogIntensity = Math.max(0, Math.min(1.1, 1 - perpWallDist / viewRange));
        r = Math.floor(r * fogIntensity);
        g = Math.floor(g * fogIntensity);
        b = Math.floor(b * fogIntensity);
        
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, Math.floor(drawStart), 1, Math.ceil(drawEnd - drawStart));
        
        // 2. Draw Office Trim Baseboard and mid-molding stripes
        const wallH = drawEnd - drawStart;
        if (wallH > 10) {
            // Wood mahogany baseboard trim at bottom 12% of the wall height slice
            const baseboardHeight = Math.max(2, Math.floor(wallH * 0.12));
            const baseboardY = Math.floor(drawEnd - baseboardHeight);
            
            let br = 74;
            let bg = 48;
            let bb_col = 32;
            
            if (side === 1) {
                br = Math.floor(br * 0.76);
                bg = Math.floor(bg * 0.76);
                bb_col = Math.floor(bb_col * 0.76);
            }
            ctx.fillStyle = `rgb(${Math.floor(br * fogIntensity)}, ${Math.floor(bg * fogIntensity)}, ${Math.floor(bb_col * fogIntensity)})`;
            ctx.fillRect(x, baseboardY, 1, baseboardHeight);
            
            // Mid-stripe chair belt running horizontally centered
            const stripeHeight = Math.max(1, Math.floor(wallH * 0.05));
            const stripeY = Math.floor(drawStart + wallH * 0.5);
            ctx.fillRect(x, stripeY, 1, stripeHeight);
        }
        
        // 3. Render blood-red cryptic inscriptions on Clue Walls or shimmering glitch pulses on the Secret Door
        const isClueWall = clueWallsRef.current.some(cw => cw.x === mapX && cw.y === mapY);
        const isSecretWall = secretDoorRef.current.x === mapX && secretDoorRef.current.y === mapY;
        
        if (isClueWall && wallH > 12) {
            for (let sy = Math.floor(drawStart + wallH * 0.15); sy < drawEnd - wallH * 0.15; sy++) {
                const drawRelY = sy - drawStart;
                const pattern = (x + Math.floor(drawRelY / 2.3)) % 9;
                const patternY = (sy + mapX * 11) % 15;
                if ((pattern === 0 || patternY === 0) && (sy % 2 === 0)) {
                    ctx.fillStyle = `rgba(185, 28, 28, ${0.68 * fogIntensity})`; // deep horrific red scrawls
                    ctx.fillRect(x, sy, 1, 1);
                }
            }
        } else if (isSecretWall && wallH > 12) {
            for (let sy = Math.floor(drawStart); sy < drawEnd; sy++) {
                if ((x + sy + Math.floor(Date.now() * 0.005)) % 22 === 0) {
                    ctx.fillStyle = `rgba(209, 177, 74, ${0.45 * fogIntensity})`; // Golden shimmering interference glitches
                    ctx.fillRect(x, sy, 1, 1);
                }
            }
        }
    }
    
    // Depth-sorted Sprite Billboards projection using the Painter's Sorting Algorithm
    interface ProjectedBillboard {
        x: number;
        y: number;
        type: string;
        transX: number;
        transY: number;
        renderFn: (ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, distance: number) => void;
    }
    
    const billboards: ProjectedBillboard[] = [];
    
    // A. Standard Level Exit Beacon
    const exitX = gridSize - 1.5;
    const exitY = gridSize - 1.5;
    const exitRelX = exitX - p.x;
    const exitRelY = exitY - p.y;
    const exitInvDet = 1.0 / (p.planeX * p.dirY - p.dirX * p.planeY);
    const exitTransX = exitInvDet * (p.dirY * exitRelX - p.dirX * exitRelY);
    const exitTransY = exitInvDet * (-p.planeY * exitRelX + p.planeX * exitRelY);
    if (exitTransY > 0.1) {
        billboards.push({
            x: exitX,
            y: exitY,
            type: 'exit',
            transX: exitTransX,
            transY: exitTransY,
            renderFn: (ctx, left, top, width, height, distance) => {
                drawExitBeacon(ctx, left, top, width, height, distance);
            }
        });
    }
    
    // B. Tripod TV-Head Monster Billboard
    const monsterRelX = smoothE.x - p.x;
    const monsterRelY = smoothE.y - p.y;
    const monsterInvDet = 1.0 / (p.planeX * p.dirY - p.dirX * p.planeY);
    const monsterTransX = monsterInvDet * (p.dirY * monsterRelX - p.dirX * monsterRelY);
    const monsterTransY = monsterInvDet * (-p.planeY * monsterRelX + p.planeX * monsterRelY);
    if (monsterTransY > 0.1) {
        billboards.push({
            x: smoothE.x,
            y: smoothE.y,
            type: 'monster',
            transX: monsterTransX,
            transY: monsterTransY,
            renderFn: (ctx, left, top, width, height, distance) => {
                drawTripodTVMonster(ctx, left, top, width, height, distance, level, monsterState === 'chase');
            }
        });
    }
    
    // C. Office Furniture & Utilities Billboards
    for (const sprite of officeSpritesRef.current) {
        const sprRelX = sprite.x - p.x;
        const sprRelY = sprite.y - p.y;
        const sprInvDet = 1.0 / (p.planeX * p.dirY - p.dirX * p.planeY);
        const sprTransX = sprInvDet * (p.dirY * sprRelX - p.dirX * sprRelY);
        const sprTransY = sprInvDet * (-p.planeY * sprRelX + p.planeX * sprRelY);
        
        if (sprTransY > 0.10) {
            billboards.push({
                x: sprite.x,
                y: sprite.y,
                type: sprite.type,
                transX: sprTransX,
                transY: sprTransY,
                renderFn: (ctx, left, top, width, height, distance) => {
                    drawSpriteDetails(ctx, sprite.type, left, top, width, height, distance);
                }
            });
        }
    }
    
    // Sort array by distance descending (painter logic)
    billboards.sort((a, b) => b.transY - a.transY);
    
    // Render billboards from furthest to closest
    for (const bb of billboards) {
        const screenX = Math.floor((canvasW / 2) * (1 + bb.transX / bb.transY));
        const h = Math.abs(Math.floor(canvasH / bb.transY));
        const w = h;
        
        // Fine-tuned vertical alignment offsets based on sprite types
        let yOffset = 0;
        if (bb.type === 'ceiling_light') {
            yOffset = -h * 0.44; // Flush touching ceiling perfectly
        } else if (bb.type === 'exit') {
            yOffset = 0; // Centered
        } else if (bb.type === 'monster') {
            yOffset = h * 0.05; // Sit nicely on floor carpet
        } else {
            yOffset = h * 0.24; // Flat layout alignment on the floor surface
        }
        
        const startX = Math.floor(screenX - w / 2);
        const endX = Math.floor(startX + w);
        const startY = Math.floor(canvasH / 2 - h / 2 + yOffset);
        
        let startVisibleCol = -1;
        for (let col = startX; col < endX; col++) {
            const isVisible = col >= 0 && col < canvasW && bb.transY < zBuffer[col];
            if (isVisible) {
                if (startVisibleCol === -1) startVisibleCol = col;
            } else {
                if (startVisibleCol !== -1) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(startVisibleCol, startY, col - startVisibleCol, h);
                    ctx.clip();
                    bb.renderFn(ctx, startX, startY, w, h, bb.transY);
                    ctx.restore();
                    startVisibleCol = -1;
                }
            }
        }
        if (startVisibleCol !== -1) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(startVisibleCol, startY, endX - startVisibleCol, h);
            ctx.clip();
            bb.renderFn(ctx, startX, startY, w, h, bb.transY);
            ctx.restore();
        }
    }
    
    // 3. Render dynamic glowing retro mini-map HUD on top right
    const mapScale = 2.4; // compact cells
    const offsetX = canvasW - gridSize * mapScale - 6;
    const offsetY = 6;
    
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = '#0f0f0c';
    ctx.fillRect(offsetX - 2, offsetY - 2, gridSize * mapScale + 4, gridSize * mapScale + 4);
    ctx.strokeStyle = '#33332a';
    ctx.lineWidth = 1;
    ctx.strokeRect(offsetX - 2, offsetY - 2, gridSize * mapScale + 4, gridSize * mapScale + 4);
    
    // Render maze layouts
    for (let my = 0; my < gridSize; my++) {
        for (let mx = 0; mx < gridSize; mx++) {
            if (maze[my]?.[mx] === 1) {
                ctx.fillStyle = '#ebdca5'; // Pale yellow Wall beige
                ctx.fillRect(offsetX + mx * mapScale, offsetY + my * mapScale, mapScale, mapScale);
            }
        }
    }
    
    // Draw Exit Green
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(offsetX + (gridSize - 2) * mapScale, offsetY + (gridSize - 2) * mapScale, mapScale, mapScale);
    
    // Draw Clue Walls (flickering cyan pulses on radar terminal screen)
    ctx.fillStyle = Math.random() > 0.85 ? '#06b6d4' : 'transparent';
    for (const cw of clueWallsRef.current) {
        ctx.fillRect(offsetX + cw.x * mapScale, offsetY + cw.y * mapScale, mapScale, mapScale);
    }
    
    // Draw Ghost Red
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(offsetX + (smoothE.x - 0.5) * mapScale, offsetY + (smoothE.y - 0.5) * mapScale, mapScale, mapScale);
    
    // Draw Player Dot Yellow
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(offsetX + p.x * mapScale, offsetY + p.y * mapScale, mapScale * 0.72, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw tiny Direction vector arrow
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(offsetX + p.x * mapScale, offsetY + p.y * mapScale);
    ctx.lineTo(offsetX + (p.x + p.dirX * 1.5) * mapScale, offsetY + (p.y + p.dirY * 1.5) * mapScale);
    ctx.stroke();
    
    ctx.restore();
  };

  // Mobile movement controllers mapping helper
  const startMoving = (key: string) => {
    keysRef.current[key] = true;
  };
  const stopMoving = (key: string) => {
    keysRef.current[key] = false;
  };

  // High-tech Radar crafted sweep
  const handleCraft = useCallback(() => {
    setRadarPing(true);
    setTimeout(() => setRadarPing(false), 900);
    
    const pX = player3DRef.current.x;
    const pY = player3DRef.current.y;
    const e = smoothEntityPosRef.current;
    
    const distanceToBeast = Math.hypot(pX - e.x, pY - e.y).toFixed(1);
    
    const exitX = gridSize - 1.5;
    const exitY = gridSize - 1.5;
    const dx = exitX - pX;
    const dy = exitY - pY;
    
    let compassDir = 'UNKNOWN';
    if (Math.abs(dx) > Math.abs(dy)) {
        compassDir = dx > 0 ? 'EAST' : 'WEST';
    } else {
        compassDir = dy > 0 ? 'SOUTH' : 'NORTH';
    }
    
    const statusLabel = monsterState === 'chase' ? 'BEAST STATUS: CHASING' : 'BEAST STATUS: PATROLLING';
    setRadarText(`BEAST RANGE: ${distanceToBeast}m | G-EXIT: ${compassDir} | ${statusLabel}`);
  }, [gridSize, monsterState]);

  return (
    <div className="w-full h-screen bg-[#0c0c0c] flex flex-col font-mono text-[#e5e5e5] overflow-hidden select-none">
      <style>{`
        @keyframes flicker {
            0% { opacity: 0.98; }
            4% { opacity: 0.88; }
            10% { opacity: 0.99; }
            14% { opacity: 0.92; }
            50% { opacity: 0.99; }
            53% { opacity: 0.65; }
            56% { opacity: 0.99; }
        }
        .flicker { animation: flicker 4s infinite; }
      `}</style>

      {/* Header Info */}
      <header className="h-16 bg-[#1a1a1a] border-b-4 border-[#333] flex items-center justify-between px-8 z-20">
        <div className="flex flex-col">
            <span className="text-[10px] uppercase text-[#888] tracking-widest font-bold">STATE</span>
            <span className={`text-xl font-bold ${gameState === 'won' || gameState === 'won_secret' ? 'text-green-500 animate-bounce' : gameState === 'lost' ? 'text-red-500' : gameState === 'cleared' ? 'text-yellow-500 animate-pulse' : 'text-[#d1b14a]'}`}>
                {gameState === 'playing' ? `LEVEL ${level} - THE LOBBY` : gameState === 'won_secret' ? 'SLIPPED OUT' : gameState.toUpperCase()}
            </span>
        </div>
        {gameState === 'playing' && (
          <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase text-[#888] tracking-widest font-bold">PROGRESS</span>
              <span className="text-sm font-bold text-[#d1b14a] font-mono">
                  Level {level} / 5
              </span>
          </div>
        )}
      </header>

      {/* Main Video Viewport */}
      <main className="relative flex-1 bg-[#15140e] overflow-hidden flex items-center justify-center flicker p-2">
        {/* Atmosphere scanline overlay and CRT vibes */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.12)_50%),linear-gradient(90deg,rgba(255,0,0,0.025),rgba(0,255,0,0.01),rgba(0,0,255,0.025))] bg-[length:100%_3px,3px_100%] z-50"></div>
        <div className="absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.95)] pointer-events-none z-10"></div>

        {gameState === 'playing' ? (
          <div className="relative flex items-center justify-center w-full h-full max-h-[85%] md:max-h-[95%]">
            <canvas 
                ref={canvasRef}
                width={canvasW}
                height={canvasH}
                className="w-full max-w-[480px] aspect-[4/3] max-h-full bg-black border-4 border-[#333] shadow-[0_0_40px_rgba(0,0,0,0.85)] [image-rendering:pixelated]"
            />
          </div>
        ) : gameState === 'cleared' ? (
            <div className="z-40 text-center p-8 bg-[#1a1a1a]/95 border-4 border-[#444] max-w-sm animate-pulse shadow-[0_0_50px_rgba(0,0,0,0.9)]">
                <h1 className="text-3xl font-extrabold mb-2 text-[#d1b14a]">LEVEL {level} ESCAPED</h1>
                <p className="text-sm text-green-500 font-bold mb-4">Descending Deeper Into LEVEL {level + 1}...</p>
                <div className="text-[10px] text-[#888] font-mono leading-relaxed uppercase tracking-wider text-left border-t border-[#333] pt-3">
                    Grid Expansion: {15 + (level + 1) * 2}x{15 + (level + 1) * 2}<br/>
                    Spotlight / Flashlight Range: Reduced<br/>
                    Beast Locomotion Velocity: Increased
                </div>
            </div>
        ) : (
            <div className="z-40 text-center p-8 bg-[#1a1a1a]/95 border-4 border-[#444] max-w-sm shadow-[0_0_50px_rgba(0,0,0,0.95)]">
                <h1 className="text-4xl font-extrabold mb-4 uppercase tracking-widest text-[#d1b14a] animate-pulse">
                    {gameState === 'intro' ? 'BACKROOMS 3D' : gameState === 'won' ? 'ESCAPED!' : gameState === 'won_secret' ? 'SLIPPED OUT!' : 'CAUGHT!'}
                </h1>
                
                {gameState === 'intro' && (
                    <p className="mb-6 text-sm text-gray-400 leading-relaxed">
                        Explore the procedurally generated corridors in raw 3D. 
                        Survive 5 depths of constant horror. Collect signal telemetry and find the emerald gateways.
                    </p>
                )}
                
                {gameState === 'won' && (
                    <p className="mb-6 text-sm text-green-500 font-bold leading-relaxed">
                        COGNITIVE LIMIT REACHED! YOU CONQUERED ALL 5 LEVELS AND DISCOVERED THE VOID GATEWAY OUT OF THE LOBBY!
                    </p>
                )}
                
                {gameState === 'won_secret' && (
                    <p className="mb-6 text-sm text-[#eab308] font-bold leading-relaxed uppercase">
                        DIMENSIONAL ANOMALY TRIPPED!<br/>
                        You walked directly into a golden shimmering hollow partition wall and slipped out of the Backrooms matrix entirely! You safely returned to your desk chair. You are free!
                    </p>
                )}
                
                {gameState === 'lost' && (
                    <p className="mb-6 text-sm text-red-500 font-bold leading-relaxed">
                        CAUGHT BY THE BEAST AT D-LEVEL {level}!<br/>
                        Your vital diagnostics went offline. Wanna try again?
                    </p>
                )}
                
                <div className="flex flex-col gap-4">
                    <button onClick={resetGame} className="flex items-center justify-center gap-2 bg-[#d1b14a] text-black font-bold py-3 px-6 hover:bg-[#b89b41] active:scale-95 transition-transform cursor-pointer">
                        <Play className="w-5 h-5"/>
                        {gameState === 'intro' ? 'Enter Labyrinth' : 'Reboot Diagnostics'}
                    </button>
                </div>
            </div>
        )}
      </main>

      {/* Control Station Panel */}
      {gameState === 'playing' && (
      <footer className="h-32 md:h-24 bg-[#1a1a1a] border-t-4 border-[#333] flex items-center justify-between px-6 z-20 transition-all select-none col-span-2">
        {/* Left Grid: Directional Pad for Mobile, helpful instructions for Desktop */}
        <div className="flex items-center">
            {/* Touch Arrow Buttons (Disabled on desktops to conserve space) */}
            <div className="relative w-28 h-28 md:hidden flex items-center justify-center">
                <button 
                    onMouseDown={() => startMoving('arrowup')}
                    onMouseUp={() => stopMoving('arrowup')}
                    onMouseLeave={() => stopMoving('arrowup')}
                    onTouchStart={(e) => { e.preventDefault(); startMoving('arrowup'); }}
                    onTouchEnd={(e) => { e.preventDefault(); stopMoving('arrowup'); }}
                    className="absolute top-0 w-9 h-9 bg-[#333] border-2 border-[#444] rounded flex items-center justify-center text-white active:bg-[#d1b14a] active:text-black touch-manipulation text-base font-bold select-none cursor-pointer"
                    aria-label="Walk Forward"
                >
                    ▲
                </button>
                <button 
                    onMouseDown={() => startMoving('arrowleft')}
                    onMouseUp={() => stopMoving('arrowleft')}
                    onMouseLeave={() => stopMoving('arrowleft')}
                    onTouchStart={(e) => { e.preventDefault(); startMoving('arrowleft'); }}
                    onTouchEnd={(e) => { e.preventDefault(); stopMoving('arrowleft'); }}
                    className="absolute left-0 w-9 h-9 bg-[#333] border-2 border-[#444] rounded flex items-center justify-center text-white active:bg-[#d1b14a] active:text-black touch-manipulation text-base font-bold select-none cursor-pointer"
                    aria-label="Steer Left"
                >
                    ◀
                </button>
                <div className="w-9 h-9 bg-[#222] border border-[#333] rounded flex items-center justify-center text-[10px] text-gray-600 font-mono select-none">
                    ┼
                </div>
                <button 
                    onMouseDown={() => startMoving('arrowright')}
                    onMouseUp={() => stopMoving('arrowright')}
                    onMouseLeave={() => stopMoving('arrowright')}
                    onTouchStart={(e) => { e.preventDefault(); startMoving('arrowright'); }}
                    onTouchEnd={(e) => { e.preventDefault(); stopMoving('arrowright'); }}
                    className="absolute right-0 w-9 h-9 bg-[#333] border-2 border-[#444] rounded flex items-center justify-center text-white active:bg-[#d1b14a] active:text-black touch-manipulation text-base font-bold select-none cursor-pointer"
                    aria-label="Steer Right"
                >
                    ▶
                </button>
                <button 
                    onMouseDown={() => startMoving('arrowdown')}
                    onMouseUp={() => stopMoving('arrowdown')}
                    onMouseLeave={() => stopMoving('arrowdown')}
                    onTouchStart={(e) => { e.preventDefault(); startMoving('arrowdown'); }}
                    onTouchEnd={(e) => { e.preventDefault(); stopMoving('arrowdown'); }}
                    className="absolute bottom-0 w-9 h-9 bg-[#333] border-2 border-[#444] rounded flex items-center justify-center text-white active:bg-[#d1b14a] active:text-black touch-manipulation text-base font-bold select-none cursor-pointer"
                    aria-label="Walk Backward"
                >
                    ▼
                </button>
            </div>
            
            {/* Desktop Keyboard controls panel (Only on desktop) */}
            <div className="hidden md:flex flex-col gap-1 font-mono">
                <span className="text-[10px] uppercase text-[#888] tracking-widest font-bold">STEERING CONTROLS</span>
                <div className="flex gap-2 items-center text-xs">
                    <span className="px-1.5 py-0.5 bg-[#333] border border-[#444] rounded text-[#d1b14a] font-bold">W</span>
                    <span className="px-1.5 py-0.5 bg-[#333] border border-[#444] rounded text-[#d1b14a] font-bold">A</span>
                    <span className="px-1.5 py-0.5 bg-[#333] border border-[#444] rounded text-[#d1b14a] font-bold">S</span>
                    <span className="px-1.5 py-0.5 bg-[#333] border border-[#444] rounded text-[#d1b14a] font-bold">D</span>
                    <span className="text-gray-600">or</span>
                    <span className="px-1.5 py-0.5 bg-[#333] border border-[#444] rounded text-[#d1b14a] font-bold">▲ ▼ ◀ ▶</span>
                    <span className="text-gray-400 font-mono text-[10px] ml-1">Explore Labyrinth CORRIDORS</span>
                </div>
            </div>
        </div>

        {/* Central Terminal Display Screen */}
        <div className="flex-1 max-w-xs md:max-w-sm mx-3 bg-[#11110f] border border-[#302c1f] rounded p-2 h-20 md:h-16 flex flex-col justify-between font-mono text-[9px] text-[#a99042] shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between text-[7px] text-gray-500 border-b border-[#222] pb-0.5 uppercase tracking-wider font-bold">
                <span>SYSTEM SCANNER v1.07</span>
                <span className={radarPing ? "text-red-500 animate-ping" : "text-green-600 animate-pulse"}>
                    {radarPing ? "ACTIVE SWEEPING..." : "ONLINE"}
                </span>
            </div>
            <div className={`text-center font-extrabold text-[#d1b14a] text-xs uppercase tracking-wide truncate ${radarPing ? 'animate-bounce' : ''}`}>
                {radarText}
            </div>
            <div className="text-[8px] text-gray-600 flex justify-between font-bold">
                <span>COORD: S-{playerPos.x} E-{playerPos.y}</span>
                <span>STATUS: LEVEL_L-{level}</span>
            </div>
        </div>

        {/* Right Radar Sweep Command Button */}
        <div className="flex flex-col items-center justify-center">
            <button 
                onClick={handleCraft}
                className="w-14 h-14 md:w-12 md:h-12 bg-[#333] border-2 border-[#d1b14a] rounded-full flex flex-col items-center justify-center text-white active:bg-[#d1b14a] active:text-black transition-colors select-none font-mono text-[9px] font-extrabold hover:shadow-[0_0_15px_rgba(209,177,74,0.45)] cursor-pointer"
            >
                <Radio className="w-4 h-4 text-[#d1b14a] mb-0.5" />
                RADAR
            </button>
        </div>
      </footer>
      )}
    </div>
  );
}
