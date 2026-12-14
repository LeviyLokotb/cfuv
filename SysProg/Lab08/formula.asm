; Расчёт формулы для 3 чисел
; Параметр 1: Число A
; Параметр 2: Число B
; Параметр 3: Число D
; Возвращает: AX, результат ; CF=1 в случае деления на 0
formula:
    push bp
    mov bp,sp
    push bx
    push cx
    push dx
    push si
    push di
    
    mov ax, [bp+8] ; A
    mov bx, [bp+6] ; B
    mov di, [bp+4] ; D

    ; 3*A
    mov cx, 3
    imul cx        ; dx:ax = 3*A

    ; / {D+3}
    add di, 3      ; D = D+3
    
    test di,di     ; проверка деления на 0
    jz formula_div_by_zero

    idiv di        ; dx:ax = dx:ax / di
                   ; частное в ax, остаток в dx
    push ax        ; сохраняем

    ; {D+3}/{B}
    mov ax, di    ; ax = D+3
    cwd           ; расширяем ax до dx:ax 

    test bx,bx    ; проверка деления на 0
    jz formula_div_by_zero

    idiv bx       ; частное в ax

    ; () - ()
    mov cx,ax
    pop ax   ; результат операции в первой скобке
    sub ax,cx
    clc
    jmp formula_ret 

    formula_div_by_zero:
    mov ax,0
    stc

    formula_ret:
    pop  di
    pop  si
    pop  dx
    pop  cx
    pop  bx
    pop  bp
    ret