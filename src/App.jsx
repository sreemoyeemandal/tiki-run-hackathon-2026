import React, { useState } from 'react';
import { useGame } from './hooks/useGame';
import './index.css';

function GameMain({ numPlayers, goBack }) {
  const { board, players, currentPlayer, isGameOver, turnHistory, moveTokens, reorderTokens, resetGame } = useGame(numPlayers, 10);
  
  const [selectedStack, setSelectedStack] = useState(null); // { index, tokens }
  const [modalMode, setModalMode] = useState(null); // 'ACTION', 'MOVE', 'REORDER'
  const [showRules, setShowRules] = useState(false);

  const handleStackClick = (index, tokens) => {
    if (isGameOver) return;
    if (tokens.length === 0) return;
    setSelectedStack({ index, tokens });
    setModalMode('ACTION');
  };

  const handleMoveAction = (count) => {
    moveTokens(selectedStack.index, count, currentPlayer.id);
    closeModal();
  };

  const handleReorderAction = (newOrder) => {
    reorderTokens(selectedStack.index, newOrder, currentPlayer.id);
    closeModal();
  };

  const closeModal = () => {
    setSelectedStack(null);
    setModalMode(null);
  };

  // Reordering Logic State
  const [tempReorder, setTempReorder] = useState([]); // Array of IDs
  
  const initiateReorder = () => {
    // Just select the top 2 elements for simplicity in this MVP 
    // In a full game we might let them pick 2 or 3
    const count = Math.min(selectedStack.tokens.length, 3);
    if (count < 2) {
        alert("Not enough tokens to reorder");
        return;
    }
    const targetTokens = selectedStack.tokens.slice(-count);
    // Reverse them as a default reorder action for quick playtest
    const newOrder = targetTokens.map(t => t.id).reverse();
    handleReorderAction(newOrder);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="title">TIKI RUN</h1>
        <p className="subtitle">NPC Board2Code Hackathon</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
          <button className="btn primary" style={{ padding: '0.5rem 1rem'}} onClick={() => setShowRules(true)}>📖 How To Play</button>
          <button className="btn" style={{ padding: '0.5rem 1rem', background: 'transparent'}} onClick={resetGame}>🔄 Reset Game</button>
          <button className="btn" style={{ padding: '0.5rem 1rem', background: 'transparent'}} onClick={goBack}>⬅️ Change Players</button>
        </div>
      </header>

      {isGameOver && (
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', borderColor: 'var(--accent-green)'}}>
              <h2 style={{color: 'var(--accent-green)', fontSize: '2rem'}}>GAME OVER!</h2>
              <p>Top score wins!</p>
          </div>
      )}

      {/* Players */}
      <div className="players-container">
        {players.map((p) => (
          <div key={p.id} className={`glass-panel player-card ${currentPlayer.id === p.id && !isGameOver ? 'active' : ''}`}>
            <div className="player-name">{p.name}</div>
            <div className="player-score">{p.score} pts</div>
          </div>
        ))}
      </div>

      {/* Board */}
      <div className="glass-panel board-track">
        {board.map((stack, idx) => (
          <div key={idx} className="board-slot">
            <div 
              className={`stack-container ${selectedStack && selectedStack.index === idx ? 'active' : ''}`} 
              onClick={() => handleStackClick(idx, stack)}
            >
              {stack.map((token, tIdx) => (
                <div key={token.id} className={`token ${token.ownerId}-token`} style={{ zIndex: tIdx }} title={token.name}>
                   {token.ownerId}: {token.id}
                </div>
              ))}
            </div>
            <div className="slot-marker">Pos {idx}</div>
          </div>
        ))}
      </div>

      {/* History Log */}
      <div className="glass-panel history-log">
        <h3>Turn History</h3>
        {turnHistory.length === 0 && <p style={{marginTop: '1rem'}}>No actions yet. Player 1 starts!</p>}
        {turnHistory.map((log, i) => (
          <div key={i} className="history-item">{log}</div>
        ))}
        {/* Auto scroll stub */}
        <div style={{ float:"left", clear: "both" }} />
      </div>

      {/* Action Modal */}
      {modalMode && selectedStack && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Pos {selectedStack.index} Action</h3>
            <p style={{textAlign: 'center'}}>Extracting from top of stack. Turn: {currentPlayer.name}</p>
            
            {modalMode === 'ACTION' && (
                <div className="btn-group">
                    <button className="btn primary" onClick={() => setModalMode('MOVE')}>Move Tokens</button>
                    <button className="btn" onClick={initiateReorder}>Quick Reorder (Top 2-3 Reverse)</button>
                    <button className="btn" onClick={closeModal} style={{marginTop: '1rem', background: 'transparent'}}>Cancel</button>
                </div>
            )}

            {modalMode === 'MOVE' && (
                <div className="btn-group">
                    <p style={{textAlign: 'center', marginBottom: '1rem'}}>How many tokens to move forward?</p>
                    {selectedStack.tokens.length >= 1 && <button className="btn primary" onClick={() => handleMoveAction(1)}>Move 1 Token</button>}
                    {selectedStack.tokens.length >= 2 && <button className="btn primary" onClick={() => handleMoveAction(2)}>Move 2 Tokens</button>}
                    {selectedStack.tokens.length >= 3 && <button className="btn primary" onClick={() => handleMoveAction(3)}>Move 3 Tokens</button>}
                    <button className="btn" onClick={closeModal} style={{marginTop: '1rem', background: 'transparent'}}>Cancel</button>
                </div>
            )}
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {showRules && (
        <div className="modal-overlay" onClick={() => setShowRules(false)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{textAlign: 'left'}}>
            <h2 className="title" style={{fontSize: '2rem', textAlign: 'center'}}>How To Play</h2>
            
            <div style={{color: 'var(--text-secondary)', lineHeight: '1.6'}}>
                <h3 style={{color: 'var(--text-primary)', marginTop: '1rem'}}>🎯 Objective</h3>
                <p>Score the most points by maneuvering your Tikis to the top of the stacks and further down the board.</p>

                <h3 style={{color: 'var(--text-primary)', marginTop: '1rem'}}>⚡ Locked Mechanics</h3>
                <p>Click on any stack to take one of two actions on your turn:</p>
                <ul style={{marginLeft: '1.5rem', marginTop: '0.5rem'}}>
                    <li style={{marginBottom: '0.5rem'}}><strong>Move Action:</strong> Grab the top 1, 2, or 3 Tikis of any stack and push them exactly 1 slot forward. Their internal order is perfectly preserved.</li>
                    <li><strong>Reorder Action:</strong> Manipulate the "pecking order". Select the top 2-3 Tikis of a stack and physically reverse them to bury opponents or boost your own Tikis.</li>
                </ul>

                <h3 style={{color: 'var(--text-primary)', marginTop: '1rem'}}>🏆 Scoring System</h3>
                <p>Your score is calculated dynamically based on stacking hierarchy and momentum:</p>
                <ul style={{marginLeft: '1.5rem', marginTop: '0.5rem'}}>
                    <li><strong>1st Place (Top):</strong> 10 pts</li>
                    <li><strong>2nd Place:</strong> 5 pts</li>
                    <li><strong>3rd Place:</strong> 2 pts</li>
                </ul>
                <p style={{marginTop: '0.5rem'}}><em>Momentum Multiplier:</em> The base points above are multiplied by the board slot number (+1). Moving further down the track massively multiplies your potential points!</p>
            </div>

            <button className="btn primary" onClick={() => setShowRules(false)} style={{marginTop: '1rem'}}>Let's Play!</button>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [numPlayers, setNumPlayers] = useState(null);

  if (!numPlayers) {
    return (
      <div className="app-container" style={{justifyContent: 'center', minHeight: '100vh'}}>
        <div className="glass-panel" style={{padding: '3rem', textAlign: 'center'}}>
          <h1 className="title" style={{fontSize: '4rem', marginBottom: '1rem'}}>TIKI RUN</h1>
          <p className="subtitle" style={{marginBottom: '2rem'}}>Select Number of Players</p>
          <div style={{display: 'flex', justifyContent: 'center', gap: '1rem'}}>
            <button className="btn primary" style={{padding: '1rem 2rem', fontSize: '1.2rem'}} onClick={() => setNumPlayers(2)}>2 Players</button>
            <button className="btn primary" style={{padding: '1rem 2rem', fontSize: '1.2rem'}} onClick={() => setNumPlayers(4)}>4 Players</button>
          </div>
        </div>
      </div>
    );
  }

  return <GameMain numPlayers={numPlayers} goBack={() => setNumPlayers(null)} />;
}

export default App;
