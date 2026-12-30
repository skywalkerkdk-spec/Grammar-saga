// 게임 쪽 안전장치: 그래픽 모듈(graphics/)에서 오류가 나도 기본 그래픽으로 계속 진행한다.
(()=>{const A=window.AdventureGraphics;if(!A)return;for(const k of Object.keys(A)){const f=A[k];if(typeof f==='function')A[k]=(...a)=>{try{return f(...a)}catch(e){console.warn('그래픽 모듈 오류:',k,e);return null}}}})();
