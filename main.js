function showBootError(msg) {
  const feed = document.getElementById('chat-feed');
  if (feed) {
    const line = document.createElement('div');
    line.className = 'chat-line';
    line.style.cssText = 'color:#f87171;font-weight:700;padding:4px 0;';
    line.textContent = `[Boot Error] ${msg}`;
    feed.appendChild(line);
  }
}

window.addEventListener('error', (e) => {
  showBootError(e.message || 'Script error');
});

window.addEventListener('unhandledrejection', (e) => {
  showBootError(e.reason?.message || String(e.reason));
});

async function boot() {
  try {
    const files = [
      './autoSave.js',
      './skills.js',
      './items.js',
      './zones.js',
      './tickEngine.js',
      './fieldRenderer.js',
      './uiViews.js'
    ];

    const modules = [];
    for (const file of files) {
      try {
        modules.push(await import(file));
      } catch (e) {
        throw new Error(`Failed loading ${file}: ${e.message}`);
      }
    }

    const [
      { loadGameState, initAutoSave, saveGameState },
      { SKILLS, rollGatherYield },
      { getItem },
      { getZoneById },
      { processOfflineProgress, startTickLoop, grantSkillXp },
      { createFieldRenderer },
      { renderHud, renderTabDrawer, openZoneMapModal, formatDuration }
    ] = modules;

    const gameState = loadGameState();
    initAutoSave(gameState);

    const canvas = document.getElementById('field-canvas');
    const renderer = createFieldRenderer(canvas);

    const drawer = document.getElementById('tab-drawer');
    const drawerTitle = document.getElementById('drawer-title');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const navTabs = document.querySelectorAll('.nav-tab');

    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const closeModalBtn = document.getElementById('close-modal-btn');

    let activeTab = null;

    function appendChat(channel, text, isSystem = false) {
      const feed = document.getElementById('chat-feed');
      if (!feed) return;
      const line = document.createElement('div');
      line.className = 'chat-line';
      const tag = channel === 'near' ? '[Near]' : '[World]';
      line.innerHTML = `<span class="tag-world">${tag}</span> ${isSystem ? `<em>${text}</em>` : text}`;
      feed.appendChild(line);
      feed.scrollTop = feed.scrollHeight;
    }

    function getCurrentArea(state) {
      const zone = getZoneById(state.location.zoneId);
      if (state.location.areaId === zone.town.id) {
        return { zone, area: zone.town, isTown: true };
      }
      const found = zone.subAreas.find((a) => a.id === state.location.areaId) || zone.town;
      return { zone, area: found, isTown: found.id === zone.town.id };
    }

    function startSkillAction(skillId) {
      const skill = SKILLS[skillId];
      if (!skill) return;

      if (skill.category === 'gathering') {
        const { area } = getCurrentArea(gameState);
        const matchingNode =
          skill.nodes.find((n) => n.id === area.nodeId) ||
          skill.nodes.find((n) => n.reqLevel <= gameState.skills[skillId].level) ||
          skill.nodes[0];

        gameState.activeAction = {
          type: 'gather',
          skillId,
          nodeId: matchingNode.id,
          remainingYield: rollGatherYield(skillId),
          progressMs: 0
        };
      } else if (skill.category === 'production') {
        const recipe = skill.recipes?.[0];
        if (!recipe) return;
        gameState.activeAction = {
          type: 'produce',
          skillId,
          recipeId: recipe.id,
          progressMs: 0
        };
      } else if (skill.category === 'bounty') {
        gameState.activeAction = {
          type: 'combat',
          mobLevel: 10,
          swingMs: 2200,
          progressMs: 0,
          isBounty: true
        };
      }

      saveGameState(gameState);
      renderHud(gameState);
      if (activeTab === 'skills') {
        renderTabDrawer('skills', gameState, uiActions);
      }
    }

    const uiActions = {
      onStateChange: () => {
        saveGameState(gameState);
        renderHud(gameState);
      },
      onStartSkill: startSkillAction
    };

    const offlineSummary = processOfflineProgress(gameState);
    if (offlineSummary.elapsedMs > 0 && gameState.settings.showOfflineSummary) {
      const capNote = offlineSummary.wasCapped ? ' (12h cap)' : '';
      appendChat(
        'world',
        `Away ${formatDuration(offlineSummary.elapsedMs / 1000)}${capNote}: +${offlineSummary.xpGained} XP, +${offlineSummary.goldGained}g.`,
        true
      );
    }

    renderHud(gameState);

    document.getElementById('primary-action-btn')?.addEventListener('click', () => {
      const { area, isTown } = getCurrentArea(gameState);
      if (isTown) return;

      if (gameState.activeAction) {
        gameState.activeAction = null;
        saveGameState(gameState);
        renderHud(gameState);
        return;
      }

      if (area.actionType === 'combat') {
        gameState.activeAction = {
          type: 'combat',
          mobLevel: area.mobLevel || 1,
          swingMs: 2200,
          progressMs: 0,
          isBounty: false
        };
      } else if (area.actionType && SKILLS[area.actionType]) {
        startSkillAction(area.actionType);
        return;
      }

      saveGameState(gameState);
      renderHud(gameState);
    });

    document.getElementById('open-map-btn')?.addEventListener('click', () => {
      openZoneMapModal(gameState, (zoneId, areaId) => {
        gameState.location.zoneId = zoneId;
        gameState.location.areaId = areaId;
        gameState.activeAction = null;
        saveGameState(gameState);
        renderHud(gameState);
      });
    });

    document.getElementById('open-bounty-btn')?.addEventListener('click', () => {
      startSkillAction('slayer');
      appendChat('near', 'Slayer bounty started!', true);
    });

    document.getElementById('chat-send-btn')?.addEventListener('click', () => {
      const input = document.getElementById('chat-input');
      const channelSel = document.getElementById('chat-channel');
      const text = input?.value.trim();
      if (!text) return;
      appendChat(channelSel?.value || 'world', `You: ${text}`);
      input.value = '';
    });

    navTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        if (activeTab === tab && !drawer.classList.contains('hidden')) {
          drawer.classList.add('hidden');
          btn.classList.remove('active');
          activeTab = null;
          return;
        }

        activeTab = tab;
        navTabs.forEach((b) => b.classList.toggle('active', b === btn));
        drawerTitle.textContent = tab[0].toUpperCase() + tab.slice(1);
        drawer.classList.remove('hidden');
        renderTabDrawer(activeTab, gameState, uiActions);
      });
    });

    closeDrawerBtn?.addEventListener('click', () => {
      drawer.classList.add('hidden');
      navTabs.forEach((b) => b.classList.remove('active'));
      activeTab = null;
    });

    closeModalBtn?.addEventListener('click', () => {
      modalBackdrop.classList.add('hidden');
      modalTitle.textContent = '';
      modalBody.innerHTML = '';
    });

    startTickLoop(gameState, (evt) => {
      if (evt) {
        if (gameState.settings.showFloatingText) {
          if (evt.kind === 'gather') {
            const item = getItem(evt.itemId);
            renderer.spawnPopup(`+1 ${item?.name || evt.itemId} (+${evt.xp} XP)`, '#38b26f');
          } else if (evt.kind === 'produce') {
            const item = getItem(evt.itemId);
            renderer.spawnPopup(`+${evt.qty} ${item?.name || evt.itemId}`, '#e5b84b');
          } else if (evt.kind === 'combat') {
            renderer.spawnPopup(`-${evt.dmg} • +${evt.xp} XP`, '#f87171');
          }
          if (evt.leveledUp) {
            grantSkillXp(gameState, 'slayer', 0);
            appendChat('world', 'Level up! Progress saved automatically.', true);
          }
        }

        renderHud(gameState);
        if (activeTab === 'skills' && !drawer.classList.contains('hidden')) {
          renderTabDrawer('skills', gameState, uiActions);
        }
      }

      renderer.draw(gameState);
    });

    window.IdleMMO = { state: gameState };
  } catch (err) {
    showBootError(err?.message || String(err));
  }
}

boot();
