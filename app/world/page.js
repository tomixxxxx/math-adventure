'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '../lib/game-context';

import { CURRICULUM } from '../lib/game-data';

export default function WorldSelectPage() {
    const { saveData, isLoaded, setGrade } = useGame();
    const router = useRouter();
    const [showGradeSelect, setShowGradeSelect] = useState(false);

    if (!isLoaded) return <div>Loading...</div>;

    const currentGradeStages = saveData?.unlockedStages || [1];
    const maxUnlocked = Math.max(...currentGradeStages);
    const grade = saveData.grade || 1;

    // Get worlds for current grade
    const gradePlan = CURRICULUM[grade] || CURRICULUM[1];
    const worlds = gradePlan.map(w => ({
        id: w.world,
        name: w.name,
        range: `${w.start}-${w.end}`,
        unlockReq: w.start,
        desc: `BOSS: ${w.boss || '???'}`
    }));

    const handleGradeChange = (grade) => {
        setGrade(grade);
        setShowGradeSelect(false);
    };

    return (
        <div className="world-container">
            <div className="grade-indicator" onClick={() => setShowGradeSelect(true)}>
                <span className="current-grade">{saveData.grade}年生 ▽</span>
                <span className="hint">タップで学年変更</span>
            </div>

            <h1 className="title">ワールドをえらぼう</h1>

            <div className="worlds-grid">
                {worlds.map(world => {
                    const isUnlocked = maxUnlocked >= world.unlockReq;
                    return (
                        <div
                            key={world.id}
                            className={`world-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                            onClick={() => isUnlocked && router.push(`/map?world=${world.id}`)}
                        >
                            <div className="world-icon">
                                {world.id === 1 ? '🌲' : world.id === 2 ? '🦇' : '🔥'}
                            </div>
                            <h3>World {world.id}</h3>
                            <div className="world-name">{world.name}</div>
                            <div className="range">ステージ {world.range}</div>
                            <div className="desc">{world.desc}</div>
                            {!isUnlocked && <div className="lock-msg">ステージ{world.unlockReq}で開放</div>}
                        </div>
                    );
                })}
            </div>

            <button className="btn btn-secondary back-btn" onClick={() => router.push('/')}>
                タイトルへもどる
            </button>

            {showGradeSelect && (
                <div className="modal-overlay" onClick={() => setShowGradeSelect(false)}>
                    <div className="card grade-modal" onClick={e => e.stopPropagation()}>
                        <h2>学年をえらびなおす</h2>
                        <div className="grade-grid-mini">
                            {[1, 2, 3, 4, 5, 6].map(g => (
                                <button
                                    key={g}
                                    onClick={() => handleGradeChange(g)}
                                    className={`btn btn-primary grade-btn ${saveData.grade === g ? 'active' : ''}`}
                                >
                                    {g}年生
                                </button>
                            ))}
                        </div>
                        <button className="btn btn-ghost" onClick={() => setShowGradeSelect(false)}>とじる</button>
                    </div>
                </div>
            )}

            <style jsx>{`
                .world-container {
                    min-height: 100vh;
                    background: #111827;
                    color: white;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding: 2rem;
                }
                .grade-indicator {
                    position: absolute;
                    top: 2rem;
                    left: 2rem;
                    background: rgba(0,0,0,0.4);
                    padding: 0.8rem 1.2rem;
                    border-radius: 12px;
                    border: 1px solid rgba(255,255,255,0.1);
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    transition: all 0.2s;
                    z-index: 10;
                }
                .grade-indicator:hover {
                    background: rgba(255,255,255,0.1);
                    border-color: #fbbf24;
                }
                .current-grade {
                    font-size: 1.2rem;
                    font-weight: bold;
                    color: #fbbf24;
                }
                .hint {
                    font-size: 0.7rem;
                    color: #9ca3af;
                }
                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.8);
                    backdrop-filter: blur(5px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 100;
                }
                .grade-modal {
                    background: #1f2937;
                    padding: 2.5rem;
                    text-align: center;
                    border: 2px solid #fbbf24;
                }
                .grade-grid-mini {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 1rem;
                    margin: 1.5rem 0;
                }
                .grade-btn {
                    width: 70px;
                    height: 70px;
                    font-size: 1.1rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px solid transparent;
                }
                .grade-btn.active {
                    border-color: #fbbf24;
                    box-shadow: 0 0 10px #fbbf24;
                    background: #fbbf24;
                    color: #000;
                }
                .title {
                    font-size: 2.5rem;
                    margin-bottom: 2rem;
                    background: linear-gradient(to right, #60a5fa, #3b82f6);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .worlds-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 2rem;
                    width: 100%;
                    max-width: 900px;
                    margin-bottom: 3rem;
                }
                .world-card {
                    background: #1f2937;
                    border: 2px solid #374151;
                    padding: 2rem;
                    border-radius: 16px;
                    text-align: center;
                    transition: transform 0.2s, border-color 0.2s;
                    cursor: pointer;
                    position: relative;
                    overflow: hidden;
                }
                .world-card.unlocked:hover {
                    transform: translateY(-5px);
                    border-color: #3b82f6;
                    background: #374151;
                }
                .world-card.locked {
                    opacity: 0.5;
                    cursor: not-allowed;
                    filter: grayscale(1);
                }
                .world-icon {
                    font-size: 4rem;
                    margin-bottom: 1rem;
                }
                .world-name {
                    font-size: 1.5rem;
                    font-weight: bold;
                    margin-bottom: 0.5rem;
                    color: #fbbf24;
                }
                .range {
                    color: #9ca3af;
                    margin-bottom: 1rem;
                }
                .desc {
                    font-size: 0.9rem;
                }
                .lock-msg {
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    color: #f87171;
                    font-size: 1.2rem;
                }
                .back-btn {
                    padding: 1rem 3rem;
                    font-size: 1.2rem;
                }
            `}</style>
        </div>
    );
}
