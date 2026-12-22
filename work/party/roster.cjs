module.exports=[
['venn','Human deserter','Stance counter','An ember-red cloak and a single diagonal scar. He shifts his weight before returning a blow.','#e86446',80],
['sable','Human cartographer','Read formation','Compass pin, embroidered teal collar and a chart that refuses to stay the same.','#51c6b2',76],
['morrow','Colonial fungus undertaker','Divide','A whole funeral procession in one embroidered coat. Violet spores drift from Morrow’s sleeves.','#d49deb',79],
['pip','Mechanical postal courier','Redirect','Blue enamel, polished brass and a mailbag. Every delivery has a destination.','#69acff',53],
['orrik','Crustacean clockmaker','Construct','A watchmaker’s patience and a carapace built for a much rougher trade.','#f28b59',69],
['vesper','Insectoid musician','Resonance','A winged musician who answers the world in harmonics.','#97d994',78],
['noll','Amorphous collector','Repurpose','Nothing stays lost for long. Look closely at the objects suspended inside.','#c296ec',55],
['hush','Empty traveling suit','Echo','A hat, a high collar and an empty space. The pose carries the expression.','#d7bf8a',82]
].map(([id,role,action,description,color,height])=>({id,name:id[0].toUpperCase()+id.slice(1),role,action,description,color,height}));
