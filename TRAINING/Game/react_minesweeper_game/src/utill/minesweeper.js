const generateBoard = (rows, cols, mines) => {
    const board = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => ({
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            value: 0,
        }))
    );
    let mineCount = 0;
    while (mineCount < mines) {
        const row = Math.floor(Math.random() * rows);
        const col = Math.floor(Math.random() * cols);
        if (!board[row][col].isMine) {
            board[row][col].isMine = true;
            mineCount++;
        }
    }
    // Calculate numbers
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if (board[row][col].isMine) continue;
            let count = 0;
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const r = row + i;
                    const c = col + j;
                    if (
                        r >= 0 &&
                        r < rows &&
                        c >= 0 &&
                        c < cols && board[r][c].isMine) {
                        count++;
                    }
                }
            }
            board[row][col].value = count;
        }
    }
    return board;
};

export default generateBoard