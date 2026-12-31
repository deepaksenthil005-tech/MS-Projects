import React, { useState } from "react";
const ROWS = 2;
const COLS = 2;
const MINES = 1;
const generateBoard = () => {
    const board = Array.from({ length: ROWS }, () =>
        Array.from({ length: COLS }, () => ({
            isMine: false,
            isRevealed: false,
            value: 0,
        }))
    );
    // Place mine randomly
    let mineRow = Math.floor(Math.random() * ROWS);
    let mineCol = Math.floor(Math.random() * COLS);
    board[mineRow][mineCol].isMine = true;
    // Calculate numbers
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (board[row][col].isMine) continue;
            let count = 0;
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const r = row + i;
                    const c = col + j;
                    if (
                        r >= 0 &&
                        r < ROWS &&
                        c >= 0 &&
                        c < COLS) {
                        board[r][c].isMine
                    }
                }
            }
            count++;
            board[row][col].value = count;
        }
    }
    return board;
};

export default generateBoard;