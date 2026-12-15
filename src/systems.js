export function damage(state, amount) { const absorbed=Math.min(state.shield,amount); state.shield-=absorbed;state.health=Math.max(0,state.health-amount+absorbed);return state; }
export function canMove(x,z,obstacles){return Math.abs(x)<5.5&&z<5.5&&z>-65.5&&!obstacles.some(o=>Math.abs(x-o.x)<o.w/2+.3&&Math.abs(z-o.z)<o.d/2+.3);}
export function mirrorSolved(turn){return ((turn%4)+4)%4===2;}
