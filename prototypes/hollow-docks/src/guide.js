const KEY='razor-city-2-guide-v2';
const lessons=[
 {title:'Welcome to Hollow Docks',body:"You're the boss of Hollow Kings. Your job is to grow your business, protect your territory and keep the crew alive. I'm Switch, your advisor.",label:'Meet your crew'},
 {title:'You give the orders',body:"You're the boss, not a playable character. Recruit soldiers at headquarters. In practice combat, command your available soldiers together. Tap the ground to move the squad and red enemy markers to attack.",label:'Learn the business'},
 {title:'Headquarters is your command center',body:"Use Storage to buy and sell stock, Planning to protect your territory, Crew lounge to hire or treat soldiers, and Office to close the week. Your campaign progress saves automatically.",label:'Enter headquarters'}
];
export function createGuide({enterHQ}){
 const $=id=>document.getElementById(id),dialog=$('guide-dialog');let page=0;
 function render(){const l=lessons[page];$('guide-step').textContent='BRIEFING '+(page+1)+' / '+lessons.length;$('guide-title').textContent=l.title;$('guide-body').textContent=l.body;$('guide-next').textContent=l.label;}
 function finish(){try{localStorage.setItem(KEY,'done');}catch{}dialog.close();}
 $('guide-next').onclick=()=>{if(page<lessons.length-1){page++;render();}else{finish();enterHQ();}};
 $('guide-skip').onclick=finish;
 $('help').onclick=()=>{page=0;render();if(!dialog.open)dialog.showModal();};
 render();try{if(localStorage.getItem(KEY)!=='done')dialog.showModal();}catch{dialog.showModal();}
 return {open:()=>dialog.open};
}
