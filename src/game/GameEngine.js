export class Token {
  constructor(id, name, ownerId) {
    this.id = id;
    this.name = name;
    this.ownerId = ownerId;
  }
}

export class Player {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.score = 0;
  }
}

export class GameEngine {
  constructor(numPlayers = 4, boardSize = 10) {
    this.boardSize = boardSize;
    // The board is an array of arrays (stacks)
    this.board = Array.from({ length: boardSize }, () => []);
    
    this.players = [];
    this.currentPlayerIndex = 0;
    this.isGameOver = false;
    this.turnHistory = [];
    
    this.initializeGame(numPlayers);
  }

  initializeGame(numPlayers) {
    const tikiNames = ['Ku', 'Lono', 'Kane', 'Kanaloa'];
    
    // Create players
    for (let i = 0; i < numPlayers; i++) {
        this.players.push(new Player(`p${i+1}`, `Player ${i+1}`));
    }
    this.setupTokens();
  }

  setupTokens() {
    const tikiNames = ['Ku', 'Lono', 'Kane', 'Kanaloa'];
    let tokenIdCounter = 1;
    for (let p of this.players) {
        for (let j = 0; j < 3; j++) {
            const tokenName = tikiNames[p.id.replace('p', '') - 1] + ' ' + (j + 1);
            const token = new Token(`t${tokenIdCounter++}`, tokenName, p.id);
            this.board[0].push(token);
        }
    }
  }

  resetGame() {
    this.board = Array.from({ length: this.boardSize }, () => []);
    this.currentPlayerIndex = 0;
    this.isGameOver = false;
    this.turnHistory = [];
    this.players.forEach(p => p.score = 0);
    this.setupTokens();
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  // Move top numTokens forward by 1 step from position.
  moveTokens(position, numTokens, playerId) {
    if (this.isGameOver) throw new Error("Game is over.");
    if (playerId !== this.getCurrentPlayer().id) throw new Error("Not your turn!");
    if (position < 0 || position >= this.boardSize - 1) throw new Error("Invalid position.");
    if (numTokens < 1 || numTokens > 3) throw new Error("Can only move 1, 2, or 3 tokens.");
    
    const stack = this.board[position];
    if (stack.length < numTokens) throw new Error("Not enough tokens in this stack.");
    
    // Extract top tokens. The end of the array is the "top" of the stack.
    // e.g. [A, B, C, D] extracting top 2 -> length is 4. slice from 4-2=2 to 4 -> [C, D].
    const movingGroup = stack.splice(stack.length - numTokens, numTokens);
    
    // Push them to the next position
    this.board[position + 1].push(...movingGroup);
    
    this.turnHistory.push(`Player ${playerId} moved ${numTokens} token(s) from pos ${position}.`);
    this.calculateScores();
    this.checkEndCondition();
    if (!this.isGameOver) this.nextTurn();
  }

  // Permute the top N tokens where N is either 2 or 3.
  // newOrder is an array of relative indices within the extracted group.
  reorderTokens(position, newOrderIds, playerId) {
    if (this.isGameOver) throw new Error("Game is over.");
    if (playerId !== this.getCurrentPlayer().id) throw new Error("Not your turn!");
    
    const numTokens = newOrderIds.length;
    if (numTokens < 2 || numTokens > 3) throw new Error("Must reorder exactly 2 or 3 tokens.");
    
    const stack = this.board[position];
    if (stack.length < numTokens) throw new Error("Not enough tokens to reorder.");

    // Extract top N tokens
    const topTokens = stack.splice(stack.length - numTokens, numTokens);
    
    // Verify that the newOrderIds match the extracted tokens
    const extractedIds = topTokens.map(t => t.id).sort();
    const sortedNewIds = [...newOrderIds].sort();
    if (JSON.stringify(extractedIds) !== JSON.stringify(sortedNewIds)) {
        // Rollback just in case and throw
        stack.push(...topTokens);
        throw new Error("Invalid token IDs provided for reordering.");
    }

    // Map provided IDs to the actual tokens
    const tokenMap = new Map();
    topTokens.forEach(t => tokenMap.set(t.id, t));

    // Construct the new order
    const orderedTokens = newOrderIds.map(id => tokenMap.get(id));
    
    // Put them back
    stack.push(...orderedTokens);

    this.turnHistory.push(`Player ${playerId} reordered ${numTokens} token(s) at pos ${position}.`);
    // Reordering does not change positions, but does cost a turn
    if (!this.isGameOver) this.nextTurn();
  }

  nextTurn() {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
  }

  calculateScores() {
    // Reset scores
    this.players.forEach(p => p.score = 0);
    
    // Position values: 1st Place (Top) = 10, 2nd = 5, 3rd = 2, 4th+ = 0
    const positionValues = [10, 5, 2];

    for (let pos = 0; pos < this.boardSize; pos++) {
      const stack = this.board[pos];
      // Work from top of stack downwards:
      // Top element is at index stack.length - 1
      for (let i = 0; i < stack.length; i++) {
        const token = stack[stack.length - 1 - i]; // 0 is top, 1 is 2nd...
        const placePoints = i < 3 ? positionValues[i] : 0;
        
        // Let Multiplier be the board position index (to encourage forward movement)
        // If at pos 0, multiplier could be 1 so they have some points? Or just 0.
        // Let's use (pos + 1) as the multiplier so pos 0 earns something.
        const tokenScore = placePoints * (pos + 1);
        
        const player = this.players.find(p => p.id === token.ownerId);
        if (player) {
            player.score += tokenScore;
        }
      }
    }
  }

  checkEndCondition() {
    // End condition: All tokens are at the maximum position (boardSize - 1)
    const tokensAtEnd = this.board[this.boardSize - 1].length;
    const totalTokens = this.players.length * 3;
    
    // We can also add a turn limit e.g., 30 turns per player -> 120 total turns
    const totalTurns = this.turnHistory.length;
    const maxTurns = this.players.length * 30; // 30 rounds maximum

    if (tokensAtEnd === totalTokens || totalTurns >= maxTurns) {
        this.isGameOver = true;
    }
  }
}
