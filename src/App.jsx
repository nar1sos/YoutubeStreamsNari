import React, {useEffect, useMemo, useRef, useState} from 'react';
import { Chess } from 'chess.js';

const GLYPH={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};
const TYPES=['brilliant','great','best','excellent','good','book','inaccuracy','mistake','miss','blunder'];
const TYPE_INFO={
 brilliant:['‼','Бриллиантовый','#17b7ae'],great:['!','Отличный ход','#62a8d7'],best:['★','Лучший ход','#91c94c'],
 excellent:['👍','Превосходный','#9acb53'],good:['✓','Хороший','#9bbd9e'],book:['▤','Теория','#bd9b78'],
 inaccuracy:['?!','Неточность','#e9bd42'],mistake:['?','Ошибка','#f08b25'],miss:['×','Пропуск','#e76c62'],blunder:['??','Зевок','#d93b43']
};
const initialPlayers=[
 {id:'p1',name:'Magnus Carlsen',title:'GM',elo:2830,avatar:'♛'},
 {id:'p2',name:'Hikaru Nakamura',title:'GM',elo:2805,avatar:'⚡'},
 {id:'p3',name:'Judit Polgár',title:'GM',elo:2675,avatar:'♕'},
 {id:'p4',name:'Garry Kasparov',title:'GM',elo:2812,avatar:'♜'},
 {id:'p5',name:'Alireza Firouzja',title:'GM',elo:2760,avatar:'♞'}
];
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const val={p:100,n:320,b:330,r:500,q:900,k:0};
function evaluate(game, perspective){
 const board=game.board(); let s=0;
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(!p)continue;
  const advance=p.color==='w'?6-r:r-1;
  const center=3.5-(Math.abs(3.5-c)+Math.abs(3.5-r))/2;
  let v=val[p.type]+(p.type==='p'?advance*8:0)+(p.type==='n'||p.type==='b'?center*10:0);
  s+=(p.color===perspective?1:-1)*v;
 }
 return s;
}
function classify(gap, rank, lead=0){
 if(rank===0 && lead>220)return 'brilliant';
 if(rank===0 && lead>110)return 'great';
 if(rank===0)return 'best';
 if(gap<20)return 'excellent';
 if(gap<55)return 'good';
 if(gap<100)return 'inaccuracy';
 if(gap<180)return 'mistake';
 if(gap<280)return 'miss';
 return 'blunder';
}
function rankedMoves(fen){
 const g=new Chess(fen), color=g.turn(), moves=g.moves({verbose:true});
 const ranked=moves.map(m=>{const t=new Chess(fen);t.move(m);return {move:m,score:evaluate(t,color)}}).sort((a,b)=>b.score-a.score);\n return ranked.map((x,i)=>({...x,rank:i,lead:i===0?(ranked[0]?.score-ranked[1]?.score||0):0}));
}
function pickBotMove(fen, elo){
 const list=rankedMoves(fen); if(!list.length)return null;
 const strength=Math.max(0,Math.min(1,(elo-100)/3700));
 const mistakeChance=0.78*(1-strength)**1.35;
 let idx=0;
 if(Math.random()<mistakeChance) idx=Math.min(list.length-1,Math.floor(Math.pow(Math.random(),0.55+strength*2)*Math.min(list.length,Math.max(2,Math.round(9-7*strength)))));
 else if(strength<.35 && Math.random()<.4)idx=Math.min(list.length-1,1+Math.floor(Math.random()*Math.min(4,list.length-1)));
 return list[idx].move;
}
function moveQuality(before, move){
 const list=rankedMoves(before);const i=list.findIndex(x=>x.move.from===move.from&&x.move.to===move.to&&x.move.promotion===move.promotion);
 if(i<0)return 'good';
 const gap=list[0].score-list[i].score;
 if(i===0 && gap===0 && list.length>3 && list[0].score>list[1].score+140)return 'brilliant';
 if(i===0)return 'best';
 if(gap<15)return 'excellent';if(gap<45)return 'good';if(gap<90)return 'inaccuracy';if(gap<160)return 'mistake';if(gap<270)return 'miss';return 'blunder';
}
const square=(r,c)=>'abcdefgh'[c]+(8-r);
export default function App(){
 const [game,setGame]=useState(()=>new Chess());
 const [mode,setMode]=useState('bot');
 const [botElo,setBotElo]=useState(1200);
 const [players,setPlayers]=useState(()=>read('cl_players',initialPlayers));
 const [profile,setProfile]=useState(()=>read('cl_profile',{name:'Player',avatar:'♙',elo:1200}));
 const [tab,setTab]=useState('game');
 const [showHints,setShowHints]=useState(true);
 const [hintElo,setHintElo]=useState(2000);
 const [allowed,setAllowed]=useState(['brilliant','great','best','excellent','good','book','inaccuracy','mistake','miss','blunder']);
 const [selected,setSelected]=useState(null),[arrow,setArrow]=useState(null),[dragStart,setDragStart]=useState(null);
 const [lastMove,setLastMove]=useState(null),[lastQuality,setLastQuality]=useState(null),[counts,setCounts]=useState({});
 const [history,setHistory]=useState(()=>read('cl_history',[]));
 const [showAdd,setShowAdd]=useState(false),[newPlayer,setNewPlayer]=useState({name:'',title:'',elo:1500,avatar:'♟'});
 const [opponent,setOpponent]=useState(null),[hint,setHint]=useState(null),[botThinking,setBotThinking]=useState(false);
 const [randomQueue,setRandomQueue]=useState(false);
 const boardRef=useRef(null), rightRef=useRef(false);
 const turn=game.turn();
 const fen=game.fen();
 const isOver=game.isGameOver();
 const botTurn=(mode==='bot'||mode==='rated')&&turn==='b'&&!isOver;\n const playingElo=mode==='rated'?(opponent?.elo||botElo):botElo;
 const selectedMoves=selected?game.moves({square:selected,verbose:true}):[];
 const moveList=useMemo(()=>game.history({verbose:true}),[fen]);
 useEffect(()=>{save('cl_players',players)},[players]);
 useEffect(()=>{save('cl_profile',profile)},[profile]);
 useEffect(()=>{save('cl_history',history)},[history]);
 useEffect(()=>{
  if(!showHints||isOver){setHint(null);return}
  const list=rankedMoves(fen);
  const eligible=list.map((x,i)=>({...x,kind:classify(list[0].score-x.score,i,x.lead)})).filter(x=>allowed.includes(x.kind));
  if(!eligible.length){setHint(null);return}
  const strength=Math.max(0,Math.min(1,(hintElo-100)/3700));
  const pickIndex=Math.min(eligible.length-1,Math.floor((1-strength)*Math.min(eligible.length-1,3)));
  const chosen=eligible[pickIndex];
  setHint({from:chosen.move.from,to:chosen.move.to,kind:chosen.kind});
 },[fen,showHints,hintElo,allowed.join('|'),isOver]);
 useEffect(()=>{
  if(!botTurn)return;
  setBotThinking(true);
  const timer=setTimeout(()=>{
   const chosen=pickBotMove(fen,playingElo);
   if(chosen)makeMove(chosen.from,chosen.to,chosen.promotion);
   setBotThinking(false);
  },2000+Math.random()*3000);
  return()=>clearTimeout(timer);
 },[fen,botTurn,playingElo]);
 function resetGame(nextMode=mode,opp=null){
  setGame(new Chess());setMode(nextMode);setOpponent(opp);setSelected(null);setArrow(null);setLastMove(null);setLastQuality(null);setCounts({});setHint(null);setBotThinking(false);
 }
 function makeMove(from,to,promotion='q'){
  const before=game.fen();const g=new Chess(before);let m;
  try{m=g.move({from,to,promotion})}catch{return false}
  if(!m)return false;
  const q=moveQuality(before,m);
  setGame(g);setSelected(null);setArrow(null);setLastMove({from,to});setLastQuality(q);
  setCounts(old=>({...old,[q]:(old[q]||0)+1}));
  return true;
 }
 function onSquareClick(sq){
  if(mode==='bot'&&turn==='b')return;
  const piece=game.get(sq);
  if(selected){if(selected===sq){setSelected(null);return}
   if(makeMove(selected,sq))return;
  }
  if(piece&&piece.color===turn)setSelected(sq);else setSelected(null);
 }
 function coordsFromEvent(e){
  const el=boardRef.current;if(!el)return null;
  const rect=el.getBoundingClientRect();const c=Math.floor((e.clientX-rect.left)/rect.width*8),r=Math.floor((e.clientY-rect.top)/rect.height*8);
  return r>=0&&r<8&&c>=0&&c<8?square(r,c):null;
 }
 function randomOpponent(){
  if(Math.random()<.18&&players.length){const p=players[Math.floor(Math.random()*players.length)];resetGame('bot',p);setBotElo(p.elo);setRandomQueue(false)}
  else{const elo=100+Math.floor(Math.random()*3701);setBotElo(elo);resetGame('bot',{name:'Случайный бот',title:'BOT',elo,avatar:'🤖'});setRandomQueue(false)}
 }
 function addPlayer(){
  if(!newPlayer.name.trim())return;
  setPlayers(p=>[...p,{...newPlayer,id:crypto.randomUUID(),elo:Number(newPlayer.elo),avatar:newPlayer.avatar||'♟'}]);
  setNewPlayer({name:'',title:'',elo:1500,avatar:'♟'});setShowAdd(false);
 }
 function finishGame(){
  const result=game.isDraw()?'Ничья':game.isCheckmate()?(turn==='w'?'Победа чёрных':'Победа белых'):'Завершена';
  setHistory(h=>[{id:Date.now(),opponent:mode==='self'?'Сам с собой':opponent?.name||'Бот',result,mode,date:new Date().toLocaleDateString('ru-RU'),moves:game.history().length},...h].slice(0,12));
  resetGame(mode,opponent);
 }
 const scoreRows=TYPES.filter(t=>counts[t]).map(t=>({t,n:counts[t]}));
 return <div className="app">
  <header className="topbar"><div className="brand"><div className="brand-icon">♞</div><div>CHESS<span>LAB</span><small>PLAY · LEARN · IMPROVE</small></div></div><nav><button className={tab==='game'?'active':''} onClick={()=>setTab('game')}>Играть</button><button className={tab==='rating'?'active':''} onClick={()=>setTab('rating')}>Рейтинг</button><button className={tab==='profile'?'active':''} onClick={()=>setTab('profile')}>Профиль</button></nav><div className="user-mini"><span className="avatar">{profile.avatar}</span><div>{profile.name}<small>{profile.elo} ELO</small></div></div></header>
  {tab==='game'?<main className="layout">
   <section className="play-area">
    <div className="game-head"><div><div className="eyebrow">АРЕНА · {mode==='self'?'САМОСТОЯТЕЛЬНО':mode==='rated'?'РЕЙТИНГОВЫЙ МАТЧ':'ТРЕНИРОВКА'}</div><h1>Шахматная партия</h1></div><button className="ghost" onClick={()=>resetGame()}>↻ Новая партия</button></div>
    <div className="opponent-line"><div className="avatar bot">{mode==='self'?'♙':opponent?.avatar||'🤖'}</div><div><b>{mode==='self'?'Белые':opponent?.name||'ChessLab Bot'}</b><small>{mode==='self'?'Игра против себя':`${opponent?.title||'BOT'} · ${mode==='bot'?botElo:opponent?.elo||botElo} ELO`}</small></div><div className="turn-pill">{turn==='w'?'Ход белых':'Ход чёрных'}</div></div>
    <div className="board-shell"><div className="rank-labels">{[8,7,6,5,4,3,2,1].map(n=><span key={n}>{n}</span>)}</div><div className="board" ref={boardRef} onContextMenu={e=>e.preventDefault()} onMouseDown={e=>{if(e.button===2){rightRef.current=true;setDragStart(coordsFromEvent(e));}}} onMouseUp={e=>{if(e.button===2&&rightRef.current){const end=coordsFromEvent(e);if(dragStart&&end&&dragStart!==end)setArrow({from:dragStart,to:end});rightRef.current=false;setDragStart(null)}}} onMouseLeave={()=>{rightRef.current=false;setDragStart(null)}}>
     {Array.from({length:64},(_,i)=>{const r=Math.floor(i/8),c=i%8,sq=square(r,c),piece=game.get(sq),light=(r+c)%2===0;
      const isLast=lastMove&&(lastMove.from===sq||lastMove.to===sq),isHint=hint&&(hint.from===sq||hint.to===sq),isSelected=selected===sq;
      return <div key={sq} className={`square ${light?'light':'dark'} ${isLast?'last':''} ${isSelected?'selected':''}`} onClick={()=>onSquareClick(sq)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const from=e.dataTransfer.getData('text/plain');if(from)makeMove(from,sq)}} onMouseDown={e=>{if(e.button===0&&piece&&piece.color===turn){setSelected(sq)}}}>
       {isHint&&<span className="hint-dot"/>}{piece&&<span className={`piece ${piece.color==='w'?'white-piece':'black-piece'}`} draggable={piece.color===turn&&!((mode==='bot'||mode==='rated')&&turn==='b')} onDragStart={e=>{e.dataTransfer.setData('text/plain',sq);setSelected(sq)}}>{GLYPH[piece.color][piece.type]}</span>}
       {selectedMoves.some(m=>m.to===sq)&&<span className={`legal-dot ${piece?'capture':''}`}/>}
       {arrow&&arrow.from===sq&&<span className="arrow-origin"/>}
       {arrow&&arrow.to===sq&&<span className="arrow-tip">➤</span>}
       {c===0&&<small className="coord rank">{8-r}</small>}{r===7&&<small className="coord file">{'abcdefgh'[c]}</small>}
      </div>
     })}
     {arrow&&<svg className="arrow-layer" viewBox="0 0 800 800"><defs><marker id="arr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#91c94c"/></marker></defs><line x1={(arrow.from.charCodeAt(0)-97)*100+50} y1={(8-Number(arrow.from[1]))*100+50} x2={(arrow.to.charCodeAt(0)-97)*100+50} y2={(8-Number(arrow.to[1]))*100+50} stroke="#91c94c" strokeWidth="17" strokeLinecap="round" markerEnd="url(#arr)" opacity=".9"/></svg>}
    </div><div className="file-labels">{'abcdefgh'.split('').map(x=><span key={x}>{x}</span>)}</div></div>
    <div className="board-tools"><span>🖱 Перетащи фигуру или выбери её кликом</span><span>Правая кнопка — нарисовать стрелку · Левая — убрать</span><button onClick={()=>setArrow(null)}>Очистить стрелки</button></div>
    <div className="bottom-player"><div className="avatar">♙</div><div><b>{profile.name}</b><small>{profile.elo} ELO · {turn==='w'?'Ваш ход':'Ожидание'}</small></div>{lastQuality&&<div className="last-quality" style={{'--q':TYPE_INFO[lastQuality][2]}}><b>{TYPE_INFO[lastQuality][0]} {TYPE_INFO[lastQuality][1]}</b><small>Последний ход</small></div>}</div>
    {isOver&&<div className="result-banner"><b>{game.isCheckmate()?'Мат!':game.isDraw()?'Ничья':'Партия завершена'}</b><button onClick={finishGame}>Сохранить результат</button></div>}
   </section>
   <aside className="side-panel">
    <div className="panel-tabs"><span>ПАНЕЛЬ ПАРТИИ</span><span className="live-dot">● LIVE</span></div>
    <div className="mode-box"><div className="section-title">РЕЖИМ ИГРЫ</div><div className="mode-grid"><button className={mode==='self'?'chosen':''} onClick={()=>resetGame('self')}>♙<small>Сам с собой</small></button><button className={mode==='bot'?'chosen':''} onClick={()=>resetGame('bot')}>🤖<small>Против бота</small></button><button className={mode==='rated'?'chosen':''} onClick={()=>{setBotElo(players[0]?.elo||1200);resetGame('rated',players[0])}}>♛<small>Рейтинг</small></button></div>
     {mode!=='self'&&<><label className="field-label">Сила соперника <b>{mode==='bot'?botElo:opponent?.elo||botElo} ELO</b></label><input type="range" min="100" max="3800" step="50" value={mode==='bot'?botElo:opponent?.elo||botElo} onChange={e=>{setBotElo(+e.target.value);if(mode==='rated')setOpponent(o=>({...o,elo:+e.target.value}))}}/><div className="range-ends"><span>100 · Новичок</span><span>3800 · Максимум</span></div>
     <button className="secondary full" onClick={randomOpponent}>⤨ Случайный соперник</button></>}
    </div>
    <div className="divider"/>
    <div className="hint-head"><div><div className="section-title">ПОДСКАЗКИ</div><small>Настрой рекомендации под свой уровень</small></div><button className={`toggle ${showHints?'on':''}`} onClick={()=>setShowHints(v=>!v)}><i/></button></div>
    <label className="field-label">Эло подсказок <b>{hintElo}</b></label><input type="range" min="100" max="3800" step="50" value={hintElo} onChange={e=>setHintElo(+e.target.value)}/><div className="range-ends"><span>Начальный</span><span>Гроссмейстер</span></div>
    <div className="section-title filter-title">ТИПЫ ХОДОВ ДЛЯ ПОДСКАЗОК</div>
    <div className="filter-grid">{TYPES.map(t=><label key={t} className={`filter ${allowed.includes(t)?'checked':''}`}><input type="checkbox" checked={allowed.includes(t)} onChange={e=>setAllowed(a=>e.target.checked?[...a,t]:a.filter(x=>x!==t))}/><span style={{color:TYPE_INFO[t][2]}}>{TYPE_INFO[t][0]}</span>{TYPE_INFO[t][1]}</label>)}</div>
    <div className="hint-preview">{showHints?<>{hint?<><span className="preview-tag">ПОДСКАЗКА · {TYPE_INFO[hint.kind][1].toUpperCase()}</span><b>{hint.from.toUpperCase()} → {hint.to.toUpperCase()}</b><small>Стрелка показывает рекомендуемое направление. Сделай ход, чтобы увидеть его оценку.</small></>:<><span className="preview-tag">НЕТ ПОДХОДЯЩЕГО ХОДА</span><small>Для текущей позиции нет хода выбранного типа. Попробуй включить больше категорий.</small></>}</>:<><span className="preview-tag">ПОДСКАЗКИ ВЫКЛЮЧЕНЫ</span><small>Включи переключатель, чтобы видеть рекомендации.</small></>}</div>
    <div className="divider"/>
    <div className="section-title">СТАТИСТИКА ХОДОВ</div><div className="stats-list">{scoreRows.length?scoreRows.map(({t,n})=><div key={t}><span style={{color:TYPE_INFO[t][2]}}>{TYPE_INFO[t][0]}</span>{TYPE_INFO[t][1]}<b>{n}</b></div>):<small className="muted">Сделай первый ход — здесь появится статистика.</small>}</div>
    <div className="move-log"><div className="section-title">ХОДЫ ПАРТИИ</div>{moveList.length?moveList.map((m,i)=><span key={i} className="move-chip">{i%2===0?`${Math.floor(i/2)+1}. `:''}{m.san}</span>):<small className="muted">Пока ходов нет</small>}</div>
   </aside>
  </main>:tab==='rating'?<main className="content-page"><div className="page-heading"><div><div className="eyebrow">CHESSLAB COMMUNITY</div><h1>Рейтинг игроков</h1><p>Добавляй соперников, редактируй их карточки и запускай партию.</p></div><button className="primary" onClick={()=>setShowAdd(true)}>＋ Добавить игрока</button></div><div className="rating-list" onDragOver={e=>e.preventDefault()}>{players.slice().sort((a,b)=>b.elo-a.elo).map((p,i)=><div className="rating-row" key={p.id} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',p.id)} onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');setPlayers(old=>{const a=[...old],from=a.findIndex(x=>x.id===id),to=a.findIndex(x=>x.id===p.id);if(from<0||to<0)return old;const [item]=a.splice(from,1);a.splice(to,0,item);return a})}}><span className="rank-num">{i+1}</span><div className="avatar large">{p.avatar}</div><div className="player-name"><b>{p.name}</b><small>{p.title||'Игрок'} · {p.elo} ELO</small></div><span className="elo">{p.elo}</span><button className="secondary" onClick={()=>{setBotElo(p.elo);resetGame('rated',p);setTab('game')}}>Играть</button><button className="icon-btn" title="Удалить" onClick={()=>setPlayers(a=>a.filter(x=>x.id!==p.id))}>×</button><span className="drag-handle">⠿</span></div>)}</div><div className="tip">⠿ Перетаскивай игроков, чтобы менять их порядок. Порядок сохраняется в этом браузере.</div></main>:<main className="content-page profile-page"><div className="profile-card"><div className="profile-avatar">{profile.avatar}</div><div><div className="eyebrow">ТВОЙ ПРОФИЛЬ</div><h1>{profile.name}</h1><p>Игрок ChessLab · Локальный профиль</p></div></div><div className="profile-stats"><div><small>ТЕКУЩЕЕ ЭЛО</small><b>{profile.elo}</b></div><div><small>СЫГРАНО МАТЧЕЙ</small><b>{history.length}</b></div><div><small>ПОСЛЕДНИЙ РЕЗУЛЬТАТ</small><b>{history[0]?.result||'—'}</b></div></div><div className="edit-card"><h2>Настройки профиля</h2><label>Никнейм<input value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))}/></label><label>Аватар (эмодзи)<input value={profile.avatar} onChange={e=>setProfile(p=>({...p,avatar:e.target.value}))}/></label><label>Твоё эло<input type="number" min="100" max="3800" value={profile.elo} onChange={e=>setProfile(p=>({...p,elo:+e.target.value}))}/></label></div><div className="edit-card"><h2>Последние матчи</h2>{history.length?history.map(h=><div className="history-row" key={h.id}><span>{h.opponent}</span><b>{h.result}</b><small>{h.date} · {h.moves} полуходов</small></div>):<p className="muted">Здесь появятся завершённые матчи.</p>}</div></main>}
  {showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowAdd(false)}>×</button><div className="eyebrow">НОВЫЙ СОПЕРНИК</div><h2>Добавить игрока</h2><label>Ник / имя<input value={newPlayer.name} onChange={e=>setNewPlayer(p=>({...p,name:e.target.value}))} placeholder="Например, Alex"/></label><label>Звание<input value={newPlayer.title} onChange={e=>setNewPlayer(p=>({...p,title:e.target.value}))} placeholder="GM, IM, FM..."/></label><label>Эло<input type="number" min="100" max="3800" value={newPlayer.elo} onChange={e=>setNewPlayer(p=>({...p,elo:e.target.value}))}/></label><label>Аватар (эмодзи)<input value={newPlayer.avatar} onChange={e=>setNewPlayer(p=>({...p,avatar:e.target.value}))}/></label><button className="primary full" onClick={addPlayer}>Сохранить игрока</button></div></div>}
  <footer>CHESSLAB <span>·</span> Тренируйся осознанно. Играй красиво.</footer>
 </div>
}
