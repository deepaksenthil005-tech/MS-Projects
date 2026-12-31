import { useState } from "react";
import generateBoard from "../utill/generateBoard";
const DynamicMineSweeper = () => {
    const [board, setBoard] = useState(generateBoard());
    const revealCell = (row, col) => {
        const newBoard = board.map((r) =>
            r.map((cell) => ({ ...cell }))
        );
        newBoard[row][col].isRevealed = true;
        if (newBoard[row][col].isMine) {
            alert(" Game Over!");
            newBoard.forEach((row) =>
                row.forEach((cell) => {
                    if (cell.isMine) {
                        cell.isRevealed = true;
                    }
                })
            )
        }
        setBoard(newBoard);
    }
    const restartGame = () => {
        setBoard(() => (generateBoard()));
    };
    return (
        <div style={{ textAlign: "center" }}>
            <h2>Dynamic 2×2 Minesweeper</h2>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(2, 60px)`,
                    gap: "5px",
                    justifyContent: "center",
                }}
            >
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                        <button
                            key={`${rowIndex}-${colIndex}`}
                            onClick={() => revealCell(rowIndex, colIndex)}
                            style={{
                                width: "60px",
                                height: "60px",
                                fontSize: "20px",
                            }}
                        >
                            {cell.isRevealed
                                ?
                                cell.isMine
                                    ?
                                    "mine"
                                    : cell.value :

                                "flag"}
                        </button>
                    ))
                )}
            </div>
            <br />
            <button onClick={restartGame}>
                Restart
            </button>
        </div>
    );
}

export default DynamicMineSweeper;