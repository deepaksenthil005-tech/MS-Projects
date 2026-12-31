import React, { useState } from "react";

const Minesweeper = () => {
    const [board, setBoard] = useState([
        [
            { value: 1, isMine: false, isRevealed: false },
            { value: 1, isMine: false, isRevealed: false },
        ],
        [
            { value: 1, isMine: false, isRevealed: false },
            { value: 0, isMine: true, isRevealed: false },
        ]
    ]);
    const revealCell = (row, col) => {
        const newBoard = [...board];
        newBoard[row][col] = {
            ...newBoard[row][col],
            isRevealed: true
        };
        setBoard(newBoard);
        if (newBoard[row][col].isMine) {
            alert("Game Over!");
        }
    };
    return (
        <div>
            <h2>2x2 Minesweeper</h2>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 60px)",
                    gap: "5px"
                }}
            >
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                        <button
                            key={`${rowIndex}-${colIndex}`}
                            onClick={() => revealCell(rowIndex, colIndex)}
                            style={{
                                width: "60px",
                                height: "60px"
                            }}
                        >
                            {cell.isRevealed
                                ?
                                cell.isMine
                                    ?
                                    "MINE"
                                    :
                                    cell.value
                                : ""
                            }
                        </button>
                    ))
                )}
            </div>
        </div>
    )
};

export default Minesweeper