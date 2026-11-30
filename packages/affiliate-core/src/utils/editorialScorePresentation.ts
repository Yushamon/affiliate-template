/** Updates the existing SSR score widget; no score calculation or normalization. */
export function updateEditorialScore(node:HTMLElement,value:number|null|undefined){
 const known=typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100;
 node.hidden=!known;
 const display=node.querySelector<HTMLElement>('[data-editorial-score-value]');
 if(!known){delete node.dataset.editorialScore;node.removeAttribute('aria-label');if(display)display.textContent='';return;}
 node.dataset.editorialScore=String(value);
 node.setAttribute('aria-label',`PfotenTechnik-Score ${value} von 100`);
 if(display)display.textContent=String(value);
}
