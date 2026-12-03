; F = (n-a1)*1 + (n-a2)*2 + (n-a3)*3 ...
org 0x0100
.model tiny
.data

; 1 -2 ... (10)
array dw 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE
n dw 127
; F = 7020 (0x1B6C)

.code

_length equ 10
mov bx,[n]

; Результат
mov dx,0
mov ax,0
; Счётчик переполнений
mov cx,0
; Индекс и указатель массива
mov si,1
lea di,[array]

main_loop:
    ; bx = n - a[i]
    push bx ; сохраняем значение bx (n)
    sub bx,[di]
    call offcount

    ; dx:ax = bx*i
    push dx
    push ax
    mov ax, bx
    imul si
    call offcount

    ; dx:ax += {}
    pop bx ; <-ax prev
    add ax,bx
    call offcount ; не трогает CF
    pop bx ; <-dx prev
    adc dx,bx
    call offcount

    pop bx ; возвращаем bx (n)
    add di,2
    inc si
    cmp _length,si
    jns main_loop
hlt

offcount:
    jno offcount_ret
    inc cx
    offcount_ret:
    ret