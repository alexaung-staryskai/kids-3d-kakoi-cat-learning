// Landmarks are vector scenery. The route reflows from two rows to four on a phone.
function islandArt(i){
 const circle=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
 const g=(x,y,s,content)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+content+'</g>'
 const tree=(x,y,s,c)=>g(x,y,s,'<rect x="-5" y="-32" width="10" height="33" rx="4" fill="#a96445"/>'+circle(0,-47,22,c)+circle(-12,-36,16,c)+circle(10,-36,18,c)+circle(-7,-53,6,'#ffffff60')+circle(14,-29,4,'#ffe882'))
 const cloud=(x,y,s)=>g(x,y,s,circle(0,0,16,'#fff9eb')+circle(15,4,12,'#fff9eb')+circle(-16,5,11,'#fff9eb'))
 const flower=(x,y,s,c)=>g(x,y,s,Array.from({length:5},(_,j)=>circle(6*Math.cos(1.257*j),6*Math.sin(1.257*j),4.8,c)).join('')+circle(0,0,4,'#ffac32'))
 const house='<path fill="#fff2bf" d="M-26 0v-35L0-55l26 20V0z"/><path d="M-32-30 0-59l32 29" stroke="#dd6050" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="-9" y="-26" width="18" height="26" rx="8" fill="#397887"/>'+circle(0,-41,5,'#ffb832')
 const block=(x,y,a,c,l)=>'<g transform="translate('+x+' '+y+') rotate('+a+')"><rect width="37" height="37" x="-18" y="-18" rx="8" fill="'+c+'" stroke="#fff5ce" stroke-width="3"/><text text-anchor="middle" y="10" fill="#fffbe8" font-size="27" font-weight="900">'+l+'</text></g>'
 const lolly=(x,y,s,c)=>g(x,y,s,'<rect width="7" height="55" y="-55" fill="#ffeac4"/>'+circle(3,-57,23,c)+'<path d="M3-57c-1-8-13 0-6 7 14 12 30-16 5-22-10-2-16 5-18 13" fill="none" stroke="#fff3ce" stroke-width="5" stroke-linecap="round"/>')
 const tower=(x,y,s)=>g(x,y,s,'<rect x="-16" y="-52" width="32" height="53" rx="5" fill="#ffdfb7"/><rect x="-5" y="-40" width="10" height="16" rx="5" fill="#644575"/><path d="M-24-48 0-85 24-48Z" fill="#a64574"/>'+circle(0,-85,5,'#ffda5c'))
 const scenes=[
 circle(154,40,22,'#ffbd37')+tree(163,117,.88,'#75b837')+tree(87,118,1.18,'#32965f')+g(123,122,.95,house),
 tree(105,107,1.3,'#287a69')+tree(158,119,1.03,'#26a373')+block(91,105,-9,'#de5360','A')+block(132,106,7,'#4583c9','B')+block(114,66,-5,'#e9a02d','C'),
 lolly(85,121,1.06,'#f08aaa')+lolly(149,118,1.25,'#ff8b62')+g(119,123,.94,house)+circle(99,81,8,'#fff5f1')+circle(113,72,9,'#fff5f1')+circle(129,76,9,'#fff5f1'),
 '<path fill="#987271" d="M78 115 115 39h25l38 76"/><path fill="#ff7954" d="M102 65l13-26h25l12 25-15-9-8 15-8-16z"/>'+cloud(140,25,.66)+tree(167,119,.61,'#488761')+'<path fill="#f9f4cd" d="M76 105C76 87 89 72 96 72c14 0 33 51 1 51-13 0-21-6-21-18"/>'+circle(104,105,8,'#9bbec2')+circle(90,90,5,'#9bbec2'),
 ['#e86175','#ffa33b','#ffe57c','#76c465','#57bfda','#9569c3'].map((c,j)=>'<path d="M'+(59+j*8)+' 105a'+(57-j*8)+' '+(64-j*8)+' 0 0 1 '+(114-j*16)+' 0" fill="none" stroke="'+c+'" stroke-width="9"/>').join('')+cloud(78,107,.8)+cloud(157,104,.94),
 circle(112,84,43,'#60649f')+'<ellipse cx="112" cy="84" rx="70" ry="15" fill="none" transform="rotate(-24 112 84)" stroke="#ffc475" stroke-width="9"/>'+circle(102,65,11,'#9d94df')+'<path fill="#ffed8f" d="M158 14l6 14 16 1-12 11 4 15-14-8-14 8 4-15-12-11 16-1z"/>'+cloud(108,118,.66),
 tower(120,109,1.04)+tower(88,119,.79)+tower(151,119,.79)+'<rect x="97" y="82" width="45" height="40" fill="#ffeace"/><rect x="109" y="94" width="22" height="29" rx="11" fill="#8f5275"/><path d="M120 22V4l23 5-23 8" fill="#d6516f" stroke="#ce4a64" stroke-width="2"/>'
 ]
 let colors=['#add95e','#72ce95','#ffb6ba','#aec968','#87d4b0','#c3aff4','#eca5c5']
 return '<svg class="isle" aria-hidden="true" viewBox="0 0 232 174" style="stroke:none"><ellipse cx="116" cy="135" rx="106" ry="32" fill="#e5ffff7d"/><ellipse cx="116" cy="130" rx="100" ry="30" fill="#bf7852"/><ellipse cx="116" cy="123" rx="100" ry="31" fill="#ffda91"/><ellipse cx="116" cy="117" rx="98" ry="30" fill="'+colors[i]+'"/><path d="M68 132Q112 147 161 132" fill="none" stroke="#ffffff88" stroke-width="3" stroke-dasharray="5 5"/>'+scenes[i]+flower(153,127,.73,'#fffce8')+flower(166,124,.6,'#e94b74')+flower(79,129,.62,'#fff9df')+'</svg>'
}
