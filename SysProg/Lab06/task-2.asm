; Сумма абсолютных значений элементов массива
org 0x8000
.model tiny

; Инициализируем массив из 100 слов
; Значения чередуются: 1 и -2
; Результат: 5+10 = 15
.data
array dw 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE

.code
mov dx,0x9000

_length equ 100

mov dx,0
mov ax,0

mov cx,_length
lea si,array
iter:
    mov bx,[si]
    call abssum

    add si,2 ; размер элемента массива
    dec cx
    jnz iter
hlt

; dx:ax = dx:ax + |bx|
abssum:
    test bx,bx ; флаги
    jns abssum_positive
        neg bx

    abssum_positive:
        add ax,bx
        adc dx,0
    ret