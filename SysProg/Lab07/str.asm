; Возвращает длину строки
; Параметр 1: 2 байта, указатель на первый символ
; Возвращает: 2 байта, число в AX
strlen:
    push bp
    mov bp, sp
    push bx
    push si

    ; Параметры
    mov si, [bp+4]

    mov ax,0
    strlen_loop:
        mov bl, [si]
        ; Нулевой байт -- конец строки
        test bl,bl
        jz strlen_break

        inc ax

        inc si
        jmp strlen_loop
    strlen_break:

    pop si
    pop bx
    pop bp
    ret

; Инвертирует (переворачивает с конца на начало) строку
; Параметр 1: 2 байта, указатель на первый символ
strinv:
    push bp
    mov bp, sp
    push si
    push di
    push ax
    push bx
    push cx

    ; Параметры
    mov si, [bp+4]

    ; Длина
    push si
    call strlen
    add sp, 2
    mov cx, ax
    shr cx, 1 ; половина длины
    
    ; Указатель на конец строки
    mov di, si
    add di, ax
    dec di

    ; Проходим по половине длины и меняем местами символы
    strinv_loop:
        mov bl, [si]
        mov bh, [di]
        mov [di], bl
        mov [si], bh

        inc si
        dec di
        dec cx
        jnz strinv_loop

    pop cx
    pop bx
    pop ax
    pop di
    pop si
    pop bp
    ret