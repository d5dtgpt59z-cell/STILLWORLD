const fs=require('fs')
let html=fs.readFileSync('scene.html','utf8').split("c.save();c.filter='blur(3px)'")[0]
fs.writeFileSync('proof-motion.html',html+fs.readFileSync('motion.js','utf8')+'\n}</script>')
