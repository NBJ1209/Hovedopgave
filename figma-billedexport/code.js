// Eksport af fem billedkomponenter fra prototypen
const images = [
  ['25:506','foerste-guitar.jpg','Min første guitar'],
  ['25:507','moebelsnedker.jpg','Møbelsnedker'],
  ['25:508','baum-guitars.jpg','Baum Guitars'],
  ['42:504','eget-vaerksted.jpg','Mit eget værksted'],
  ['42:508','haandvaerk-i-dag.jpg','Mit håndværk i dag']
];
figma.showUI(__html__,{width:440,height:310});
figma.ui.onmessage = async msg => {
  if(msg.type !== 'export') return;
  try {
    const results=[];
    for (const [id,name,label] of images) {
      const node=await figma.getNodeByIdAsync(id);
      if(!node || node.type!=='COMPONENT') throw new Error('Kan ikke finde billedkomponenten: '+label);
      const candidates=[node,...node.findAll(n=>'fills' in n)];
      let image=null;
      for(const candidate of candidates) {
        if(!('fills' in candidate)||!Array.isArray(candidate.fills)) continue;
        const paint=candidate.fills.find(f=>f.type==='IMAGE'&&f.visible!==false&&f.imageHash);
        if(paint) {image=figma.getImageByHash(paint.imageHash); if(image)break;}
      }
      if(!image)throw new Error('Der mangler et billede i '+label);
      results.push({name,bytes:Array.from(await image.getBytesAsync())});
    }
    figma.ui.postMessage({type:'images',images:results});
  } catch(e) {figma.ui.postMessage({type:'error',message:String(e.message||e)});}
};
