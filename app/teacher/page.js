'use client';
import { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useRouter } from 'next/navigation';
import { CURRICULUM, getStageConfig } from '../lib/game-data';

// Initial form
const initialForm = {
    grade: 1,
    world: 1,
    stageId: 1,
    topic: '',
    question: '',
    answer: '',
    opt1: '',
    opt2: '',
    opt3: ''
};

export default function TeacherPage() {
    const router = useRouter();
    const [customQuestions, setCustomQuestions] = useState([]);
    const [status, setStatus] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    // Filter/Sort State
    const [filterGrade, setFilterGrade] = useState('all');
    const [filterTopic, setFilterTopic] = useState('all');
    const [sortOrder, setSortOrder] = useState('created_desc');

    // Editor State
    const [formData, setFormData] = useState(initialForm);
    const [editingIndex, setEditingIndex] = useState(null);

    // Derived States for Form
    const currentGradePlan = CURRICULUM[formData.grade] || CURRICULUM[1];
    const currentWorldInfo = currentGradePlan.find(w => w.world === parseInt(formData.world)) || currentGradePlan[0];

    // Compute Stage Options for current World
    const stageOptions = useMemo(() => {
        const options = [];
        if (currentWorldInfo) {
            for (let i = currentWorldInfo.start; i <= currentWorldInfo.end; i++) {
                const config = getStageConfig(formData.grade, i);
                options.push({ id: i, name: config.name, topic: config.topic });
            }
        }
        return options;
    }, [formData.grade, currentWorldInfo]);

    // Load questions
    useEffect(() => {
        const saved = localStorage.getItem('customQuestions');
        if (saved) {
            try {
                setCustomQuestions(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse questions', e);
            }
        }
    }, []);

    // Unique Topics for Filter
    const uniqueTopics = useMemo(() => {
        const topics = new Set(customQuestions.map(q => q.topic).filter(Boolean));
        return Array.from(topics);
    }, [customQuestions]);

    const saveQuestions = (questions) => {
        localStorage.setItem('customQuestions', JSON.stringify(questions));
        setCustomQuestions(questions);
        setStatus('保存しました！');
        setTimeout(() => setStatus(''), 3000);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => {
            const next = { ...prev, [name]: value };

            // Cascade Logic
            if (name === 'grade') {
                // Reset to World 1, Stage Start of World 1
                const plan = CURRICULUM[value] || CURRICULUM[1];
                next.world = 1;
                next.stageId = plan[0].start;
            } else if (name === 'world') {
                // Reset to Stage Start of new World
                const plan = CURRICULUM[prev.grade] || CURRICULUM[1];
                const worldInfo = plan.find(w => w.world === parseInt(value));
                if (worldInfo) {
                    next.stageId = worldInfo.start;
                }
            }

            // Always update topic based on new stageId
            if (name === 'grade' || name === 'world' || name === 'stageId') {
                const config = getStageConfig(next.grade, next.stageId);
                next.topic = config.topic;
            }

            return next;
        });
    };

    const handleEdit = (indexWithFilter) => {
        const q = filteredQuestions[indexWithFilter]; // It's from filtered list, so use object

        // We need the ACTUAL index in customQuestions to save back
        const realIndex = q.originalIndex;

        setEditingIndex(realIndex);

        // Derive World from StageId
        const plan = CURRICULUM[q.grade] || CURRICULUM[1];
        const worldInfo = plan.find(w => q.stageId >= w.start && q.stageId <= w.end) || plan[0];

        setFormData({
            grade: q.grade,
            world: worldInfo.world,
            stageId: q.stageId || 1,
            topic: q.topic || '', // Load saved topic
            question: q.question,
            answer: q.answer,
            opt1: q.options[0] || '',
            opt2: q.options[1] || '',
            opt3: q.options[2] || ''
        });
        window.scrollTo({ top: document.getElementById('editor-section').offsetTop, behavior: 'smooth' });
    };

    const handleDelete = (originalIndex) => {
        if (!confirm('この問題を削除しますか？')) return;
        const next = [...customQuestions];
        next.splice(originalIndex, 1);
        saveQuestions(next);
        if (editingIndex === originalIndex) handleCancel();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Ensure topic matches currently selected stage config (just in case)
        const config = getStageConfig(formData.grade, formData.stageId);

        const newQuestion = {
            grade: parseInt(formData.grade),
            stageId: parseInt(formData.stageId),
            topic: config.topic, // Force update topic from config
            question: formData.question,
            answer: isNaN(formData.answer) ? formData.answer : (String(formData.answer).includes('.') ? parseFloat(formData.answer) : parseInt(formData.answer)),
            options: [formData.opt1, formData.opt2, formData.opt3].filter(Boolean)
        };

        // Numeric option handling
        newQuestion.options = newQuestion.options.map(o => isNaN(o) ? o : (String(o).includes('.') ? parseFloat(o) : parseInt(o)));

        let updatedQuestions;
        if (editingIndex !== null) {
            updatedQuestions = [...customQuestions];
            updatedQuestions[editingIndex] = newQuestion;
        } else {
            updatedQuestions = [...customQuestions, newQuestion];
        }

        saveQuestions(updatedQuestions);
        handleCancel();
    };

    const handleCancel = () => {
        setEditingIndex(null);
        // Reset form safely
        setFormData({
            ...initialForm,
            grade: formData.grade, // Keep current grade for convenience
            world: 1,
            stageId: CURRICULUM[formData.grade]?.[0].start || 1
        });
    };

    // --- File Import/Export ---
    const processFile = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
            const data = evt.target.result;
            // ... (Same parsing logic, ensure topic is read)
            // For brevity, using simplified block or existing logic if I could partial replace. 
            // Since I'm replacing whole file, I'll paste the logic back.
            let questions = [];
            if (file.name.endsWith('.json')) {
                try { questions = JSON.parse(data); } catch { setStatus('JSON Error'); return; }
            } else {
                try {
                    const workbook = XLSX.read(data, { type: 'binary' });
                    const sheet = workbook.Sheets[workbook.SheetNames[0]];
                    const json = XLSX.utils.sheet_to_json(sheet);
                    questions = json.map(row => ({
                        grade: row['grade'] || row['学年'],
                        stageId: row['stage'] || row['ステージ'],
                        topic: row['topic'] || row['単元'] || '',
                        question: row['question'] || row['問題'],
                        answer: row['answer'] || row['答え'],
                        options: (row['options'] || row['選択肢'] || '').toString().split(',').map(s => s.trim()).filter(s => s)
                    })).filter(q => q.question && q.answer);
                } catch { setStatus('Excel Error'); return; }
            }

            // Auto-fill topic if missing based on stageId
            questions.forEach(q => {
                if (!q.topic && q.grade && q.stageId) {
                    q.topic = getStageConfig(q.grade, q.stageId).topic;
                }
            });

            if (questions.length > 0) {
                if (confirm(`${questions.length}問の問題を読み込みました。追加しますか？`)) {
                    saveQuestions([...customQuestions, ...questions]);
                }
            } else {
                setStatus('No valid questions found');
            }
        };
        if (file.name.endsWith('.json')) reader.readAsText(file);
        else reader.readAsBinaryString(file);
    };

    const handleFileUpload = (e) => processFile(e.target.files[0]);
    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
    const handleDrop = (e) => {
        e.preventDefault(); setIsDragging(false);
        if (e.dataTransfer.files.length > 0) processFile(e.dataTransfer.files[0]);
    };

    const handleExportJson = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(customQuestions, null, 2));
        const anchor = document.createElement('a');
        anchor.href = dataStr;
        anchor.download = "math_adventure_questions.json";
        anchor.click();
    };

    const handleExportExcel = () => {
        const ws = XLSX.utils.json_to_sheet(customQuestions.map(q => ({
            grade: q.grade,
            stage: q.stageId,
            topic: q.topic,
            question: q.question,
            answer: q.answer,
            options: q.options.join(',')
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Questions");
        XLSX.writeFile(wb, "math_adventure_questions.xlsx");
    };

    const handleClear = () => {
        if (confirm('すべてのカスタム問題を削除しますか？')) {
            localStorage.removeItem('customQuestions');
            setCustomQuestions([]);
            setStatus('削除しました');
        }
    };

    // --- Filter Logic ---
    const filteredQuestions = customQuestions
        .map((q, i) => {
            // Compute World for display/filtering
            const plan = CURRICULUM[q.grade] || CURRICULUM[1];
            const worldInfo = plan.find(w => q.stageId >= w.start && q.stageId <= w.end);
            return {
                ...q,
                originalIndex: i,
                worldName: worldInfo ? worldInfo.name : '-'
            };
        })
        .filter(q => {
            const matchGrade = filterGrade === 'all' || q.grade.toString() === filterGrade;
            const matchTopic = filterTopic === 'all' || q.topic === filterTopic;
            return matchGrade && matchTopic;
        })
        .sort((a, b) => {
            switch (sortOrder) {
                case 'created_asc': return a.originalIndex - b.originalIndex;
                case 'created_desc': return b.originalIndex - a.originalIndex;
                case 'grade_asc':
                    if (a.grade !== b.grade) return a.grade - b.grade;
                    return a.stageId - b.stageId;
                case 'grade_desc':
                    if (a.grade !== b.grade) return b.grade - a.grade;
                    return b.stageId - a.stageId;
                default: return 0;
            }
        });

    return (
        <main className="teacher-container">
            <h1 className="title">教師・保護者モード (問題設定)</h1>

            <div className="card content" id="editor-section">
                <div className="header-status">
                    <h2>問題エディタ</h2>
                    <span className="status-message">{status}</span>
                </div>

                <form onSubmit={handleSubmit} className="editor-form">
                    <div className="form-info-panel">
                        学習内容: <span className="highlight-topic">{formData.topic || 'ステージを選択してください'}</span>
                    </div>

                    <div className="form-row">
                        <div className="form-group small">
                            <label>学年</label>
                            <select name="grade" value={formData.grade} onChange={handleFormChange}>
                                {[1, 2, 3, 4, 5, 6].map(g => <option key={g} value={g}>{g}年生</option>)}
                            </select>
                        </div>
                        <div className="form-group medium">
                            <label>ワールド</label>
                            <select name="world" value={formData.world} onChange={handleFormChange}>
                                {currentGradePlan.map(w => (
                                    <option key={w.world} value={w.world}>{w.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group large">
                            <label>ステージ</label>
                            <select name="stageId" value={formData.stageId} onChange={handleFormChange}>
                                {stageOptions.map(opt => (
                                    <option key={opt.id} value={opt.id}>
                                        {opt.id}: {opt.name} ({opt.topic})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>問題文</label>
                        <input type="text" name="question" value={formData.question} onChange={handleFormChange} required placeholder="例: 1 + 1 = ?" />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>正解</label>
                            <input type="text" name="answer" value={formData.answer} onChange={handleFormChange} required placeholder="2" />
                        </div>
                        <div className="form-group">
                            <label>ダミー選択肢1</label>
                            <input type="text" name="opt1" value={formData.opt1} onChange={handleFormChange} required placeholder="3" />
                        </div>
                        <div className="form-group">
                            <label>選択肢2</label>
                            <input type="text" name="opt2" value={formData.opt2} onChange={handleFormChange} required placeholder="4" />
                        </div>
                        <div className="form-group">
                            <label>選択肢3</label>
                            <input type="text" name="opt3" value={formData.opt3} onChange={handleFormChange} required placeholder="5" />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary">{editingIndex !== null ? '更新する' : '追加する'}</button>
                        {editingIndex !== null && <button type="button" onClick={handleCancel} className="btn btn-ghost">キャンセル</button>}
                    </div>
                </form>
            </div>

            <div className="card content list-section">
                <div className="list-header">
                    <h3>登録されている問題 ({customQuestions.length}問)</h3>
                    <div className="list-search">
                        <select value={filterGrade} onChange={e => setFilterGrade(e.target.value)} className="filter-select">
                            <option value="all">全学年</option>
                            {[1, 2, 3, 4, 5, 6].map(g => <option key={g} value={g}>{g}年生</option>)}
                        </select>
                        <select value={filterTopic} onChange={e => setFilterTopic(e.target.value)} className="filter-select">
                            <option value="all">全単元</option>
                            {uniqueTopics.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <select value={sortOrder} onChange={e => setSortOrder(e.target.value)} className="filter-select">
                            <option value="created_desc">登録順 (新しい順)</option>
                            <option value="created_asc">登録順 (古い順)</option>
                            <option value="grade_asc">ステージ順 (昇順)</option>
                            <option value="grade_desc">ステージ順 (降順)</option>
                        </select>
                    </div>
                    <div className="list-actions">
                        <button onClick={handleExportExcel} className="btn s-btn">Excel保存</button>
                        <button onClick={handleExportJson} className="btn s-btn">JSON保存</button>
                        <button onClick={handleClear} className="btn s-btn danger">全削除</button>
                    </div>
                </div>

                <div className="questions-list">
                    {filteredQuestions.length === 0 ? (
                        <p className="empty-msg">表示する問題がありません。</p>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th className="th-grade">学年</th>
                                    <th className="th-world">ワールド</th>
                                    <th className="th-stage">Stg</th>
                                    <th className="th-topic">単元</th>
                                    <th className="th-question">問題</th>
                                    <th className="th-answer">正解</th>
                                    <th className="th-action">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredQuestions.map((q, i) => (
                                    <tr key={i} className={editingIndex === q.originalIndex ? 'editing-row' : ''}>
                                        <td>{q.grade}</td>
                                        <td className="world-cell"><div className="truncate">{q.worldName}</div></td>
                                        <td>{q.stageId}</td>
                                        <td className="topic-cell"><div className="truncate">{q.topic}</div></td>
                                        <td className="q-cell"><div className="truncate">{q.question}</div></td>
                                        <td>{q.answer}</td>
                                        <td>
                                            <button onClick={() => handleEdit(i)} className="btn xs-btn">編集</button>
                                            <button onClick={() => handleDelete(q.originalIndex)} className="btn xs-btn danger">削除</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="import-area">
                    <h4>ファイルから一括追加</h4>
                    <div
                        className={`drop-area ${isDragging ? 'dragging' : ''}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <span>📂 Excel/JSONをドロップ または </span>
                        <input type="file" accept=".xlsx,.xls,.json" onChange={handleFileUpload} id="file-upload" className="file-input" />
                        <label htmlFor="file-upload" className="link-label">ファイルを選択</label>
                    </div>
                </div>

                <button onClick={() => router.push('/')} className="btn btn-ghost return-btn">タイトルに戻る</button>
            </div>

            <style jsx>{`
                .teacher-container { padding: 2rem; max-width: 1000px; margin: 0 auto; color: white; }
                .title { text-align: center; margin-bottom: 2rem; color: #fbbf24; }
                .card { background: rgba(30, 41, 59, 0.9); padding: 1.5rem; border-radius: 1rem; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 2rem; }
                
                .header-status { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
                .status-message { color: #4ade80; font-weight: bold; }

                .editor-form { display: flex; flex-direction: column; gap: 1rem; }
                .form-info-panel { background: rgba(59, 130, 246, 0.1); padding: 0.5rem 1rem; border-radius: 4px; border-left: 4px solid #3b82f6; margin-bottom: 0.5rem; }
                .highlight-topic { font-weight: bold; color: #60a5fa; margin-left: 0.5rem; font-size: 1.1rem; }
                
                .form-row { display: flex; gap: 1rem; flex-wrap: wrap; }
                .form-group { flex: 1; display: flex; flex-direction: column; gap: 0.5rem; min-width: 120px; }
                .form-group.small { flex: 0 0 80px; }
                .form-group.medium { flex: 0 0 150px; }
                .form-group.large { flex: 2; }
                
                .form-group label { font-size: 0.9rem; color: #94a3b8; }
                .form-group input, .form-group select { padding: 0.75rem; background: rgba(0,0,0,0.3); border: 1px solid #475569; border-radius: 0.5rem; color: white; }
                
                .form-actions { display: flex; gap: 1rem; margin-top: 0.5rem; }

                .list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 1rem; }
                .list-search { display: flex; gap: 1rem; flex-wrap: wrap; }
                .filter-select { padding: 0.4rem; border-radius: 4px; background: #334155; color: white; border: 1px solid #64748b; }
                .list-actions { display: flex; gap: 0.5rem; }
                
                .questions-list { max-height: 700px; min-height: 200px; overflow-y: auto; margin-bottom: 2rem; border: 1px solid #475569; border-radius: 0.5rem; }
                
                table { width: 100%; min-width: 900px; border-collapse: collapse; font-size: 0.9rem; table-layout: fixed; }
                th, td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #334155; overflow: hidden; }
                th { background: rgba(0,0,0,0.8); position: sticky; top: 0; backdrop-filter: blur(5px); z-index: 10; box-shadow: 0 1px 0 #475569; }
                
                .th-grade { width: 60px; }
                .th-world { width: 140px; }
                .th-stage { width: 60px; }
                .th-topic { width: 140px; }
                .th-question { width: auto; }
                .th-answer { width: 80px; }
                .th-action { width: 140px; }

                .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                
                .q-cell { max-width: 100%; }
                .topic-cell { color: #bae6fd; font-size: 0.85rem; }
                .world-cell { color: #fde047; font-size: 0.85rem; }
                .editing-row { background: rgba(59, 130, 246, 0.2); }

                .import-area { background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 0.5rem;  }
                .drop-area { border: 2px dashed #475569; padding: 1rem; text-align: center; border-radius: 0.5rem; transition: all 0.2s; }
                .drop-area.dragging { border-color: #3b82f6; background: rgba(59, 130, 246, 0.1); }
                .file-input { display: none; }
                .link-label { color: #60a5fa; cursor: pointer; text-decoration: underline; }

                .btn { padding: 0.75rem 1.5rem; border-radius: 0.5rem; border: none; cursor: pointer; font-weight: bold; transition: all 0.2s; }
                .btn-primary { background: #3b82f6; color: white; }
                .s-btn { padding: 0.4rem 0.8rem; font-size: 0.8rem; background: #475569; color: white; }
                .xs-btn { padding: 0.2rem 0.5rem; font-size: 0.8rem; margin-right: 0.3rem; background: #475569; color: white; }
                .danger { background: #ef4444; }
                .btn-ghost { background: transparent; color: #94a3b8; border: 1px solid #475569; }
                .return-btn { width: 100%; margin-top: 1rem; }
                
                .btn:hover { opacity: 0.9; transform: translateY(-1px); }
            `}</style>
        </main>
    );
}
