export const generateProblem = (grade, stageId) => {
    // Helper for random integer
    const getRand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    // --- Custom Questions Check ---
    if (typeof window !== 'undefined') {
        try {
            const stored = localStorage.getItem('customQuestions');
            if (stored) {
                const customs = JSON.parse(stored);
                // Filter for current grade
                // If stageId is defined in the question, it must match.
                // If stageId is missing (undefined/null/0/""), it applies to ALL stages.
                const candidates = customs.filter(q => {
                    const qGrade = parseInt(q.grade);
                    const qStage = q.stageId ? parseInt(q.stageId) : 0;
                    const currentGrade = parseInt(grade);
                    const currentStage = parseInt(stageId);

                    if (isNaN(qGrade) || qGrade !== currentGrade) return false;

                    // If question has specific stage, it must match current stage
                    if (qStage !== 0 && qStage !== currentStage) return false;

                    return true;
                });

                if (candidates.length > 0) {
                    console.log(`[MathAdventure] Found ${candidates.length} custom questions for Grade ${grade} Stage ${stageId}`);
                    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
                    return {
                        question: chosen.question,
                        answer: chosen.answer,
                        options: chosen.options && chosen.options.length >= 3
                            ? [chosen.answer, ...chosen.options].sort(() => Math.random() - 0.5)
                            : generateOptions(chosen.answer)
                    };
                }
            }
        } catch (e) {
            console.error("Error loading custom questions:", e);
        }
    }

    // --- Standard Procedural Generation ---
    const { CURRICULUM } = require('./game-data');
    let worldId = 1;
    const gradePlan = CURRICULUM[grade] || CURRICULUM[1];
    const worldInfo = gradePlan.find(w => stageId >= w.start && stageId <= w.end);
    if (worldInfo) {
        worldId = worldInfo.world;
    }


    // Option generation if not provided or for procedural questions
    function generateOptions(answer) {
        const opts = new Set([answer]);
        const isNum = typeof answer === 'number';
        const isUnitStr = typeof answer === 'string' && /\d+/.test(answer);

        while (opts.size < 4) {
            if (isNum) {
                let offset = getRand(-10, 10);
                if (Math.abs(answer) > 100) offset = getRand(-20, 20);
                const fake = answer + offset;
                if (fake !== answer && (answer >= 0 ? fake >= 0 : true)) opts.add(fake);
            } else if (isUnitStr) {
                const numMatch = answer.match(/\d+/);
                if (numMatch) {
                    const num = parseInt(numMatch[0]);
                    const unit = answer.replace(/\d+/, '');
                    let fakeNum = num + getRand(-5, 5);
                    if (fakeNum < 0) fakeNum = num + getRand(1, 10);
                    if (fakeNum !== num) opts.add(`${fakeNum}${unit}`);
                } else {
                    opts.add(answer + " "); // minimal fallback
                }
            } else {
                const fakes = ["直角", "鈍角", "鋭角", "垂直", "平行", "対角線", "対比", "反比例", "比例", "円周率"];
                opts.add(fakes[getRand(0, fakes.length - 1)]);
            }
        }
        return Array.from(opts).sort(() => Math.random() - 0.5);
    }

    let problem = { question: '', answer: 0, options: [] };

    // --- Curriculum Mapping ---
    const GEN = {
        1: () => { // Grade 1
            if (worldId === 1) {
                const a = getRand(1, 9); const b = getRand(1, 9);
                return { q: `${a} + ${b} = ?`, a: a + b };
            } else if (worldId === 2) {
                const a = getRand(10, 20); const b = getRand(1, 9);
                return Math.random() > 0.5 ? { q: `${a} + ${b} = ?`, a: a + b } : { q: `${a} - ${b} = ?`, a: a - b };
            } else {
                const sum = getRand(5, 15); const a = getRand(1, sum - 1);
                return { q: `${sum} - ${a} = ?`, a: sum - a };
            }
        },
        2: () => { // Grade 2
            if (worldId === 1) {
                const a = getRand(10, 99); const b = getRand(10, 99);
                return { q: `${a} + ${b} = ?`, a: a + b };
            } else if (worldId === 2) {
                const a = getRand(2, 9); const b = getRand(2, 9);
                return { q: `${a} × ${b} = ?`, a: a * b };
            } else {
                const h = getRand(1, 10); const m = getRand(10, 50);
                return { q: `${h}時${m}分の30分後は？`, a: `${m >= 30 ? h + 1 : h}時${(m + 30) % 60}分` };
            }
        },
        3: () => { // Grade 3
            if (worldId === 1) {
                const a = getRand(100, 999); const b = getRand(100, 999);
                return { q: `${a} + ${b} = ?`, a: a + b };
            } else if (worldId === 2) {
                const b = getRand(2, 9); const ans = getRand(2, 9);
                return { q: `${b * ans} ÷ ${b} = ?`, a: ans };
            } else {
                const a = getRand(1, 9); const b = getRand(1, 9);
                return { q: `${a}/10 + ${b}/10 = ?`, a: `${a + b}/10` };
            }
        },
        4: () => { // Grade 4
            if (worldId === 1) {
                const a = getRand(10, 99); const b = getRand(10, 20);
                return { q: `${a} × ${b} = ?`, a: a * b };
            } else if (worldId === 2) {
                const a = getRand(1, 5); const b = getRand(1, 4);
                return { q: `${a}.1 + ${b}.2 = ?`, a: parseFloat(((a + 0.1) + (b + 0.2)).toFixed(1)) };
            } else {
                const a = getRand(5, 15); const b = getRand(5, 15);
                return { q: `たて${a}cm、よこ${b}cmの長方形の面積は？`, a: `${a * b}c㎡` };
            }
        },
        5: () => { // Grade 5
            if (worldId === 1) {
                const a = getRand(2, 20);
                return { q: `${a}の最小公倍数は？ (自分以外で一番小さい倍数は？)`, a: a * 2 };
            } else if (worldId === 2) {
                return { q: `1/2 + 1/3 = ?`, a: "5/6" };
            } else {
                const a = getRand(100, 1000); const p = [10, 20, 50][getRand(0, 2)];
                return { q: `${a}円の${p}%はいくら？`, a: `${a * p / 100}円` };
            }
        },
        6: () => { // Grade 6
            if (worldId === 1) {
                const a = getRand(2, 5); const b = getRand(2, 5);
                return { q: `1/${a} × 1/${b} = ?`, a: `1/${a * b}` };
            } else if (worldId === 2) {
                const a = getRand(1, 5);
                return { q: `比 2 : 3 は ${a * 2} : ? と等しい。`, a: a * 3 };
            } else {
                const r = getRand(1, 5);
                return { q: `半径${r}cmの円の面積は？ (円周率3.14)`, a: parseFloat((r * r * 3.14).toFixed(2)) };
            }
        }
    };

    const result = GEN[grade] ? GEN[grade]() : GEN[1]();
    problem.question = result.q;
    problem.answer = result.a;

    // Mix in word problems randomly (20% chance)
    if (Math.random() < 0.2) {
        const templates = [
            { q: "{A}円のノートを{B}冊買いました。代金は？", f: (a, b) => `${a * b}円`, r: [50, 200, 2, 5] },
            { q: "シールが{A}枚あります。{B}枚使いました。残りは？", f: (a, b) => a - b, r: [20, 50, 5, 15] },
            { q: "アメが{A}個あります。{B}人に同じ数ずつ分けると1人何個？", f: (a, b) => a / b, r: [12, 30, 2, 6], div: true },
        ];
        const t = templates[getRand(0, templates.length - 1)];
        let vA = getRand(t.r[0], t.r[1]);
        let vB = getRand(t.r[2], t.r[3]);
        if (t.div) vA = vB * getRand(2, 6);
        problem.question = t.q.replace('{A}', vA).replace('{B}', vB);
        problem.answer = t.f(vA, vB);
    }

    problem.options = generateOptions(problem.answer);
    return problem;
};
