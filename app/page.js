'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from './lib/game-context';

export default function Home() {
    const router = useRouter();
    const { saveData, setGrade, resetGame, isLoaded, allGradesData } = useGame();
    const [selectionType, setSelectionType] = useState(null); // 'new' or 'change'

    const handleContinue = () => {
        router.push('/world');
    };

    const handleNewGame = () => {
        setSelectionType('new');
    };

    const handleChangeGrade = () => {
        setSelectionType('change');
    };

    const handleGradeSelect = (grade) => {
        if (selectionType === 'new') {
            if (confirm('最初から始めますか？現在の記録はすべて消去されます。')) {
                setGrade(grade);
                resetGame();
                router.push('/world');
            }
        } else {
            setGrade(grade);
            router.push('/world');
        }
    };

    if (!isLoaded) return <div className="loading">Loading...</div>;

    const hasAnyProgress = Object.values(allGradesData).some(p =>
        p.level > 1 || p.gold > 0 || (Array.isArray(p.unlockedStages) && p.unlockedStages.length > 1)
    );
    const hasSave = hasAnyProgress;

    return (
        <main className="main-menu">
            <h1 className="title">Math Adventure</h1>

            {selectionType === null ? (
                <div className="menu-container">
                    <button onClick={handleContinue} className="btn btn-primary" style={{ marginBottom: '1rem', width: '250px' }}>
                        つづきから (Lv.{saveData.level})
                    </button>
                    {hasSave && (
                        <button onClick={handleChangeGrade} className="btn btn-secondary" style={{ marginBottom: '1rem', width: '250px' }}>
                            学年を変えてつづける
                        </button>
                    )}
                    <button onClick={handleNewGame} className="btn btn-ghost" style={{ width: '250px', border: '1px solid #444' }}>
                        はじめから (記録を消去)
                    </button>
                    <button onClick={() => router.push('/teacher')} className="btn btn-ghost" style={{ marginTop: '0.5rem', fontSize: '0.9rem', width: '250px' }}>
                        🔧 教師・保護者モード
                    </button>
                </div>
            ) : (
                <div className="grade-select-container card">
                    <h2>{selectionType === 'new' ? '新しい冒険の学年' : '変更する学年'}をえらんでね</h2>
                    <div className="grade-grid">
                        {[1, 2, 3, 4, 5, 6].map((g) => (
                            <button
                                key={g}
                                onClick={() => handleGradeSelect(g)}
                                className={`btn btn-primary grade-btn ${saveData.grade === g ? 'active-grade' : ''}`}
                            >
                                {g}年生
                            </button>
                        ))}
                    </div>
                    <button onClick={() => setSelectionType(null)} className="btn btn-ghost" style={{ marginTop: '1rem' }}>
                        もどる
                    </button>
                </div>
            )}

            <style jsx>{`
        .active-grade {
            border: 3px solid #fbbf24 !important;
            box-shadow: 0 0 10px #fbbf24;
        }
        .menu-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .grade-select-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }
        .grade-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }
        .grade-btn {
          width: 80px;
          height: 80px;
          font-size: 1.2rem;
        }
        .btn-secondary {
          background-color: var(--secondary);
          color: white;
        }
        .btn-ghost {
          background: transparent;
          color: var(--text-muted);
        }
      `}</style>
        </main>
    );
}
