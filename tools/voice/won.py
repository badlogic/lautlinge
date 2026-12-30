# "Gewonnen!" alone, out of "Gewonnen! Der Grummel läuft davon!"
s=open('/home/badlogic/lautlinge.mariozechner.at/tools/voice/noname.py').read(); exec(s[:s.index("a=trim(rd('v_name'))")]); Q='../lautlinge/qwen/'
a=trim(rd('v_won')); W=words(a); print(W[:3]); write('v_won_any',fade(a[:quiet(a,W[0][2]-.1,W[1][1]+.12)]))
