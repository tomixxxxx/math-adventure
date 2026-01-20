'use client';
import { useState } from 'react';
import { useGame } from '../lib/game-context';
import { useRouter } from 'next/navigation';
import { RECIPES, CHARMS, MATERIALS, ITEMS, UPGRADE_CONFIG } from '../lib/game-data';

export default function ShopPage() {
  const { saveData, addGold, buyItem, updateHp, craftItem, isLoaded, sellItem, upgradeCharm } = useGame();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('buy');

  if (!isLoaded) return <div>Loading...</div>;

  const formatEffect = (effect) => {
    if (!effect) return '';
    const parts = [];
    if (effect.atk) parts.push(`攻撃力 +${effect.atk}`);
    if (effect.def) parts.push(`防御力 +${effect.def}`);
    if (effect.luck) parts.push(`ドロップ率 +${effect.luck}%`);
    if (effect.crit) parts.push(`会心率 +${effect.crit}%`);
    if (effect.gold) parts.push(`獲得ゴールド +${effect.gold}%`);
    if (effect.exp) parts.push(`獲得EXP +${effect.exp}%`);
    if (effect.regen) parts.push(`毎ターン回復 ${effect.regen.min}~${effect.regen.max}`);
    return parts.join(' / ');
  };

  const shopItems = Object.values(ITEMS).filter(i => i.cost);

  const handleBuy = (item) => {
    if (buyItem(item.id, item.cost)) {
      alert('かいました！');
    } else {
      alert('お金がたりません！');
    }
  };

  const handleCraft = (recipe) => {
    if (craftItem(recipe)) {
      alert('作成しました！');
    } else {
      alert('材料かお金がたりません！');
    }
  };

  const handleUpgrade = (idx, config) => {
    if (upgradeCharm(idx, config.req.gold, config.req.mats)) {
      alert('強化しました！');
    } else {
      alert('お金か材料がたりません！');
    }
  };

  const handleSell = (category, id, price, idx) => {
    if (confirm(`${price}G で売りますか？`)) {
      sellItem(category, id, price, idx);
    }
  };

  const checkCanCraft = (recipe) => {
    if (saveData.gold < recipe.cost) return false;
    for (const [mid, req] of Object.entries(recipe.materials)) {
      const owned = (saveData.materials[mid] || 0) + (saveData.items[mid] || 0);
      if (owned < req) return false;
    }
    return true;
  };

  const checkCanUpgrade = (goldCost, materialCosts) => {
    if (saveData.gold < goldCost) return false;
    for (const [mid, req] of Object.entries(materialCosts)) {
      if ((saveData.materials[mid] || 0) < req) return false;
    }
    return true;
  };

  const CHARM_GENRES = {
    combat: '⚔️ 戦闘系 (Combat)',
    growth: '📈 成長系 (Growth)',
    special: '✨ 特殊系 (Special)'
  };

  return (
    <div className="shop-container">
      <button onClick={() => router.push('/map')} className="btn btn-secondary back-btn">
        マップへもどる
      </button>

      <div className="shop-header">
        <h1>{
          activeTab === 'buy' ? 'アイテムショップ' :
            activeTab === 'craft' ? '錬金・合成工房' :
              activeTab === 'upgrade' ? 'お守り強化処' : '買取カウンター'
        }</h1>
        <div className="gold-display">💰 {saveData.gold} G</div>
      </div>

      <div className="shop-keeper">
        {activeTab === 'buy' ? '🧙‍♂️' : (activeTab === 'craft' || activeTab === 'upgrade') ? '⚒️' : '⚖️'}
        <div className="bubble">
          {activeTab === 'buy' ? 'いらっしゃい！' :
            activeTab === 'craft' ? '素材を使って強力なものを作れるよ！' :
              activeTab === 'upgrade' ? 'さらなる力を授けよう。' : '不要なものは売ってね'}
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'buy' ? 'active' : ''}`} onClick={() => setActiveTab('buy')}>かいもの</button>
        <button className={`tab-btn ${activeTab === 'craft' ? 'active' : ''}`} onClick={() => setActiveTab('craft')}>合成</button>
        <button className={`tab-btn ${activeTab === 'upgrade' ? 'active' : ''}`} onClick={() => setActiveTab('upgrade')}>強化</button>
        <button className={`tab-btn ${activeTab === 'sell' ? 'active' : ''}`} onClick={() => setActiveTab('sell')}>売る</button>
      </div>

      {activeTab === 'buy' && (
        <div className="buy-container">
          <div className="buy-section">
            <h2 className="section-title">🍵 回復アイテム (Healing)</h2>
            <div className="items-grid">
              {shopItems.filter(i => i.genre === 'heal').map(item => (
                <div key={item.id} className="item-card card">
                  <div className="item-icon">{item.icon}</div>
                  <h3>{item.name}</h3>
                  <p className="desc">{item.desc}</p>
                  <button
                    className="btn btn-primary buy-btn"
                    onClick={() => handleBuy(item)}
                    disabled={saveData.gold < item.cost}
                  >
                    {item.cost} G
                  </button>
                  <div className="stock">所持数: {saveData.items[item.id] || 0}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="buy-section">
            <h2 className="section-title">⚔️ 攻撃アイテム (Attack)</h2>
            <div className="items-grid">
              {shopItems.filter(i => i.genre === 'atk').map(item => (
                <div key={item.id} className="item-card card">
                  <div className="item-icon">{item.icon}</div>
                  <h3>{item.name}</h3>
                  <p className="desc">{item.desc}</p>
                  <button
                    className="btn btn-primary buy-btn"
                    onClick={() => handleBuy(item)}
                    disabled={saveData.gold < item.cost}
                  >
                    {item.cost} G
                  </button>
                  <div className="stock">所持数: {saveData.items[item.id] || 0}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'craft' && (
        <div className="craft-container">
          {Object.entries(CHARM_GENRES).map(([genre, label]) => {
            const genreRecipes = RECIPES.filter(r => CHARMS[r.result] && CHARMS[r.result].genre === genre);
            if (genreRecipes.length === 0) return null;
            return (
              <div key={genre} className="craft-section">
                <h2 className="section-title">{label}</h2>
                <div className="craft-grid">
                  {genreRecipes.map((recipe, idx) => {
                    const charm = CHARMS[recipe.result];
                    const canCraft = checkCanCraft(recipe);
                    return (
                      <div key={idx} className="craft-card card charm-border">
                        <div className="craft-icon">🧿</div>
                        <h3>{charm.name}</h3>
                        <div className="effect-val">{formatEffect(UPGRADE_CONFIG[recipe.result]?.[1]?.effect)}</div>
                        <p className="desc">{charm.desc}</p>
                        <div className="mats-list">
                          {Object.entries(recipe.materials).map(([mid, req]) => {
                            const info = MATERIALS[mid] || ITEMS[mid];
                            const owned = (saveData.materials[mid] || 0) + (saveData.items[mid] || 0);
                            return (
                              <div key={mid} className={`mat-req ${owned >= req ? 'ok' : 'ng'}`}>
                                {info?.name || mid}: {owned}/{req}
                              </div>
                            );
                          })}
                        </div>
                        <button
                          className="btn btn-primary buy-btn"
                          onClick={() => handleCraft(recipe)}
                          disabled={!canCraft}
                        >
                          {recipe.cost} G でつくる
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="craft-section">
            <h2 className="section-title">🎒 アイテム (Items)</h2>
            <div className="craft-grid">
              {RECIPES.filter(r => ITEMS[r.result]).map((recipe, idx) => {
                const item = ITEMS[recipe.result];
                const canCraft = checkCanCraft(recipe);
                return (
                  <div key={idx} className="craft-card card item-border">
                    <div className="craft-icon">{item.icon}</div>
                    <h3>{item.name}</h3>
                    <p className="desc">{item.desc}</p>
                    <div className="mats-list">
                      {Object.entries(recipe.materials).map(([mid, req]) => {
                        const info = MATERIALS[mid] || ITEMS[mid];
                        const owned = (saveData.materials[mid] || 0) + (saveData.items[mid] || 0);
                        return (
                          <div key={mid} className={`mat-req ${owned >= req ? 'ok' : 'ng'}`}>
                            {info?.name || mid}: {owned}/{req}
                          </div>
                        );
                      })}
                    </div>
                    <button
                      className="btn btn-primary buy-btn"
                      onClick={() => handleCraft(recipe)}
                      disabled={!canCraft}
                    >
                      {recipe.cost} G でつくる
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'upgrade' && (
        <div className="upgrade-container">
          <div className="upgrade-grid">
            {saveData.inventoryCharms.map((cObj, idx) => {
              const charmBase = CHARMS[cObj.id];
              const nextLv = cObj.level + 1;
              const nextConfig = UPGRADE_CONFIG[cObj.id]?.[nextLv];

              if (!nextConfig) return (
                <div key={idx} className="craft-card card charm-max-border">
                  <div className="craft-icon">👑</div>
                  <h3>{charmBase.name} Lv.{cObj.level}</h3>
                  <p className="desc">最大レベルです</p>
                  <button className="btn btn-disabled" disabled>MAX</button>
                </div>
              );

              const canUpgrade = checkCanUpgrade(nextConfig.req.gold, nextConfig.req.mats);

              return (
                <div key={idx} className="craft-card card charm-upgrade-border">
                  <div className="craft-icon">🧿</div>
                  <h3>{charmBase.name} Lv.{cObj.level} → {nextLv}</h3>
                  <div className="effect-preview">
                    {formatEffect(UPGRADE_CONFIG[cObj.id]?.[cObj.level]?.effect)} → <strong>{formatEffect(nextConfig.effect)}</strong>
                  </div>
                  <div className="mats-list">
                    <div className={`mat-req ${saveData.gold >= nextConfig.req.gold ? 'ok' : 'ng'}`}>
                      ゴールド: {saveData.gold}/{nextConfig.req.gold}
                    </div>
                    {Object.entries(nextConfig.req.mats).map(([mid, req]) => {
                      const info = MATERIALS[mid] || ITEMS[mid];
                      const owned = (saveData.materials[mid] || 0) + (saveData.items[mid] || 0);
                      return (
                        <div key={mid} className={`mat-req ${owned >= req ? 'ok' : 'ng'}`}>
                          {info?.name || mid}: {owned}/{req}
                        </div>
                      );
                    })}
                  </div>
                  <button
                    className="btn btn-primary buy-btn"
                    onClick={() => handleUpgrade(idx, nextConfig)}
                    disabled={!canUpgrade}
                  >
                    強化する
                  </button>
                </div>
              );
            })}
          </div>
          {saveData.inventoryCharms.length === 0 && (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>強化できるお守りを持っていません</div>
          )}
        </div>
      )}

      {activeTab === 'sell' && (
        <div className="sell-area">
          <h3>アイテム・素材・お守りを売却</h3>

          <div className="sell-grid">
            {/* Items */}
            {Object.entries(saveData.items).map(([id, amount]) => {
              if (amount <= 0 || !ITEMS[id]) return null;
              return (
                <div key={id} className="sell-card">
                  <span>{ITEMS[id].name} (x{amount})</span>
                  <button className="btn btn-sm btn-danger" onClick={() => handleSell('items', id, ITEMS[id].sell)}>
                    {ITEMS[id].sell}G で売る
                  </button>
                </div>
              );
            })}

            {/* Materials */}
            {Object.entries(saveData.materials).map(([id, amount]) => {
              if (amount <= 0 || !MATERIALS[id]) return null;
              return (
                <div key={id} className="sell-card">
                  <span>{MATERIALS[id].name} (x{amount})</span>
                  <button className="btn btn-sm btn-danger" onClick={() => handleSell('materials', id, MATERIALS[id].sell)}>
                    {MATERIALS[id].sell}G で売る
                  </button>
                </div>
              );
            })}

            {/* Charms */}
            {saveData.inventoryCharms.map((cObj, idx) => {
              const charm = CHARMS[cObj.id];
              if (!charm) return null;
              return (
                <div key={`charm-${idx}`} className="sell-card">
                  <span>{charm.name} Lv.{cObj.level}</span>
                  <button className="btn btn-sm btn-danger" onClick={() => handleSell('charms', cObj.id, charm.sell * cObj.level, idx)}>
                    {charm.sell * cObj.level}G で売る
                  </button>
                </div>
              );
            })}
          </div>

          {/* Fallback if empty */}
          {Object.keys(saveData.items).every(k => !saveData.items[k]) &&
            Object.keys(saveData.materials).length === 0 &&
            saveData.inventoryCharms.length === 0 && (
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>うれるものがありません</div>
            )}
        </div>
      )}



      <style jsx>{`
        .shop-container {
          min-height: 100vh;
          background: #4a3b32;
          color: white;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
        }
        .shop-header {
          display: flex;
          justify-content: space-between;
          width: 100%;
          max-width: 800px;
          margin-bottom: 2rem;
          align-items: center;
        }
        .gold-display {
          font-size: 1.5rem;
          font-weight: bold;
          background: rgba(0,0,0,0.3);
          padding: 0.5rem 1rem;
          border-radius: 20px;
        }
        .shop-keeper {
          font-size: 6rem;
          position: relative;
          margin-bottom: 2rem;
        }
        .bubble {
          position: absolute;
          top: -20px;
          right: -140px;
          background: white;
          color: black;
          padding: 1rem;
          border-radius: 20px;
          font-size: 1rem;
          font-weight: bold;
          white-space: nowrap;
          z-index: 5;
        }
        .bubble::after {
          content: '';
          position: absolute;
          left: -10px;
          top: 50%;
          border-width: 10px;
          border-style: solid;
          border-color: transparent white transparent transparent;
        }
        
        .tabs {
            display: flex;
            gap: 1rem;
            margin-bottom: 2rem;
            flex-wrap: wrap;
            justify-content: center;
        }
        .tab-btn {
            background: rgba(0,0,0,0.3);
            border: none;
            color: #aaa;
            padding: 0.8rem 1.5rem;
            font-size: 1.1rem;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.2s;
        }
        .tab-btn.active {
            background: #d97706;
            color: white;
            font-weight: bold;
            transform: scale(1.05);
        }

        .buy-container, .craft-container, .upgrade-container {
          width: 100%;
          max-width: 1000px;
          display: flex;
          flex-direction: column;
          gap: 3rem;
          margin-bottom: 2rem;
        }
        .buy-section, .craft-section {
          width: 100%;
        }
        .section-title {
          font-size: 1.8rem;
          margin-bottom: 1.5rem;
          text-align: left;
          border-bottom: 2px solid rgba(255,255,255,0.1);
          padding-bottom: 0.5rem;
          color: #fbbf24;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .items-grid, .craft-grid, .upgrade-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
          width: 100%;
        }
        .sell-area {
            width: 100%;
            max-width: 600px;
            margin-bottom: 2rem;
        }
        .sell-grid {
            display: flex; flex-direction: column; gap: 0.5rem;
        }
        .sell-card {
            background: rgba(0,0,0,0.3);
            padding: 0.5rem 1rem;
            display: flex; justify-content: space-between; align-items: center;
            border-radius: 8px;
        }
        .item-card, .craft-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          background: #5d4a3f;
          border: 2px solid #8b6e5d;
          padding: 1.5rem;
          transition: transform 0.2s, box-shadow 0.2s;
          border-radius: 12px;
        }
        .item-card:hover, .craft-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.4);
        }
        .charm-border {
            border-color: #d97706;
            background: linear-gradient(135deg, #451a03 0%, #2e1002 100%);
        }
        .charm-upgrade-border {
            border-color: #4ade80;
            background: linear-gradient(135deg, #064e3b 0%, #022c22 100%);
        }
        .charm-max-border {
            border-color: #fbbf24;
            background: linear-gradient(135deg, #451a03 0%, #2e1002 100%);
            opacity: 0.8;
        }
        .item-border {
            border-color: #3b82f6;
            background: linear-gradient(135deg, #1e3a8a 0%, #172554 100%);
        }
        .item-icon, .craft-icon {
          font-size: 3.5rem;
          margin-bottom: 0.5rem;
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
        }
        .desc {
          font-size: 0.8rem;
          color: #ccc;
          margin-bottom: 1rem;
          flex: 1;
        }
        .effect-preview {
            background: rgba(255,255,255,0.1);
            padding: 8px;
            border-radius: 4px;
            font-size: 0.85rem;
            margin-bottom: 1rem;
            width: 100%;
        }
        .buy-btn {
          width: 100%;
          margin-top: auto;
          font-weight: bold;
        }
        .btn-disabled {
            background: #333;
            color: #666;
            cursor: not-allowed;
            width: 100%;
            margin-top: auto;
            border: none;
            padding: 0.8rem;
            border-radius: 8px;
        }
        .stock {
          margin-top: 0.5rem;
          font-size: 0.8rem;
          color: #aaa;
        }
        .back-btn {
          position: absolute;
          top: 2rem;
          left: 2rem;
          width: auto;
          z-index: 100;
        }
        
        .mats-list {
            margin-bottom: 1rem;
            font-size: 0.9rem;
            background: rgba(0,0,0,0.2);
            padding: 0.5rem;
            border-radius: 8px;
            width: 100%;
        }
        .mat-req {
            display: flex;
            justify-content: space-between;
        }
        .mat-req.ok { color: #4ade80; }
        .mat-req.ng { color: #f87171; }
        .effect-preview {
          background: rgba(0,0,0,0.3);
          padding: 8px;
          border-radius: 8px;
          margin: 10px 0;
          font-size: 0.85rem;
          color: #4ade80;
        }
        .effect-preview strong {
          color: #fbbf24;
          font-size: 0.95rem;
        }
        .effect-val {
          color: #fbbf24;
          font-weight: bold;
          font-size: 0.9rem;
          margin-bottom: 5px;
        }
      `}</style>
    </div>
  );
}
