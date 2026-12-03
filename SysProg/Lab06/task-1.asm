; F = {3A}/{D+3} - {D+3}/{B}
; Числа целые знаковые
; 30/30 - 30/3 = -9 = 0xFFF7

org 0x0100
.model tiny
.code

start:
    mov si, 0  ; Счётчик переполнения 
    mov ax, 10 ; A
    mov di, 27 ; D
    mov bx, 3  ; B

    ; 3*A
    mov cx, 3
    imul cx        ; dx:ax = 3*A
    call ofcount

    ; / {D+3}
    add di, 3      ; D = D+3
    call ofcount
    
    test di,di     ; проверка деления на 0
    jz div_by_zero

    idiv di        ; dx:ax = dx:ax / di
                   ; частное в ax, остаток в dx
    push ax        ; сохраняем

    ; {D+3}/{B}
    mov ax, di    ; ax = D+3
    cwd           ; расширяем ax до dx:ax 

    test bx,bx    ; проверка деления на 0
    jz div_by_zero

    idiv bx       ; частное в ax
    call ofcount  ;

    ; () - ()
    mov cx,ax
    pop ax   ; результат операции в первой скобке
    sub ax,cx
    call ofcount

    mov cx,si
    
    hlt

; Увеличение счётчика переполнений
ofcount:
    jno ofcount_ret
    inc si
    ofcount_ret:
    ret

; Деление на 0
div_by_zero:
    mov ax, 0x0000
    mov cx, 0xFFFF
    hlt