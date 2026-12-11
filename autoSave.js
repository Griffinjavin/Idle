<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <title>IdleMMO</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div id="app">
    <header id="top-hud">
      <div class="chat-box">
        <div id="chat-feed" class="chat-feed">
          <div class="chat-line"><span class="tag-world">[World]</span> Welcome to Sunveil Crossing!</div>
        </div>
        <div class="chat-input-row">
          <select id="chat-channel" aria-label="Chat channel">
            <option value="world">World</option>
            <option value="near">Near</option>
          </select>
          <input id="chat-input" type="text" placeholder="Type message..." maxlength="140" />
          <button id="chat-send-btn" type="button">Send</button>
        </div>
      </div>
    </header>

    <main id="world-stage">
      <canvas id="field-canvas"></canvas>

      <aside id="left-overlay" class="overlay-card">
        <div id="area-label" class="area-title">Sunveil Town</div>
        <div id="players-here" class="sub-text">Players here: 1</div>
        <div id="active-status" class="status-pill">Idle</div>
      </aside>

      <div id="action-controls">
        <button id="open-map-btn" class="side-hud-btn" type="button">Map</button>
        <button id="primary-action-btn" class="primary-action-btn" type="button" disabled>
          Safe in Town
        </button>
        <button id="open-bounty-btn" class="side-hud-btn" type="button">Bounty</button>
      </div>

      <div id="xp-strip">
        <div id="xp-fill" class="xp-fill" style="width: 0%;"></div>
        <span id="xp-text" class="xp-text">Combat Lv 1 • Total Skill Lv 9</span>
      </div>
    </main>

    <section id="tab-drawer" class="tab-drawer hidden" aria-hidden="true">
      <div class="drawer-header">
        <h2 id="drawer-title">Home</h2>
        <button id="close-drawer-btn" class="close-btn" type="button" aria-label="Close">✕</button>
      </div>
      <div id="drawer-body" class="drawer-body"></div>
    </section>

    <div id="modal-backdrop" class="modal-backdrop hidden" aria-hidden="true">
      <div id="modal-card" class="modal-card">
        <div class="modal-header">
          <h2 id="modal-title">Modal</h2>
          <button id="close-modal-btn" class="close-btn" type="button" aria-label="Close">✕</button>
        </div>
        <div id="modal-body" class="modal-body"></div>
      </div>
    </div>

    <nav id="bottom-dock" aria-label="Primary Navigation">
      <button class="nav-tab" data-tab="home" type="button">Home</button>
      <button class="nav-tab" data-tab="bag" type="button">Bag</button>
      <button class="nav-tab" data-tab="skills" type="button">Skills</button>
      <button class="nav-tab" data-tab="market" type="button">Market</button>
      <button class="nav-tab" data-tab="menu" type="button">Menu</button>
    </nav>
  </div>

  <script type="module" src="./main.js"></script>
</body>
</html>
