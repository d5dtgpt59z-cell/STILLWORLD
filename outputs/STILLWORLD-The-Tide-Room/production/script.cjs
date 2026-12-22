// Export the actual runtime branches in reading order after any writing edit.
const fs = require('node:fs')
const path = require('node:path')
global.window=global
require('../scene.js')
require('../type.js')
const first={read:false,on:false},set={read:true,on:false},heard={read:true,on:true}
const out=[]
function prose(t){out.push(t,'')}
function exchange(title,point,state=first,stage=''){
  prose('### '+title)
  if(stage)prose('*'+stage+'*')
  for(const {speaker,line} of TideScene.story(point,state)){
    const lines=line.split('\n')
    if(lines.length>2||lines.some(l=>RidgeType.width(l)>560))
      throw Error('Line does not fit the dialogue panel — '+line)
    prose('**'+speaker+'**  \n'+lines.join(' '))
  }
}
prose('# STILLWORLD · The Tide Room')
prose('Lantern Bay lighthouse, after Venn and Sable find Larkwell missing. The sun is low over the water. A tide book lies open under the clock. The dial reads six.')
prose('## The recording')
exchange('At the desk','book')
exchange('At the red rope','reply',set,'Venn winds the dial back seven minutes. The player walks to the rope and pulls it. The local bell swings once. A lamp comes on in the well. The recording plays six softer strokes, then a small metallic tap. Venn turns to Sable.')
exchange('A moment at the well','well',heard,'Optional. The amber lamp is still lit.')
prose('## Before they read the book')
exchange('Sable, beside the desk','sable')
exchange('Trying the rope first','bell')
exchange('The unlit well','well')
prose('## Before the recording plays')
exchange('Checking the dial again','book',set)
exchange('Asking Sable what to do','sable',set)
exchange('At the landing','stairs')
prose('## After the recording plays')
exchange('Back at the tide book','book',heard)
exchange('Talking to Sable','sable',heard)
exchange('At the landing','stairs',heard)
prose('*Pulling the rope again replays the sounds. The first conversation does not repeat.*')
prose('## Any time')
exchange('By the kettle','fire')
exchange('At the globe','chart')
fs.writeFileSync(path.join(__dirname,'..','Script.md'),out.join('\n'))
