import React, { useState, useEffect } from "react";
import generateBoard from "../utill/generateBoard";

const Minesweeper = () => {
    const [board, setBoard] = useState(generateBoard(2, 2, 3));
    const config = {
        rows: 2,
        cols: 2,
        mines: 3,
    };
    const [score, setScore] = useState(0);
    const [timer, setTimer] = useState(0);
    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(interval);
    }, []);
    const restartGame = () => {
        setBoard(generateBoard(2, 2, 3));
        setScore(0);
        setTimer(0);
    };
    const revealCell = (row, col) => {
        const newBoard = board.map((r) =>
            r.map((cell) => ({ ...cell }))
        );
        const cell = newBoard[row][col];
        if (!cell.isRevealed || cell.isFlagged) {
            cell.isRevealed = true;
        }
        if (cell.isMine) {
            alert(" Game Over!");
            restartGame();
            return;
        }
        const newScore = score + 10;
        setScore(newScore);
        const totalSafeCells = newBoard.flat().filter((cell) => !cell.isMine).length;
        const revealedSafeCells = newBoard.flat().filter((cell) => cell.isRevealed && !cell.isMine).length;
        if (revealedSafeCells === totalSafeCells) {
            setBoard(newBoard);
            setTimeout(() => {
                alert(`You Win!\nScore: ${newScore}\nTime: ${minutes}:${seconds}`);
                restartGame();
            }, 100);
            return;
        }
        setBoard(newBoard);
    };
    const toggleFlag = (e, row, col) => {
        e.preventDefault();
        const newBoard = board.map((r) =>
            r.map((cell) => ({ ...cell }))
        );
        const cell = newBoard[row][col];
        if (!cell.isRevealed) {
            cell.isFlagged = !cell.isFlagged;
            setBoard(newBoard);
            return;
        }
    };
    const minutes = String(Math.floor(timer / 60)).padStart(2, "0");
    const seconds = String(timer % 60).padStart(2, "0");
    const maxScore = (config.rows * config.cols - config.mines) * 10;
    return (
        <div style={{ textAlign: "center", padding: "20px" }}>
            <h2>
                Minesweeper ({config.rows} x {config.cols})
            </h2>
            <h3> Score: {score}</h3>
            <h3> Max Score: {maxScore}</h3>
            <h3>
                Timer: {minutes}:{seconds}
            </h3>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${config.cols}, 60px)`,
                    gap: "5px",
                    justifyContent: "center",
                    marginTop: "20px",
                }}
            >
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                        <button key={`${rowIndex}-${colIndex}`}
                            onClick={() => revealCell(rowIndex, colIndex)}
                            onContextMenu={(e) => toggleFlag(e, rowIndex, colIndex)}
                            style={{
                                width: "60px",
                                height: "60px",
                                fontSize: "20px",
                                cursor: "pointer",
                            }}
                        >
                            {cell.isFlagged ? "🚩" : cell.isRevealed ? cell.isMine ? "💣" : cell.value : ""}
                        </button>
                    ))
                )}
            </div>
            <button
                onClick={restartGame}
                style={{
                    marginTop: "20px",
                    padding: "10px 20px",
                    fontSize: "16px",
                }}
            >
                Restart
            </button>
        </div>
    );
}
export default Minesweeper