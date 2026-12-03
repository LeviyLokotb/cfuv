def s32(n):
    n &= 0xFFFFFFFF
    return n - 0x100000000 if n & 0x80000000 else n
    
def s16(n):
    n &= 0xFFFF
    return n - 0x10000 if n & 0x8000 else n

def imul16(a, b):
    return s16(a)*s16(b)
     
def idiv16(a, b):
    q = abs(a) // abs(b)
    if (a*b < 0):
        q = -q
    return q

def F(A, B, D):
    A, B, D = s16(A), s16(B), s16(D)
    m = s16(D+3)
    n = imul16(3, A)
    f1 = s32(idiv16(n,m))
    f2 = s32(idiv16(m,B))
    return s16(f1-f2)

a, b, d = [int(x) for x in input('A, B, D: ').split()]
print( hex(F(a, b, d) & 0xFFFF) )