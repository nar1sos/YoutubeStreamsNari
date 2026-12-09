// =========================================================================
// ChessTV — Полноценный движок шахмат (FIDE Rules + AI + Move Classification + SVG Arrows)
// =========================================================================
(function (global) {
  'use strict';

  const PIECE_UNICODE = {
    wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
    bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟'
  };

  const PIECE_VALUES = {
    P: 100,
    N: 320,
    B: 330,
    R: 500,
    Q: 900,
    K: 20000
  };

  const MOVE_CLASSIFICATIONS = {
    brilliant: {
      key: 'brilliant',
      symbol: '!!',
      label: 'Brilliant',
      bg: '#1baca6',
      fg: '#ffffff',
      textColor: '#26c6da',
      arrowColor: 'rgba(129, 182, 76, 0.92)'
    },
    great: {
      key: 'great',
      symbol: '!',
      label: 'Great Move',
      bg: '#5c8bb0',
      fg: '#ffffff',
      textColor: '#74a9d8',
      arrowColor: 'rgba(129, 182, 76, 0.88)'
    },
    best: {
      key: 'best',
      symbol: '★',
      label: 'Best Move',
      bg: '#81b64c',
      fg: '#ffffff',
      textColor: '#96c93d',
      arrowColor: 'rgba(129, 182, 76, 0.88)'
    },
    excellent: {
      key: 'excellent',
      symbol: '👍',
      label: 'Excellent',
      bg: '#81b64c',
      fg: '#ffffff',
      textColor: '#96c93d',
      arrowColor: 'rgba(129, 182, 76, 0.82)'
    },
    good: {
      key: 'good',
      symbol: '✓',
      label: 'Good',
      bg: '#8da873',
      fg: '#ffffff',
      textColor: '#9db882',
      arrowColor: 'rgba(129, 182, 76, 0.78)'
    },
    book: {
      key: 'book',
      symbol: '📖',
      label: 'Book',
      bg: '#a88865',
      fg: '#ffffff',
      textColor: '#c49f77',
      arrowColor: 'rgba(129, 182, 76, 0.82)'
    },
    inaccuracy: {
      key: 'inaccuracy',
      symbol: '?!',
      label: 'Inaccuracy',
      bg: '#f7c631',
      fg: '#1f2429',
      textColor: '#f7c631',
      arrowColor: 'rgba(247, 198, 49, 0.85)'
    },
    mistake: {
      key: 'mistake',
      symbol: '?',
      label: 'Mistake',
      bg: '#e58f2a',
      fg: '#ffffff',
      textColor: '#f09d38',
      arrowColor: 'rgba(229, 143, 42, 0.88)'
    },
    miss: {
      key: 'miss',
      symbol: '✕',
      label: 'Miss',
      bg: '#e65c4f',
      fg: '#ffffff',
      textColor: '#f26d60',
      arrowColor: 'rgba(230, 92, 79, 0.88)'
    },
    blunder: {
      key: 'blunder',
      symbol: '??',
      label: 'Blunder',
      bg: '#ca3431',
      fg: '#ffffff',
      textColor: '#e03e3b',
      arrowColor: 'rgba(202, 52, 49, 0.92)'
    }
  };

  const PST = {
    P: [
       0,  0,  0,  0,  0,  0,  0,  0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
       5,  5, 10, 25, 25, 10,  5,  5,
       0,  0,  0, 20, 20,  0,  0,  0,
       5, -5,-10,  0,  0,-10, -5,  5,
       5, 10, 10,-20,-20, 10, 10,  5,
       0,  0,  0,  0,  0,  0,  0,  0
    ],
    N: [
      -50,-40,-30,-30,-30,-30,-40,-50,
      -40,-20,  0,  0,  0,  0,-20,-40,
      -30,  0, 10, 15, 15, 10,  0,-30,
      -30,  5, 15, 20, 20, 15,  5,-30,
      -30,  0, 15, 20, 20, 15,  0,-30,
      -30,  5, 10, 15, 15, 10,  5,-30,
      -40,-20,  0,  5,  5,  0,-20,-40,
      -50,-40,-30,-30,-30,-30,-40,-50
    ],
    B: [
      -20,-10,-10,-10,-10,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5, 10, 10,  5,  0,-10,
      -10,  5,  5, 10, 10,  5,  5,-10,
      -10,  0, 10, 10, 10, 10,  0,-10,
      -10, 10, 10, 10, 10, 10, 10,-10,
      -10,  5,  0,  0,  0,  0,  5,-10,
      -20,-10,-10,-10,-10,-10,-10,-20
    ],
    R: [
       0,  0,  0,  0,  0,  0,  0,  0,
       5, 10, 10, 10, 10, 10, 10,  5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
       0,  0,  0,  5,  5,  0,  0,  0
    ],
    Q: [
      -20,-10,-10, -5, -5,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5,  5,  5,  5,  0,-10,
       -5,  0,  5,  5,  5,  5,  0, -5,
        0,  0,  5,  5,  5,  5,  0, -5,
      -10,  5,  5,  5,  5,  5,  0,-10,
      -10,  0,  5,  0,  0,  0,  0,-10,
      -20,-10,-10, -5, -5,-10,-10,-20
    ],
    K: [
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20,
      -10,-20,-20,-20,-20,-20,-20,-10,
       20, 20,  0,  0,  0,  0, 20, 20,
       20, 30, 10,  0,  0, 10, 30, 20
    ]
  };

  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  function squareToAlgebraic(r, c) {
    return FILES[c] + (8 - r);
  }

  function algebraicToSquare(sq) {
    if (!sq || sq.length < 2) return null;
    const c = FILES.indexOf(sq[0].toLowerCase());
    const r = 8 - parseInt(sq[1], 10);
    if (c < 0 || c > 7 || r < 0 || r > 7 || Number.isNaN(r)) return null;
    return { r, c };
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function opponentOf(color) {
    return color === 'w' ? 'b' : 'w';
  }

  class ChessEngine {
    constructor(fen = null) {
      this.reset();
      if (fen) this.loadFEN(fen);
    }

    reset() {
      this.board = Array.from({ length: 8 }, () => Array(8).fill(null));
      this.turn = 'w';
      this.castling = { wK: true, wQ: true, bK: true, bQ: true };
      this.enPassant = null;
      this.halfmoveClock = 0;
      this.fullmoveNumber = 1;
      this.history = [];
      this.positionCounts = new Map();
      this.loadFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    }

    loadFEN(fen) {
      const parts = String(fen || '').trim().split(/\s+/);
      if (parts.length < 4) return false;

      const rows = parts[0].split('/');
      if (rows.length !== 8) return false;

      const newBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (let r = 0; r < 8; r++) {
        let c = 0;
        for (const ch of rows[r]) {
          if (/[1-8]/.test(ch)) {
            c += parseInt(ch, 10);
          } else {
            const color = ch === ch.toUpperCase() ? 'w' : 'b';
            const type = ch.toUpperCase();
            if (!['P', 'N', 'B', 'R', 'Q', 'K'].includes(type) || c > 7) return false;
            newBoard[r][c] = { color, type };
            c++;
          }
        }
        if (c !== 8) return false;
      }

      this.board = newBoard;
      this.turn = parts[1] === 'b' ? 'b' : 'w';

      const castlingStr = parts[2] || '-';
      this.castling = {
        wK: castlingStr.includes('K'),
        wQ: castlingStr.includes('Q'),
        bK: castlingStr.includes('k'),
        bQ: castlingStr.includes('q')
      };

      this.enPassant = parts[3] && parts[3] !== '-' ? algebraicToSquare(parts[3]) : null;
      this.halfmoveClock = parseInt(parts[4] || '0', 10) || 0;
      this.fullmoveNumber = parseInt(parts[5] || '1', 10) || 1;
      this.history = [];
      this.positionCounts = new Map();
      this._recordPosition();
      return true;
    }

    getFEN(includeClocks = true) {
      const rows = [];
      for (let r = 0; r < 8; r++) {
        let rowStr = '';
        let empty = 0;
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (!p) {
            empty++;
          } else {
            if (empty > 0) {
              rowStr += empty;
              empty = 0;
            }
            rowStr += p.color === 'w' ? p.type : p.type.toLowerCase();
          }
        }
        if (empty > 0) rowStr += empty;
        rows.push(rowStr);
      }

      let castlingStr = '';
      if (this.castling.wK) castlingStr += 'K';
      if (this.castling.wQ) castlingStr += 'Q';
      if (this.castling.bK) castlingStr += 'k';
      if (this.castling.bQ) castlingStr += 'q';
      if (!castlingStr) castlingStr = '-';

      const epStr = this.enPassant ? squareToAlgebraic(this.enPassant.r, this.enPassant.c) : '-';
      const base = `${rows.join('/')} ${this.turn} ${castlingStr} ${epStr}`;
      return includeClocks ? `${base} ${this.halfmoveClock} ${this.fullmoveNumber}` : base;
    }

    _recordPosition() {
      const key = this.getFEN(false);
      this.positionCounts.set(key, (this.positionCounts.get(key) || 0) + 1);
    }

    _unrecordPosition() {
      const key = this.getFEN(false);
      const count = this.positionCounts.get(key) || 0;
      if (count <= 1) this.positionCounts.delete(key);
      else this.positionCounts.set(key, count - 1);
    }

    findKing(color) {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.color === color && p.type === 'K') {
            return { r, c };
          }
        }
      }
      return null;
    }

    isSquareAttacked(r, c, byColor) {
      const pawnDir = byColor === 'w' ? 1 : -1;
      for (const dc of [-1, 1]) {
        const pr = r + pawnDir;
        const pc = c + dc;
        if (inBounds(pr, pc)) {
          const p = this.board[pr][pc];
          if (p && p.color === byColor && p.type === 'P') return true;
        }
      }

      const knightD = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [dr, dc] of knightD) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc)) {
          const p = this.board[nr][nc];
          if (p && p.color === byColor && p.type === 'N') return true;
        }
      }

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const kr = r + dr, kc = c + dc;
          if (inBounds(kr, kc)) {
            const p = this.board[kr][kc];
            if (p && p.color === byColor && p.type === 'K') return true;
          }
        }
      }

      const ortho = [[-1,0],[1,0],[0,-1],[0,1]];
      for (const [dr, dc] of ortho) {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          const p = this.board[nr][nc];
          if (p) {
            if (p.color === byColor && (p.type === 'R' || p.type === 'Q')) return true;
            break;
          }
          nr += dr;
          nc += dc;
        }
      }

      const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
      for (const [dr, dc] of diag) {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          const p = this.board[nr][nc];
          if (p) {
            if (p.color === byColor && (p.type === 'B' || p.type === 'Q')) return true;
            break;
          }
          nr += dr;
          nc += dc;
        }
      }

      return false;
    }

    isInCheck(color = this.turn) {
      const king = this.findKing(color);
      if (!king) return false;
      return this.isSquareAttacked(king.r, king.c, opponentOf(color));
    }

    _generatePseudoMoves(color = this.turn) {
      const moves = [];
      const opp = opponentOf(color);

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const piece = this.board[r][c];
          if (!piece || piece.color !== color) continue;

          if (piece.type === 'P') {
            const dir = color === 'w' ? -1 : 1;
            const startRow = color === 'w' ? 6 : 1;
            const promoRow = color === 'w' ? 0 : 7;

            const r1 = r + dir;
            if (inBounds(r1, c) && !this.board[r1][c]) {
              if (r1 === promoRow) {
                for (const promo of ['Q', 'R', 'B', 'N']) {
                  moves.push({ from: { r, c }, to: { r: r1, c }, piece, promotion: promo });
                }
              } else {
                moves.push({ from: { r, c }, to: { r: r1, c }, piece });
                const r2 = r + dir * 2;
                if (r === startRow && !this.board[r2][c]) {
                  moves.push({ from: { r, c }, to: { r: r2, c }, piece, isDoublePawn: true });
                }
              }
            }

            for (const dc of [-1, 1]) {
              const tc = c + dc;
              if (!inBounds(r1, tc)) continue;
              const target = this.board[r1][tc];
              if (target && target.color === opp) {
                if (r1 === promoRow) {
                  for (const promo of ['Q', 'R', 'B', 'N']) {
                    moves.push({ from: { r, c }, to: { r: r1, c: tc }, piece, captured: target, promotion: promo });
                  }
                } else {
                  moves.push({ from: { r, c }, to: { r: r1, c: tc }, piece, captured: target });
                }
              } else if (this.enPassant && this.enPassant.r === r1 && this.enPassant.c === tc) {
                const epPawn = this.board[r][tc];
                if (epPawn && epPawn.color === opp && epPawn.type === 'P') {
                  moves.push({
                    from: { r, c },
                    to: { r: r1, c: tc },
                    piece,
                    captured: epPawn,
                    isEnPassant: true
                  });
                }
              }
            }
          } else if (piece.type === 'N') {
            const deltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
            for (const [dr, dc] of deltas) {
              const nr = r + dr, nc = c + dc;
              if (!inBounds(nr, nc)) continue;
              const target = this.board[nr][nc];
              if (!target || target.color === opp) {
                moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece, captured: target || null });
              }
            }
          } else if (piece.type === 'B' || piece.type === 'R' || piece.type === 'Q') {
            const dirs = [];
            if (piece.type === 'B' || piece.type === 'Q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
            if (piece.type === 'R' || piece.type === 'Q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);

            for (const [dr, dc] of dirs) {
              let nr = r + dr, nc = c + dc;
              while (inBounds(nr, nc)) {
                const target = this.board[nr][nc];
                if (!target) {
                  moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece });
                } else {
                  if (target.color === opp) {
                    moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece, captured: target });
                  }
                  break;
                }
                nr += dr;
                nc += dc;
              }
            }
          } else if (piece.type === 'K') {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr, nc = c + dc;
                if (!inBounds(nr, nc)) continue;
                const target = this.board[nr][nc];
                if (!target || target.color === opp) {
                  moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece, captured: target || null });
                }
              }
            }

            const homeRow = color === 'w' ? 7 : 0;
            if (r === homeRow && c === 4 && !this.isSquareAttacked(homeRow, 4, opp)) {
              const canKingSide = color === 'w' ? this.castling.wK : this.castling.bK;
              const rookK = this.board[homeRow][7];
              if (
                canKingSide &&
                rookK && rookK.color === color && rookK.type === 'R' &&
                !this.board[homeRow][5] && !this.board[homeRow][6] &&
                !this.isSquareAttacked(homeRow, 5, opp) &&
                !this.isSquareAttacked(homeRow, 6, opp)
              ) {
                moves.push({
                  from: { r: homeRow, c: 4 },
                  to: { r: homeRow, c: 6 },
                  piece,
                  isCastling: 'K'
                });
              }

              const canQueenSide = color === 'w' ? this.castling.wQ : this.castling.bQ;
              const rookQ = this.board[homeRow][0];
              if (
                canQueenSide &&
                rookQ && rookQ.color === color && rookQ.type === 'R' &&
                !this.board[homeRow][3] && !this.board[homeRow][2] && !this.board[homeRow][1] &&
                !this.isSquareAttacked(homeRow, 3, opp) &&
                !this.isSquareAttacked(homeRow, 2, opp)
              ) {
                moves.push({
                  from: { r: homeRow, c: 4 },
                  to: { r: homeRow, c: 2 },
                  piece,
                  isCastling: 'Q'
                });
              }
            }
          }
        }
      }

      return moves;
    }

    getLegalMoves(fromSquare = null) {
      const color = this.turn;
      const pseudo = this._generatePseudoMoves(color);
      const legal = [];

      for (const m of pseudo) {
        if (fromSquare && (m.from.r !== fromSquare.r || m.from.c !== fromSquare.c)) continue;
        this._applyMoveRaw(m);
        const kingInCheck = this.isInCheck(color);
        this._undoMoveRaw();
        if (!kingInCheck) {
          legal.push(m);
        }
      }

      return legal;
    }

    _applyMoveRaw(move) {
      const { from, to, piece, promotion, isEnPassant, isCastling, isDoublePawn } = move;
      const snapshot = {
        move,
        capturedPiece: this.board[to.r][to.c],
        epCapturedPiece: isEnPassant ? this.board[from.r][to.c] : null,
        prevCastling: { ...this.castling },
        prevEnPassant: this.enPassant ? { ...this.enPassant } : null,
        prevHalfmove: this.halfmoveClock,
        prevFullmove: this.fullmoveNumber,
        prevTurn: this.turn
      };

      this.board[from.r][from.c] = null;

      if (isEnPassant) {
        this.board[from.r][to.c] = null;
      }

      if (promotion) {
        this.board[to.r][to.c] = { color: piece.color, type: promotion };
      } else {
        this.board[to.r][to.c] = piece;
      }

      if (isCastling === 'K') {
        const row = from.r;
        this.board[row][5] = this.board[row][7];
        this.board[row][7] = null;
      } else if (isCastling === 'Q') {
        const row = from.r;
        this.board[row][3] = this.board[row][0];
        this.board[row][0] = null;
      }

      if (piece.type === 'K') {
        if (piece.color === 'w') {
          this.castling.wK = false;
          this.castling.wQ = false;
        } else {
          this.castling.bK = false;
          this.castling.bQ = false;
        }
      }
      if (from.r === 7 && from.c === 0) this.castling.wQ = false;
      if (from.r === 7 && from.c === 7) this.castling.wK = false;
      if (from.r === 0 && from.c === 0) this.castling.bQ = false;
      if (from.r === 0 && from.c === 7) this.castling.bK = false;
      if (to.r === 7 && to.c === 0) this.castling.wQ = false;
      if (to.r === 7 && to.c === 7) this.castling.wK = false;
      if (to.r === 0 && to.c === 0) this.castling.bQ = false;
      if (to.r === 0 && to.c === 7) this.castling.bK = false;

      if (isDoublePawn) {
        this.enPassant = { r: (from.r + to.r) / 2, c: from.c };
      } else {
        this.enPassant = null;
      }

      if (piece.type === 'P' || snapshot.capturedPiece || isEnPassant) {
        this.halfmoveClock = 0;
      } else {
        this.halfmoveClock++;
      }

      if (this.turn === 'b') {
        this.fullmoveNumber++;
      }

      this.turn = opponentOf(this.turn);
      this.history.push(snapshot);
    }

    _undoMoveRaw() {
      const snap = this.history.pop();
      if (!snap) return null;
      const { move, capturedPiece, epCapturedPiece, prevCastling, prevEnPassant, prevHalfmove, prevFullmove, prevTurn } = snap;
      const { from, to, piece, isEnPassant, isCastling } = move;

      this.board[from.r][from.c] = piece;
      this.board[to.r][to.c] = capturedPiece || null;

      if (isEnPassant) {
        this.board[from.r][to.c] = epCapturedPiece;
      }

      if (isCastling === 'K') {
        const row = from.r;
        this.board[row][7] = this.board[row][5];
        this.board[row][5] = null;
      } else if (isCastling === 'Q') {
        const row = from.r;
        this.board[row][0] = this.board[row][3];
        this.board[row][3] = null;
      }

      this.castling = prevCastling;
      this.enPassant = prevEnPassant;
      this.halfmoveClock = prevHalfmove;
      this.fullmoveNumber = prevFullmove;
      this.turn = prevTurn;
      return move;
    }

    classifyCandidateMove(move) {
      const moverColor = this.turn;
      const isWhite = moverColor === 'w';
      const allLegal = this.getLegalMoves();

      const evalBeforeRaw = this.evaluateBoard();
      const beforeForMover = isWhite ? evalBeforeRaw : -evalBeforeRaw;

      let bestForMover = -Infinity;
      let bestMoveObj = null;

      for (const cand of allLegal) {
        this._applyMoveRaw(cand);
        const evAfter = this.evaluateBoard();
        const scoreForMover = isWhite ? evAfter : -evAfter;
        this._undoMoveRaw();
        if (scoreForMover > bestForMover) {
          bestForMover = scoreForMover;
          bestMoveObj = cand;
        }
      }

      this._applyMoveRaw(move);
      const evalAfterRaw = this.evaluateBoard();
      const afterForMover = isWhite ? evalAfterRaw : -evalAfterRaw;
      const opponentAttackedTarget = this.isSquareAttacked(move.to.r, move.to.c, opponentOf(moverColor));
      this._undoMoveRaw();

      const lossVsBest = Math.max(0, bestForMover - afterForMover);
      const isBestMove = Boolean(
        bestMoveObj &&
        bestMoveObj.from.r === move.from.r &&
        bestMoveObj.from.c === move.from.c &&
        bestMoveObj.to.r === move.to.r &&
        bestMoveObj.to.c === move.to.c
      );

      if (this.history.length <= 6 && lossVsBest <= 12) {
        return MOVE_CLASSIFICATIONS.book;
      }

      const isSacrifice = Boolean(
        (move.captured || PIECE_VALUES[move.piece.type] >= 320) &&
        opponentAttackedTarget &&
        afterForMover >= beforeForMover - 40
      );

      if (isSacrifice && lossVsBest <= 20) {
        return MOVE_CLASSIFICATIONS.brilliant;
      }

      if (isBestMove && afterForMover - beforeForMover >= 35 && allLegal.length >= 8) {
        return MOVE_CLASSIFICATIONS.great;
      }

      if (isBestMove || lossVsBest <= 8) {
        return MOVE_CLASSIFICATIONS.best;
      }

      if (lossVsBest <= 25) {
        return MOVE_CLASSIFICATIONS.excellent;
      }

      if (lossVsBest <= 55) {
        return MOVE_CLASSIFICATIONS.good;
      }

      if (lossVsBest <= 110) {
        return MOVE_CLASSIFICATIONS.inaccuracy;
      }

      if (lossVsBest <= 220) {
        return bestForMover - beforeForMover >= 140
          ? MOVE_CLASSIFICATIONS.miss
          : MOVE_CLASSIFICATIONS.mistake;
      }

      return MOVE_CLASSIFICATIONS.blunder;
    }

    makeMove(from, to, promotion = 'Q') {
      const legal = this.getLegalMoves(from);
      const chosen = legal.find(m =>
        m.to.r === to.r &&
        m.to.c === to.c &&
        (!m.promotion || m.promotion === promotion)
      );
      if (!chosen) return null;

      const classification = this.classifyCandidateMove(chosen);
      const san = this._buildSAN(chosen);
      this._applyMoveRaw(chosen);

      const inCheck = this.isInCheck(this.turn);
      const nextLegal = this.getLegalMoves();
      const suffix = nextLegal.length === 0 && inCheck ? '#' : (inCheck ? '+' : '');
      const fullSan = san + suffix;

      this.history[this.history.length - 1].san = fullSan;
      this.history[this.history.length - 1].classification = classification;
      this._recordPosition();

      return { ...chosen, san: fullSan, classification };
    }

    undoMove() {
      if (this.history.length === 0) return null;
      this._unrecordPosition();
      return this._undoMoveRaw();
    }

    _buildSAN(move) {
      if (move.isCastling === 'K') return 'O-O';
      if (move.isCastling === 'Q') return 'O-O-O';

      const p = move.piece;
      const toSq = squareToAlgebraic(move.to.r, move.to.c);
      const isCapture = Boolean(move.captured || move.isEnPassant);

      if (p.type === 'P') {
        let s = '';
        if (isCapture) {
          s += FILES[move.from.c] + 'x';
        }
        s += toSq;
        if (move.promotion) {
          s += '=' + move.promotion;
        }
        return s;
      }

      const allSameType = this.getLegalMoves().filter(m =>
        m.piece.type === p.type &&
        m.to.r === move.to.r &&
        m.to.c === move.to.c &&
        (m.from.r !== move.from.r || m.from.c !== move.from.c)
      );

      let disambig = '';
      if (allSameType.length > 0) {
        const sameFile = allSameType.some(m => m.from.c === move.from.c);
        const sameRank = allSameType.some(m => m.from.r === move.from.r);
        if (!sameFile) disambig = FILES[move.from.c];
        else if (!sameRank) disambig = String(8 - move.from.r);
        else disambig = squareToAlgebraic(move.from.r, move.from.c);
      }

      return p.type + disambig + (isCapture ? 'x' : '') + toSq;
    }

    getGameStatus() {
      const legal = this.getLegalMoves();
      const inCheck = this.isInCheck(this.turn);
      const currentKey = this.getFEN(false);
      const repCount = this.positionCounts.get(currentKey) || 0;

      if (legal.length === 0) {
        if (inCheck) {
          const winner = opponentOf(this.turn);
          return {
            isOver: true,
            result: winner === 'w' ? '1-0' : '0-1',
            winner,
            reason: 'checkmate',
            label: winner === 'w' ? 'Мат! Победа Белых (1-0)' : 'Мат! Победа Чёрных (0-1)'
          };
        }
        return {
          isOver: true,
          result: '0.5-0.5',
          winner: null,
          reason: 'stalemate',
          label: 'Пат! Ничья (½-½)'
        };
      }

      if (this.halfmoveClock >= 100) {
        return {
          isOver: true,
          result: '0.5-0.5',
          winner: null,
          reason: 'fifty_move',
          label: 'Ничья по правилу 50 ходов (½-½)'
        };
      }

      if (repCount >= 3) {
        return {
          isOver: true,
          result: '0.5-0.5',
          winner: null,
          reason: 'threefold',
          label: 'Ничья троекратным повторением позиции (½-½)'
        };
      }

      if (this._isInsufficientMaterial()) {
        return {
          isOver: true,
          result: '0.5-0.5',
          winner: null,
          reason: 'insufficient',
          label: 'Ничья: недостаточно материала для мата (½-½)'
        };
      }

      return {
        isOver: false,
        result: '*',
        winner: null,
        inCheck,
        reason: inCheck ? 'check' : 'active',
        label: inCheck
          ? `Шах ${this.turn === 'w' ? 'Белым' : 'Чёрным'}!`
          : `Ход ${this.turn === 'w' ? 'Белых' : 'Чёрных'}`
      };
    }

    _isInsufficientMaterial() {
      const pieces = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.type !== 'K') pieces.push({ ...p, r, c });
        }
      }
      if (pieces.length === 0) return true;
      if (pieces.length === 1 && (pieces[0].type === 'B' || pieces[0].type === 'N')) return true;
      if (
        pieces.length === 2 &&
        pieces[0].type === 'B' &&
        pieces[1].type === 'B' &&
        ((pieces[0].r + pieces[0].c) % 2 === (pieces[1].r + pieces[1].c) % 2)
      ) {
        return true;
      }
      return false;
    }

    getPGN(whiteName = 'White', blackName = 'Black') {
      const status = this.getGameStatus();
      const resTag = status.result === '0.5-0.5' ? '1/2-1/2' : status.result;
      const lines = [
        `[Event "ChessTV 1v1 Live Game"]`,
        `[Date "${new Date().toISOString().slice(0, 10).replace(/-/g, '.')}"]`,
        `[White "${whiteName}"]`,
        `[Black "${blackName}"]`,
        `[Result "${resTag}"]`,
        ''
      ];

      const tokens = [];
      for (let i = 0; i < this.history.length; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        const wSan = this.history[i]?.san || '';
        const bSan = this.history[i + 1]?.san || '';
        tokens.push(bSan ? `${moveNum}. ${wSan} ${bSan}` : `${moveNum}. ${wSan}`);
      }
      if (resTag !== '*') tokens.push(resTag);
      lines.push(tokens.join(' '));
      return lines.join('\n');
    }

    evaluateBoard() {
      let score = 0;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (!p) continue;
          const base = PIECE_VALUES[p.type] || 0;
          const pstIdx = p.color === 'w' ? (r * 8 + c) : ((7 - r) * 8 + c);
          const posBonus = (PST[p.type] && PST[p.type][pstIdx]) || 0;
          const total = base + posBonus;
          score += p.color === 'w' ? total : -total;
        }
      }
      return score;
    }

    chooseBestMove(depth = 2) {
      const moves = this.getLegalMoves();
      if (moves.length === 0) return null;
      if (moves.length === 1) return moves[0];

      const ordered = [...moves].sort((a, b) => {
        const scoreA = (a.captured ? PIECE_VALUES[a.captured.type] * 10 - PIECE_VALUES[a.piece.type] : 0) + (a.promotion ? 800 : 0);
        const scoreB = (b.captured ? PIECE_VALUES[b.captured.type] * 10 - PIECE_VALUES[b.piece.type] : 0) + (b.promotion ? 800 : 0);
        return scoreB - scoreA;
      });

      const isMaximizing = this.turn === 'w';
      let bestScore = isMaximizing ? -Infinity : Infinity;
      let bestCandidates = [];

      for (const m of ordered) {
        this._applyMoveRaw(m);
        const evalScore = this._minimax(depth - 1, -Infinity, Infinity, !isMaximizing);
        this._undoMoveRaw();

        if (isMaximizing) {
          if (evalScore > bestScore + 3) {
            bestScore = evalScore;
            bestCandidates = [m];
          } else if (Math.abs(evalScore - bestScore) <= 3) {
            bestCandidates.push(m);
          }
        } else {
          if (evalScore < bestScore - 3) {
            bestScore = evalScore;
            bestCandidates = [m];
          } else if (Math.abs(evalScore - bestScore) <= 3) {
            bestCandidates.push(m);
          }
        }
      }

      return bestCandidates[Math.floor(Math.random() * bestCandidates.length)] || ordered[0];
    }

    _minimax(depth, alpha, beta, isMaximizing) {
      const legal = this.getLegalMoves();
      if (legal.length === 0) {
        if (this.isInCheck(this.turn)) {
          return isMaximizing ? (-99999 - depth) : (99999 + depth);
        }
        return 0;
      }

      if (depth <= 0) {
        return this.evaluateBoard();
      }

      if (isMaximizing) {
        let maxEval = -Infinity;
        for (const m of legal) {
          this._applyMoveRaw(m);
          const ev = this._minimax(depth - 1, alpha, beta, false);
          this._undoMoveRaw();
          if (ev > maxEval) maxEval = ev;
          if (ev > alpha) alpha = ev;
          if (beta <= alpha) break;
        }
        return maxEval;
      } else {
        let minEval = Infinity;
        for (const m of legal) {
          this._applyMoveRaw(m);
          const ev = this._minimax(depth - 1, alpha, beta, true);
          this._undoMoveRaw();
          if (ev < minEval) minEval = ev;
          if (ev < beta) beta = ev;
          if (beta <= alpha) break;
        }
        return minEval;
      }
    }
  }

  function buildBoardArrowSvg(move, flipped = false, color = 'rgba(129, 182, 76, 0.9)') {
    if (!move || !move.from || !move.to) return '';

    const toVisual = (sq) => {
      const visR = flipped ? (7 - sq.r) : sq.r;
      const visC = flipped ? (7 - sq.c) : sq.c;
      return {
        x: (visC + 0.5) * 12.5,
        y: (visR + 0.5) * 12.5
      };
    };

    const start = toVisual(move.from);
    const end = toVisual(move.to);
    const dr = Math.abs(move.to.r - move.from.r);
    const dc = Math.abs(move.to.c - move.from.c);
    const isKnight = (dr === 2 && dc === 1) || (dr === 1 && dc === 2);

    const strokeW = 2.35;
    let pathD = '';
    let angleDeg = 0;

    if (isKnight) {
      const elbow = dr === 2
        ? { x: start.x, y: end.y }
        : { x: end.x, y: start.y };
      angleDeg = Math.atan2(end.y - elbow.y, end.x - elbow.x) * (180 / Math.PI);
      const tipBackX = end.x - Math.cos((angleDeg * Math.PI) / 180) * 3.1;
      const tipBackY = end.y - Math.sin((angleDeg * Math.PI) / 180) * 3.1;
      pathD = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} L ${elbow.x.toFixed(2)} ${elbow.y.toFixed(2)} L ${tipBackX.toFixed(2)} ${tipBackY.toFixed(2)}`;
    } else {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      angleDeg = Math.atan2(dy, dx) * (180 / Math.PI);
      const tipBackX = end.x - Math.cos((angleDeg * Math.PI) / 180) * 3.2;
      const tipBackY = end.y - Math.sin((angleDeg * Math.PI) / 180) * 3.2;
      pathD = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} L ${tipBackX.toFixed(2)} ${tipBackY.toFixed(2)}`;
    }

    return `
      <svg viewBox="0 0 100 100"
           style="position:absolute; inset:0; width:100%; height:100%; z-index:12; pointer-events:none; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.35));">
        <path d="${pathD}"
              fill="none"
              stroke="${color}"
              stroke-width="${strokeW}"
              stroke-linecap="round"
              stroke-linejoin="round" />
        <polygon points="0,-3.3 4.3,0 0,3.3"
                 fill="${color}"
                 transform="translate(${end.x.toFixed(2)}, ${end.y.toFixed(2)}) rotate(${angleDeg.toFixed(2)})" />
      </svg>
    `;
  }

  class ChessBoardUI {
    constructor(options = {}) {
      this.engine = new ChessEngine(options.fen || null);
      this.whiteName = options.whiteName || 'Белые';
      this.blackName = options.blackName || 'Чёрные';
      this.whiteId = options.whiteId || null;
      this.blackId = options.blackId || null;
      this.mode = options.mode || 'pvp';
      this.aiDepth = options.aiDepth || 2;
      this.flipped = options.flipped || false;
      this.showArrows = options.showArrows !== false;
      this.onGameEnd = typeof options.onGameEnd === 'function' ? options.onGameEnd : null;

      this.selectedSquare = null;
      this.legalTargets = [];
      this.lastMove = null;
      this.pendingPromotion = null;
      this.container = null;
      this.aiTimer = null;
      this.gameEndNotified = false;
    }

    mount(containerOrId) {
      this.container = typeof containerOrId === 'string'
        ? document.getElementById(containerOrId)
        : containerOrId;
      if (!this.container) return;
      this.render();
      this._scheduleAiIfNeeded();
    }

    destroy() {
      if (this.aiTimer) clearTimeout(this.aiTimer);
      if (this.container) this.container.innerHTML = '';
    }

    _isHumanTurn() {
      if (this.mode === 'pvp') return true;
      if (this.mode === 'ai_black') return this.engine.turn === 'w';
      if (this.mode === 'ai_white') return this.engine.turn === 'b';
      return true;
    }

    _scheduleAiIfNeeded() {
      if (this.aiTimer) clearTimeout(this.aiTimer);
      const status = this.engine.getGameStatus();
      if (status.isOver) {
        this._handleGameOver(status);
        return;
      }
      if (!this._isHumanTurn()) {
        this.aiTimer = setTimeout(() => {
          const best = this.engine.chooseBestMove(this.aiDepth);
          if (best) {
            const done = this.engine.makeMove(best.from, best.to, best.promotion || 'Q');
            if (done) {
              this.lastMove = {
                from: done.from,
                to: done.to,
                pieceType: done.piece?.type,
                classification: done.classification || MOVE_CLASSIFICATIONS.best
              };
              this.selectedSquare = null;
              this.legalTargets = [];
              this.render();
              const postStatus = this.engine.getGameStatus();
              if (postStatus.isOver) this._handleGameOver(postStatus);
            }
          }
        }, 260);
      }
    }

    _handleGameOver(status) {
      if (this.gameEndNotified) return;
      this.gameEndNotified = true;
      if (this.onGameEnd) {
        this.onGameEnd({
          result: status.result,
          winnerColor: status.winner,
          reason: status.reason,
          label: status.label,
          whiteId: this.whiteId,
          blackId: this.blackId,
          whiteName: this.whiteName,
          blackName: this.blackName,
          pgn: this.engine.getPGN(this.whiteName, this.blackName),
          fen: this.engine.getFEN(),
          movesCount: this.engine.history.length
        });
      }
    }

    handleSquareClick(r, c) {
      const status = this.engine.getGameStatus();
      if (status.isOver || !this._isHumanTurn() || this.pendingPromotion) return;

      const targetMove = this.legalTargets.find(m => m.to.r === r && m.to.c === c);
      if (this.selectedSquare && targetMove) {
        if (targetMove.promotion) {
          this.pendingPromotion = { from: { ...this.selectedSquare }, to: { r, c } };
          this.render();
          return;
        }
        const executed = this.engine.makeMove(this.selectedSquare, { r, c });
        if (executed) {
          this.lastMove = {
            from: executed.from,
            to: executed.to,
            pieceType: executed.piece?.type,
            classification: executed.classification || MOVE_CLASSIFICATIONS.good
          };
          this.selectedSquare = null;
          this.legalTargets = [];
          this.render();
          this._scheduleAiIfNeeded();
        }
        return;
      }

      const piece = this.engine.board[r][c];
      if (piece && piece.color === this.engine.turn) {
        if (this.selectedSquare && this.selectedSquare.r === r && this.selectedSquare.c === c) {
          this.selectedSquare = null;
          this.legalTargets = [];
        } else {
          this.selectedSquare = { r, c };
          this.legalTargets = this.engine.getLegalMoves({ r, c });
        }
        this.render();
      } else {
        this.selectedSquare = null;
        this.legalTargets = [];
        this.render();
      }
    }

    choosePromotion(pieceType) {
      if (!this.pendingPromotion) return;
      const { from, to } = this.pendingPromotion;
      this.pendingPromotion = null;
      const executed = this.engine.makeMove(from, to, pieceType);
      if (executed) {
        this.lastMove = {
          from: executed.from,
          to: executed.to,
          pieceType: executed.piece?.type,
          classification: executed.classification || MOVE_CLASSIFICATIONS.good
        };
        this.selectedSquare = null;
        this.legalTargets = [];
        this.render();
        this._scheduleAiIfNeeded();
      }
    }

    undo() {
      if (this.aiTimer) clearTimeout(this.aiTimer);
      this.pendingPromotion = null;
      this.selectedSquare = null;
      this.legalTargets = [];
      this.gameEndNotified = false;

      if (this.mode !== 'pvp' && this.engine.history.length >= 2) {
        this.engine.undoMove();
        this.engine.undoMove();
      } else {
        this.engine.undoMove();
      }

      const lastSnap = this.engine.history[this.engine.history.length - 1];
      this.lastMove = lastSnap
        ? {
            from: lastSnap.move.from,
            to: lastSnap.move.to,
            pieceType: lastSnap.move.piece?.type,
            classification: lastSnap.classification || MOVE_CLASSIFICATIONS.good
          }
        : null;
      this.render();
    }

    resetGame() {
      if (this.aiTimer) clearTimeout(this.aiTimer);
      this.engine.reset();
      this.selectedSquare = null;
      this.legalTargets = [];
      this.lastMove = null;
      this.pendingPromotion = null;
      this.gameEndNotified = false;
      this.render();
      this._scheduleAiIfNeeded();
    }

    setMode(newMode) {
      this.mode = newMode;
      this.render();
      this._scheduleAiIfNeeded();
    }

    flipBoard() {
      this.flipped = !this.flipped;
      this.render();
    }

    _getCapturedPieces() {
      const capturedByWhite = [];
      const capturedByBlack = [];
      for (const snap of this.engine.history) {
        const cap = snap.capturedPiece || snap.epCapturedPiece;
        if (cap) {
          if (snap.prevTurn === 'w') capturedByWhite.push(cap);
          else capturedByBlack.push(cap);
        }
      }
      return { capturedByWhite, capturedByBlack };
    }

    render() {
      if (!this.container) return;
      const status = this.engine.getGameStatus();
      const kingPos = status.inCheck ? this.engine.findKing(this.engine.turn) : null;
      const { capturedByWhite, capturedByBlack } = this._getCapturedPieces();

      const rows = this.flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
      const cols = this.flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

      const topPlayer = this.flipped
        ? { name: this.whiteName, color: 'Белые', cap: capturedByWhite }
        : { name: this.blackName, color: 'Чёрные', cap: capturedByBlack };
      const bottomPlayer = this.flipped
        ? { name: this.blackName, color: 'Чёрные', cap: capturedByBlack }
        : { name: this.whiteName, color: 'Белые', cap: capturedByWhite };

      const movePairs = [];
      for (let i = 0; i < this.engine.history.length; i += 2) {
        movePairs.push({
          num: Math.floor(i / 2) + 1,
          wItem: this.engine.history[i] || null,
          bItem: this.engine.history[i + 1] || null
        });
      }

      const promoChoices = ['Q', 'R', 'B', 'N'];
      const turnColor = this.engine.turn;
      const lastBadge = this.lastMove?.classification || null;

      this.container.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start select-none">
          <div class="lg:col-span-7 flex flex-col items-center">
            <div class="w-full max-w-[440px] flex items-center justify-between bg-[#1b2025] border border-[#343c45] px-3 py-1.5 rounded-t text-xs">
              <div class="flex items-center gap-2 font-bold text-white">
                <span class="w-2.5 h-2.5 rounded-full ${this.flipped ? 'bg-white' : 'bg-[#0f172a] border border-[#64748b]'}"></span>
                <span>${topPlayer.name}</span>
                <span class="text-[10px] text-[#929a9e]">(${topPlayer.color})</span>
              </div>
              <div class="text-sm tracking-tight text-[#cbd5e1]">
                ${topPlayer.cap.map(p => PIECE_UNICODE[p.color + p.type]).join('')}
              </div>
            </div>

            <div class="relative w-full max-w-[440px] aspect-square grid grid-cols-8 border border-[#5a7342] shadow-2xl">
              ${rows.map((r, rVisIdx) => cols.map((c, cVisIdx) => {
                const isLight = (r + c) % 2 === 0;
                const piece = this.engine.board[r][c];
                const isSelected = this.selectedSquare && this.selectedSquare.r === r && this.selectedSquare.c === c;
                const targetMove = this.legalTargets.find(m => m.to.r === r && m.to.c === c);
                const isLastFrom = this.lastMove && this.lastMove.from.r === r && this.lastMove.from.c === c;
                const isLastTo = this.lastMove && this.lastMove.to.r === r && this.lastMove.to.c === c;
                const isKingCheck = kingPos && kingPos.r === r && kingPos.c === c;

                let bgColor = isLight ? '#eeeed2' : '#769656';
                if (isLastFrom || isLastTo) bgColor = isLight ? '#f6f669' : '#baca44';
                if (isSelected) bgColor = isLight ? '#b9ca43' : '#648543';
                if (isKingCheck) bgColor = '#e04f46';

                const coordColor = isLight ? '#769656' : '#eeeed2';

                return `
                  <div data-r="${r}" data-c="${c}"
                       style="background-color:${bgColor};"
                       class="chess-sq relative flex items-center justify-center cursor-pointer transition-colors">
                    ${cVisIdx === 0 ? `<span style="color:${coordColor};" class="absolute top-0.5 left-1 text-[9px] font-extrabold opacity-90">${8 - r}</span>` : ''}
                    ${rVisIdx === 7 ? `<span style="color:${coordColor};" class="absolute bottom-0.5 right-1 text-[9px] font-extrabold opacity-90">${FILES[c]}</span>` : ''}

                    ${piece ? `
                      <span style="color:${piece.color === 'w' ? '#ffffff' : '#1b1d20'}; -webkit-text-stroke:${piece.color === 'w' ? '1.1px #1b1d20' : '0.4px #111315'}; text-shadow:${piece.color === 'w' ? '0 1px 1px rgba(0,0,0,0.45)' : '0 1px 0 rgba(255,255,255,0.22)'};"
                            class="text-3xl sm:text-4xl leading-none pointer-events-none z-[5]">
                        ${PIECE_UNICODE[piece.color + piece.type]}
                      </span>
                    ` : ''}

                    ${isLastTo && lastBadge ? `
                      <span title="${lastBadge.label}"
                            style="background-color:${lastBadge.bg}; color:${lastBadge.fg};"
                            class="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full text-[10px] font-black flex items-center justify-center shadow-md border border-white/80 z-20 pointer-events-none">
                        ${lastBadge.symbol}
                      </span>
                    ` : ''}

                    ${targetMove && !piece ? `
                      <span class="w-3.5 h-3.5 rounded-full bg-black/25 pointer-events-none z-[8]"></span>
                    ` : ''}

                    ${targetMove && piece ? `
                      <span class="absolute inset-1 rounded-full border-[3px] border-black/30 pointer-events-none z-[8]"></span>
                    ` : ''}
                  </div>
                `;
              }).join('')).join('')}

              ${this.showArrows && this.lastMove
                ? buildBoardArrowSvg(
                    this.lastMove,
                    this.flipped,
                    this.lastMove.classification?.arrowColor || 'rgba(129, 182, 76, 0.9)'
                  )
                : ''
              }

              ${this.pendingPromotion ? `
                <div class="absolute inset-0 bg-black/75 flex flex-col items-center justify-center z-30 p-4">
                  <div class="text-xs font-extrabold text-white mb-2">Выберите фигуру для превращения:</div>
                  <div class="flex items-center gap-2 bg-[#252b31] p-2.5 rounded border border-[#4c8bf5]">
                    ${promoChoices.map(pt => `
                      <button type="button" data-promo="${pt}"
                              class="chess-promo-btn w-12 h-12 rounded bg-[#1b2025] hover:bg-[#323a42] border border-[#454f59] text-3xl flex items-center justify-center text-white">
                        ${PIECE_UNICODE[turnColor + pt]}
                      </button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>

            <div class="w-full max-w-[440px] flex items-center justify-between bg-[#1b2025] border border-[#343c45] px-3 py-1.5 rounded-b text-xs">
              <div class="flex items-center gap-2 font-bold text-white">
                <span class="w-2.5 h-2.5 rounded-full ${this.flipped ? 'bg-[#0f172a] border border-[#64748b]' : 'bg-white'}"></span>
                <span>${bottomPlayer.name}</span>
                <span class="text-[10px] text-[#929a9e]">(${bottomPlayer.color})</span>
              </div>
              <div class="text-sm tracking-tight text-[#cbd5e1]">
                ${bottomPlayer.cap.map(p => PIECE_UNICODE[p.color + p.type]).join('')}
              </div>
            </div>
          </div>

          <div class="lg:col-span-5 space-y-3">
            <div class="bg-[#1b2025] border ${status.isOver ? 'border-emerald-500' : (status.inCheck ? 'border-rose-500' : 'border-[#363e47]')} p-3 rounded">
              <div class="flex items-center justify-between gap-2">
                <div class="text-[11px] uppercase text-[#929a9e] font-bold">Статус партии</div>
                ${lastBadge ? `
                  <span style="color:${lastBadge.textColor};" class="inline-flex items-center gap-1.5 text-xs font-extrabold">
                    <span style="background-color:${lastBadge.bg}; color:${lastBadge.fg};" class="w-4 h-4 rounded-full text-[9px] font-black inline-flex items-center justify-center">${lastBadge.symbol}</span>
                    ${lastBadge.label}
                  </span>
                ` : ''}
              </div>
              <div class="text-sm font-extrabold ${status.isOver ? 'text-emerald-400' : (status.inCheck ? 'text-rose-400' : 'text-white')} mt-0.5">
                ${status.label}
              </div>
            </div>

            <div class="bg-[#1b2025] border border-[#363e47] p-3 rounded space-y-2">
              <label class="block text-[11px] uppercase text-[#929a9e] font-bold">Режим игры</label>
              <select class="chess-mode-select hltv-select text-xs font-semibold">
                <option value="pvp" ${this.mode === 'pvp' ? 'selected' : ''}>👥 1 на 1 на одном экране (PvP)</option>
                <option value="ai_black" ${this.mode === 'ai_black' ? 'selected' : ''}>🤖 Против бота (вы за Белых)</option>
                <option value="ai_white" ${this.mode === 'ai_white' ? 'selected' : ''}>🤖 Против бота (вы за Чёрных)</option>
              </select>

              <div class="grid grid-cols-3 gap-1.5 pt-1">
                <button type="button" class="chess-btn-undo hltv-btn justify-center !px-2 text-[11px]">↩ Отменить</button>
                <button type="button" class="chess-btn-flip hltv-btn justify-center !px-2 text-[11px]">⇅ Перевернуть</button>
                <button type="button" class="chess-btn-reset hltv-btn hltv-btn-danger justify-center !px-2 text-[11px]">↻ Заново</button>
              </div>
            </div>

            <div class="bg-[#1b2025] border border-[#363e47] p-3 rounded">
              <div class="flex items-center justify-between mb-2">
                <span class="text-[11px] uppercase text-[#929a9e] font-bold">Запись партии (${this.engine.history.length} полуходов)</span>
                <button type="button" class="chess-btn-pgn text-[11px] text-[#4c8bf5] hover:underline font-bold">Копировать PGN</button>
              </div>
              <div class="h-44 overflow-y-auto bg-[#14181c] border border-[#2c333b] rounded p-2 text-xs font-mono space-y-1">
                ${movePairs.length === 0
                  ? `<div class="text-[#64748b] italic">Сделайте первый ход на доске...</div>`
                  : movePairs.map(mp => {
                      const wCls = mp.wItem?.classification;
                      const bCls = mp.bItem?.classification;
                      return `
                        <div class="grid grid-cols-12 px-1 py-0.5 rounded hover:bg-[#1f2429] items-center">
                          <span class="col-span-2 text-[#64748b]">${mp.num}.</span>
                          <span class="col-span-5 text-white font-bold inline-flex items-center gap-1">
                            <span>${mp.wItem?.san || ''}</span>
                            ${wCls ? `<span title="${wCls.label}" style="background:${wCls.bg};color:${wCls.fg};" class="px-1 rounded text-[9px] font-black">${wCls.symbol}</span>` : ''}
                          </span>
                          <span class="col-span-5 text-[#cbd5e1] font-bold inline-flex items-center gap-1">
                            <span>${mp.bItem?.san || ''}</span>
                            ${bCls ? `<span title="${bCls.label}" style="background:${bCls.bg};color:${bCls.fg};" class="px-1 rounded text-[9px] font-black">${bCls.symbol}</span>` : ''}
                          </span>
                        </div>
                      `;
                    }).join('')
                }
              </div>
            </div>
          </div>
        </div>
      `;

      this.container.querySelectorAll('.chess-sq').forEach(sqEl => {
        sqEl.addEventListener('click', () => {
          const r = parseInt(sqEl.getAttribute('data-r'), 10);
          const c = parseInt(sqEl.getAttribute('data-c'), 10);
          this.handleSquareClick(r, c);
        });
      });

      this.container.querySelectorAll('.chess-promo-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.choosePromotion(btn.getAttribute('data-promo'));
        });
      });

      const modeSel = this.container.querySelector('.chess-mode-select');
      if (modeSel) {
        modeSel.addEventListener('change', (e) => this.setMode(e.target.value));
      }

      const undoBtn = this.container.querySelector('.chess-btn-undo');
      if (undoBtn) undoBtn.addEventListener('click', () => this.undo());

      const flipBtn = this.container.querySelector('.chess-btn-flip');
      if (flipBtn) flipBtn.addEventListener('click', () => this.flipBoard());

      const resetBtn = this.container.querySelector('.chess-btn-reset');
      if (resetBtn) resetBtn.addEventListener('click', () => this.resetGame());

      const pgnBtn = this.container.querySelector('.chess-btn-pgn');
      if (pgnBtn) {
        pgnBtn.addEventListener('click', () => {
          const pgn = this.engine.getPGN(this.whiteName, this.blackName);
          if (navigator.clipboard) {
            navigator.clipboard.writeText(pgn).catch(() => {});
          }
          if (typeof global.showToast === 'function') {
            global.showToast('PGN партии скопирован в буфер обмена!');
          }
        });
      }
    }
  }

  let activeBoardUI = null;

  function openChessGameModal(options = {}) {
    if (activeBoardUI) {
      activeBoardUI.destroy();
      activeBoardUI = null;
    }

    const whiteName = options.whiteName || 'Игрок 1 (Белые)';
    const blackName = options.blackName || 'Игрок 2 (Чёрные)';

    if (typeof global.openModal === 'function') {
      global.openModal(
        `♟ Шахматная партия: ${whiteName} vs ${blackName}`,
        `<div id="chesstv-live-board-mount"></div>`,
        `<button onclick="closeModal()" class="hltv-btn">Закрыть доску</button>`,
        'max-w-4xl'
      );

      activeBoardUI = new ChessBoardUI({
        ...options,
        whiteName,
        blackName,
        onGameEnd: (summary) => {
          if (typeof global.showToast === 'function') {
            global.showToast(summary.label);
          }
          if (typeof options.onGameEnd === 'function') {
            options.onGameEnd(summary);
          }
        }
      });
      activeBoardUI.mount('chesstv-live-board-mount');
      return activeBoardUI;
    }

    let fallbackOverlay = document.getElementById('chesstv-standalone-overlay');
    if (!fallbackOverlay) {
      fallbackOverlay = document.createElement('div');
      fallbackOverlay.id = 'chesstv-standalone-overlay';
      fallbackOverlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(10,12,15,0.85);display:flex;align-items:center;justify-content:center;padding:16px;';
      document.body.appendChild(fallbackOverlay);
    }
    fallbackOverlay.innerHTML = `
      <div style="background:#252b31;border:1px solid #424c57;border-radius:6px;max-width:860px;width:100%;padding:16px;color:#e6edf3;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong>♟ ${whiteName} vs ${blackName}</strong>
          <button id="chesstv-close-fallback" style="background:#323a42;border:1px solid #454f59;color:#fff;padding:4px 10px;border-radius:4px;cursor:pointer;">✕</button>
        </div>
        <div id="chesstv-live-board-mount"></div>
      </div>
    `;
    document.getElementById('chesstv-close-fallback').onclick = () => {
      if (activeBoardUI) activeBoardUI.destroy();
      fallbackOverlay.remove();
    };

    activeBoardUI = new ChessBoardUI({ ...options, whiteName, blackName });
    activeBoardUI.mount('chesstv-live-board-mount');
    return activeBoardUI;
  }

  function injectHeaderPlayButton() {
    if (document.getElementById('chesstv-quick-play-btn')) return;
    const addPlayerBtn = document.querySelector('button[onclick="openPlayerModal()"]');
    if (addPlayerBtn && addPlayerBtn.parentElement) {
      const btn = document.createElement('button');
      btn.id = 'chesstv-quick-play-btn';
      btn.type = 'button';
      btn.className = 'hltv-btn hltv-btn-success';
      btn.title = 'Запустить живую партию в шахматы 1v1 или против бота';
      btn.innerHTML = '<span>♟ Играть</span>';
      btn.onclick = () => openChessGameModal({ mode: 'ai_black', aiDepth: 2 });
      addPlayerBtn.parentElement.insertBefore(btn, addPlayerBtn);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectHeaderPlayButton);
  } else {
    injectHeaderPlayButton();
  }

  global.ChessTVEngine = {
    ChessEngine,
    ChessBoardUI,
    openChessGameModal,
    buildBoardArrowSvg,
    MOVE_CLASSIFICATIONS,
    PIECE_UNICODE
  };
  global.openChessGameModal = openChessGameModal;

})(window);
