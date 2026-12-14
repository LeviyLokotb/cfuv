; Печатает строку
; Параметр 1: 2 байта, указатель на первый символ
print:
    push bp
    mov bp,sp
    pusha

    mov bx, 0x0000 ; Номер страницы и аттрибут символа

    ;# Параметры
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
    
    print_ret:
    popa
    pop bp
    ret

println:
    pusha

    ; Печатаем перевод строки
    mov bx, 0x0000
    mov ah, 0x0E
    mov al, 0x0D ; CR
    int 0x10
    mov al, 0x0A ; LF
    int 0x10

    popa
    ret

; Выводит беззнаковое 16-битное число в десятичном виде
; Параметр 1: число
print_u16:
    push bp
    mov bp,sp
    pusha

    mov ax,[bp+4]
    test ax,ax
    jns print_u16_no_sign
        mov bx,ax
        mov ah, 0x0E
        mov al, '-'
        int 0x10
        mov ax,bx
        neg ax
        
    print_u16_no_sign:
    mov bx, 10
    mov cx,0 ; счётчик цифр
    print_u16_digit:
        xor dx, dx
        div bx
        push dx ; остаток от деления
        inc cx
        test ax, ax
        jnz print_u16_digit

    print_u16_loop:
        pop dx
        add dl, '0'
        mov ah, 0x0E
        mov al, dl
        int 0x10
        loop print_u16_loop

    popa
    pop bp
    ret