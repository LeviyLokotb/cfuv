; Печатает строку
; Параметр 1: 2 байта, указатель на первый символ
print:
    push bp
    mov bp, sp
    push si
    push ax
    push bx

    mov bx, 0x0000 ; Номер страницы и аттрибут символа

    ;# Параметры
    ; [bp] = sp, [bp+2] = адрес ret, [bp+4] = param1
    mov si, [bp+4]

    ;# Цикл печати
    print_loop:
        mov al, [si]
        ; Нулевой байт -- конец строки
        test al,al
        jz print_break

        ; Прерывание
        mov ah, 0x0E
        int 0x10

        inc si
        jmp print_loop
    print_break:
    
    pop bx
    pop ax
    pop si
    pop bp
    ret

println:
    push bp 
    mov bp,sp
    push ax
    push bx

    ; Вызываем print
    push word [bp+4] ; передаём 2 байта аргумента
    call print
    add sp, 2 ; очищаем стек

    ; Печатаем перевод строки
    mov bx, 0x0000
    mov ah, 0x0E
    mov al, 0x0D ; CR
    int 0x10
    mov al, 0x0A ; LF
    int 0x10

    pop bx
    pop ax
    pop bp
    ret