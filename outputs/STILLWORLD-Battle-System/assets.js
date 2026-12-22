window.Illustrations={};
for(const key of [
 'bridge','mine','bell0','bell1','bell2','bell3','slag','whistle',
 'bridgeField','mineField','vennField','keeperField','slagField','whistleField',
 ...['venn','sable','pip'].flatMap(id=>[id,id+'0',id+'1',id+'2',id+'3'])
])window.Illustrations[key]='assets/'+key+'.png';
