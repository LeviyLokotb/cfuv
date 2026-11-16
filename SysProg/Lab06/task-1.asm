; F = {3A}/{D+3} - {D+3}/{B}
; Числа целые знаковые
org 0x8000
.model tiny

; Счётчик переполнений
cfcount_p equ 0x8100

mov ax, 10
mov dx, 27
mov bx, 3
; 30/30 - 30/3 = -9 = 0xFFF7

mov cx,0

; 3*A
push dx  ; mul затрёт dx:ax

mov cx, 3
mul cx   ; результат в dx:ax
call cfcount

; / {D+3}
mov cx,dx
add cx,3
call cfcount
div cx   ; dx:ax / cx
         ; частное в ax, остаток в dx
call cfcount

; {D+3}/{B}
pop dx   ; остаток не нужен
push ax  ; для div нужен dx:ax
mov ax,dx
add ax,3
call cfcount
cwd      ; расширяем ax до dx:ax 
div bx   ; частное в ax
call cfcount

; () - ()
mov cx,ax
pop ax   ; результат операции в первой скобке
sub ax,cx
call cfcount

mov cx,[cfcount_p]

hlt

; Функция отслеживания переполнения
; Меняет регистр в стеке сразу за адресом
cfcount:
    jnc cfcount_ret
    inc [cfcount_p]

    cfcount_ret:
        ret
