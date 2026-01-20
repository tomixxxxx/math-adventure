const fs = require('fs');
const XLSX = require('xlsx');
const path = require('path');

const sampleData = [
    // --- 1年生 ---
    { grade: 1, stage: 1, question: "1 + 1 = ?", answer: 2, options: "3, 4, 0" },
    { grade: 1, stage: 2, question: "2 + 3 = ?", answer: 5, options: "4, 6, 7" },
    { grade: 1, stage: 3, question: "5 + 0 = ?", answer: 5, options: "0, 10, 50" },
    { grade: 1, stage: 4, question: "りんごが 3こ、みかんが 2こ あります。あわせて いくつ？", answer: 5, options: "1, 4, 6" },
    { grade: 1, stage: 5, question: "10 - 2 = ?", answer: 8, options: "7, 9, 6" }, // Boss
    { grade: 1, stage: 6, question: "3 + 7 = ?", answer: 10, options: "9, 11, 8" },
    { grade: 1, stage: 7, question: "8 - 3 = ?", answer: 5, options: "4, 6, 2" },
    { grade: 1, stage: 8, question: "とけいの ながいはりが 12、みじかいはりが 3。いま なんじ？", answer: "3じ", options: "12じ, 6じ, 9じ" },
    { grade: 1, stage: 9, question: "10より 2 おおきい かずは？", answer: 12, options: "8, 20, 11" },
    { grade: 1, stage: 10, question: "15 - 5 = ?", answer: 10, options: "5, 0, 20" },

    // --- 2年生 ---
    { grade: 2, stage: 11, question: "1時間は 何分？", answer: "60分", options: "30分, 100分, 10分" },
    { grade: 2, stage: 12, question: "24 + 53 = ?", answer: 77, options: "67, 87, 78" },
    { grade: 2, stage: 13, question: "85 - 32 = ?", answer: 53, options: "52, 63, 43" },
    { grade: 2, stage: 14, question: "2 × 3 = ?", answer: 6, options: "5, 8, 9" },
    { grade: 2, stage: 15, question: "5 × 4 = ?", answer: 20, options: "9, 25, 15" },
    { grade: 2, stage: 16, question: "100cm は 何m？", answer: "1m", options: "10m, 100m, 0.1m" },
    { grade: 2, stage: 17, question: "300 + 400 = ?", answer: 700, options: "600, 800, 100" },
    { grade: 2, stage: 18, question: "九九： 7 × 7 = ?", answer: 49, options: "42, 56, 14" },
    { grade: 2, stage: 19, question: "1000 - 300 = ?", answer: 700, options: "600, 800, 200" },
    { grade: 2, stage: 20, question: "はこの形（さいころ）の 頂点(ちょうてん)は いくつ？", answer: 8, options: "6, 12, 4" },

    // --- 3年生 ---
    { grade: 3, stage: 21, question: "12 ÷ 3 = ?", answer: 4, options: "3, 5, 2" },
    { grade: 3, stage: 22, question: "あまりのある割り算： 14 ÷ 3 = ?", answer: "4あまり2", options: "3あまり2, 5あまり1, 4あまり1" },
    { grade: 3, stage: 23, question: "0.5 + 0.3 = ?", answer: 0.8, options: "0.2, 0.9, 1.0" },
    { grade: 3, stage: 24, question: "1/5 + 2/5 = ?", answer: "3/5", options: "2/5, 4/5, 1/10" },
    { grade: 3, stage: 25, question: "1km は 何m？", answer: "1000m", options: "100m, 10m, 10000m" },
    { grade: 3, stage: 26, question: "23 × 3 = ?", answer: 69, options: "59, 79, 66" },
    { grade: 3, stage: 27, question: "円のまわりの長さを 何という？", answer: "円周", options: "直径, 半径, 球" },
    { grade: 3, stage: 28, question: "1分30秒 は 何秒？", answer: "90秒", options: "60秒, 100秒, 130秒" },
    { grade: 3, stage: 29, question: "三角形で、すべての辺の長さが等しいものは？", answer: "正三角形", options: "二等辺三角形, 直角三角形, 不等辺三角形" },
    { grade: 3, stage: 30, question: "重さ： 1kg は 何g？", answer: "1000g", options: "100g, 10g, 10000g" },

    // --- 4年生 ---
    { grade: 4, stage: 1, question: "角度： 直角は 何度？", answer: "90度", options: "60度, 180度, 360度" },
    { grade: 4, stage: 2, question: "長方形の面積の公式は？", answer: "たて×よこ", options: "たて＋よこ, (たて＋よこ)×2, 辺×辺" },
    { grade: 4, stage: 3, question: "4.2 - 1.5 = ?", answer: 2.7, options: "3.7, 2.3, 3.3" },
    { grade: 4, stage: 4, question: "72 ÷ 12 = ?", answer: 6, options: "5, 7, 8" },
    { grade: 4, stage: 5, question: "がい数： 1234 を四捨五入して千の位までのがい数にすると？", answer: 1000, options: "1230, 2000, 1200" },
    { grade: 4, stage: 6, question: "立方体の展開図の面は いくつ？", answer: 6, options: "4, 8, 12" },
    { grade: 4, stage: 7, question: "1/3 と 1/4、大きいのはどっち？", answer: "1/3", options: "1/4, 同じ, わからない" },
    { grade: 4, stage: 8, question: "(6 + 4) × 5 = ?", answer: 50, options: "26, 34, 40" },
    { grade: 4, stage: 9, question: "平行四辺形の面積： 底辺5cm、高さ4cm", answer: "20c㎡", options: "10c㎡, 18c㎡, 9c㎡" },
    { grade: 4, stage: 10, question: "0.01 が 145こ 集まった数は？", answer: 1.45, options: "14.5, 0.145, 145" },

    // --- 5年生 ---
    { grade: 5, stage: 11, question: "体積： 1辺が2cmの立方体の体積は？", answer: "8c㎥", options: "4c㎥, 12c㎥, 6c㎥" },
    { grade: 5, stage: 12, question: "小数のかけ算： 0.2 × 0.3 = ?", answer: 0.06, options: "0.6, 6.0, 0.05" },
    { grade: 5, stage: 13, question: "三角形の面積： 底辺6cm、高さ4cm", answer: "12c㎡", options: "24c㎡, 10c㎡, 20c㎡" },
    { grade: 5, stage: 14, question: "平均： 4, 6, 8 の平均は？", answer: 6, options: "5, 7, 18" },
    { grade: 5, stage: 15, question: "割合： 200円の 50% は？", answer: "100円", options: "50円, 150円, 20円" },
    { grade: 5, stage: 16, question: "円周率はおよそいくつ？", answer: 3.14, options: "3, 3.1, 3.14159" },
    { grade: 5, stage: 17, question: "最大公約数： 12 と 18 の最大公約数は？", answer: 6, options: "3, 2, 9" },
    { grade: 5, stage: 18, question: "分数のたし算： 1/2 + 1/3 = ?", answer: "5/6", options: "2/5, 1/6, 2/6" },
    { grade: 5, stage: 19, question: "角柱の頂点の数 = 底面の頂点の数 × ？", answer: 2, options: "3, 4, 1" },
    { grade: 5, stage: 20, question: "速さ： 時速60kmで 2時間進むと？", answer: "120km", options: "30km, 62km, 180km" },

    // --- 6年生 ---
    { grade: 6, stage: 21, question: "対称： 点対称な図形はどれ？", answer: "平行四辺形", options: "正三角形, 二等辺三角形, 台形" },
    { grade: 6, stage: 22, question: "分数のかけ算： 2/3 × 3/4 = ?", answer: "1/2", options: "5/7, 6/12, 1/3" },
    { grade: 6, stage: 23, question: "分数のわり算： 1/2 ÷ 1/4 = ?", answer: 2, options: "1/8, 1/2, 4" },
    { grade: 6, stage: 24, question: "円の面積の公式は？", answer: "半径×半径×3.14", options: "直径×3.14, 半径×2×3.14, 底辺×高さ" },
    { grade: 6, stage: 25, question: "比： 2 : 3 = x : 9。 xは？", answer: 6, options: "4, 5, 8" },
    { grade: 6, stage: 26, question: "拡大図・縮図： 2cmを3倍に拡大すると？", answer: "6cm", options: "5cm, 9cm, 2.3cm" },
    { grade: 6, stage: 27, question: "角柱の体積の公式は？", answer: "底面積×高さ", options: "底面積＋高さ, 底面積×高さ÷2, 底面積×高さ÷3" },
    { grade: 6, stage: 28, question: "並べ方： A, B, C の3人を1列に並べる方法は？", answer: "6通り", options: "3通り, 9通り, 27通り" },
    { grade: 6, stage: 29, question: "単位： 1L(リットル) は 何c㎥？", answer: "1000c㎥", options: "100c㎥, 10c㎥, 10000c㎥" },
    { grade: 6, stage: 30, question: "xを使った式： 1個100円のパンをx個買った代金は？", answer: "100 × x", options: "100 + x, 100 ÷ x, x ÷ 100" }
];

// Excel File Generation
const worksheet = XLSX.utils.json_to_sheet(sampleData.map(d => ({
    "学年": d.grade,
    "ステージ": d.stage,
    "問題": d.question,
    "答え": d.answer,
    "選択肢": d.options
})));

const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "サンプル問題");

const xlsxPath = path.join(process.cwd(), 'sample_questions.xlsx');
XLSX.writeFile(workbook, xlsxPath);
console.log(`Created Excel file at: ${xlsxPath}`);

// JSON File Generation
const jsonPath = path.join(process.cwd(), 'sample_questions.json');
const jsonData = sampleData.map(d => ({
    grade: d.grade,
    stageId: d.stage,
    question: d.question,
    answer: d.answer,
    options: d.options.split(',').map(s => s.trim())
}));

fs.writeFileSync(jsonPath, JSON.stringify(jsonData, null, 2), 'utf8');
console.log(`Created JSON file at: ${jsonPath}`);
