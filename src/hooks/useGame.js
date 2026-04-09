import { useState, useCallback, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';

export const useGame = (numPlayers = 4, boardSize = 10) => {
    const gameRef = useRef(new GameEngine(numPlayers, boardSize));
    
    // We only need some state to trigger re-renders since GameEngine mutates internally
    const [tick, setTick] = useState(0);

    const forceRender = useCallback(() => setTick(t => t + 1), []);

    const moveTokens = useCallback((position, numTokens, playerId) => {
        try {
            gameRef.current.moveTokens(position, numTokens, playerId);
            forceRender();
        } catch (error) {
            alert(error.message);
        }
    }, [forceRender]);

    const reorderTokens = useCallback((position, newOrderIds, playerId) => {
        try {
            gameRef.current.reorderTokens(position, newOrderIds, playerId);
            forceRender();
        } catch (error) {
            alert(error.message);
        }
    }, [forceRender]);

    const resetGame = useCallback(() => {
        gameRef.current.resetGame();
        forceRender();
    }, [forceRender]);

    return {
        board: gameRef.current.board,
        players: gameRef.current.players,
        currentPlayer: gameRef.current.getCurrentPlayer(),
        isGameOver: gameRef.current.isGameOver,
        turnHistory: gameRef.current.turnHistory,
        moveTokens,
        reorderTokens,
        resetGame,
    };
};
