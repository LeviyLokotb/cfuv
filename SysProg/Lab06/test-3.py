arr = [int(x) for x in input('array: ').split()]
n = int(input('n: '))

summ = sum([(n - ai)*(i+1) for i,ai in enumerate(arr)])
print(hex(summ & 0xFFFF_FFFF))