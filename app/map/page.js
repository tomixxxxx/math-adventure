'use client';
import { useGame } from '../lib/game-context';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getTopicName } from '../lib/topic-names';
import { CHARMS, MATERIALS, STAGE_CONFIG, UPGRADE_CONFIG, CURRICULUM, getStageConfig, getDropSource } from '../lib/game-data';

// Helper to generate positions for N stages in a zigzag upward pattern
const generatePositions = (count) => {
  const positions = [];
  for (let i = 0; i < count; i++) {
    const zigzagRow = Math.floor(i / 3);
    const col = i % 3;

    // Zigzag: even rows L->R (20, 50, 80), odd rows R->L (80, 50, 20)
    let x = zigzagRow % 2 === 0 ? 25 + (col * 25) : 75 - (col * 25);
    x += (Math.random() * 6 - 3);

    positions.push({ x, row: zigzagRow, isBoss: false });
  }
  // Set last one as boss
  if (positions.length > 0) {
    const last = positions[positions.length - 1];
    last.isBoss = true;
    last.x = 50;
  }
  return positions;
};

import { Suspense } from 'react';

function MapContent() {
  const { saveData, isLoaded, equipItem, unequipItem, updateHp } = useGame();
  const router = useRouter();
  const searchParams = useSearchParams();
  const worldId = parseInt(searchParams.get('world') || '1');
  const grade = saveData?.grade || 1;

  const [showEquip, setShowEquip] = useState(false);
  const [calculatedStats, setCalculatedStats] = useState({ atk: 0, def: 0 });
  const currentGradeStages = saveData?.unlockedStages || [1];

  // --- Curriculum Logic ---
  const gradePlan = CURRICULUM[grade] || CURRICULUM[1];
  const worldInfo = gradePlan.find(w => w.world === worldId) || gradePlan[0];

  const startStage = worldInfo.start;
  const endStage = worldInfo.end;
  const totalStages = endStage - startStage + 1;

  // Generate dynamic positions based on stage count
  const [stagePositions, setStagePositions] = useState([]);
  useEffect(() => {
    setStagePositions(generatePositions(totalStages));
  }, [totalStages]);

  // Layout Constants
  const ROW_HEIGHT = 130;  // Pixels per row
  const BOTTOM_PAD = 150;  // Pixels from bottom for first row
  const TOP_PAD = 120;     // Pixels buffer at top

  // Calculate total map height required
  const maxRow = stagePositions.length > 0 ? stagePositions[stagePositions.length - 1].row : 0;
  const mapHeight = (maxRow * ROW_HEIGHT) + BOTTOM_PAD + TOP_PAD;

  const stages = stagePositions.map((pos, i) => {
    const id = startStage + i;
    const config = getStageConfig(grade, id);

    // Calculate Y position (Pixel from TOP)
    // row 0 is at bottom
    // y = mapHeight - (row * ROW_HEIGHT + BOTTOM_PAD)
    const y = mapHeight - (pos.row * ROW_HEIGHT + BOTTOM_PAD);

    return {
      ...pos,
      id: id,
      name: config.name,
      rawConfig: config,
      // Override y with pixel value
      y: y
    };
  });

  useEffect(() => {
    if (isLoaded && !saveData) {
      router.push('/');
    } else if (isLoaded && saveData && saveData.currentHp < saveData.maxHp) {
      updateHp(saveData.maxHp);
    }
  }, [isLoaded, saveData, router, updateHp]);

  useEffect(() => {
    if (saveData) {
      let atk = 20 + (saveData.level * 5);
      let def = 0;
      saveData.equipment.forEach(cObj => {
        if (cObj && UPGRADE_CONFIG[cObj.id]) {
          const config = UPGRADE_CONFIG[cObj.id][cObj.level];
          if (config.effect.atk) atk += config.effect.atk;
          if (config.effect.def) def += config.effect.def;
        }
      });
      setCalculatedStats({ atk, def });
    }
  }, [saveData]);

  if (!isLoaded) return <div>Loading...</div>;

  const handleEquip = (slotIndex, charmObj) => {
    equipItem(slotIndex, charmObj);
  };

  const handleUnequip = (slotIndex) => {
    unequipItem(slotIndex);
  };

  const getBackground = () => {
    if (worldId === 1) return `url('/forest_bg.png')`;
    if (worldId === 2) return `url('/cave_bg.png')`;
    if (worldId === 3) return `url('/volcano_bg.png')`;
    return '#111';
  };

  return (
    <div className="map-container" style={{ backgroundImage: getBackground(), height: '100vh', overflowY: 'auto', overflowX: 'hidden' }}>
      <header className="map-header">
        <div className="stats-container">
          <div className="stat-box">
            <button className="btn btn-sm" onClick={() => router.push('/world')}>🌎 ワールド</button>
            <div className="level-label">Lv.{saveData.level}</div>
          </div>
          <div className="stat-box">
            <div className="bar-wrapper hp">
              <div className="bar-fill hp-fill" style={{ width: `${(saveData.currentHp / saveData.maxHp) * 100}%` }}></div>
              <span className="bar-text">HP {saveData.currentHp}/{saveData.maxHp}</span>
            </div>
          </div>
          <div className="stat-box gold-box">💰 {saveData.gold}G</div>
        </div>

        <div className="header-actions">
          <button className="btn btn-sm action" onClick={() => setShowEquip(true)}>🎒 そうび</button>
          <button className="btn btn-sm action" onClick={() => router.push('/shop')}>🛒 お店</button>
        </div>
      </header>

      <div className="world-label-fixed">World {worldId}: {worldInfo.name}</div>

      {/* Scrollable Map Area */}
      <div className="map-scroll-content" style={{ height: `${mapHeight}px`, position: 'relative', marginTop: '80px', paddingBottom: '100px' }}>

        {worldId > 1 && (
          <button className="world-nav nav-left" onClick={() => router.push(`/map?world=${worldId - 1}`)}>◀ Prev</button>
        )}
        {currentGradeStages.some(id => id > endStage) && worldId < gradePlan.length && (
          <button className="world-nav nav-right" onClick={() => router.push(`/map?world=${worldId + 1}`)}>Next ▶</button>
        )}

        <svg className="map-lines">
          {stages.map((s, i) => {
            if (i === stages.length - 1) return null;
            const next = stages[i + 1];
            return (
              <line
                key={i}
                x1={`${s.x}%`} y1={`${s.y}px`}
                x2={`${next.x}%`} y2={`${next.y}px`}
                stroke="rgba(255,255,255,0.4)"
                strokeWidth="6"
                strokeDasharray="10,5"
              />
            );
          })}
        </svg>

        {stages.map(stage => {
          const isUnlocked = currentGradeStages.includes(stage.id);
          const config = stage.rawConfig;
          const enemies = config?.enemies ? config.enemies.map(e => e.name).join(' ') : '';
          const shortEnemies = enemies.length > 15 ? enemies.substring(0, 15) + '...' : enemies;
          const topicName = config?.topic || '';

          return (
            <div
              key={stage.id}
              className={`map-node ${isUnlocked ? 'unlocked' : 'locked'} ${stage.isBoss ? 'boss' : ''}`}
              style={{ left: `${stage.x}%`, top: `${stage.y}px` }}
              onClick={() => isUnlocked && router.push(`/battle/${stage.id}`)}
            >
              <div className="node-icon">
                {stage.id}
              </div>
              <div className="node-info-panel">
                <div className="node-label">{stage.name}</div>
                <div className="node-topic">{topicName}</div>
                {isUnlocked && <div className="node-enemies">👾 {shortEnemies}</div>}
              </div>
            </div>
          );
        })}
      </div>

      {showEquip && (
        <div className="modal-overlay" onClick={() => setShowEquip(false)}>
          <div className="modal-content equip-modal" onClick={e => e.stopPropagation()}>
            <h2>装備（お守り）</h2>
            <div className="slots-row">
              {[0, 1].map(i => (
                <div key={i} className="equip-slot">
                  <div className="slot-label">スロット {i + 1}</div>
                  {saveData.equipment[i] ? (
                    <div className="equipped-item">
                      <div className="item-icon">🧿</div>
                      <div>{CHARMS[saveData.equipment[i].id]?.name} Lv.{saveData.equipment[i].level}</div>
                      <button className="btn-xs" onClick={() => handleUnequip(i)}>はずす</button>
                    </div>
                  ) : (
                    <div className="empty-slot">なし</div>
                  )}
                </div>
              ))}
            </div>

            <h3>もっているお守り</h3>
            <div className="inventory-list">
              {saveData.inventoryCharms && saveData.inventoryCharms.length > 0 ? (
                saveData.inventoryCharms.map((cObj, idx) => (
                  <div key={idx} className="inv-item">
                    <div className="charm-info">
                      <span className="charm-name">{CHARMS[cObj.id]?.name} Lv.{cObj.level}</span>
                      <span className="charm-effect-row">{formatEffect(UPGRADE_CONFIG[cObj.id]?.[cObj.level]?.effect)}</span>
                    </div>
                    <div className="equip-actions">
                      <button onClick={() => handleEquip(0, cObj)}>装備1</button>
                      <button onClick={() => handleEquip(1, cObj)}>装備2</button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-items">お守りを持っていません。<br />お店で作りましょう！</p>
              )}
            </div>

            <h3>もっている素材</h3>
            <div className="inventory-list materials-list">
              {Object.keys(saveData.materials).length > 0 ? (
                Object.entries(saveData.materials).map(([mid, amount]) => (
                  amount > 0 && (
                    <div key={mid} className="inv-item mat-item">
                      <div className="mat-info">
                        <div className="mat-main-row">
                          <span className="mat-name">{MATERIALS[mid]?.name || mid}</span>
                          <span className="mat-count">x{amount}</span>
                        </div>
                        <span className="mat-source-detailed">{getDropSource(mid)}</span>
                      </div>
                    </div>
                  )
                ))
              ) : (
                <p className="no-items">素材を持っていません。</p>
              )}
            </div>

            <button className="btn btn-secondary close-btn" onClick={() => setShowEquip(false)}>とじる</button>
          </div>
        </div>
      )}

      <style jsx>{`
        .map-container {
          background-color: #111;
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          position: relative;
          color: white;
        }
        .world-label-fixed {
            position: fixed; top: 90px; left: 50%; transform: translateX(-50%);
            background: rgba(0,0,0,0.6); padding: 5px 20px; border-radius: 20px;
            border: 1px solid #fbbf24;
            font-weight: bold; color: gold; font-size: 1.2rem; white-space: nowrap; z-index: 150;
            text-shadow: 0 2px 4px black;
            pointer-events: none; /* Let clicks pass through to map if needed */
        }

        .map-header {
          position: fixed; 
          top: 0; left: 0; right: 0; 
          padding: 1rem;
          padding-top: max(env(safe-area-inset-top), 20px);
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(5px);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          z-index: 100;
        }
        .stats-container {
           display: flex;
           flex-direction: column;
           gap: 0.5rem;
           width: 100%;
           max-width: 300px;
        }
        .stat-box {
           display: flex;
           align-items: center;
           gap: 0.5rem;
           font-weight: bold;
           color: white;
        }
        .level-label {
           background: #444;
           padding: 2px 6px;
           border-radius: 4px;
           font-size: 0.9rem;
        }
        .bar-wrapper {
           flex: 1;
           height: 18px;
           background: #333;
           border-radius: 9px;
           overflow: hidden;
           position: relative;
           border: 1px solid #555;
           min-width: 100px; /* Prevent too small */
        }
        .bar-fill { height: 100%; border-radius: 9px; }
        .exp-fill { background: linear-gradient(90deg, #3b82f6, #60a5fa); }
        .hp-fill { background: linear-gradient(90deg, #22c55e, #4ade80); }
        .bar-text {
           position: absolute;
           top: 0; left: 0; right: 0; bottom: 0;
           display: flex; align-items: center; justify-content: center;
           font-size: 0.7rem; text-shadow: 0 0 4px black; color: white;
        }
        .gold-box { color: #fbbf24; }

        .header-actions {
            display: flex;
            gap: 0.5rem;
        }
        .btn-sm {
          padding: 0.5rem 1rem;
          background: var(--accent);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: bold;
          white-space: nowrap;
          min-width: 90px;
          display: flex; align-items: center; justify-content: center;
        }
        .map-area { width: 100%; height: 100%; position: relative; }
        .map-lines { width: 100%; height: 100%; position: absolute; top: 0; left: 0; pointer-events: none; z-index: 1; }
        .map-node {
          position: absolute;
          transform: translate(-50%, -50%);
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.2s;
          z-index: 10;
        }
        .map-node:hover { transform: translate(-50%, -50%) scale(1.15); z-index: 20; }
        
        .node-icon {
          width: 54px; height: 54px; border-radius: 50%;
          background: #444; display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; font-weight: 800; color: white;
          border: 4px solid #fff; 
          box-shadow: 0 4px 15px rgba(0,0,0,0.6);
          position: relative; z-index: 2;
          text-shadow: 0 2px 2px black;
        }
        .unlocked .node-icon { 
            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
            border-color: #93c5fd;
        }
        .boss .node-icon { 
            width: 76px; height: 76px; 
            background: linear-gradient(135deg, #ef4444, #b91c1c); 
            border-color: #fca5a5;
        }
        .locked .node-icon {
            background: #374151;
            border-color: #6b7280;
            color: #9ca3af;
        }
        .locked { opacity: 0.7; cursor: not-allowed; filter: grayscale(0.8); }

        .node-info-panel {
            background: rgba(0,0,0,0.7);
            padding: 4px 8px;
            border-radius: 6px;
            margin-top: 5px;
            text-align: center;
            backdrop-filter: blur(4px);
            border: 1px solid rgba(255,255,255,0.1);
        }
        .node-label { font-size: 0.8rem; font-weight: bold; color: white; white-space: nowrap; }
        .node-topic { font-size: 0.7rem; color: #bae6fd; font-weight: bold; white-space: normal; line-height: 1.1; margin: 2px 0; max-width: 140px; }
        .node-enemies { font-size: 0.6rem; color: #fbbf24; margin-top: 2px; max-width: 120px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .world-nav {
            position: absolute; top: 50%; transform: translateY(-50%);
            background: rgba(0,0,0,0.6); color: white; border: 2px solid #555;
            padding: 1rem; cursor: pointer; z-index: 50; border-radius: 8px;
            font-size: 1.2rem; transition: all 0.2s;
            backdrop-filter: blur(4px);
        }
        .world-nav:hover { background: rgba(0,0,0,0.8); border-color: #3b82f6; transform: translateY(-50%) scale(1.1); }
        .nav-left { left: 1rem; position: fixed; }
        .nav-right { right: 1rem; position: fixed; }

        .modal-overlay {
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.8);
            display: flex; align-items: center; justify-content: center;
            z-index: 200;
        }
        .modal-content {
            background: #1f2937; padding: 2rem; border-radius: 12px;
            width: 95%; max-width: 500px;
            text-align: center;
            border: 2px solid #4ade80;
            max-height: 90vh; overflow-y: auto;
        }
        .slots-row {
            display: flex; gap: 1rem; justify-content: center; margin: 1.5rem 0;
        }
        .equip-slot {
            width: 130px; height: 150px; background: #374151;
            border: 2px dashed #6b7280; border-radius: 8px;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            padding: 10px;
        }
        .slot-label { font-size: 0.8rem; color: #9ca3af; margin-bottom: 0.5rem; }
        .empty-slot { color: #6b7280; }
        .equipped-item {
            display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 0.85rem;
        }
        .item-icon { font-size: 2rem; }
        .btn-xs { font-size: 0.75rem; padding: 4px 8px; background: #ef4444; border: none; border-radius: 4px; cursor: pointer; color: white; margin-top: 5px; }
        
        .inventory-list {
            max-height: 180px;
            overflow-y: auto;
            background: #111827;
            padding: 0.5rem;
            border-radius: 8px;
            margin-bottom: 1rem;
        }
        .inv-item {
            display: flex; justify-content: space-between; align-items: center;
            padding: 10px; border-bottom: 1px solid #374151; font-size: 0.9rem;
        }
        .equip-actions button {
            font-size: 0.7rem; margin-left: 4px;
            background: #2563eb; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer; color: white;
        }
        .no-items { color: #6b7280; font-size: 0.9rem; }
        .charm-info { display: flex; flex-direction: column; text-align: left; }
        .charm-name { font-weight: bold; }
        .charm-effect-row { font-size: 0.7rem; color: #fbbf24; margin-top: 2px; }
        .equip-actions { display: flex; gap: 4px; }
        .mat-item { align-items: flex-start; padding: 12px; }
        .mat-main-row { display: flex; justify-content: space-between; width: 100%; align-items: center; margin-bottom: 4px; }
        .mat-name { font-weight: bold; font-size: 1rem; color: #fff; }
        .mat-count { font-weight: bold; color: #fbbf24; font-size: 1.1rem; }
        .mat-source-detailed { font-size: 0.75rem; color: #9ca3af; line-height: 1.4; display: block; border-left: 2px solid #3b82f6; padding-left: 8px; margin-top: 4px; }
        .close-btn { margin-top: 1rem; width: 100%; padding: 0.8rem; font-weight: bold; }
      `}</style>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense fallback={<div>Loading map...</div>}>
      <MapContent />
    </Suspense>
  );
}
