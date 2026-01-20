'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

const GRADE_PROFILE_TEMPLATE = {
    level: 1,
    exp: 0,
    maxExp: 100,
    gold: 0,
    maxHp: 100,
    currentHp: 100,
    unlockedStages: [1],
    items: {
        potion_base: 0,
    },
    materials: {},
    equipment: [null, null],
    inventoryCharms: [],
    specialGauge: 0,
};

const INITIAL_SAVE_DATA = {
    currentGrade: 1,
    profiles: {
        1: { ...GRADE_PROFILE_TEMPLATE },
        2: { ...GRADE_PROFILE_TEMPLATE },
        3: { ...GRADE_PROFILE_TEMPLATE },
        4: { ...GRADE_PROFILE_TEMPLATE },
        5: { ...GRADE_PROFILE_TEMPLATE },
        6: { ...GRADE_PROFILE_TEMPLATE },
    }
};

export const GameProvider = ({ children }) => {
    const [state, setState] = useState(INITIAL_SAVE_DATA);
    const [isLoaded, setIsLoaded] = useState(false);

    // Convenience derived state for components
    const currentGrade = state.currentGrade;
    const saveData = state.profiles[currentGrade];

    // Load from local storage
    useEffect(() => {
        const saved = localStorage.getItem('math-rpg-save-v2'); // Using v2 for the new structure
        if (saved) {
            try {
                const parsed = JSON.parse(saved);

                // --- Migration for Charms (strings or old IDs to objects) ---
                Object.values(parsed.profiles).forEach(profile => {
                    if (profile.inventoryCharms) {
                        profile.inventoryCharms = profile.inventoryCharms.map(c => {
                            if (typeof c === 'string') {
                                // Map old IDs (atk1, atk2, etc.) to new IDs (atk_charm)
                                let id = c;
                                let level = 1;
                                if (c.startsWith('atk')) { id = 'atk_charm'; level = c.endsWith('2') ? 2 : 1; }
                                else if (c.startsWith('def')) { id = 'def_charm'; level = c.endsWith('2') ? 2 : 1; }
                                else if (c === 'luck1') id = 'luck_charm';
                                else if (c === 'regen1') id = 'regen_charm';
                                else if (c === 'crit1') id = 'crit_charm';
                                else if (c === 'gold1') id = 'gold_charm';
                                else if (c === 'exp1') id = 'exp_charm';
                                return { id, level };
                            }
                            return c;
                        });
                    }
                    if (profile.equipment) {
                        profile.equipment = profile.equipment.map(c => {
                            if (typeof c === 'string' && c !== null) {
                                let id = c;
                                let level = 1;
                                if (c.startsWith('atk')) { id = 'atk_charm'; level = c.endsWith('2') ? 2 : 1; }
                                else if (c.startsWith('def')) { id = 'def_charm'; level = c.endsWith('2') ? 2 : 1; }
                                else if (c === 'luck1') id = 'luck_charm';
                                else if (c === 'regen1') id = 'regen_charm';
                                else if (c === 'crit1') id = 'crit_charm';
                                else if (c === 'gold1') id = 'gold_charm';
                                else if (c === 'exp1') id = 'exp_charm';
                                return { id, level };
                            }
                            return c;
                        });
                    }
                });

                setState(parsed);
            } catch (e) {
                console.error('Failed to load save', e);
            }
        } else {
            // Legacy check (migration from v1)
            const legacy = localStorage.getItem('math-rpg-save');
            if (legacy) {
                try {
                    const parsed = JSON.parse(legacy);
                    const newState = JSON.parse(JSON.stringify(INITIAL_SAVE_DATA));
                    const grade = parsed.grade || 1;

                    // Copy old data into the specific grade profile
                    newState.currentGrade = grade;
                    newState.profiles[grade] = {
                        ...GRADE_PROFILE_TEMPLATE,
                        ...parsed,
                        unlockedStages: Array.isArray(parsed.unlockedStages)
                            ? parsed.unlockedStages
                            : (parsed.unlockedStages?.[grade] || [1])
                    };
                    setState(newState);
                } catch (e) {
                    console.error('Failed migration', e);
                }
            }
        }
        setIsLoaded(true);
    }, []);

    // Auto save on change
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('math-rpg-save-v2', JSON.stringify(state));
        }
    }, [state, isLoaded]);

    const updateActiveProfile = (updater) => {
        setState(prev => {
            const currentProfile = prev.profiles[prev.currentGrade];
            const updatedProfile = updater(currentProfile);
            return {
                ...prev,
                profiles: {
                    ...prev.profiles,
                    [prev.currentGrade]: updatedProfile
                }
            };
        });
    };

    const addExp = (amount) => {
        updateActiveProfile(prev => {
            let newExp = prev.exp + amount;
            let newLevel = prev.level;
            let newMaxExp = prev.maxExp;
            let newMaxHp = prev.maxHp;

            if (newExp >= prev.maxExp) {
                newExp = newExp - prev.maxExp;
                newLevel += 1;
                newMaxExp = Math.floor(newMaxExp * 1.5);
                newMaxHp += 20;
            }
            return { ...prev, exp: newExp, level: newLevel, maxExp: newMaxExp, maxHp: newMaxHp, currentHp: newMaxHp };
        });
    };

    const addSpecial = (amount) => {
        updateActiveProfile(prev => {
            let newSp = (prev.specialGauge || 0) + amount;
            if (newSp > 100) newSp = 100;
            return { ...prev, specialGauge: newSp };
        });
    };

    const resetSpecial = () => {
        updateActiveProfile(prev => ({ ...prev, specialGauge: 0 }));
    };

    const addGold = (amount) => {
        updateActiveProfile(prev => ({ ...prev, gold: prev.gold + amount }));
    };

    const unlockStage = (stageId) => {
        updateActiveProfile(prev => {
            if (!prev.unlockedStages.includes(stageId)) {
                return { ...prev, unlockedStages: [...prev.unlockedStages, stageId] };
            }
            return prev;
        });
    };

    const updateHp = (amount) => {
        updateActiveProfile(prev => {
            let newHp = prev.currentHp + amount;
            if (newHp > prev.maxHp) newHp = prev.maxHp;
            if (newHp < 0) newHp = 0;
            return { ...prev, currentHp: newHp };
        });
    };

    const buyItem = (itemType, cost) => {
        if (saveData.gold >= cost) {
            updateActiveProfile(prev => ({
                ...prev,
                gold: prev.gold - cost,
                items: {
                    ...prev.items,
                    [itemType]: (prev.items[itemType] || 0) + 1
                }
            }));
            return true;
        }
        return false;
    };

    const useItem = (itemType) => {
        if (saveData.items[itemType] > 0) {
            updateActiveProfile(prev => ({
                ...prev,
                items: {
                    ...prev.items,
                    [itemType]: prev.items[itemType] - 1
                }
            }));
            return true;
        }
        return false;
    };

    const setGrade = (grade) => {
        setState(prev => ({ ...prev, currentGrade: grade }));
    };

    const addMaterial = (matId, amount = 1) => {
        updateActiveProfile(prev => ({
            ...prev,
            materials: {
                ...prev.materials,
                [matId]: (prev.materials[matId] || 0) + amount
            }
        }));
    };

    const craftItem = (recipe) => {
        if (saveData.gold < recipe.cost) return false;
        for (const [id, required] of Object.entries(recipe.materials)) {
            const hasMat = (saveData.materials[id] || 0);
            const hasItem = (saveData.items[id] || 0);
            if ((hasMat + hasItem) < required) return false;
        }

        updateActiveProfile(prev => {
            const newMats = { ...prev.materials };
            const newItems = { ...prev.items };
            for (const [id, required] of Object.entries(recipe.materials)) {
                if (newMats[id] !== undefined && newMats[id] >= required) {
                    newMats[id] -= required;
                } else if (newItems[id] !== undefined) {
                    newItems[id] -= required;
                }
            }

            const result = recipe.result;
            const resultObj = result.endsWith('_charm') ? { id: result, level: 1 } : result;

            const nextProfile = {
                ...prev,
                gold: prev.gold - recipe.cost,
                materials: newMats,
                items: newItems
            };

            if (result.endsWith('_charm')) {
                nextProfile.inventoryCharms = [...(prev.inventoryCharms || []), resultObj];
            } else {
                nextProfile.items = { ...newItems, [result]: (newItems[result] || 0) + 1 };
            }

            return nextProfile;
        });
        return true;
    };

    const upgradeCharm = (inventoryIndex, goldCost, materialCosts) => {
        if (saveData.gold < goldCost) return false;
        for (const [mid, req] of Object.entries(materialCosts)) {
            if ((saveData.materials[mid] || 0) < req) return false;
        }

        updateActiveProfile(prev => {
            const newInv = [...prev.inventoryCharms];
            const charm = { ...newInv[inventoryIndex] };

            // Deduct costs
            const newMats = { ...prev.materials };
            for (const [mid, req] of Object.entries(materialCosts)) {
                newMats[mid] -= req;
            }

            // Upgrade
            charm.level += 1;
            newInv[inventoryIndex] = charm;

            // Update equipment if equipped
            const newEquip = prev.equipment.map(e => {
                if (e && e.id === charm.id && e.level === charm.level - 1) {
                    // This is naive if there are duplicates, but usually player only has one instance of each base charm
                    return charm;
                }
                return e;
            });

            return {
                ...prev,
                gold: prev.gold - goldCost,
                materials: newMats,
                inventoryCharms: newInv,
                equipment: newEquip
            };
        });
        return true;
    };

    const equipItem = (slotIndex, charmObj) => {
        updateActiveProfile(prev => {
            const newEquip = [...prev.equipment];
            const otherSlot = slotIndex === 0 ? 1 : 0;
            // Check if same instance is equipped in other slot
            if (newEquip[otherSlot] === charmObj) {
                newEquip[otherSlot] = null;
            }
            newEquip[slotIndex] = charmObj;
            return { ...prev, equipment: newEquip };
        });
    };

    const unequipItem = (slotIndex) => {
        updateActiveProfile(prev => {
            const newEquip = [...prev.equipment];
            newEquip[slotIndex] = null;
            return { ...prev, equipment: newEquip };
        });
    };

    const resetGame = () => {
        setState(prev => ({
            ...prev,
            profiles: {
                ...prev.profiles,
                [prev.currentGrade]: { ...GRADE_PROFILE_TEMPLATE }
            }
        }));
    };

    const sellItem = (category, id, price, inventoryIndex) => {
        updateActiveProfile(prev => {
            let newState = { ...prev, gold: prev.gold + price };
            if (category === 'items') {
                newState.items = { ...prev.items, [id]: Math.max(0, (prev.items[id] || 0) - 1) };
            } else if (category === 'materials') {
                newState.materials = { ...prev.materials, [id]: Math.max(0, (prev.materials[id] || 0) - 1) };
            } else if (category === 'charms') {
                const newInv = [...prev.inventoryCharms];
                const removedCharm = newInv.splice(inventoryIndex, 1)[0];
                newState.inventoryCharms = newInv;

                // Unequip if it was equipped
                newState.equipment = prev.equipment.map(e => e === removedCharm ? null : e);
            }
            return newState;
        });
    };

    return (
        <GameContext.Provider value={{
            saveData: { ...saveData, grade: currentGrade }, // Inject grade for backward compatibility in components
            addExp,
            addGold,
            addSpecial,
            resetSpecial,
            updateHp,
            unlockStage,
            buyItem,
            useItem,
            setGrade,
            resetGame,
            isLoaded,
            addMaterial,
            craftItem,
            upgradeCharm,
            equipItem,
            unequipItem,
            sellItem,
            allGradesData: state.profiles // Useful for title screen "Continue" check
        }}>
            {children}
        </GameContext.Provider>
    );
};
