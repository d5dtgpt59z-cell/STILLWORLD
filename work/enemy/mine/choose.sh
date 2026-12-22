#!/bin/bash
cd ../../work/enemy/mine
id=$1
ffmpeg -v error -y -i $id-samples.png -filter_complex "split=6[a][b][c][d][e][f];[a]crop=384:384:384:0[i];[b]crop=384:384:384:384[j];[c]crop=384:384:1920:384[k];[d]crop=384:384:384:1152[l];[e]crop=384:384:768:1536[m];[f]crop=384:384:1152:1536[n];[i][j][k]hstack=3[row1];[l][m][n]hstack=3[row2];[row1][row2]vstack=2" $id-select.png
