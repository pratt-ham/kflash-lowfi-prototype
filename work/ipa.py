# Hangul -> IPA (Seoul Korean, broad, consistent)
L = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h']
V = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i']
T = ['','g','kk','k','n','nj','nh','d','l','lg','lm','lb','ls','lt','lp','lh','m','b','ps','s','ss','ng','j','ch','k','t','p','h']
ON = {'g':'k','kk':'k\u0348','n':'n','d':'t','tt':'t\u0348','r':'r','m':'m','b':'p','pp':'p\u0348','s':'s','ss':'s\u0348','j':'t\u0255','jj':'t\u0348\u0255','ch':'t\u0255\u02b0','k':'k\u02b0','t':'t\u02b0','p':'p\u02b0','h':'h','':''}
VW = {'a':'a','ae':'ɛ','ya':'ja','yae':'jɛ','eo':'ʌ','e':'e','yeo':'jʌ','ye':'je','o':'o','wa':'wa','wae':'wɛ','oe':'we','yo':'jo','u':'u','wo':'wʌ','we':'we','wi':'wi','yu':'ju','eu':'ɯ','ui':'ɯi','i':'i'}
CD = {'g':'k\u031a','kk':'k\u031a','k':'k\u031a','n':'n','d':'t\u031a','l':'l','m':'m','b':'p\u031a','s':'t\u031a','ss':'t\u031a','ng':'ŋ','j':'t\u031a','ch':'t\u031a','t':'t\u031a','p':'p\u031a','h':'t\u031a','':''}
BASE = {'g':'g','kk':'kk','k':'k','n':'n','nj':'n','nh':'n','d':'d','l':'r','lg':'lg','lm':'lm','lb':'lb','ls':'ls','lt':'lt','lp':'lp','lh':'lh','m':'m','b':'b','ps':'ps','s':'s','ss':'ss','ng':'ng','j':'j','ch':'ch','t':'t','p':'p','h':'h','':''}
STOP = {'g','kk','k','d','s','ss','j','ch','t','b','ps','p'}  # stop-type codas
NASAL = {'g':'ng','kk':'ng','k':'ng','d':'n','s':'n','ss':'n','j':'n','ch':'n','t':'n','b':'m','ps':'m','p':'m'}
TENSE = {'g':'kk','d':'tt','b':'pp','s':'ss','j':'jj'}
SPLIT = {'lg':('l','g'),'lm':('l','m'),'lb':('l','b'),'ls':('l','s'),'lt':('l','t'),'lp':('l','p'),'lh':('l','h'),'nj':('n','j'),'nh':('n','h'),'ps':('p','s')}
ASP = {'g':'k','d':'t','b':'p','j':'ch'}
IGLIDE = {'i','ye','yae','ya','yeo','yo','yu'}

def decomp(ch):
    o = ord(ch) - 0xAC00
    if o < 0 or o > 11171: return None
    return [L[o//588], V[(o%588)//28], T[o%28]]

def transcribe(word):
    syls = []
    for ch in word.strip():
        d = decomp(ch)
        if d: syls.append(d)
    n = len(syls)
    for i in range(n):
        l, v, t = syls[i]
        nxt = syls[i+1] if i+1 < n else None
        # h-coda: aspiration or drop
        if t == 'h' or t == 'nh' or t == 'lh':
            lead = SPLIT[t][0] if t in SPLIT else ''
            if nxt and nxt[0] in ASP:
                nxt[0] = ASP[nxt[0]]; syls[i][2] = lead
            elif nxt and nxt[0] == '':
                syls[i][2] = lead  # h drops before vowel
            else:
                syls[i][2] = 't' if not lead else lead
            continue
        if t and nxt:
            if nxt[0] == '':
                # liaison (coda ng never moves)
                if t == 'ng':
                    pass
                elif t in SPLIT:
                    a, b = SPLIT[t]
                    syls[i][2] = a
                    nxt[0] = 'ch' if (b in ('t','d') and nxt[1] in IGLIDE) or (b=='d' and nxt[1]=='i') else b
                    if b in ('d','t') and nxt[1] in IGLIDE: nxt[0] = 'ch' if b=='t' else 'j'
                else:
                    syls[i][2] = ''
                    nxt[0] = 'ch' if (t=='t' and nxt[1] in IGLIDE) else ('j' if (t=='d' and nxt[1] in IGLIDE) else BASE[t])
            else:
                if t in SPLIT:
                    # compound coda before consonant: keep first, drop second (with tensification trigger)
                    a, b = SPLIT[t]
                    syls[i][2] = a
                    if b in STOP and nxt[0] in TENSE: nxt[0] = TENSE[nxt[0]]
                    elif b == 'h' and nxt[0] in ASP: nxt[0] = ASP[nxt[0]]
                else:
                    if t in STOP:
                        if nxt[0] in ('n','m'):
                            syls[i][2] = NASAL[t]  # nasalization
                        elif nxt[0] in TENSE:
                            nxt[0] = TENSE[nxt[0]]   # tensification
                        elif nxt[0] == 'r':
                            syls[i][2] = NASAL[t]; nxt[0] = 'n'
                    if syls[i][2] == 'n' and nxt[0] == 'r': nxt[0] = 'r'; syls[i][2] = 'l'
                    if syls[i][2] == 'l' and nxt[0] == 'n': nxt[0] = 'r'
        if nxt and nxt[0] == 'h' and i+1 < n:
            # onset h between sonorants -> drop (keep as h word-initially)
            nxt[0] = 'h' if i == 0 and t == '' else ''
    out = []
    for l, v, t in syls:
        o = ON[l]
        if l in ('d','t') and v in IGLIDE:
            o = 't\u0255' if l=='d' else 't\u0255\u02b0'
        out.append(o + VW[v] + CD.get(t, ''))
    return '/' + '.'.join(out) + '/'

if __name__ == '__main__':
    for w in ['학교','먹었다','한국어','밥','감사합니다','사랑','있어요','읽어','한국','좋아','밖','앉다','같이','꽃','낮말','부엌','일요일','빨리','김치','좋다','맛있다','읽고','신라','설날','물','하늘','의사']:
        print(w, transcribe(w))
