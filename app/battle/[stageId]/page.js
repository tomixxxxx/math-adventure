'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useGame } from '../../lib/game-context';
import { generateProblem } from '../../lib/math-engine';
import { CHARMS, STAGE_CONFIG, MATERIALS, ITEMS, DROPS, UPGRADE_CONFIG, getStageConfig } from '../../lib/game-data';

const ENEMY_ICONS = {
    "スライム": "💧", "おおきなスライム": "🔵",
    "森のコウモリ": "🦇", "フォレストウルフ": "🐺",
    "ロッククラブ": "🦀", "アクアゴーレム": "🗿",
    "アイアンビートル": "🪲", "アーマーリザード": "🦎",
    "塔の番人": "💂", "ベビーヒドラ": "🐍",
    "ダークバット": "🦇", "ケーブスパイダー": "🕷️",
    "マッドスライム": "🦠", "ポイズントード": "🐸",
    "遺跡の兵士": "💂", "ガーディアン": "🛡️",
    "マグマスライム": "🔥", "ラヴァゴーレム": "🌋",
    "ドラゴンナイト": "⚔️", "算数ドラゴン": "🐉",
    "迷いの精霊": "👻", "エント": "🌳",
    "ミストウルフ": "🐺", "ホワイトベア": "🐻‍❄️",
    "ポイズンフラワー": "🌺", "マンドラゴラ": "🌱",
    "ワイルドボア": "🐗", "グリフォン": "🦅",
    "ゴースト": "👻", "ヴァンパイア": "🧛",
    "クリスタルクラブ": "💎", "ジュエルイーター": "👾",
    "水龍の子供": "🐉", "クラーケン": "🦑",
    "ファイアバット": "🦇", "イフリート": "🔥",
    "マジックアーマー": "🤖", "アークデーモン": "👿",
    "ダークナイト": "👺", "真・算数ドラゴン": "🐲",
    "サンドスコーピオン": "🦂", "ヒートスピリット": "👻", "マグマワーム": "🐛",
    "スカイフィッシュ": "🐟", "ライバル勇者": "🤺", "サンダークラウド": "⚡",
    "ゲートキーパー": "💂", "ワイバーン": "🐉", "ベビードラゴン": "🐲",
    "リビングアーマー": "🛡️", "リッチ": "🧙", "デュラハン": "🏇",
    "ヘルハウンド": "🐕", "ホーリードラゴン": "✨"
};

// Canvas-based Image Component to remove white background (Flood Fill)
const TransparentImage = ({ src, alt, className }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !src) return;

        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = src;
        img.crossOrigin = "Anonymous";

        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;

            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            const width = canvas.width;
            const height = canvas.height;

            // Helper to check if pixel is white-ish
            const isWhite = (idx) => {
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];
                // Slightly lower threshold to catch more "almost white" edges
                return r > 230 && g > 230 && b > 230;
            };

            // Use a typed array for visited (0: unvisited, 1: visited)
            const visited = new Uint8Array(width * height);
            const stack = []; // Stack for DFS (faster than queue shift)

            // Start from corners (0,0) and (width-1, 0) etc to catch background
            if (isWhite(0)) {
                stack.push(0);
                visited[0] = 1;
            }

            while (stack.length > 0) {
                const idx = stack.pop();
                const x = idx % width;
                const y = Math.floor(idx / width);
                const dataIdx = idx * 4;

                // Make transparent
                data[dataIdx + 3] = 0;

                // Neighbors
                const neighbors = [
                    { nx: x + 1, ny: y },
                    { nx: x - 1, ny: y },
                    { nx: x, ny: y + 1 },
                    { nx: x, ny: y - 1 }
                ];

                for (const { nx, ny } of neighbors) {
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        const nIdx = ny * width + nx;
                        if (visited[nIdx] === 0) {
                            if (isWhite(nIdx * 4)) {
                                visited[nIdx] = 1;
                                stack.push(nIdx);
                            }
                        }
                    }
                }
            }

            ctx.putImageData(imageData, 0, 0);
        };
    }, [src]);

    return <canvas ref={canvasRef} className={className} title={alt} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />;
};

export default function BattlePage() {
    const router = useRouter();
    const { saveData, addExp, addGold, addSpecial, resetSpecial, updateHp, unlockStage, useItem, isLoaded, addMaterial } = useGame();

    const [prevLevel, setPrevLevel] = useState(null);
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [levelUpData, setLevelUpData] = useState({
        oldLvl: 1, newLvl: 1,
        oldHp: 100, newHp: 100,
        oldAtk: 20, newAtk: 20
    });
    const [drops, setDrops] = useState([]);

    // New States for Feedback
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [wrongAnswers, setWrongAnswers] = useState([]);
    const [showReview, setShowReview] = useState(false);

    const [battleBuffs, setBattleBuffs] = useState({ atk: 0, def: 0, luck: 0, crit: 0 }); // Temporary battle buffs

    const getPlayerStats = () => {
        let atk = 20 + (saveData.level * 5);
        let def = Math.floor(saveData.level / 2);
        let luck = 0;
        let crit = 5; // Base 5% crit
        let goldMod = 1.0;
        let expMod = 1.0;
        let regenMin = 0;
        let regenMax = 0;


        saveData.equipment.forEach(cObj => {
            if (cObj && UPGRADE_CONFIG[cObj.id]) {
                const config = UPGRADE_CONFIG[cObj.id][cObj.level];
                if (!config) return;

                const eff = config.effect;
                if (eff.atk) atk += eff.atk;
                if (eff.def) def += eff.def;
                if (eff.luck) luck += eff.luck;
                if (eff.crit) crit += eff.crit;
                if (eff.gold) goldMod += (eff.gold / 100);
                if (eff.exp) expMod += (eff.exp / 100);
                if (eff.regen) {
                    regenMin += eff.regen.min;
                    regenMax += eff.regen.max;
                }
            }
        });

        // Add Battle Buffs
        atk += battleBuffs.atk || 0;
        def += battleBuffs.def || 0;
        luck += battleBuffs.luck || 0;
        crit += battleBuffs.crit || 0;

        return { atk, def, luck, crit, goldMod, expMod, regen: { min: regenMin, max: regenMax } };
    };

    const handleGameOver = () => {
        const config = getStageConfig(saveData.grade, stageId);
        router.push('/map?world=' + config.world);
        updateHp(saveData.maxHp);
    };

    const handleRunAway = () => {
        const config = getStageConfig(saveData.grade, stageId);
        router.push(`/map?world=${config.world}`);
        updateHp(saveData.maxHp);
    };

    const params = useParams();

    const [problem, setProblem] = useState(null);
    const [enemies, setEnemies] = useState([]);
    const [targetIndex, setTargetIndex] = useState(0);
    const [turnState, setTurnState] = useState('player_turn');
    const [feedback, setFeedback] = useState(null);
    const [showItems, setShowItems] = useState(false);
    const [takingDamage, setTakingDamage] = useState(false);
    const [damageDisplay, setDamageDisplay] = useState(null);

    const stageId = params?.stageId ? parseInt(params.stageId) : 1;
    const isBoss = stageId % 5 === 0;

    const bgImage = isBoss
        ? 'linear-gradient(to bottom, #450a0a, #000000)'
        : stageId % 2 === 0
            ? 'linear-gradient(to bottom, #1e293b, #0f172a)'
            : 'linear-gradient(to bottom, #14532d, #052e16)'

    useEffect(() => {
        if (isLoaded && !saveData) {
            router.push('/');
            return;
        }
        if (isLoaded) {
            // Updated to use the new dynamic config function
            const { getStageConfig, ENEMY_IMAGES } = require('../../lib/game-data');
            const config = getStageConfig(saveData.grade || 1, stageId);

            let initEnemies = [];

            if (config && config.enemies) {
                initEnemies = config.enemies.map(e => ({
                    ...e,
                    // If e.img is a key in ENEMY_IMAGES, use that path, else fallback or use raw if it's a path
                    imagePath: ENEMY_IMAGES[e.img] || e.img,
                }));
            } else {
                // Fallback (Safe Mode)
                initEnemies = [{
                    name: 'Mystery Monster',
                    imagePath: ENEMY_IMAGES.slime,
                    hp: 50, maxHp: 50, power: 10, def: 1, id: 0
                }];
            }
            setEnemies(initEnemies);
            setTargetIndex(0);
            nextProblem();
        }
    }, [isLoaded, stageId]);

    // Regen Logic
    useEffect(() => {
        if (turnState === 'player_turn' && !showLevelUp && !showItems) {
            const stats = getPlayerStats();
            if (stats.regen.max > 0) {
                const heal = Math.floor(Math.random() * (stats.regen.max - stats.regen.min + 1)) + stats.regen.min;
                if (heal > 0 && saveData.currentHp < saveData.maxHp) {
                    updateHp(heal);
                    setDamageDisplay({ value: heal, type: 'heal' });
                    setTimeout(() => setDamageDisplay(null), 1000);
                }
            }
        }
    }, [turnState]);

    const nextProblem = () => {
        setProblem(generateProblem(saveData.grade, stageId));
        setSelectedAnswer(null); // Reset selection
    };

    const handleUseItem = (itemId) => {
        const itemInfo = ITEMS[itemId];
        if (saveData.items[itemId] > 0) {
            useItem(itemId);

            // Heal Effect
            if (itemInfo.effect.heal) {
                let healAmt = 0;
                if (itemInfo.effect.heal === 'max') {
                    healAmt = saveData.maxHp - saveData.currentHp;
                } else {
                    healAmt = itemInfo.effect.heal;
                }

                if (healAmt > 0) {
                    updateHp(healAmt);
                    setDamageDisplay({ value: healAmt, type: 'heal' });
                    setTimeout(() => setDamageDisplay(null), 1000);
                }
            }

            // SP Effect
            if (itemInfo.effect.sp) {
                const spAmt = itemInfo.effect.sp;
                addSpecial(spAmt);
                setDamageDisplay({ value: `${spAmt}% SP`, type: 'heal' });
                setTimeout(() => setDamageDisplay(null), 1000);
            }

            // Damage Effect (Bomb)
            if (itemInfo.effect.damage) {
                const dmg = itemInfo.effect.damage;
                let currentTarget = targetIndex;
                if (!enemies[currentTarget] || enemies[currentTarget].hp <= 0) {
                    currentTarget = enemies.findIndex(e => e.hp > 0);
                    if (currentTarget !== -1) setTargetIndex(currentTarget);
                }

                if (currentTarget !== -1) {
                    const newEnemies = [...enemies];
                    newEnemies[currentTarget] = {
                        ...newEnemies[currentTarget],
                        hp: Math.max(0, newEnemies[currentTarget].hp - dmg)
                    };
                    setEnemies(newEnemies);
                    setDamageDisplay({ value: dmg, type: 'enemy' });

                    if (newEnemies.every(e => e.hp <= 0)) {
                        setTimeout(processWin, 1000);
                        setShowItems(false);
                        return;
                    }
                }
                setTimeout(() => setDamageDisplay(null), 1000);
            }

            // Buff Effect
            if (itemInfo.effect.buff) {
                const buf = itemInfo.effect.buff;
                if (buf.stats) {
                    // Multi-stats
                    setBattleBuffs(prev => {
                        const next = { ...prev };
                        Object.entries(buf.stats).forEach(([s, v]) => {
                            next[s] = (next[s] || 0) + v;
                        });
                        return next;
                    });
                    setDamageDisplay({ value: 'STATUS UP!', type: 'heal' });
                } else {
                    // Single stat
                    const { stat, value } = buf;
                    setBattleBuffs(prev => ({
                        ...prev,
                        [stat]: (prev[stat] || 0) + value
                    }));
                    setDamageDisplay({ value: `${stat.toUpperCase()} UP!`, type: 'heal' });
                }
                setTimeout(() => setDamageDisplay(null), 1000);
            }

            setShowItems(false);
            setTurnState('enemy_turn');
        }
    };

    const handleAnswer = (ans) => {
        if (turnState !== 'player_turn') return;

        setSelectedAnswer(ans); // Highlight selected

        if (ans === problem.answer) {
            setFeedback('correct');

            let currentTarget = targetIndex;
            if (enemies[currentTarget] && enemies[currentTarget].hp <= 0) {
                currentTarget = enemies.findIndex(e => e.hp > 0);
                if (currentTarget !== -1) setTargetIndex(currentTarget);
            }
            if (!enemies[currentTarget] || enemies[currentTarget].hp <= 0) currentTarget = -1;

            const stats = getPlayerStats();
            const baseDmg = stats.atk;
            const variance = (Math.random() * 0.4) + 0.8;
            let damage = Math.floor(baseDmg * variance);

            // Critical Hit
            const isCrit = Math.random() * 100 < stats.crit;
            if (isCrit) {
                damage = Math.floor(damage * 1.3);
            }

            addSpecial(20);

            if (currentTarget !== -1) {
                setDamageDisplay({ value: damage, type: isCrit ? 'crit' : 'enemy' });
                const newEnemies = [...enemies];
                newEnemies[currentTarget] = {
                    ...newEnemies[currentTarget],
                    hp: Math.max(0, newEnemies[currentTarget].hp - damage)
                };
                setEnemies(newEnemies);

                setTimeout(() => setDamageDisplay(null), 1000);

                if (newEnemies.every(e => e.hp <= 0)) {
                    setTimeout(processWin, 1000);
                } else {
                    setTimeout(() => {
                        setTurnState('enemy_turn');
                        setFeedback(null);
                        nextProblem();
                    }, 1000); // 1s wait
                }
            } else {
                // Fallback if no target
                setTimeout(() => {
                    setTurnState('enemy_turn');
                    setFeedback(null);
                    nextProblem();
                }, 1000);
            }

        } else {
            setFeedback('incorrect');
            // ... (rest of handleAnswer unchanged)

            // Record Wrong Answer
            setWrongAnswers(prev => [...prev, {
                question: problem.question,
                wrongAns: ans,
                correctAns: problem.answer
            }]);

            setTimeout(() => {
                setFeedback(null);
                setTurnState('enemy_turn');
                nextProblem(); // Skip to next
            }, 1000);
        }
    };

    // Enemy Turn (Optimized Speed)
    useEffect(() => {
        if (turnState === 'enemy_turn') {
            const executeEnemyTurn = async () => {
                await new Promise(r => setTimeout(r, 200)); // Init wait

                const stats = getPlayerStats();
                let totalTurnDmg = 0;

                const attackers = enemies.filter(e => e.hp > 0);

                for (const enemy of attackers) {
                    const variance = (Math.random() * 0.4) + 0.8;
                    let dmg = Math.floor(enemy.power * variance);
                    dmg = Math.max(1, dmg - stats.def);

                    totalTurnDmg += dmg;

                    setTakingDamage(true);
                    updateHp(-dmg);
                    setDamageDisplay({ value: dmg, type: 'player' });

                    await new Promise(r => setTimeout(r, 500)); // Wait for hit

                    setDamageDisplay(null);
                    setTakingDamage(false);
                    await new Promise(r => setTimeout(r, 100)); // Gap
                }

                if (attackers.length > 0) addSpecial(10);

                if (saveData.currentHp - totalTurnDmg <= 0) {
                    setTurnState('lose');
                } else {
                    setTurnState('player_turn');
                }
            };
            executeEnemyTurn();
        }
    }, [turnState]);

    const processWin = () => {
        setTurnState('win');

        const earnedDrops = [];
        const stats = getPlayerStats();

        enemies.forEach(en => {
            if (en.drop) {
                Object.entries(en.drop).forEach(([matId, chance]) => {
                    const roll = Math.random();
                    const adjustedChance = chance * (1 + (stats.luck || 0) / 100);
                    if (roll < adjustedChance) {
                        earnedDrops.push(matId);
                        addMaterial(matId, 1);
                    }
                });
            }
        });

        setDrops(earnedDrops);

        const baseExp = 20 * stageId * enemies.length;
        const baseGold = 10 * stageId * enemies.length;

        const expGain = Math.floor(baseExp * stats.expMod);
        const goldGain = Math.floor(baseGold * stats.goldMod);

        addExp(expGain);
        addGold(goldGain);
        unlockStage(stageId + 1);
    };

    const handleWinFinish = () => {
        if (wrongAnswers.length > 0 && !showReview) {
            setShowReview(true);
        } else {
            const config = getStageConfig(saveData.grade, stageId);
            router.push(`/map?world=${config.world}`);
        }
    };

    const handleSpecial = () => {
        if ((saveData.specialGauge || 0) < 100) return;

        let currentTarget = targetIndex;
        if (enemies[currentTarget] && enemies[currentTarget].hp <= 0) {
            currentTarget = enemies.findIndex(e => e.hp > 0);
            if (currentTarget !== -1) setTargetIndex(currentTarget);
        }
        if (!enemies[currentTarget] || enemies[currentTarget].hp <= 0) return;

        const stats = getPlayerStats();
        const baseDmg = stats.atk;
        const damage = baseDmg * 3;

        resetSpecial();

        setDamageDisplay({ value: damage, type: 'enemy' });
        setTimeout(() => setDamageDisplay(null), 1000);

        const newEnemies = [...enemies];
        newEnemies[currentTarget] = {
            ...newEnemies[currentTarget],
            hp: Math.max(0, newEnemies[currentTarget].hp - damage)
        };
        setEnemies(newEnemies);

        setTimeout(() => {
            if (newEnemies.every(e => e.hp <= 0)) {
                processWin();
            } else {
                setTurnState('enemy_turn');
            }
        }, 1000);
    };

    if (!isLoaded || !problem) return <div className="loading">読み込み中...</div>;

    const targetEnemy = enemies[targetIndex];

    return (
        <div className={`battle-container ${takingDamage ? 'shake-screen' : ''}`} style={{ background: bgImage }}>
            {/* Damage Overlay */}
            {takingDamage && <div className="damage-flash"></div>}

            {damageDisplay && (
                <div className={`damage-popup ${damageDisplay.type} ${damageDisplay.type === 'crit' ? 'shake-screen' : ''}`}>
                    {damageDisplay.text && <div className="crit-text">{damageDisplay.text}</div>}
                    {damageDisplay.type === 'heal' ? '+' : '-'}{damageDisplay.value}
                </div>
            )}

            {/* HUD */}
            <div className="hud">
                <div className="player-status-panel">
                    <div className="level-badge">Lv.{saveData.level}</div>

                    <div className="stat-label">HP <span className="val">{saveData.currentHp}/{saveData.maxHp}</span></div>
                    <div className="bar-wrapper hp-wrapper">
                        <div className="bar-fill hp-fill" style={{ width: `${(saveData.currentHp / saveData.maxHp) * 100}%` }}></div>
                    </div>

                    <div className="stat-label">EXP <span className="val">{saveData.exp}/{saveData.maxExp}</span></div>
                    <div className="bar-wrapper exp-wrapper">
                        <div className="bar-fill exp-fill" style={{ width: `${(saveData.exp / saveData.maxExp) * 100}%` }}></div>
                    </div>

                    <div className="stat-label sp-label-text">SP <span className="val">{saveData.specialGauge || 0}%</span></div>
                    <div className="bar-wrapper sp-wrapper">
                        <div className="bar-fill sp-fill" style={{ width: `${saveData.specialGauge || 0}%` }}></div>
                    </div>
                </div>

                <div className="stage-info-header">
                    <div className="stage-id-badge">Stage {stageId}</div>
                    <div className="stage-name-main">{getStageConfig(saveData.grade, stageId).name}</div>
                    <div className="stage-topic-sub">学習単元: {getStageConfig(saveData.grade, stageId).topic}</div>
                    <div className="stage-enemies-list">
                        出現: {enemies.map(e => e.name).filter((v, i, a) => a.indexOf(v) === i).join(', ')}
                    </div>
                </div>
            </div>

            {/* Battle Area */}
            <div className="battle-arena">
                <div className="floor-perspective"></div>

                <div className="enemies-row">
                    {enemies.map((enemy, idx) => (
                        <div
                            key={idx}
                            className={`enemy-container ${enemy.hp <= 0 ? 'dead' : ''} ${targetIndex === idx ? 'targeted' : ''} ${feedback === 'correct' && targetIndex === idx ? 'hit' : ''}`}
                            onClick={() => enemy.hp > 0 && setTargetIndex(idx)}
                        >
                            <div className="enemy-unit">
                                <div className="sprite-wrapper">
                                    <TransparentImage
                                        src={enemy.imagePath || '/enemies/slime.png'}
                                        alt={enemy.name}
                                        className="sprite-img"
                                    />
                                </div>
                            </div>
                            <div className="enemy-hud card">
                                <div className="enemy-name">{enemy.name}</div>
                                <div className="hp-bar-container">
                                    <div
                                        className="hp-bar"
                                        style={{ width: `${(enemy.hp / enemy.maxHp) * 100}%` }}
                                    ></div>
                                </div>
                                <div className="hp-text">{enemy.hp} / {enemy.maxHp}</div>
                            </div>
                            {idx === targetIndex && <div className="target-arrow">⬇</div>}
                        </div>
                    ))}
                </div>

                {feedback && feedback !== 'next_wave' && (
                    <div className={`feedback ${feedback}`}>
                        {feedback === 'correct' ? '正解!' : 'ざんねん!'}
                    </div>
                )}
            </div>

            {/* Question Area - Persistent (disabled on enemy turn) */}
            {!showItems && (
                <div className="question-area card">
                    <div className="q-header">
                        <h2 className="question-text">{problem.question}</h2>
                    </div>
                    <div className="options-grid">
                        {problem.options.map((opt, i) => {
                            // Highlight Logic
                            let btnClass = "btn option-btn";
                            if (selectedAnswer === opt) {
                                if (feedback === 'correct') btnClass += " btn-success glow-success";
                                else if (feedback === 'incorrect') btnClass += " btn-danger glow-error";
                                else btnClass += " btn-primary";
                            } else {
                                btnClass += " btn-primary";
                            }
                            // Disable Logic
                            const isDisabled = turnState !== 'player_turn' || feedback !== null;

                            return (
                                <button
                                    key={i}
                                    onClick={() => handleAnswer(opt)}
                                    className={btnClass}
                                    disabled={isDisabled}
                                >
                                    {opt}
                                </button>
                            );
                        })}
                    </div>
                    <div className="action-bar">
                        <button
                            className="btn btn-secondary action-btn"
                            onClick={() => setShowItems(true)}
                            disabled={!Object.values(saveData.items).some(v => v > 0) || turnState !== 'player_turn'}
                        >
                            💊 アイテム
                        </button>

                        <button
                            className={`btn special-btn action-btn ${(saveData.specialGauge || 0) >= 100 ? 'ready' : ''}`}
                            onClick={handleSpecial}
                            disabled={(saveData.specialGauge || 0) < 100 || turnState !== 'player_turn'}
                        >
                            ⚡ 必殺技！
                        </button>

                        <button
                            className="btn btn-secondary action-btn"
                            onClick={handleRunAway}
                            disabled={turnState !== 'player_turn'}
                            style={{ background: '#64748b' }}
                        >
                            🏃 逃げる
                        </button>
                    </div>
                </div>
            )}

            {/* Item Menu */}
            {showItems && (
                <div className="question-area card">
                    <h2>アイテムをつかう</h2>
                    <div className="items-list-battle">
                        {Object.keys(saveData.items).map(itemId => {
                            const amount = saveData.items[itemId];
                            const info = ITEMS[itemId];
                            if (amount <= 0 || !info) return null;

                            return (
                                <button key={itemId} className="btn btn-primary" onClick={() => handleUseItem(itemId)}>
                                    {info.icon} {info.name} [所持: {amount}]
                                    <span style={{ fontSize: '0.8rem', marginLeft: '0.5rem' }}>{info.desc}</span>
                                </button>
                            );
                        })}
                    </div>
                    <button className="btn btn-ghost" onClick={() => setShowItems(false)}>もどる</button>
                </div>
            )}

            {showReview && (
                <div className="result-modal blur-overlay">
                    <div className="card result-card review-card">
                        <h2>📝 復習タイム</h2>
                        <div className="review-list">
                            {wrongAnswers.map((item, i) => (
                                <div key={i} className="review-item">
                                    <div className="q">{item.question}</div>
                                    <div className="a-row">
                                        <span className="wrong">あなたの答え: {item.wrongAns}</span>
                                        <span className="right">正解: {item.correctAns}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => {
                            setShowReview(false);
                            if (turnState === 'lose') handleGameOver();
                            else handleWinFinish();
                        }} className="btn btn-success">
                            わかった！
                        </button>
                    </div>
                </div>
            )}

            {/* Win Screen */}
            {turnState === 'win' && !showReview && (
                <div className="result-modal blur-overlay">
                    <div className="card result-card">
                        <h2>🏆 ステージクリア！</h2>
                        <div className="rewards">
                            <p>💰 ゴールド +{Math.floor(10 * stageId * enemies.length * getPlayerStats().goldMod)}</p>
                            <p>✨ けいけんち +{Math.floor(20 * stageId * enemies.length * getPlayerStats().expMod)}</p>
                            {drops.length > 0 && (
                                <div className="drops-section">
                                    <p>🎁 ドロップ:</p>
                                    <div className="dropped-items">
                                        {drops.map((mid, i) => (
                                            <span key={i} className="drop-badge">
                                                {MATERIALS[mid]?.name || mid}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {wrongAnswers.length > 0 && (
                                <div className="wrong-count-msg">
                                    間違えた問題数: {wrongAnswers.length}問
                                </div>
                            )}
                        </div>
                        <button onClick={handleWinFinish} className="btn btn-success">
                            {wrongAnswers.length > 0 ? '復習する' : 'マップへ'}
                        </button>
                    </div>
                </div>
            )}

            {/* Level Up */}
            {showLevelUp && (
                <div className="levelup-overlay" onClick={() => setShowLevelUp(false)}>
                    <div className="levelup-content">
                        <div className="levelup-title">LEVEL UP!!</div>
                        <div className="levelup-value">Lv. {levelUpData.oldLvl} ➔ <span className="big-lvl">{levelUpData.newLvl}</span></div>
                        <div className="levelup-stats centered-stats">
                            <p>HP: {levelUpData.oldHp} ➔ <strong>{levelUpData.newHp}</strong> (全回復)</p>
                            <p>こうげき: {levelUpData.oldAtk} ➔ <strong>{levelUpData.newAtk}</strong></p>
                        </div>
                        <div className="levelup-sunburst"></div>
                    </div>
                </div>
            )}

            {/* Lose Screen */}
            {turnState === 'lose' && !showReview && (
                <div className="result-modal blur-overlay">
                    <div className="card result-card">
                        <h2>ゲームオーバー...</h2>
                        {wrongAnswers.length > 0 && (
                            <div className="wrong-count-msg" style={{ marginBottom: '1rem' }}>
                                間違えた問題数: {wrongAnswers.length}問
                            </div>
                        )}
                        <button onClick={wrongAnswers.length > 0 ? () => setShowReview(true) : handleGameOver} className="btn btn-secondary">
                            {wrongAnswers.length > 0 ? '復習して戻る' : '逃げる（HP全回復）'}
                        </button>
                    </div>
                </div>
            )}

            <style jsx>{`
             .items-list-battle { display: flex; flex-direction: column; gap: 0.5rem; margin: 1rem 0; }
            .glow-success { box-shadow: 0 0 15px #22c55e, inset 0 0 10px #22c55e !important; border-color: #22c55e !important; }
            .glow-error { box-shadow: 0 0 15px #ef4444, inset 0 0 10px #ef4444 !important; border-color: #ef4444 !important; }
            
            .review-card { max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto; }
            .review-list { text-align: left; margin: 1rem 0; display: flex; flex-direction: column; gap: 0.5rem; }
            .review-item { background: rgba(0,0,0,0.3); padding: 0.5rem; border-radius: 8px; }
            .q { font-weight: bold; font-size: 1.2rem; margin-bottom: 0.2rem; }
            .a-row { display: flex; justify-content: space-between; font-size: 0.9rem; }
            .wrong { color: #f87171; }
            .right { color: #4ade80; }
            .wrong-count-msg { color: #facc15; font-weight: bold; margin-top: 0.5rem; }

            /* Existing CSS */
            .battle-container { height: 100vh; display: flex; flex-direction: column; background-size: cover; position: relative; user-select: none; overflow: hidden; }
            .hud { display: flex; justify-content: space-between; padding: 1rem; z-index: 10; align-items: flex-start; }
            .player-status-panel { background: rgba(0,0,0,0.6); padding: 1rem; border-radius: 12px; color: white; min-width: 220px; border: 2px solid rgba(255,255,255,0.1); }
            
            .stage-info-header { 
                background: rgba(0,0,0,0.6); padding: 0.8rem 1.2rem; border-radius: 12px; 
                border: 2px solid rgba(255,255,255,0.1); text-align: right; 
                display: flex; flex-direction: column; align-items: flex-end;
                backdrop-filter: blur(4px);
            }
            .stage-id-badge { font-family: monospace; font-size: 0.9rem; color: #94a3b8; margin-bottom: 2px; }
            .stage-name-main { font-size: 1.4rem; font-weight: 800; color: #fbbf24; text-shadow: 0 2px 4px black; margin-bottom: 4px; }
            .stage-topic-sub { font-size: 0.85rem; color: #e2e8f0; font-weight: bold; background: rgba(59, 130, 246, 0.3); padding: 2px 8px; border-radius: 4px; display: inline-block; margin-bottom: 4px; }
            .stage-enemies-list { font-size: 0.75rem; color: #cbd5e1; max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

            .level-badge { display: inline-block; background: #444; padding: 2px 8px; border-radius: 4px; font-weight: bold; margin-bottom: 0.5rem; }
            .stat-label { font-size: 0.8rem; margin-top: 4px; font-weight: bold; display: flex; justify-content: space-between; }
            .sp-label-text { color: #fbbf24; }
            .bar-wrapper { height: 12px; background: #222; border-radius: 6px; overflow: hidden; margin-top: 2px; border: 1px solid #444; position: relative; }
            .hp-wrapper { height: 16px; border-color: #22c55e; }
            .exp-wrapper { height: 10px; border-color: #3b82f6; }
            .sp-wrapper { height: 12px; border-color: #fbbf24; }
            .big-bar { height: 24px; }
            .bar-fill { height: 100%; transition: width 0.3s; }
            .hp-fill { background: linear-gradient(90deg, #22c55e, #16a34a); }
            .exp-fill { background: linear-gradient(90deg, #3b82f6, #2563eb); }
            .sp-fill { background: linear-gradient(90deg, #fbbf24, #d97706); }
            .bar-text { position: absolute; top: 0; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; text-shadow: 0 0 3px black; }
            .battle-arena { flex: 1; display: flex; justify-content: center; align-items: center; position: relative; perspective: 1000px; }
            .enemies-row {
                display: flex;
                justify-content: center;
                gap: 4rem;
                margin-top: 2rem;
                flex-wrap: wrap;
                z-index: 5;
                align-items: flex-end;
            }
            .enemy-container {
                display: flex;
                flex-direction: column;
                align-items: center;
                transition: transform 0.3s;
                cursor: pointer;
            }
            .enemy-container.active {
                transform: scale(1.1);
            }
            .enemy-unit {
                font-size: 8rem;
                margin-bottom: 1rem;
                position: relative;
                transition: all 0.3s;
                display: flex;
                flex-direction: column;
                align-items: center;
            }
            .sprite-wrapper {
                width: 12rem;
                height: 12rem;
                display: flex;
                align-items: center;
                justify-content: center;
                background: radial-gradient(circle, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 70%);
                border-radius: 50%;
            }
            .enemy-hud {
                background: rgba(0,0,0,0.6);
                padding: 0.8rem;
                border-radius: 12px;
                width: 180px;
                text-align: center;
                border: 1px solid rgba(255,255,255,0.2);
            }
            .enemy-name {
                font-weight: bold;
                font-size: 0.9rem;
                margin-bottom: 0.5rem;
                color: #fbbf24;
            }
            .hp-bar-container {
                height: 10px;
                background: #444;
                border-radius: 5px;
                overflow: hidden;
                margin-bottom: 0.3rem;
            }
            .hp-bar {
                height: 100%;
                background: #ef4444;
                transition: width 0.3s ease-out;
            }
            .hp-text {
                font-size: 0.7rem;
                color: #ccc;
            }
            .enemy-unit:hover { transform: scale(1.05); }
            .enemy-unit.dead { opacity: 0.3; filter: grayscale(1); pointer-events: none; }
            .sprite-img { object-fit: contain; filter: drop-shadow(0 0 10px rgba(0,0,0,0.5)); animation: float 3s infinite ease-in-out; }
            .hit .sprite-img { animation: shake 0.5s; filter: brightness(2) drop-shadow(0 0 30px red); }
            
            .enemy-unit { font-size: 1rem; margin-bottom: 0.5rem; position: relative; transition: all 0.3s; display: flex; flex-direction: column; align-items: center; } 
            
            .target-arrow { position: absolute; top: -20px; font-size: 2rem; color: yellow; animation: bounce 0.5s infinite alternate; text-shadow: 0 0 5px black; }
            @keyframes bounce { from { transform: translateY(0); } to { transform: translateY(-10px); } }
            
            .floor-perspective { position: absolute; bottom: -50%; left: -50%; right: -50%; height: 100%; background: radial-gradient(ellipse at center, rgba(0,0,0,0.5) 0%, transparent 70%); transform: rotateX(60deg); }
            .feedback { position: absolute; font-size: 5rem; font-weight: 900; animation: pop 0.5s; text-shadow: 0 4px 10px rgba(0,0,0,0.5); z-index: 20; top: 10%; width: 100%; text-align: center; }
            .correct { color: #facc15; -webkit-text-stroke: 2px #b45309; }
            .incorrect { color: #ef4444; -webkit-text-stroke: 2px #7f1d1d; }
            .question-area { padding: 1.5rem; background: rgba(30, 41, 59, 0.95); border-top: 4px solid #475569; border-radius: 20px 20px 0 0; backdrop-filter: blur(10px); }
            .question-text { text-align: center; font-size: 3rem; margin: 0; font-family: monospace; color: white; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
            .options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; max-width: 800px; margin: 1.5rem auto; }
            .option-btn { font-size: 2rem; padding: 1rem; border: 4px solid rgba(255,255,255,0.1); background: linear-gradient(to bottom, #3b82f6, #2563eb); box-shadow: 0 6px 0 #1e3a8a; transition: transform 0.1s; }
            .option-btn:active { transform: translateY(6px); box-shadow: 0 0 0; }
            .action-bar { display: flex; justify-content: space-between; max-width: 800px; margin: 0 auto; gap: 1rem; }
            .action-btn { flex: 1; font-size: 1.2rem; }
            .special-btn { background: #3f3f46; color: #71717a; border: 2px solid #52525b; }
            .special-btn.ready { background: linear-gradient(45deg, #f59e0b, #ef4444); color: white; border-color: #fcd34d; animation: pulse 1s infinite; box-shadow: 0 0 20px #f59e0b; font-weight: bold; transform: scale(1.05); }
            .blur-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(5px); display: flex; justify-content: center; align-items: center; z-index: 100; }
            .result-card { text-align: center; min-width: 300px; display: flex; flex-direction: column; gap: 1rem; padding: 2rem; background: #1e293b; border: 4px solid #475569; }
            @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-30px); } }
            @keyframes shake { 0% { transform: translate(0, 0); } 25% { transform: translate(-20px, 0); } 75% { transform: translate(20px, 0); } 100% { transform: translate(0, 0); } }
            @keyframes pop { 0% { transform: scale(0); opacity: 0; } 70% { transform: scale(1.2); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
            .shake-screen { animation: shake 0.5s; }
            .damage-flash { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(255, 0, 0, 0.4); z-index: 50; pointer-events: none; }
            @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
            .damage-popup { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 6rem; font-weight: 900; z-index: 200; text-shadow: 0 4px 20px rgba(0,0,0,0.8); animation: damage-up 1s ease-out forwards; font-family: 'Impact', sans-serif; white-space: nowrap; }
            .damage-popup.player { color: #ef4444; -webkit-text-stroke: 2px white; }
            .damage-popup.enemy { color: #facc15; -webkit-text-stroke: 2px white; text-shadow: 0 0 20px #f59e0b; }
            .damage-popup.crit {
          color: #ff3e3e;
          font-size: 5rem;
          font-weight: 900;
          text-shadow: 0 0 20px #ff0000, 2px 2px 0 #fff;
          animation: crit-kaboom 0.8s ease-out forwards;
        }
        .crit-text {
          font-size: 2rem;
          color: #ffee00;
          text-shadow: 0 0 10px #ff0000;
          margin-bottom: -10px;
          animation: text-pulse 0.4s infinite alternate;
        }
        @keyframes crit-kaboom {
          0% { transform: scale(0.5); opacity: 0; }
          20% { transform: scale(1.5) rotate(-5deg); opacity: 1; }
          40% { transform: scale(1.2) rotate(5deg); }
          100% { transform: scale(1) translateY(-100px); opacity: 0; }
        }
        @keyframes text-pulse {
          from { transform: scale(1); }
          to { transform: scale(1.1); }
        }
        .shake-screen {
          animation: screen-shake 0.3s quick;
        }
        @keyframes screen-shake {
          0% { transform: translate(1px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(3px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          60% { transform: translate(-3px, 1px) rotate(0deg); }
          70% { transform: translate(3px, 1px) rotate(-1deg); }
          80% { transform: translate(-1px, -1px) rotate(1deg); }
          90% { transform: translate(1px, 2px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
            @keyframes damage-up { 0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; } 15% { transform: translate(-50%, -50%) scale(1.5); opacity: 1; } 100% { transform: translate(-50%, -150%) scale(1); opacity: 0; } }
            .rewards { margin: 1rem 0; font-size: 1.2rem; text-align: left; }
            .drop-badge { display: inline-block; background: #2563eb; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.9rem; margin: 2px; border: 1px solid #60a5fa; }
            .drops-section { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #334155; }
            .big-lvl { font-size: 2rem; color: #fbbf24; font-weight: bold; }
            .levelup-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.9); z-index: 200; display: flex; align-items: center; justify-content: center; }
            .levelup-content { text-align: center; color: white; animation: pop 0.5s; position: relative; }
            .levelup-title { font-size: 4rem; font-weight: 900; background: linear-gradient(to bottom, #facc15, #b45309); -webkit-background-clip: text; color: transparent; margin-bottom: 2rem; }
            .centered-stats { text-align: center; font-size: 1.5rem; margin-top: 1rem; line-height: 2; }
            .damage-popup.heal { color: #4ade80; text-shadow: 0 0 10px #22c55e; }
      `}</style>
        </div>
    );
}
